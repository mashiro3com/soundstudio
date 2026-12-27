/* Sound Studio – side panel */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- アイコン ---------- */
const ICONS = {
  power: "M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7A6.995 6.995 0 0 1 7.58 6.58L6.17 5.17A8.932 8.932 0 0 0 3 12a9 9 0 0 0 18 0c0-2.74-1.23-5.18-3.17-6.83z",
  play: "M8 5v14l11-7z",
  pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
  prev: "M6 6h2v12H6zm3.5 6 8.5 6V6z",
  rew: "M11 18V6l-8.5 6 8.5 6zm.5-6 8.5 6V6l-8.5 6z",
  fwd: "M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z",
  vol: "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
  mute: "M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z",
  help: "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
  share: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z",
  save: "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H5V5h10v4z",
  reset: "M17.65 6.35A7.958 7.958 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
  mic: "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
  mini: "M3 5h18v14H3V5zm2 2v10h8V7H5zm10 0v10h4V7h-4z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  repeat: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
  lib: "M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5a2.5 2.5 0 1 1-2.5-2.5c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z",
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  tab: "M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
  bars: "M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z",
};
const svg = (n) => `<svg class="ic" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
$$("[data-icon]").forEach((b) => (b.innerHTML = svg(b.dataset.icon)));

/* ---------- 定数・状態 ---------- */
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const EQ_FREQS = ["60", "150", "400", "1k", "2.4k", "6k", "15k"];
const EQ_PRESETS = {
  Flat: [0, 0, 0, 0, 0, 0, 0],
  "Bass Boost": [6, 4, 1, 0, 0, 0, 0],
  Vocal: [-2, -1, 0, 3, 4, 1, 0],
  Treble: [0, 0, 0, 0, 2, 5, 6],
  "V-Shape": [5, 2, -1, -2, 0, 3, 5],
  Nightcore: [3, 1, -1, 1, 3, 5, 4],
};
const DEFAULTS = {
  power: true, transpose: 0, keyOrig: -1, tuning: 440, speed: 1, link: false,
  formant: 0, vocalReduce: 0, stemMix: 0,
  eqOn: true, eq: [0, 0, 0, 0, 0, 0, 0],
  volume: 1, pan: 0, mono: false, reverb: 0, maximizer: 0,
  filter: 0, resonance: 0, melty: 0, room: "room",
  lang: "ja", theme: "auto", mini: false, autoSong: true, onboardDone: false,
};
const SONG_KEYS = ["transpose", "keyOrig", "tuning", "speed", "link", "formant", "vocalReduce", "stemMix", "eqOn", "eq", "volume", "pan", "mono", "reverb", "maximizer", "room", "filter", "resonance", "melty"];

let S = { ...DEFAULTS, eq: [...DEFAULTS.eq] };
let songs = {};
let tabInfo = { id: null, favIconUrl: "", url: "" };
const ports = new Map(); // `${tabId}:${frameId}` -> {port, tabId, st}
let active = null; // 現在操作中のポートエントリ
let curKey = null; // 曲キー
let song = newSong();
let wave = []; // 波形ピーク
let waveKey = "";
let tapTimes = [];
let muted = false;
let lastVol = 1;

function newSong() { return { memo: "", m1: null, m2: null, a: null, b: null, loopOn: false, snapshot: null }; }

/* ---------- 永続化 ---------- */
let saveTimer = 0;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => chrome.storage.local.set({ "studio.settings": S, "studio.songs": songs }), 250);
}

/* ---------- 送信 ---------- */
function post(msg) { try { active?.port.postMessage(msg); } catch {} }
function pushSettings() { post({ type: "apply", settings: S, loop: loopState() }); }
function loopState() { return { on: !!song.loopOn, a: song.a, b: song.b }; }
function change() { renderAll(); pushSettings(); persist(); }
function cmd(c, extra = {}) { post({ type: "cmd", cmd: c, ...extra }); }

/* ---------- ユーティリティ ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (t) => {
  if (t == null || !isFinite(t)) return "--:--";
  t = Math.max(0, Math.floor(t));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};
const sgn = (n) => (n > 0 ? "+" + n : String(n));
const st = () => active?.st || {};

const keySel = $("#keyOrig");
/* ---------- 言語 (日本語が主、英語にも対応) ---------- */
const EN = {
 "エフェクト ON / OFF": "Effects ON / OFF",
 "メディア未検出": "No media detected",
 "Kawaii Sound Studio へようこそ♪": "Welcome ♪",
 "YouTubeなどの動画を再生すると、キー・速度・EQ・ボーカル低減がここから使えます。": "Play a video on YouTube or similar to change key, speed, EQ and reduce vocals from here.",
 "わかりました": "Got it",
 "リセット": "Reset",
 "タップしてBPMを測る": "Tap to measure BPM",
 "マーカーを現在位置に追加": "Add a marker at the current position",
 "マーカー間をループ": "Loop between markers",
 "再生すると波形が描かれます": "The waveform is drawn as you listen",
 "マーカーは曲ごとに保存され、タイムライン上の丸をタップするとジャンプします。": "Markers are saved per song. Tap a circle on the timeline to jump.",
 "ボーカル低減・ステムミックスは「センター定位の帯域」を操作する簡易方式です。完全な分離ではありません。": "Vocal Reducer and Stem Mix adjust only the center-panned band. This is not true source separation.",
 "曲を開いたとき、保存した設定を自動で適用": "Auto-apply saved settings when a song opens",
 "すべてリセット": "Reset everything",
 "使えない場面": "When it doesn't work",
 "DRM付き動画 (Netflix等) と、別オリジンの音声ファイルでは、ブラウザの制限で速度変更のみ動作します。拡張機能の導入前から開いていたタブは再読み込みが必要です。": "On DRM-protected video (Netflix etc.) and cross-origin audio files, only speed changes work because of browser limits. Tabs opened before installing the extension must be reloaded.",
 "使い方": "Help",
 "先頭へ / マーカー1へ": "Back to start / marker 1",
 "5秒戻る": "Back 5 s",
 "再生 / 一時停止": "Play / Pause",
 "5秒進む": "Forward 5 s",
 "A–B ループ (1回目=A / 2回目=B / 3回目=解除)": "A–B loop (1st = A / 2nd = B / 3rd = clear)",
 "ミュート": "Mute",
 "戻る": "Back",
 "イコライザー": "Equalizer",
 "閉じる": "Close",
 "音の設定をすべてリセット": "Reset all sound settings",
 "音量を持ち上げつつ、割れないように抑えます。YouTubeなどのラウドネス調整で小さくなった音の補正にも。": "Raises the level while keeping it from clipping. Also helps make up for the volume reduction from loudness normalization on YouTube and similar sites.",
 "原曲キー": "Original key",
 "サイドパネル表示に切り替え": "Switch to side panel",
 "コンパクト表示 (ツールバー下) に切り替え": "Switch to compact view (below toolbar)",
 "保存済み (クリックで解除)": "Saved (click to unsave)",
 "この曲の設定を保存": "Save this song's settings",
 "メディアが見つかりません": "No media found",
 "YouTubeなど音声・動画のあるページで再生してください。この拡張機能の導入前から開いていたタブは再読み込みが必要です。": "Play something on a page with audio or video, such as YouTube. Tabs opened before installing this extension must be reloaded.",
 "このタブを再読み込み": "Reload this tab",
 "速度のみ有効": "Speed only",
 "音声エフェクトを準備中…": "Preparing audio effects…",
 "音が出ないときは、ページ内を一度クリックしてください。": "If there is no sound, click once inside the page.",
 "一覧から削除": "Remove from list",
 "保存した曲はまだありません。": "No saved songs yet.",
 "曲のページで保存ボタンを押すと、ここに並びます。": "Press the save button on a song page and it will appear here.",
 "まだ曲がありません。": "No songs yet.",
 "動画を再生すると、ここに記録されます。": "Play a video and it will be recorded here.",
 "最近の曲": "Recent songs",
 "DRM保護されたメディアのため、速度変更のみ使えます": "DRM-protected media: only speed changes are available.",
 "別オリジンの音声のため、速度変更のみ使えます": "Cross-origin audio: only speed changes are available.",
 "ページを一度クリックすると音声エフェクトが有効になります": "Click once inside the page to enable audio effects.",
 "音声チェーンを作れませんでした": "Could not build the audio chain."
};
let LANG = "ja";
const t = (s) => (LANG === "en" ? EN[s] ?? s : s);
const JA_RE = /[\u3040-\u30ff\u4e00-\u9fff]/;
const origText = new WeakMap();
function translateDOM() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (!origText.has(n)) {
      if (!JA_RE.test(n.nodeValue)) continue;
      origText.set(n, n.nodeValue);
    }
    const o = origText.get(n), k = o.trim();
    n.nodeValue = LANG === "en" ? o.replace(k, EN[k] ?? k) : o;
  }
  for (const el of document.querySelectorAll("[title],[placeholder]")) {
    if (el.hasAttribute("data-no-tr")) continue;
    for (const a of ["title", "placeholder"]) {
      const v = el.getAttribute(a);
      if (v == null) continue;
      const key = "ja" + a;
      if (el.dataset[key] == null) { if (!JA_RE.test(v)) continue; el.dataset[key] = v; }
      el.setAttribute(a, LANG === "en" ? EN[el.dataset[key]] ?? el.dataset[key] : el.dataset[key]);
    }
  }
}
let builtLang = null;
function applyLang() {
  LANG = S.lang === "en" ? "en" : "ja";
  document.documentElement.lang = LANG;
  if (builtLang === LANG) return;
  builtLang = LANG;
  keySel.innerHTML = `<option value="-1">${t("原曲キー")}</option>` + NOTES.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  translateDOM();
}

/* ---------- ノブ ---------- */
function makeKnob(el, o) {
  // o: {label, min, max, step, get, set, def, fmt, icons}
  const R = 22, cx = 31, cy = 31;
  const a0 = -225, a1 = 45; // 270°
  const pt = (deg) => [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)];
  const arc = (from, to) => {
    const [x1, y1] = pt(from), [x2, y2] = pt(to);
    return `M${x1} ${y1} A${R} ${R} 0 ${Math.abs(to - from) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  el.innerHTML = `
    <svg class="knob" viewBox="0 0 62 52"><path class="trk" d="${arc(a0, a1)}"/><path class="arc"/><circle class="dot" r="3.4"/></svg>
    <div class="knob-val"></div><div class="knob-lab">${o.label}</div>
    ${o.icons ? `<div class="knob-icons">${svg("mic")}${svg("bars")}</div>` : ""}`;
  const k = $(".knob", el), arcEl = $(".arc", el), dot = $(".dot", el), val = $(".knob-val", el);
  const draw = () => {
    const v = o.get();
    const f = (v - o.min) / (o.max - o.min);
    const ang = a0 + f * (a1 - a0);
    const base = o.min < 0 ? a0 + ((0 - o.min) / (o.max - o.min)) * (a1 - a0) : a0;
    const [from, to] = ang >= base ? [base, ang] : [ang, base];
    arcEl.setAttribute("d", Math.abs(to - from) < 0.5 ? "" : arc(from, to));
    const [x, y] = pt(ang);
    dot.setAttribute("cx", x); dot.setAttribute("cy", y);
    val.textContent = o.fmt(v);
  };
  const setV = (v) => { o.set(clamp(Math.round(v / o.step) * o.step, o.min, o.max)); };
  let sy = 0, sv = 0, drag = false;
  k.addEventListener("pointerdown", (e) => { drag = true; sy = e.clientY; sv = o.get(); k.setPointerCapture(e.pointerId); });
  k.addEventListener("pointermove", (e) => { if (drag) setV(sv + ((sy - e.clientY) / 120) * (o.max - o.min)); });
  k.addEventListener("pointerup", () => (drag = false));
  k.addEventListener("dblclick", () => setV(o.def));
  k.addEventListener("wheel", (e) => { e.preventDefault(); setV(o.get() + (e.deltaY < 0 ? 1 : -1) * o.step * (e.shiftKey ? 1 : Math.max(1, (o.max - o.min) / 50))); }, { passive: false });
  return draw;
}

