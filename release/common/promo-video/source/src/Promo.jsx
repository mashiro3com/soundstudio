import React from 'react';
import {
  AbsoluteFill, Sequence, OffthreadVideo, Audio, Img, staticFile,
  useCurrentFrame, useVideoConfig, interpolate, spring, Easing,
  delayRender, continueRender,
} from 'remotion';

export const FPS = 30;
const REC = staticFile('rec.mp4');
const PINK = '#b3a6ff';
const CYAN = '#6fd0f5';
const FONT = 'LINE Seed JP';

/* ---- フォント (同梱の LINE Seed JP) ---- */
if (typeof document !== 'undefined') {
  const h = delayRender('font');
  Promise.all([
    new FontFace(FONT, `url(${staticFile('fonts/LINESeedJP_OTF_Rg.woff2')})`, { weight: '400' }).load(),
    new FontFace(FONT, `url(${staticFile('fonts/LINESeedJP_OTF_Bd.woff2')})`, { weight: '700' }).load(),
  ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

/* ---- 収録動画のどこを切り出すか ----
 * rec.mp4 は 1920x1080。サイドパネルは右端 x=1612〜、コンパクト表示は x=1493〜 付近。
 * src = 収録内の開始秒 / dur = 使う秒数 / region = [x,y,w,h] / scale = 拡大率 */
const SCENES = [
  { id: "overview", src: 3, dur: 5.5, region: [0, 88, 1920, 952], scale: 0.78, ring: [1612, 88, 308, 952],
    badge: "Side Panel", jp: "動画の音を、好きなキーと速さに♪", en: "Change the key and speed of any video" },
  { id: "pitch", src: 9.5, dur: 4, region: [1612, 470, 308, 250], scale: 2.6,
    badge: "Pitch", jp: "チューニングも1Hz単位で調整", en: "Fine-tune the pitch in 1 Hz steps" },
  { id: "filter", src: 16, dur: 8, region: [1612, 470, 308, 250], scale: 2.6,
    badge: "Filter · Resonance", jp: "LPF・HPF・Resonanceで音色をデザイン", en: "Design your tone with Filter and Resonance" },
  { id: "transpose", src: 28.5, dur: 3.5, region: [1612, 322, 308, 150], scale: 2.6,
    badge: "Transpose", jp: "キーは半音単位でかんたん変更", en: "Shift the key in semitones" },
  { id: "reverb", src: 33, dur: 8, region: [1612, 330, 308, 330], scale: 2.2,
    badge: "Reverb · Room", jp: "6つのルームで空間をつくる", en: "Reverb with 6 rooms" },
  { id: "library", src: 42.8, dur: 4, region: [1612, 88, 308, 330], scale: 2.2,
    badge: "Library", jp: "曲ごとの設定をライブラリに保存", en: "Save settings for each song" },
  { id: "compact", src: 53.5, dur: 8, region: [1493, 55, 272, 455], scale: 1.6,
    badge: "Compact View", jp: "ツールバー直下のコンパクト表示も", en: "Compact view right under the toolbar" },
];
const INTRO = 3.5;
const OUTRO = 3.5;
const sec = (s) => Math.round(s * FPS);
export const TOTAL_FRAMES = sec(INTRO) + SCENES.reduce((a, s) => a + sec(s.dur), 0) + sec(OUTRO);

/* ---- 背景 ---- */
const Sparkle = ({ i, frame }) => {
  const x = (i * 197) % 1920;
  const speed = 0.25 + (i % 5) * 0.12;
  const y = 1180 - ((frame * speed * 2 + i * 131) % 1300);
  const s = 6 + (i % 4) * 4;
  return <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%',
    background: i % 2 ? PINK : CYAN, opacity: 0.35, filter: 'blur(1px)', boxShadow: `0 0 ${s * 2}px ${i % 2 ? PINK : CYAN}` }} />;
};

const Background = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 20;
  return (
    <AbsoluteFill style={{ background: '#1b1448' }}>
      <Img src={staticFile('chibi.png')} style={{ position: 'absolute', right: -120 + drift, bottom: -140, width: 900, height: 900, objectFit: 'contain', opacity: 0.13,
        WebkitMaskImage: 'radial-gradient(circle at 60% 60%, #000 35%, transparent 72%)' }} />
      <Img src={staticFile('chibi.png')} style={{ position: 'absolute', left: -200 - drift, top: -240, width: 760, height: 760, objectFit: 'contain', opacity: 0.08, transform: 'scaleX(-1)',
        WebkitMaskImage: 'radial-gradient(circle at 40% 60%, #000 35%, transparent 72%)' }} />
      {Array.from({ length: 22 }).map((_, i) => <Sparkle key={i} i={i} frame={frame} />)}
    </AbsoluteFill>
  );
};

/* ---- 字幕 (参考動画と同じ: 縁取り + ネオンのグロー) ---- */
const Subtitle = ({ jp, en }) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame, fps: FPS, config: { damping: 14, stiffness: 160 } });
  const slide = interpolate(pop, [0, 1], [30, 0]);
  const stroke = { WebkitTextStroke: '8px rgba(20,0,30,0.85)', paintOrder: 'stroke fill' };
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90, opacity: pop, transform: `translateY(${slide}px)` }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 68, color: '#fff', textAlign: 'center', ...stroke,
        textShadow: `0 0 24px ${PINK}, 0 0 56px ${CYAN}` }}>{jp}</div>
      <div style={{ fontFamily: FONT, fontWeight: 400, fontSize: 34, marginTop: 12, color: '#ffe3f4', textAlign: 'center',
        WebkitTextStroke: '6px rgba(20,0,30,0.8)', paintOrder: 'stroke fill' }}>{en}</div>
    </AbsoluteFill>
  );
};

