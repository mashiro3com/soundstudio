/* Sound Studio – content script
 * ページ内の <video>/<audio> を見つけ、Web Audio のエフェクトチェーンを通す。
 * サイドパネルとは runtime.connect のポートで会話する。
 */
(() => {
  if (window.__soundStudioLoaded) return;
  window.__soundStudioLoaded = true;

  const EQ_FREQS = [60, 150, 400, 1000, 2400, 6000, 15000];
  const WAVE_PER_SEC = 2;

  let port = null;
  let settings = null; // サイドパネルから受け取る
  let media = null; // 現在の対象 HTMLMediaElement
  let fx = null; // オーディオグラフ
  let fxReason = ""; // フックできない理由
  let ctx = null;
  const hooked = new WeakMap();
  const wave = []; // 0.5秒ごとのピーク
  let waveKey = "";
  let loop = { on: false, a: null, b: null };

  /* ---------- 接続 ---------- */
  function connect() {
    if (port) return;
    try {
      const p = chrome.runtime.connect({ name: "studio" });
      port = p;
      p.onMessage.addListener(onMessage);
      p.onDisconnect.addListener(() => {
        if (port === p) port = null;
        void chrome.runtime.lastError;
      });
      pickMedia();
      p.postMessage({ type: "hello", ...info(), wave });
    } catch {
      port = null;
    }
  }
  try {
    chrome.runtime.onMessage.addListener((m) => {
      if (m && m.type === "studio-hello") connect();
    });
  } catch {}

  /* ---------- メディア検出 ---------- */
  function pickMedia() {
    const list = [...document.querySelectorAll("video,audio")].filter((m) => m.readyState > 0 || m.src || m.currentSrc);
    let best = null;
    let bestScore = -1;
    for (const m of list) {
      const r = m.getBoundingClientRect();
      const area = m.tagName === "VIDEO" ? r.width * r.height : 1;
      const score = (!m.paused ? 1e9 : 0) + area + (isFinite(m.duration) ? 1 : 0);
      if (score > bestScore) {
        best = m;
        bestScore = score;
      }
    }
    if (best !== media) {
      media = best;
      if (media) onMediaChange();
    }
    return media;
  }

  function songKey() {
    try {
      const u = new URL(location.href);
      if (/(^|\.)youtube\.com$/.test(u.hostname) && u.searchParams.get("v")) return "yt:" + u.searchParams.get("v");
      if (u.hostname === "youtu.be") return "yt:" + u.pathname.slice(1);
      return u.origin + u.pathname;
    } catch {
      return location.href;
    }
  }

  function title() {
    return (document.title || location.hostname).replace(/^\(\d+\)\s*/, "").replace(/\s*[-|]\s*YouTube$/, "");
  }

  function info() {
    const m = media;
    return {
      hasMedia: !!m,
      key: songKey(),
      title: title(),
      url: location.href,
      fx: !!fx,
      fxReason,
      ...(m
        ? {
            t: m.currentTime,
            d: isFinite(m.duration) ? m.duration : 0,
            playing: !m.paused && !m.ended,
            vol: m.volume,
            area: m.tagName === "VIDEO" ? m.clientWidth * m.clientHeight : 0,
          }
        : {}),
      loop,
      ctxState: ctx ? ctx.state : "none",
    };
  }

  function onMediaChange() {
    wave.length = 0;
    waveKey = songKey();
    if (settings) setup();
  }

  /* ---------- オーディオグラフ ---------- */
  const ROOM_DEFS = {
    room: { sec: 0.6, decay: 3.5, lp: 0.5, pre: 0.004 },
    bath: { sec: 1.4, decay: 2.2, lp: 0.85, pre: 0.008 },
    plush: { sec: 0.9, decay: 3.0, lp: 0.18, pre: 0.004 },
    hall: { sec: 2.6, decay: 2.8, lp: 0.55, pre: 0.02 },
    chapel: { sec: 5, decay: 2.2, lp: 0.45, pre: 0.03 },
    space: { sec: 7, decay: 1.6, lp: 0.3, pre: 0.05 },
  };
  function roomIR(c, name) {
    const d = ROOM_DEFS[name] || ROOM_DEFS.room;
    const len = Math.floor(c.sampleRate * d.sec);
    const pre = Math.floor(c.sampleRate * d.pre);
    const b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const o = b.getChannelData(ch);
      let y = 0;
      for (let i = pre; i < len; i++) {
        const n = (Math.random() * 2 - 1) * Math.pow(1 - (i - pre) / (len - pre), d.decay);
        y += (n - y) * d.lp;
        o[i] = y;
      }
    }
    return b;
  }

  // めるてぃ〜: ゆらぎのあるふわふわコーラス + シマー (nightcore-app 準拠)
  function buildMelty(c) {
    const m = {};
    m.input = c.createGain();
    m.output = c.createGain();
    m.dry = c.createGain();
    m.wet = c.createGain();
    m.wet.gain.value = 0;
    m.lp = c.createBiquadFilter();
    m.lp.type = "lowpass";
    m.lp.frequency.value = 5000;
    m.lp.Q.value = 1.8;
    m.input.connect(m.dry).connect(m.output);
    m.input.connect(m.lp);
    m.mix = c.createGain();
    m.mix.gain.value = 0.25;
    const mk = (delay, rate, depth) => {
      const d = c.createDelay(0.15);
      d.delayTime.value = delay;
      const lfo = c.createOscillator();
      lfo.frequency.value = rate;
      const lg = c.createGain();
      lg.gain.value = depth;
      lfo.connect(lg).connect(d.delayTime);
      lfo.start();
      m.lp.connect(d).connect(m.mix);
      return { lfo, lg };
    };
    m.a = mk(0.028, 0.35, 0.0015);
    m.b = mk(0.018, 0.27, 0.001);
    m.mix.connect(m.wet);
    m.conv = c.createConvolver();
    const len = Math.floor(c.sampleRate * 3.2);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const o = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) o[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    m.conv.buffer = buf;
    m.shim = c.createGain();
    m.shim.gain.value = 0.05;
    m.lp.connect(m.conv).connect(m.shim).connect(m.wet);
    m.wet.connect(m.output);
    return m;
  }

  function buildGraph(el) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = ctx || new AC({ latencyHint: "playback" });
    const c = ctx;
    const src = c.createMediaElementSource(el);
    const g = { src };
    // センター抽出 → ボーカル低減 / ステムミックス
    // (ピッチ変更より前に行う: 左右の位相関係が保たれた状態で処理するため)
    g.vrIn = c.createGain();
    src.connect(g.vrIn);
    g.split = c.createChannelSplitter(2);
    g.vrIn.connect(g.split);
    g.midL = c.createGain();
    g.midR = c.createGain();
    g.midL.gain.value = 0.5;
    g.midR.gain.value = 0.5;
    g.split.connect(g.midL, 0);
    g.split.connect(g.midR, 1);
    g.mid = c.createGain();
    g.midL.connect(g.mid);
    g.midR.connect(g.mid);
    g.vHp = c.createBiquadFilter();
    g.vHp.type = "highpass";
    g.vHp.frequency.value = 140;
    g.vLp = c.createBiquadFilter();
    g.vLp.type = "lowpass";
    g.vLp.frequency.value = 7500;
    g.vAmt = c.createGain();
    g.vAmt.gain.value = 0;
    g.mid.connect(g.vHp).connect(g.vLp).connect(g.vAmt);
    g.vrOut = c.createGain();
    g.vrIn.connect(g.vrOut);
    g.vAmt.connect(g.vrOut);

    // ピッチ / フォルマント (位相ボコーダ。pv.js)
    g.pitchIn = c.createGain();
    g.pitchDry = c.createGain();
    g.pitchWet = c.createGain();
    g.pitchOut = c.createGain();
    g.vrOut.connect(g.pitchIn);
    g.pitchIn.connect(g.pitchDry).connect(g.pitchOut);
    g.pv = new globalThis.SoundStudioPV.PitchFormant(2);
    g.pvOn = false;
    g.proc = c.createScriptProcessor(2048, 2, 2);
    g.proc.onaudioprocess = (e) => {
      const ib = e.inputBuffer;
      const ob = e.outputBuffer;
      if (!g.pvOn) {
        for (let k = 0; k < ob.numberOfChannels; k++) ob.getChannelData(k).fill(0);
        return;
      }
      const l = ib.getChannelData(0);
      const r = ib.numberOfChannels > 1 ? ib.getChannelData(1) : l;
      g.pv.process([l, r], [ob.getChannelData(0), ob.getChannelData(Math.min(1, ob.numberOfChannels - 1))], ib.length);
    };
    g.pitchIn.connect(g.proc);
    g.proc.connect(g.pitchWet);
    g.pitchWet.connect(g.pitchOut);
    g.pitchWet.gain.value = 0;

    // フィルター + EQ
    g.eq = EQ_FREQS.map((f, i) => {
      const b = c.createBiquadFilter();
      b.type = i === 0 ? "lowshelf" : i === EQ_FREQS.length - 1 ? "highshelf" : "peaking";
      b.frequency.value = f;
      b.Q.value = 1.0;
      return b;
    });
    g.filter = c.createBiquadFilter();
    g.filter.type = "highpass";
    g.filter.frequency.value = 20;
    g.filter.Q.value = 0.5;
    g.pitchOut.connect(g.filter);
    let node = g.filter;
    for (const b of g.eq) {
      node.connect(b);
      node = b;
    }

    // めるてぃ〜
    g.melty = buildMelty(c);
    node.connect(g.melty.input);

    // モノラル / パン
    g.mono = c.createGain();
    g.melty.output.connect(g.mono);
    g.pan = c.createStereoPanner();
    g.mono.connect(g.pan);
    g.monoSum = null;

    // リバーブ
    g.conv = c.createConvolver();
    g.room = "room";
    g.conv.buffer = roomIR(c, g.room);
    g.rvSend = c.createGain();
    g.rvSend.gain.value = 0;
    g.pan.connect(g.rvSend).connect(g.conv);
    g.vol = c.createGain();
    g.pan.connect(g.vol);
    g.conv.connect(g.vol);
    g.an = c.createAnalyser();
    g.an.fftSize = 1024;
    // マキシマイザー: 持ち上げた音を、割れないよう抑える
    g.mxOut = c.createGain();
    g.mxDry = c.createGain();
    g.mxWet = c.createGain();
    g.mxWet.gain.value = 0;
    g.mxDrive = c.createGain();
    g.mxComp = c.createDynamicsCompressor();
    g.mxComp.threshold.value = -6;
    g.mxComp.knee.value = 3;
    g.mxComp.ratio.value = 20;
    g.mxComp.attack.value = 0.002;
    g.mxComp.release.value = 0.12;
    g.mxClip = c.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / 1024 - 1) * 1.5; // -1.5 .. 1.5
      curve[i] = Math.abs(x) <= 0.8 ? x : Math.sign(x) * (0.8 + 0.2 * Math.tanh((Math.abs(x) - 0.8) / 0.2));
    }
    g.mxClip.curve = curve;
    g.mxClip.oversample = "4x";
    g.mxCeil = c.createGain();
    g.mxCeil.gain.value = 0.89; // -1 dBFS
    g.vol.connect(g.mxDry).connect(g.mxOut);
    g.vol.connect(g.mxDrive).connect(g.mxComp).connect(g.mxClip).connect(g.mxCeil).connect(g.mxWet).connect(g.mxOut);
    g.mxOut.connect(g.an);
    g.mxOut.connect(c.destination);
    return g;
  }

  function mediaBlocker(el) {
    if (el.mediaKeys) return "DRM保護されたメディアのため、速度変更のみ使えます";
    const s = el.currentSrc || el.src || "";
    if (/^https?:/i.test(s)) {
      try {
        if (new URL(s).origin !== location.origin && !el.crossOrigin) return "別オリジンの音声のため、速度変更のみ使えます";
      } catch {}
    }
    return "";
  }

  function setup() {
    if (!media || !settings) return;
    const el = media;
    if (hooked.has(el)) {
      fx = hooked.get(el);
      fxReason = fx ? "" : "unavailable";
    } else if (settings.power) {
      const blocker = mediaBlocker(el);
      if (blocker) {
        hooked.set(el, null);
        fx = null;
        fxReason = blocker;
      } else if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        fx = null;
        fxReason = "ページを一度クリックすると音声エフェクトが有効になります";
        armActivation();
      } else {
        try {
          fx = buildGraph(el);
          hooked.set(el, fx);
          fxReason = "";
        } catch (e) {
          hooked.set(el, null);
          fx = null;
          fxReason = "音声チェーンを作れませんでした";
        }
      }
    }
    resumeCtx();
    apply();
  }

  let armed = false;
  function armActivation() {
    if (armed) return;
    armed = true;
    const h = () => {
      armed = false;
      window.removeEventListener("pointerdown", h, true);
      window.removeEventListener("keydown", h, true);
      setTimeout(setup, 50);
    };
    window.addEventListener("pointerdown", h, true);
    window.addEventListener("keydown", h, true);
  }

  function resumeCtx() {
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  /* ---------- 設定の反映 ---------- */
  const dB = (v) => v;
  function apply() {
    const s = settings;
    if (!s || !media) return;
    const on = s.power;
    const el = media;
    try {
      el.preservesPitch = !(on && s.link);
      el.mozPreservesPitch = el.webkitPreservesPitch = el.preservesPitch;
      el.playbackRate = on ? s.speed : 1;
    } catch {}
    if (!fx || !ctx) return;
    const t = ctx.currentTime;
    const tc = 0.02;
    const st = on ? s.transpose + 12 * Math.log2(s.tuning / 440) : 0;
    // フォルマント: ±100 = ±6 半音ぶん、スペクトル包絡の周波数軸をずらす
    const fSemi = on ? (s.formant / 100) * 6 : 0;
    const needPV = Math.abs(st) > 0.005 || Math.abs(fSemi) > 0.02;
    if (on && !fx.pvOn) fx.pv.reset();
    fx.pvOn = on;
    fx.pv.set(Math.pow(2, st / 12), Math.pow(2, fSemi / 12));
    fx.pitchWet.gain.setTargetAtTime(needPV ? 1 : 0, t, 0.03);
    fx.pitchDry.gain.setTargetAtTime(needPV ? 0 : 1, t, 0.03);
    fx.eq.forEach((b, i) => b.gain.setTargetAtTime(on && s.eqOn ? dB(s.eq[i] || 0) : 0, t, tc));
    // c: 負=ボーカル帯を削る, 正=持ち上げる
    const c = on ? -s.vocalReduce / 100 - s.stemMix / 100 * 0.9 : 0;
    fx.vAmt.gain.setTargetAtTime(Math.max(-1, Math.min(1.5, c)), t, tc);
    fx.mono.gain.setTargetAtTime(1, t, tc);
    fx.pan.pan.setTargetAtTime(on ? s.pan : 0, t, tc);
    if (s.room && s.room !== fx.room) {
      fx.room = s.room;
      fx.conv.buffer = roomIR(ctx, s.room);
    }
    // フィルター (HPF/LPF) + レゾナンス
    const fv = on ? s.filter / 100 : 0, DZ = 0.06, rq = 0.5 + (s.resonance / 100) * 20;
    if (Math.abs(fv) < DZ) {
      fx.filter.type = "highpass";
      fx.filter.frequency.setTargetAtTime(20, t, tc);
      fx.filter.Q.setTargetAtTime(0.5, t, tc);
    } else {
      const k = (Math.abs(fv) - DZ) / (1 - DZ);
      fx.filter.type = fv > 0 ? "highpass" : "lowpass";
      fx.filter.frequency.setTargetAtTime(fv > 0 ? 20 * Math.pow(8000 / 20, k) : 20000 * Math.pow(150 / 20000, k), t, tc);
      fx.filter.Q.setTargetAtTime(rq, t, tc);
    }
    // めるてぃ〜
    const mi = on ? s.melty / 100 : 0, M = fx.melty;
    M.lp.frequency.setTargetAtTime(5000 - mi * 2200, t, tc);
    M.dry.gain.setTargetAtTime(1 - mi * 0.3, t, tc);
    M.a.lfo.frequency.setTargetAtTime(0.35 + mi * 0.55, t, tc);
    M.a.lg.gain.setTargetAtTime(0.0015 + mi * 0.007, t, tc);
    M.b.lfo.frequency.setTargetAtTime(0.27 + mi * 0.4, t, tc);
    M.b.lg.gain.setTargetAtTime(0.001 + mi * 0.005, t, tc);
    M.mix.gain.setTargetAtTime(0.25 + mi * 0.35, t, tc);
    M.shim.gain.setTargetAtTime(0.05 + mi * 0.28, t, tc);
    M.wet.gain.setTargetAtTime(mi > 0.001 ? 1 : 0, t, tc);
    fx.rvSend.gain.setTargetAtTime(on ? s.reverb * 0.6 : 0, t, tc);
    fx.vol.gain.setTargetAtTime(on ? s.volume : 1, t, tc);
    const mx = on ? Math.max(0, Math.min(1, s.maximizer || 0)) : 0;
    fx.mxDrive.gain.setTargetAtTime(Math.pow(10, (mx * 14) / 20), t, tc); // 最大 +14 dB
    fx.mxWet.gain.setTargetAtTime(mx > 0.001 ? 1 : 0, t, 0.03);
    fx.mxDry.gain.setTargetAtTime(mx > 0.001 ? 0 : 1, t, 0.03);
    setMono(on && s.mono);
  }

  let monoOn = false;
  function setMono(v) {
    if (!fx || v === monoOn) return;
    monoOn = v;
    // モノラル化は ChannelCount で行う
    fx.mono.channelCount = v ? 1 : 2;
    fx.mono.channelCountMode = "explicit";
    fx.mono.channelInterpretation = "speakers";
    if (!v) fx.mono.channelCountMode = "max";
  }

  /* ---------- コマンド ---------- */
  function onMessage(m) {
    if (!m || typeof m !== "object") return;
    if (m.type === "apply") {
      settings = m.settings;
      if (m.loop) loop = m.loop;
      if (!media) pickMedia();
      if (media && (!fx || !hooked.has(media))) setup();
      else apply();
      resumeCtx();
    } else if (m.type === "loop") {
      loop = m.loop;
    } else if (m.type === "cmd" && media) {
      switch (m.cmd) {
        case "toggle":
          media.paused ? media.play().catch(() => {}) : media.pause();
          break;
        case "seek":
          media.currentTime = Math.max(0, Math.min(media.duration || Infinity, m.t));
          break;
        case "skip":
          media.currentTime = Math.max(0, Math.min(media.duration || Infinity, media.currentTime + m.dt));
          break;
        case "volume":
          media.volume = Math.max(0, Math.min(1, m.v));
          break;
      }
    } else if (m.type === "wave-req" && port) {
      port.postMessage({ type: "wave", key: waveKey, wave });
    }
  }

  /* ---------- 周期処理 ---------- */
  const buf = new Float32Array(1024);
  setInterval(() => {
    const prev = media;
    if (!media || !document.contains(media) || Math.random() < 0.2) pickMedia();
    if (!media && prev) onMediaChange();
    if (!port) return;
    if (!media) {
      port.postMessage({ type: "status", ...info() });
      return;
    }
    // A-B ループ
    if (loop.on && loop.a != null && loop.b != null && loop.b > loop.a && !media.paused) {
      if (media.currentTime >= loop.b || media.currentTime < loop.a - 0.3) media.currentTime = loop.a;
    }
    // 波形
    let peakMsg = null;
    if (fx && !media.paused) {
      fx.an.getFloatTimeDomainData(buf);
      let p = 0;
      for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]));
      const idx = Math.floor(media.currentTime * WAVE_PER_SEC);
      wave[idx] = Math.max(wave[idx] || 0, Math.min(1, p));
      peakMsg = { i: idx, v: wave[idx] };
    }
    port.postMessage({ type: "status", ...info(), peak: peakMsg });
  }, 120);

  document.addEventListener("play", () => { pickMedia(); resumeCtx(); }, true);
  connect();
})();