const knobs = [
  makeKnob($("#kPitch"), { label: "Pitch", min: 415, max: 466, step: 1, def: 440, get: () => S.tuning, set: (v) => { S.tuning = v; change(); }, fmt: (v) => v }),
  makeKnob($("#kFormant"), { label: "Formant", min: -100, max: 100, step: 1, def: 0, get: () => S.formant, set: (v) => { S.formant = v; change(); }, fmt: (v) => v }),
  makeKnob($("#kVocal"), { label: "Vocal Reducer", min: 0, max: 100, step: 1, def: 0, get: () => S.vocalReduce, set: (v) => { S.vocalReduce = v; change(); }, fmt: (v) => v + "%" }),
  makeKnob($("#kFilter"), { label: "Filter", min: -100, max: 100, step: 1, def: 0, get: () => S.filter, set: (v) => { S.filter = v; change(); }, fmt: (v) => (Math.abs(v) < 6 ? "OFF" : v > 0 ? "HPF" : "LPF") }),
  makeKnob($("#kReso"), { label: "Resonance", min: 0, max: 100, step: 1, def: 0, get: () => S.resonance, set: (v) => { S.resonance = v; change(); }, fmt: (v) => v + "%" }),
  makeKnob($("#kMelty"), { label: "Melty", min: 0, max: 100, step: 1, def: 0, get: () => S.melty, set: (v) => { S.melty = v; change(); }, fmt: (v) => v + "%" }),
  makeKnob($("#kStem"), { label: "Stem Mix", min: -100, max: 100, step: 1, def: 0, icons: true, get: () => S.stemMix, set: (v) => { S.stemMix = v; change(); }, fmt: (v) => v }),
];

