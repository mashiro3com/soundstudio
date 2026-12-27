// LINE Seed JP を、サイトで使う文字だけに絞る (fonts-src/ → src/styles/fonts/)
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const BASE = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~、。！？・「」（）♪←→～—·©±–";
const text = walk("src").filter((f) => /\.(astro|ts|css|md|json)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("");
const chars = [...new Set(BASE + text)].filter((c) => c.codePointAt(0) > 31).join("");
mkdirSync("src/styles/fonts", { recursive: true });
for (const w of ["Rg", "Bd"]) {
  const src = readFileSync(`fonts-src/LINESeedJP_OTF_${w}.woff2`);
  const out = await subsetFont(src, chars, { targetFormat: "woff2" });
  writeFileSync(`src/styles/fonts/LINESeedJP-${w}.woff2`, out);
  console.log(`LINE Seed JP ${w}: ${[...chars].length} glyphs -> ${(out.length / 1024) | 0}KB`);
}
