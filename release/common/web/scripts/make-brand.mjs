// art-src/ のポップちゃんから、サイト用の画像を作る (bun scripts/make-brand.mjs)
//   src/assets/hero-character.png, mascot.png / public/icon.png, favicon.png, favicon.ico, apple-touch-icon.png, og.png
import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";

mkdirSync("src/assets", { recursive: true });
const trim = (f) => sharp(f).trim({ threshold: 8 });

// ヒーロー用(立ち絵)とマスコット(座り)を余白なしで書き出す
const tachie = await trim("art-src/chibi_popchan-tachie.png").toBuffer();
const sit = await trim("art-src/chibi_popchan.png").toBuffer();
await sharp(tachie).resize({ height: 1200, withoutEnlargement: true }).png().toFile("src/assets/hero-character.png");
await sharp(sit).resize({ height: 1000, withoutEnlargement: true }).png().toFile("src/assets/mascot.png");

// アイコン: 座りポーズの顔まわりを、丸角の濃い紫の地に置く
const full = sharp("art-src/chibi_popchan.png");
const S = 512;
const circle = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><circle cx="256" cy="256" r="256" fill="#fff"/></svg>`);
// 背景なし: アプリ内のアバターと同じ、丸く切り抜いた顔
const icon = await sharp("art-src/chibi_popchan.png").extract({ left: 160, top: 60, width: 900, height: 900 }).resize(S, S).composite([{ input: circle, blend: "dest-in" }]).png().toBuffer();
await sharp(icon).toFile("public/icon.png");
await sharp(icon).resize(180, 180).toFile("public/apple-touch-icon.png");
await sharp(icon).resize(48, 48).toFile("public/favicon.png");

// favicon.ico (PNG 埋め込み 16/32/48)
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(icon).resize(s, s).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let off = head.length;
sizes.forEach((s, i) => {
  const o = 6 + i * 16;
  head[o] = s; head[o + 1] = s; head[o + 2] = 0; head[o + 3] = 0;
  head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(pngs[i].length, o + 8); head.writeUInt32LE(off, o + 12);
  off += pngs[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([head, ...pngs]));

// OG 画像 1200x630: 濃い地 + ポップちゃん + タイトル
const W = 1200, H = 630;
const ch = await sharp(tachie).resize({ height: 600 }).png().toBuffer();
const chm = await sharp(ch).metadata();
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#1b1448"/>
<text x="72" y="270" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="84" fill="#f6f1ff">Kawaii</text>
<text x="72" y="364" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="84" fill="#f6f1ff">Sound Studio</text>
<text x="76" y="430" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#8fe3ff">Chrome extension</text>
</svg>`);
await sharp(svg).composite([{ input: ch, left: W - chm.width - 60, top: H - chm.height }]).png().toFile("public/og.png");
console.log("brand assets ok");