/* ---------- 入力の配線 ---------- */


keySel.onchange = () => { S.keyOrig = +keySel.value; change(); };

function bindRange(id, prop, conv = (v) => v) {
  $("#" + id).addEventListener("input", (e) => { S[prop] = conv(+e.target.value); change(); });
}
bindRange("transpose", "transpose");
bindRange("speed", "speed");
bindRange("tuning", "tuning");
const MINI = new URLSearchParams(location.search).has("mini");

$("#btnMini").onclick = async () => {
  // コンパクト = ツールバーアイコン直下のポップアップ / フル = サイドパネル
  // 保存 → 背景スクリプトが設定を反映、の順だと開く前に間に合わないので、ここで直接切り替えてから開く
  const toMini = !MINI;
  S.mini = toMini;
  chrome.storage.local.set({ "studio.settings": S, "studio.songs": songs });
  try {
    await chrome.action.setPopup({ popup: toMini ? "sidepanel.html?mini=1" : "" });
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: !toMini });
  } catch {}
  if (toMini) {
    // 先にサイドパネルを閉じ、少し待ってからポップアップを出す (開くのは、閉じても生きている背景スクリプトに任せる)
    chrome.runtime.sendMessage({ type: "open-popup-later", delay: 400 }).catch(() => {});
    window.close();
  } else {
    // ポップアップ → サイドパネル: ユーザー操作の直後に開く
    try {
      const w = await chrome.windows.getLastFocused({ windowTypes: ["normal"] });
      await chrome.sidePanel.open({ windowId: w.id });
    } catch {}
    window.close();
  }
};
$("#miniM1").onclick = () => song.m1 != null && cmd("seek", { t: song.m1 });
$("#miniM2").onclick = () => song.m2 != null && cmd("seek", { t: song.m2 });
$("#miniAdd").onclick = () => setLoop(song.m1 == null || (song.m1 != null && song.m2 != null && false) ? { m1: nowT() } : song.m2 == null ? { m2: nowT() } : { m1: nowT(), m2: null });
$("#miniLoop").onclick = () => {
  if (song.m1 == null || song.m2 == null) return;
  if (song.loopOn) return setLoop({ loopOn: false });
  setLoop({ a: Math.min(song.m1, song.m2), b: Math.max(song.m1, song.m2), loopOn: true });
};
bindRange("volume", "volume");
bindRange("pan", "pan");
bindRange("reverb", "reverb");
bindRange("maximizer", "maximizer");
$("#link").onchange = (e) => { S.link = e.target.checked; change(); };
$("#mono").onchange = (e) => { S.mono = e.target.checked; change(); };
$("#eqOn").onchange = (e) => { S.eqOn = e.target.checked; change(); };
$$("[data-step]").forEach((b) => (b.onclick = () => {
  const p = b.dataset.step, d = +b.dataset.d;
  S[p] = p === "speed" ? clamp(Math.round((S[p] + d) * 100) / 100, 0.5, 2) : p === "tuning" ? clamp(S[p] + d, 415, 466) : clamp(S[p] + d, -12, 12);
  change();
}));
$$("[data-reset]").forEach((b) => (b.onclick = () => { S[b.dataset.reset] = DEFAULTS[b.dataset.reset]; change(); }));
$("#btnPower").onclick = () => { S.power = !S.power; change(); };
$("#btnOnboardOk").onclick = () => { S.onboardDone = true; change(); };

