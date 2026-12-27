/* Sound Studio – ピッチ / フォルマント シフタ
 * ピッチ: 位相ボコーダでタイムストレッチ(r倍) → エルミート補間でr倍の速さで読み出す
 *         (スペクトルのビンを動かさないので、高域が失われず、振幅も保たれる)
 * フォルマント: ストレッチ後のスペクトル包絡(ケプストラム)の周波数軸だけをずらす
 * content.js から ScriptProcessor 経由で使う。Node でも単体テストできる。 */
(function (root) {
  const N = 2048; // FFT サイズ
  const HA = 512; // 解析ホップ (OSAMP=4)
  const HALF = N / 2;
  const LATENCY = N;
  const LIFTER = 90; // 包絡を取るケプストラムの長さ (サンプル)
  const TWO_PI = 2 * Math.PI;

  function createFFT(n) {
    const bits = Math.log2(n) | 0;
    const rev = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      rev[i] = r;
    }
    const cos = new Float64Array(n / 2);
    const sin = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      cos[i] = Math.cos((TWO_PI * i) / n);
      sin[i] = Math.sin((TWO_PI * i) / n);
    }
    return function fft(re, im, inverse) {
      for (let i = 0; i < n; i++) {
        const j = rev[i];
        if (j > i) {
          let t = re[i]; re[i] = re[j]; re[j] = t;
          t = im[i]; im[i] = im[j]; im[j] = t;
        }
      }
      for (let size = 2; size <= n; size <<= 1) {
        const half = size >> 1;
        const step = n / size;
        for (let i = 0; i < n; i += size) {
          for (let j = i, k = 0; j < i + half; j++, k += step) {
            const wr = cos[k];
            const wi = inverse ? sin[k] : -sin[k];
            const l = j + half;
            const tr = re[l] * wr - im[l] * wi;
            const ti = re[l] * wi + im[l] * wr;
            re[l] = re[j] - tr; im[l] = im[j] - ti;
            re[j] += tr; im[j] += ti;
          }
        }
      }
    };
  }

  const fft = createFFT(N);
  const WIN = new Float64Array(N);
  for (let i = 0; i < N; i++) WIN[i] = 0.5 - 0.5 * Math.cos((TWO_PI * i) / N);

  const hermite = (y0, y1, y2, y3, x) => {
    const c1 = 0.5 * (y2 - y0);
    const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
    const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
    return ((c3 * x + c2) * x + c1) * x + y1;
  };

  class Channel {
    constructor() {
      this.inBuf = new Float32Array(N);
      this.inCount = 0;
      this.cur = new Float32Array(HA);
      this.next = new Float32Array(HA);
      this.o = 0;
      this.lastPhase = new Float64Array(HALF + 1);
      this.sumPhase = new Float64Array(HALF + 1);
      this.first = true;
      this.accum = new Float32Array(N * 2);
      this.queue = new Float32Array(N * 4);
      this.qlen = 4; // 先頭にエルミート補間用のゼロ
      this.rp = 1; // 読み出し位置 (補間の履歴 1 サンプル分を残す)
      this.err = 0;
    }
  }

  class PitchFormant {
    constructor(channels = 2) {
      this.ch = Array.from({ length: channels }, () => new Channel());
      this.pitch = 1; // 目標のピッチ比
      this.formant = 1; // 目標のフォルマント比 (1 = ピッチに追従)
      this._p = 1;
      this._f = 1;
      this.re = new Float64Array(N);
      this.im = new Float64Array(N);
      this.mag = new Float64Array(HALF + 1);
      this.freq = new Float64Array(HALF + 1);
      this.ph = new Float64Array(HALF + 1);
      this.peaks = new Int32Array(HALF + 1);
      this.logEnv = new Float64Array(HALF + 1);
    }
    reset() {
      this.ch = this.ch.map(() => new Channel());
    }
    set(pitchRatio, formantRatio) {
      this.pitch = pitchRatio;
      this.formant = formantRatio;
    }
    process(inputs, outputs, len) {
      for (let k = 0; k < this.ch.length; k++) {
        const src = inputs[Math.min(k, inputs.length - 1)];
        this.run(this.ch[k], src, outputs[k], len);
      }
    }
    run(c, input, output, len) {
      for (let i = 0; i < len; i++) {
        output[i] = c.cur[c.o++];
        c.inBuf[N - HA + c.inCount++] = input[i];
        if (c.inCount >= HA) {
          c.inCount = 0;
          this.frame(c);
          const t = c.cur; c.cur = c.next; c.next = t;
          c.o = 0;
        }
      }
    }
    frame(c) {
      // 目標値へなめらかに
      this._p += (this.pitch - this._p) * 0.3;
      this._f += (this.formant - this._f) * 0.3;
      const r = this._p;
      const fr = this._f;
      const { re, im, mag, freq, ph, peaks } = this;

      // 合成ホップ: 平均が HA*r になるよう端数を持ち越す
      const target = HA * r;
      const hs = Math.max(1, Math.round(target + c.err));
      c.err += target - hs;

      for (let k = 0; k < N; k++) { re[k] = c.inBuf[k] * WIN[k]; im[k] = 0; }
      fft(re, im, false);

      const expct = (TWO_PI * HA) / N;
      for (let k = 0; k <= HALF; k++) {
        const x = re[k], y = im[k];
        mag[k] = Math.sqrt(x * x + y * y);
        const phase = Math.atan2(y, x);
        ph[k] = phase;
        let d = phase - c.lastPhase[k] - k * expct;
        c.lastPhase[k] = phase;
        d -= TWO_PI * Math.round(d / TWO_PI);
        freq[k] = k + (d * N) / (TWO_PI * HA); // 真の周波数 (ビン単位)
        if (c.first) c.sumPhase[k] = phase;
      }
      const firstFrame = c.first;
      c.first = false;

      if (Math.abs(fr - 1) > 0.002) this.warp(fr);

      // 合成: 位相を進める。スペクトルのピークだけ真の周波数で進め、
      // ほかのビンは最寄りのピークとの位相差を保つ (identity phase locking)
      let np = 0;
      for (let k = 2; k <= HALF - 2; k++) {
        const m = mag[k];
        if (m > 1e-6 && m > mag[k - 1] && m > mag[k - 2] && m >= mag[k + 1] && m >= mag[k + 2]) peaks[np++] = k;
      }
      if (np === 0 || firstFrame) {
        for (let k = 0; k <= HALF; k++) if (!firstFrame) c.sumPhase[k] += (TWO_PI * freq[k] * hs) / N;
      } else {
        for (let i = 0; i < np; i++) c.sumPhase[peaks[i]] += (TWO_PI * freq[peaks[i]] * hs) / N;
        let i = 0;
        for (let k = 0; k <= HALF; k++) {
          while (i + 1 < np && Math.abs(k - peaks[i + 1]) < Math.abs(k - peaks[i])) i++;
          const p = peaks[i];
          if (k !== p) c.sumPhase[k] = c.sumPhase[p] + ph[k] - ph[p];
        }
      }
      for (let k = 0; k <= HALF; k++) {
        re[k] = mag[k] * Math.cos(c.sumPhase[k]);
        im[k] = mag[k] * Math.sin(c.sumPhase[k]);
      }
      for (let k = HALF + 1; k < N; k++) { re[k] = re[N - k]; im[k] = -im[N - k]; }
      fft(re, im, true);

      const scale = hs / (0.375 * N * N); // Hann² の OLA 合計 = 0.375*N/hs
      for (let k = 0; k < N; k++) c.accum[k] += WIN[k] * re[k] * scale;

      // 確定した hs サンプルをキューへ
      for (let k = 0; k < hs; k++) c.queue[c.qlen + k] = c.accum[k];
      c.qlen += hs;
      c.accum.copyWithin(0, hs, N + hs);
      c.accum.fill(0, N, N + hs);
      c.inBuf.copyWithin(0, HA, N);

      // r 倍の速さで読み出して HA サンプル作る (ピッチ = r 倍)
      const q = c.queue;
      let rp = c.rp;
      for (let i = 0; i < HA; i++) {
        const i0 = Math.floor(rp);
        const a = rp - i0;
        const j = Math.min(i0 + 2, c.qlen - 1);
        c.next[i] = hermite(q[i0 - 1], q[i0], q[Math.min(i0 + 1, c.qlen - 1)], q[j], a);
        rp += r;
      }
      // 使い終わった分を捨てる
      const drop = Math.max(0, Math.floor(rp) - 1);
      q.copyWithin(0, drop, c.qlen);
      c.qlen -= drop;
      c.rp = rp - drop;
    }
    // mag にケプストラム包絡の周波数ワープを掛ける
    warp(fr) {
      const { re, im, mag, logEnv } = this;
      for (let k = 0; k <= HALF; k++) re[k] = Math.log(mag[k] + 1e-7);
      for (let k = HALF + 1; k < N; k++) re[k] = re[N - k];
      im.fill(0);
      fft(re, im, true);
      for (let n = 0; n < N; n++) {
        const q = n <= HALF ? n : N - n;
        re[n] = q < LIFTER ? re[n] / N : 0;
        im[n] = 0;
      }
      fft(re, im, false);
      for (let k = 0; k <= HALF; k++) logEnv[k] = re[k];
      for (let k = 0; k <= HALF; k++) {
        const s = k / fr;
        let e;
        if (s >= HALF) e = logEnv[HALF];
        else {
          const s0 = Math.floor(s);
          const a = s - s0;
          e = logEnv[s0] * (1 - a) + logEnv[s0 + 1] * a;
        }
        let g = e - logEnv[k];
        g = g > 3 ? 3 : g < -3 ? -3 : g;
        mag[k] *= Math.exp(g);
      }
    }
  }

  root.SoundStudioPV = { PitchFormant, N, HA, LATENCY };
  if (typeof module !== 'undefined') module.exports = root.SoundStudioPV;
})(typeof globalThis !== 'undefined' ? globalThis : this);