const Badge = ({ text }) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame: frame - 4, fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{ position: 'absolute', left: 80, top: 64, padding: '10px 28px', borderRadius: 999,
      background: 'rgba(255,255,255,0.92)', color: '#4535b0', fontFamily: FONT, fontWeight: 700, fontSize: 34,
      boxShadow: `0 0 30px ${PINK}99`, transform: `scale(${pop})`, transformOrigin: 'left center' }}>{text}</div>
  );
};

/* ---- 収録の切り出し ---- */
const Crop = ({ region: [x, y, w, h], scale, from, volume, ring }) => (
  <div style={{ position: 'relative', width: w * scale, height: h * scale, overflow: 'hidden', borderRadius: 26,
    boxShadow: `0 0 0 3px rgba(255,255,255,0.45), 0 0 70px ${PINK}77, 0 30px 80px rgba(0,0,0,0.5)`, background: '#fff' }}>
    <OffthreadVideo src={REC} startFrom={from} volume={volume}
      style={{ position: 'absolute', left: -x * scale, top: -y * scale, width: 1920 * scale, height: 1080 * scale }} />
    {ring && <Ring region={[x, y]} ring={ring} scale={scale} />}
  </div>
);

const Ring = ({ region: [x, y], ring: [rx, ry, rw, rh], scale }) => {
  const frame = useCurrentFrame();
  const p = 0.6 + 0.4 * Math.sin(frame / 6);
  return <div style={{ position: 'absolute', left: (rx - x) * scale - 4, top: (ry - y) * scale - 4, width: rw * scale + 8, height: rh * scale + 8,
    border: `4px solid ${PINK}`, borderRadius: 14, boxShadow: `0 0 ${24 * p}px ${PINK}, inset 0 0 ${18 * p}px ${PINK}66`, opacity: 0.6 + 0.4 * p }} />;
};

const Scene = ({ s }) => {
  const frame = useCurrentFrame();
  const total = sec(s.dur);
  const fade = interpolate(frame, [0, 8, total - 8, total], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pop = spring({ frame, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const sc = interpolate(pop, [0, 1], [0.94, 1]);
  const vol = (f) => 0.85 * interpolate(f, [0, 6, total - 8, total], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${sc})` }}>
          <Crop region={s.region} scale={s.scale} from={sec(s.src)} volume={vol} ring={s.ring} />
        </div>
      </div>
      <Badge text={s.badge} />
      <Subtitle jp={s.jp} en={s.en} />
    </AbsoluteFill>
  );
};

/* ---- イントロ / アウトロ ---- */
const Title = ({ sub, small, audioFrom, dur, img = 'chibi.png' }) => {
  const frame = useCurrentFrame();
  const total = sec(dur);
  const pop = spring({ frame, fps: FPS, config: { damping: 10, stiffness: 110 } });
  const bob = Math.sin(frame / 14) * 10;
  const fade = interpolate(frame, [0, 10, total - 10, total], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const vol = (f) => 0.7 * interpolate(f, [0, 20, total - 20, total], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fade, alignItems: 'center', justifyContent: 'center' }}>
      <Audio src={REC} startFrom={sec(audioFrom)} volume={vol} />
      <Img src={staticFile(img)} style={{ width: 430, height: 430, objectFit: 'contain', transform: `translateY(${bob}px) scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
        filter: `drop-shadow(0 0 36px ${PINK}cc)` }} />
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 124, color: '#fff', marginTop: 6, WebkitTextStroke: '10px rgba(20,0,30,0.8)', paintOrder: 'stroke fill',
        textShadow: `0 0 30px ${PINK}, 0 0 70px ${CYAN}`, transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})` }}>Kawaii Sound Studio</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, color: '#ffe3f4', marginTop: 10, WebkitTextStroke: '7px rgba(20,0,30,0.8)', paintOrder: 'stroke fill' }}>{sub}</div>
      <div style={{ fontFamily: FONT, fontSize: 32, color: '#ffd0ec', marginTop: 8, WebkitTextStroke: '6px rgba(20,0,30,0.8)', paintOrder: 'stroke fill' }}>{small}</div>
    </AbsoluteFill>
  );
};

export const Promo = () => {
  let at = 0;
  const seqs = [];
  seqs.push(
    <Sequence key="intro" from={at} durationInFrames={sec(INTRO)}>
      <Title sub="ブラウザの音を、かわいく自由に♪" small="Make any sound in your browser cute" audioFrom={1} dur={INTRO} />
    </Sequence>,
  );
  at += sec(INTRO);
  SCENES.forEach((s) => {
    seqs.push(<Sequence key={s.id} from={at} durationInFrames={sec(s.dur)}><Scene s={s} /></Sequence>);
    at += sec(s.dur);
  });
  seqs.push(
    <Sequence key="outro" from={at} durationInFrames={sec(OUTRO)}>
      <Title sub="Chrome 拡張機能" small="Chrome Extension  ·  mashiro3.com" audioFrom={60} dur={OUTRO} img='tachie.png' />
    </Sequence>,
  );
  return (
    <AbsoluteFill style={{ background: '#0d0a1c' }}>
      <Background />
      {seqs}
    </AbsoluteFill>
  );
};