$("#tabs").onclick = (e) => {
  const t = e.target.closest("button"); if (!t) return;
  $$("#tabs button").forEach((b) => b.classList.toggle("on", b === t));
  $$(".pane").forEach((p) => (p.hidden = p.dataset.pane !== t.dataset.tab));
};

$("#langSeg").onclick = (e) => { const l = e.target.dataset.lang; if (l) { S.lang = l; change(); } };
$("#themeSeg").onclick = (e) => { const t = e.target.closest("button"); if (t) { S.theme = t.dataset.theme; change(); } };
$("#autoSong").onchange = (e) => { S.autoSong = e.target.checked; change(); };
$("#resetAll").onclick = () => { const keep = { theme: S.theme, autoSong: S.autoSong, onboardDone: S.onboardDone }; S = { ...DEFAULTS, eq: [...DEFAULTS.eq], ...keep }; change(); };

/* テンポ(タップ) */
$("#btnTap").onclick = () => {
  const now = performance.now();
  if (tapTimes.length && now - tapTimes.at(-1) > 2000) tapTimes = [];
  tapTimes.push(now);
  tapTimes = tapTimes.slice(-8);
  renderTempo();
};
function renderTempo() {
  if (tapTimes.length < 2) { $("#bpmVal").textContent = "bpm"; return; }
  const iv = (tapTimes.at(-1) - tapTimes[0]) / (tapTimes.length - 1);
  $("#bpmVal").textContent = Math.round((60000 / iv) * (S.power ? S.speed : 1)) + " bpm";
}

/* ---------- ルーム ---------- */
const ROOMS = { room: "Room", bath: "Bath", plush: "Plush", hall: "Hall", chapel: "Chapel", space: "Space" };
$("#roomChips").innerHTML = Object.entries(ROOMS).map(([k, n]) => `<button class="chip" data-room="${k}">${n}</button>`).join("");
$("#roomChips").onclick = (e) => { const r = e.target.dataset.room; if (!r) return; S.room = r; if (!S.reverb) S.reverb = 0.3; change(); };

/* ---------- EQ ---------- */
$("#eqBands").innerHTML = EQ_FREQS.map((f, i) => `<div class="band"><b id="eqv${i}">0</b><input type="range" min="-12" max="12" step="0.5" data-band="${i}" /><span>${f}</span></div>`).join("");
$("#eqPresets").innerHTML = Object.keys(EQ_PRESETS).map((n) => `<button class="chip" data-preset="${n}">${n}</button>`).join("");
$("#eqBands").addEventListener("input", (e) => { const i = e.target.dataset.band; if (i == null) return; S.eq[+i] = +e.target.value; S.eqOn = true; change(); });
$("#eqPresets").onclick = (e) => { const n = e.target.dataset.preset; if (!n) return; S.eq = [...EQ_PRESETS[n]]; S.eqOn = true; change(); };
$("#eqCard").onclick = (e) => { if (e.target.id === "eqBadge") { S.eqOn = !S.eqOn; change(); } else $("#eqSheet").hidden = false; };
$("#eqClose").onclick = () => ($("#eqSheet").hidden = true);
$("#eqSheet").onclick = (e) => { if (e.target.id === "eqSheet") $("#eqSheet").hidden = true; };

