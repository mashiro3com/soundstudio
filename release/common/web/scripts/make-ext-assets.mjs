// ポップちゃんで、拡張機能とストア用の画像を作る (bun scripts/make-ext-assets.mjs)
//   dev/assets/chibi.png, avatar.png / dev/icons/icon{16,32,48,128}.png
//   release/common/icon-128.png, promo-tile-440x280.png
import sharp from "sharp";
const dev = "../../../dev", common = "..";
const trim = (f) => sharp(f).trim({ threshold: 8 }).toBuffer();
const tachie = await trim("art-src/chibi_popchan-tachie.png");
const sit = await trim("art-src/chibi_popchan.png");

await sharp(sit).resize({ height: 600 }).png().toFile(`${dev}/assets/chibi.png`);

const S = 512;
const circle = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><circle cx="256" cy="256" r="256" fill="#fff"/></svg>`);
// 背景なし: アプリ内のアバターと同じ、丸く切り抜いた顔
const icon = await sharp("art-src/chibi_popchan.png").extract({ left: 160, top: 60, width: 900, height: 900 }).resize(S, S).composite([{ input: circle, blend: "dest-in" }]).png().toBuffer();
for (const s of [16, 32, 48, 128]) await sharp(icon).resize(s, s).toFile(`${dev}/icons/icon${s}.png`);
await sharp(icon).resize(128, 128).toFile(`${common}/icon-128.png`);
// パネル左上の丸アバター: 顔だけを丸く
const av = await sharp("art-src/chibi_popchan.png").extract({ left: 160, top: 60, width: 900, height: 900 }).resize(128, 128).png().toBuffer();
await sharp(av).toFile(`${dev}/assets/avatar.png`);

// プロモタイル 440x280
const W = 440, H = 280;
const ch = await sharp(tachie).resize({ height: 262 }).png().toBuffer();
const m = await sharp(ch).metadata();
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#1b1448"/>
<text x="28" y="108" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="35" fill="#f6f1ff">Kawaii</text>
<text x="28" y="150" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="35" fill="#f6f1ff">Sound Studio</text>
<text x="30" y="182" font-family="Yu Gothic UI, Meiryo, Segoe UI, sans-serif" font-weight="700" font-size="15" fill="#8fe3ff">Chrome extension</text></svg>`);
await sharp(svg).composite([{ input: ch, left: W - m.width - 14, top: H - m.height }]).png().toFile(`${common}/promo-tile-440x280.png`);
console.log("ext assets ok");

// マーキー プロモーション タイル 1400x560
{
  const W = 1400, H = 560;
  const ch = await sharp(tachie).resize({ height: 540 }).png().toBuffer();
  const m = await sharp(ch).metadata();
  const f = "Yu Gothic UI, Meiryo, Segoe UI, sans-serif";
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#1b1448"/>
<text x="96" y="236" font-family="${f}" font-weight="700" font-size="104" fill="#f6f1ff">Kawaii</text>
<text x="96" y="344" font-family="${f}" font-weight="700" font-size="104" fill="#f6f1ff">Sound Studio</text>
<text x="100" y="412" font-family="${f}" font-weight="700" font-size="36" fill="#8fe3ff">ブラウザの音を、かわいく自由に♪</text>
<text x="100" y="462" font-family="${f}" font-size="26" fill="#c9bfff">Chrome extension</text></svg>`);
  await sharp(svg).composite([{ input: ch, left: W - m.width - 120, top: H - m.height - 10 }]).png().toFile(`${common}/marquee-1400x560.png`);
}
console.log("marquee ok");
