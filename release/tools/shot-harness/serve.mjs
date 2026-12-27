// dev/ を配信し、sidepanel.html にモックを差し込む。  node serve.mjs [port]
import http from "node:http"; import { readFileSync, existsSync } from "node:fs"; import { join, extname, dirname } from "node:path"; import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)); const dev = join(here, "..", "..", "..", "dev");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };
http.createServer((req, res) => {
  const p = new URL(req.url, "http://x").pathname;
  if (p === "/stub.js") { res.writeHead(200, { "content-type": types[".js"] }); return res.end(readFileSync(join(here, "stub.js"))); }
  if (p === "/frame.html") { const u = new URL(req.url, "http://x").searchParams; const w = u.get("w") || 417, h = u.get("h") || 724; res.writeHead(200, { "content-type": types[".html"] }); return res.end(`<!doctype html><body style="margin:0;background:#fff"><iframe src="/sidepanel.html${u.get("qs") || ""}" style="border:0;width:${w}px;height:${h}px;display:block"></iframe>`); }
  const f = join(dev, p === "/" ? "sidepanel.html" : p);
  if (!f.startsWith(dev) || !existsSync(f)) { res.writeHead(404); return res.end(); }
  let body = readFileSync(f);
  if (p === "/sidepanel.html") body = Buffer.from(body.toString("utf8").replace('<script src="sidepanel.js"', '<script src="/stub.js"></script>\n  <script src="sidepanel.js"'));
  res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); res.end(body);
}).listen(Number(process.argv[2] || 4401), () => console.log("harness up"));