function eqPath() {
  // 7点を滑らかな曲線にする
  const pts = S.eq.map((g, i) => [(i / 6) * 100, 17 - (g / 12) * 14]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  return d;
}

/* ---------- 曲ごとのデータ ---------- */
const memo = $("#memo");
memo.oninput = () => { song.memo = memo.value; saveSong(); };
function touchSong() {
  if (!curKey) return;
  const s = st();
  if (s.title) song.title = s.title;
  if (s.url) song.url = s.url;
  if (tabInfo.favIconUrl) song.fav = tabInfo.favIconUrl;
  song.ts = Date.now();
  saveSong();
}
function saveSong() { if (curKey) { songs[curKey] = song; persist(); } }
$("#btnSaveSong").onclick = () => {
  if (!curKey) return;
  if (song.snapshot) song.snapshot = null;
  else { song.snapshot = {}; SONG_KEYS.forEach((k) => (song.snapshot[k] = Array.isArray(S[k]) ? [...S[k]] : S[k])); }
  saveSong(); renderAll();
};
$("#btnResetFx").onclick = () => {
  // 音の操作系だけ初期値へ (テーマ・電源・メモ・マーカー・ループは残す)
  for (const k of SONG_KEYS) S[k] = Array.isArray(DEFAULTS[k]) ? [...DEFAULTS[k]] : DEFAULTS[k];
  change();
  flash($("#btnResetFx"));
};
function flash(el) { el.classList.add("on"); setTimeout(() => el.classList.remove("on"), 900); }

function onSongKey(key) {
  if (key === curKey) return;
  curKey = key;
  song = songs[key] ? { ...newSong(), ...songs[key] } : newSong();
  songs[key] = song;
  if (song.snapshot && S.autoSong) {
    for (const k of SONG_KEYS) if (k in song.snapshot) S[k] = Array.isArray(song.snapshot[k]) ? [...song.snapshot[k]] : song.snapshot[k];
  }
  touchSong();
  wave = [];
  if (waveKey !== key) { waveKey = key; post({ type: "wave-req" }); }
  renderAll();
  pushSettings();
}

/* ---------- ループ / マーカー ---------- */
const nowT = () => st().t || 0;
const setLoop = (patch) => { Object.assign(song, patch); saveSong(); post({ type: "loop", loop: loopState() }); renderAll(); };
$("#setA").onclick = () => setLoop({ a: nowT() });
$("#setB").onclick = () => setLoop({ b: nowT() });
$("#clearAB").onclick = () => setLoop({ a: null, b: null, loopOn: false });
$("#loopOn").onchange = (e) => setLoop({ loopOn: e.target.checked });
$("#setM1").onclick = () => setLoop({ m1: nowT() });
$("#setM2").onclick = () => setLoop({ m2: nowT() });
$("#goM1").onclick = () => song.m1 != null && cmd("seek", { t: song.m1 });
$("#goM2").onclick = () => song.m2 != null && cmd("seek", { t: song.m2 });
$("#btnAB").onclick = () => {
  if (song.a == null || (song.b != null && !song.loopOn)) setLoop({ a: nowT(), b: null, loopOn: false });
  else if (song.b == null) setLoop({ b: Math.max(nowT(), song.a + 0.5), loopOn: true });
  else setLoop({ a: null, b: null, loopOn: false });
};

/* ---------- トランスポート ---------- */
$("#btnPlay").onclick = () => cmd("toggle");
$("#btnRew").onclick = () => cmd("skip", { dt: -5 });
$("#btnFwd").onclick = () => cmd("skip", { dt: 5 });
$("#btnPrev").onclick = () => cmd("seek", { t: song.m1 != null && nowT() > song.m1 + 2 ? song.m1 : 0 });
$("#btnVol").onclick = () => {
  muted = !muted;
  if (muted) lastVol = st().vol ?? 1;
  cmd("volume", { v: muted ? 0 : lastVol || 1 });
  renderAll();
};
$("#btnHelp").onclick = () => { $("#tabs button[data-tab=more]").click(); };

$("#timeline").addEventListener("pointerdown", (e) => {
  const d = st().d; if (!d) return;
  const r = $("#timeline").getBoundingClientRect();
  cmd("seek", { t: clamp((e.clientX - r.left) / r.width, 0, 1) * d });
});

/* ---------- 描画 ---------- */
function nameIconButtons() {
  // アイコンだけのボタンに、読み上げ用の名前を付ける (title をそのまま使う)
  document.querySelectorAll("button[title]:not([aria-label])").forEach((b) => b.setAttribute("aria-label", b.title));
  document.querySelectorAll("button[title][aria-label]").forEach((b) => { if (b.getAttribute("aria-label") !== b.title && b.title) b.setAttribute("aria-label", b.title); });
}
function renderAll() {
  document.documentElement.dataset.theme = S.theme;
  applyLang();
  document.body.classList.toggle("mini", MINI);
  $("#btnMini").title = t(MINI ? "サイドパネル表示に切り替え" : "コンパクト表示 (ツールバー下) に切り替え");
  $$("#langSeg button").forEach((b) => b.classList.toggle("on", b.dataset.lang === LANG));
  $("#tuning").value = S.tuning;
  $("#tuningVal").textContent = S.tuning + " Hz";
  $("#mm1Val").textContent = fmt(song.m1);
  $("#mm2Val").textContent = fmt(song.m2);
  $("#miniLoop").classList.toggle("sel", !!song.loopOn);
  $("#btnPower").classList.toggle("off", !S.power);
  $("#onboard").hidden = S.onboardDone;
  keySel.value = S.keyOrig;
  $("#transpose").value = S.transpose;
  $("#transposeVal").textContent = sgn(S.transpose);
  $("#keyResult").textContent = S.keyOrig >= 0 ? "→ " + NOTES[(((S.keyOrig + S.transpose) % 12) + 12) % 12] : "";
  $("#speed").value = S.speed;
  $("#speedVal").textContent = Math.round(S.speed * 100) + "%";
  $("#link").checked = S.link;
  $("#volume").value = S.volume;
  $("#volumeVal").textContent = Math.round(S.volume * 100) + "%";
  $("#pan").value = S.pan;
  $("#panVal").textContent = Math.abs(S.pan) < 0.03 ? "C" : (S.pan < 0 ? "L" : "R") + Math.round(Math.abs(S.pan) * 100);
  $("#reverb").value = S.reverb;
  $("#maximizer").value = S.maximizer;
  $("#maximizerVal").textContent = S.maximizer > 0 ? "+" + (S.maximizer * 14).toFixed(1) + " dB" : "OFF";
  $("#reverbVal").textContent = Math.round(S.reverb * 100) + "%";
  $("#mono").checked = S.mono;
  $$("#roomChips .chip").forEach((c) => c.classList.toggle("sel", c.dataset.room === S.room));
  $("#eqOn").checked = S.eqOn;
  $("#eqCard").classList.toggle("off", !S.eqOn);
  $("#eqPath").setAttribute("d", eqPath());
  $$("[data-band]").forEach((r) => { const i = +r.dataset.band; r.value = S.eq[i]; $("#eqv" + i).textContent = S.eq[i]; });
  $$("#eqPresets .chip").forEach((c) => c.classList.toggle("sel", EQ_PRESETS[c.dataset.preset].every((v, i) => v === S.eq[i])));
  $$("#themeSeg button").forEach((b) => b.classList.toggle("on", b.dataset.theme === S.theme));
  $("#autoSong").checked = S.autoSong;
  knobs.forEach((d) => d());
  $("#kReso").classList.toggle("dim", Math.abs(S.filter) < 6);
  renderTempo();

  if (document.activeElement !== memo) memo.value = song.memo || "";
  $("#btnSaveSong").classList.toggle("on", !!song.snapshot);
  $("#btnSaveSong").title = t(song.snapshot ? "保存済み (クリックで解除)" : "この曲の設定を保存");
  $("#loopOn").checked = !!song.loopOn;
  $("#aVal").textContent = fmt(song.a);
  $("#bVal").textContent = fmt(song.b);
  $("#m1Val").textContent = fmt(song.m1);
  $("#m2Val").textContent = fmt(song.m2);
  $("#btnAB").classList.toggle("on", !!song.loopOn || song.a != null);
  $("#btnVol").innerHTML = svg(muted ? "mute" : "vol");
  renderStatus();
  renderTime();
  if (!$("#lib").hidden) renderLib();
  nameIconButtons();
}

function renderStatus() {
  const el = $("#status"), s = st();
  if (!active || !s.hasMedia) {
    el.hidden = false; el.className = "card status";
    el.innerHTML = `<b>${t("メディアが見つかりません")}</b><br>${t("YouTubeなど音声・動画のあるページで再生してください。この拡張機能の導入前から開いていたタブは再読み込みが必要です。")}<br><button class="btn" id="btnReload">${t("このタブを再読み込み")}</button>`;
    $("#btnReload").onclick = () => tabInfo.id != null && chrome.tabs.reload(tabInfo.id);
    $("#songTitle").textContent = tabInfo.title || t("メディア未検出");
  } else if (S.power && !s.fx) {
    el.hidden = false; el.className = "card status";
    el.innerHTML = `<b>${t("速度のみ有効")}</b><br>${t(s.fxReason || "音声エフェクトを準備中…")}`;
  } else if (S.power && s.ctxState === "suspended") {
    el.hidden = false; el.className = "card status";
    el.textContent = t("音が出ないときは、ページ内を一度クリックしてください。");
  } else el.hidden = true;
  if (s.title) $("#songTitle").textContent = s.title;
  const fav = $("#songFav");
  fav.hidden = !tabInfo.favIconUrl; if (tabInfo.favIconUrl) fav.src = tabInfo.favIconUrl;
}

function renderTime() {
  const s = st(), d = s.d || 0, t = s.t || 0, p = d ? clamp(t / d, 0, 1) : 0;
  $("#tNow").textContent = fmt(t); $("#tDur").textContent = fmt(d);
  $("#timeNow").textContent = `${fmt(t)} / ${fmt(d)}`;
  $("#tlFill").style.width = p * 100 + "%";
  $("#barFill").style.width = p * 100 + "%";
  $("#btnPlay").innerHTML = svg(s.playing ? "pause" : "play");
  const reg = $("#tlRegion");
  if (d && song.a != null) {
    const b = song.b ?? song.a;
    reg.style.display = "block"; reg.style.left = (song.a / d) * 100 + "%"; reg.style.width = Math.max(0.4, ((b - song.a) / d) * 100) + "%";
  } else reg.style.display = "none";
  $("#tlMarks").innerHTML = [["1", song.m1], ["2", song.m2]].filter(([, v]) => v != null && d)
    .map(([n, v]) => `<div class="tl-mark" data-t="${v}" style="left:${(v / d) * 100}%">${n}</div>`).join("");
  drawWave(t, d);
}
$("#tlMarks").onpointerdown = (e) => { const m = e.target.closest(".tl-mark"); if (m) { e.stopPropagation(); cmd("seek", { t: +m.dataset.t }); } };

/* 波形: 再生中に聞いた部分が描かれていく */
const cv = $("#wave");
function drawWave(t, d) {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (!w) return;
  if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const cs = getComputedStyle(document.documentElement);
  const colA = cs.getPropertyValue("--text").trim(), colB = cs.getPropertyValue("--track").trim(), colP = cs.getPropertyValue("--primary").trim();
  const span = 40, headX = w * 0.3, perSec = w / span, barW = 3, gap = 1;
  const t0 = t - headX / perSec;
  g.fillStyle = colB;
  for (let x = 0; x < w; x += barW + gap) {
    const tt = t0 + x / perSec;
    if (tt < 0 || (d && tt > d)) continue;
    const v = wave[Math.floor(tt * 2)];
    if (v == null) { g.fillRect(x, h / 2 - 1.5, barW, 3); continue; }
    const bh = Math.max(3, Math.sqrt(v) * (h - 8));
    g.fillStyle = tt <= t ? colA : colB;
    g.globalAlpha = tt <= t ? 0.75 : 1;
    g.fillRect(x, (h - bh) / 2, barW, bh);
    g.globalAlpha = 1; g.fillStyle = colB;
  }
  g.fillStyle = colP; g.fillRect(headX - 1, 4, 2, h - 8);
  $("#waveNote").hidden = wave.some((v) => v != null);
}

/* ---------- ポート管理 ---------- */
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "studio" || !port.sender?.tab) return;
  const id = `${port.sender.tab.id}:${port.sender.frameId}`;
  const ent = { port, tabId: port.sender.tab.id, st: {} };
  ports.set(id, ent);
  port.onMessage.addListener((m) => onPortMessage(ent, m));
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    if (ports.get(id) === ent) ports.delete(id);
    if (active === ent) { active = null; chooseActive(); renderAll(); }
  });
});

function chooseActive() {
  const cands = [...ports.values()].filter((p) => p.tabId === tabInfo.id && p.st.hasMedia);
  const best = cands.sort((a, b) => (b.st.playing | 0) - (a.st.playing | 0) || (b.st.area || 0) - (a.st.area || 0))[0] || null;
  if (active && cands.includes(active) && (active.st.playing || !best?.st.playing)) return;
  if (best !== active) {
    active = best;
    if (active) { pushSettings(); onSongKey(active.st.key); }
  }
}

function onPortMessage(ent, m) {
  if (m.type === "hello" || m.type === "status") {
    ent.st = { ...ent.st, ...m };
    if (m.type === "hello" && m.wave) mergeWave(m.key, m.wave);
    if (m.peak && ent === active) { wave[m.peak.i] = m.peak.v; }
    if (ent.tabId === tabInfo.id) {
      chooseActive();
      if (ent === active) {
        onSongKey(m.key);
        if (m.title && song.title !== m.title) touchSong();
        if (m.hasMedia && ent.new !== false) { ent.new = false; pushSettings(); }
        if (m.type === "status") { renderTime(); renderStatus(); }
        else renderAll();
      } else if (!active) renderAll();
    }
  } else if (m.type === "wave") mergeWave(m.key, m.wave);
}
function mergeWave(key, arr) {
  if (key !== curKey) return;
  for (let i = 0; i < arr.length; i++) if (arr[i] != null) wave[i] = Math.max(wave[i] || 0, arr[i]);
}

async function refreshTab() {
  const ours = (x) => x?.url?.startsWith(chrome.runtime.getURL(""));
  const w = await chrome.windows.getLastFocused({ windowTypes: ["normal"] }).catch(() => null);
  let t = w ? (await chrome.tabs.query({ active: true, windowId: w.id }))[0] : null;
  if (!t || ours(t)) {
    // 自分自身(タブモード)が前面なら、直前の対象か、音の出ているタブを使う
    t = null;
    if (tabInfo.id != null) t = await chrome.tabs.get(tabInfo.id).catch(() => null);
    if (!t || ours(t)) {
      const all = (await chrome.tabs.query({})).filter((x) => !ours(x) && /^https?:/.test(x.url || ""));
      t = all.find((x) => x.audible) || all.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];
    }
  }
  if (!t) return;
  const changed = t.id !== tabInfo.id;
  tabInfo = { id: t.id, favIconUrl: t.favIconUrl || "", url: t.url || "", title: t.title || "" };
  if (changed) { active = null; curKey = null; }
  chooseActive();
  renderAll();
  chrome.tabs.sendMessage(t.id, { type: "studio-hello" }).catch(() => {});
}
chrome.tabs.onActivated.addListener(refreshTab);
chrome.tabs.onUpdated.addListener((id, info) => { if (id === tabInfo.id && (info.status === "complete" || info.url || info.favIconUrl)) refreshTab(); });
chrome.windows?.onFocusChanged.addListener(refreshTab);

/* 他のパネル/ミニウィンドウとの同期 */
chrome.storage.onChanged.addListener((ch, area) => {
  if (area !== "local") return;
  if (ch["studio.settings"]?.newValue) {
    S = { ...DEFAULTS, ...ch["studio.settings"].newValue };
    pushSettings();
  }
  if (ch["studio.songs"]?.newValue) {
    songs = ch["studio.songs"].newValue;
    if (curKey && songs[curKey]) song = { ...newSong(), ...songs[curKey] };
    post({ type: "loop", loop: loopState() });
  }
  renderAll();
});

/* ---------- ライブラリ ---------- */
let libTab = "recent";
function ago(ts) {
  const m = Math.max(0, Math.round((Date.now() - (ts || 0)) / 60000));
  const en = LANG === "en";
  if (m < 1) return en ? "just now" : "たった今";
  if (m < 60) return en ? m + " min ago" : m + "分前";
  if (m < 1440) return en ? Math.round(m / 60) + " h ago" : Math.round(m / 60) + "時間前";
  return en ? Math.round(m / 1440) + " d ago" : Math.round(m / 1440) + "日前";
}
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function renderLib() {
  $$(".lib-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.lib === libTab));
  const list = Object.entries(songs).filter(([, v]) => v.url && v.title).filter(([, v]) => libTab === "recent" || v.snapshot)
    .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)).slice(0, 100);
  const el = $("#libList");
  if (!list.length) {
    el.innerHTML = `<div class="lib-empty">${libTab === "saved" ? t("保存した曲はまだありません。") + "<br>" + t("曲のページで保存ボタンを押すと、ここに並びます。") : t("まだ曲がありません。") + "<br>" + t("動画を再生すると、ここに記録されます。")}</div>`;
    return;
  }
  const n = list.filter(([, v]) => v.snapshot).length;
  el.innerHTML = (libTab === "saved" ? `<div class="lib-head">${LANG === "en" ? "Saved: " + n : "保存済み " + n + " 曲"}</div>` : `<div class="lib-head">${t("最近の曲")}</div>`) + list.map(([k, v]) => {
    let host = ""; try { host = new URL(v.url).hostname.replace(/^www\./, ""); } catch {}
    return `<div class="lib-item" data-k="${esc(k)}"><div class="lib-ico">${v.fav ? `<img src="${esc(v.fav)}" alt="">` : svg("lib")}</div>
      <div class="lib-meta"><b>${esc(v.title)}</b><span>${esc(host)} • ${ago(v.ts)}</span></div>
      ${v.snapshot ? '<span class="lib-star">♥</span>' : ""}<button class="icon-btn sm" data-del="${esc(k)}" title="${t("一覧から削除")}">✕</button></div>`;
  }).join("");
}
$("#btnLib").onclick = () => { renderLib(); $("#lib").hidden = false; };
$("#libBack").onclick = () => ($("#lib").hidden = true);
$(".lib-tabs").onclick = (e) => { const t = e.target.dataset.lib; if (t) { libTab = t; renderLib(); } };
$("#libList").onclick = async (e) => {
  const del = e.target.closest("[data-del]");
  if (del) { e.stopPropagation(); delete songs[del.dataset.del]; if (del.dataset.del === curKey) song = newSong(); persist(); renderLib(); return; }
  const it = e.target.closest(".lib-item"); if (!it) return;
  const v = songs[it.dataset.k]; if (!v?.url) return;
  if (tabInfo.id != null) await chrome.tabs.update(tabInfo.id, { url: v.url, active: true });
  else await chrome.tabs.create({ url: v.url });
  $("#lib").hidden = true;
};

/* ---------- 起動 ---------- */
(async () => {
  const stored = await chrome.storage.local.get(["studio.settings", "studio.songs"]);
  if (stored["studio.settings"]) S = { ...DEFAULTS, ...stored["studio.settings"] };
  if (stored["studio.songs"]) songs = stored["studio.songs"];
  S.eq = [...(S.eq || DEFAULTS.eq)];
  renderAll();
  await refreshTab();
})();
addEventListener("resize", renderTime);
