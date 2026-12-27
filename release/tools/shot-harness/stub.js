// 拡張機能なしでパネルを撮影するための chrome.* モック (撮影専用。拡張機能には含まれない)
(() => {
  const q = new URLSearchParams(location.search);
  const lang = q.get("lang") === "en" ? "en" : "ja";
  const scene = q.get("scene") || "play";
  const now = Date.now();
  const samples = lang === "en"
    ? [["Sunny Day Mix", true], ["Pastel Night Drive", true], ["Cute Piano Medley", false], ["Lo-fi Study Beats", false], ["Starlight Chiptune", true]]
    : [["晴れの日のミックス", true], ["パステルナイトドライブ", true], ["かわいいピアノメドレー", false], ["ローファイ作業用BGM", false], ["スターライトチップチューン", true]];
  const songs = {};
  samples.forEach(([title, saved], i) => {
    songs["yt:demo" + i] = { title, url: "https://www.youtube.com/watch?v=demo" + i, ts: now - i * 9 * 60000, memo: "", snapshot: saved ? { transpose: 2, speed: 1.1 } : null };
  });
  const settings = {
    lang, theme: q.get("theme") || "light", onboardDone: scene !== "play",
    transpose: scene === "play" ? 2 : 0, keyOrig: scene === "play" ? 0 : -1, speed: scene === "play" ? 1.1 : 1,
    reverb: scene === "mix" ? 0.45 : 0, room: scene === "mix" ? "hall" : "room",
    eq: scene === "eq" ? [4, 3, 1, 0, 1, 3, 4] : [0, 0, 0, 0, 0, 0, 0],
    melty: scene === "play" ? 0.3 : 0, formant: scene === "play" ? 20 : 0,
  };
  const store = { "studio.settings": settings, "studio.songs": songs };
  const noop = { addListener() {} };
  const tab = { id: 1, active: true, url: "https://www.youtube.com/watch?v=demo0", title: samples[0][0], favIconUrl: "" };
  window.chrome = {
    storage: { local: { get: async () => JSON.parse(JSON.stringify(store)), set: async (o) => { Object.assign(store, o); } }, onChanged: noop },
    runtime: { getURL: (p) => "chrome-extension://x/" + p, lastError: undefined, onConnect: { addListener(cb) { window.__connect = cb; } } },
    windows: { getLastFocused: async () => ({ id: 1 }), onFocusChanged: noop },
    tabs: { query: async () => [tab], get: async () => tab, sendMessage: async () => {}, reload() {}, update: async () => {}, create: async () => {}, onActivated: noop, onUpdated: noop },
    sidePanel: { open: async () => {} }, action: { openPopup: async () => {} },
    i18n: { getMessage: () => "" },
  };
  // 動画ページの content script のふりをして接続する
  addEventListener("load", () => setTimeout(() => {
    const listeners = [];
    const port = { name: "studio", sender: { tab, frameId: 0 }, postMessage() {}, onMessage: { addListener: (f) => listeners.push(f) }, onDisconnect: noop };
    window.__connect(port);
    const dur = 214;
    const wave = Array.from({ length: dur * 2 }, (_, i) => Math.min(1, 0.25 + 0.55 * Math.abs(Math.sin(i / 7) * Math.cos(i / 23)) + 0.12 * Math.abs(Math.sin(i * 1.7))));
    const msg = { type: "hello", hasMedia: true, key: "yt:demo0", title: samples[0][0], url: tab.url, fx: true, t: 58, d: dur, playing: true, vol: 1, area: 1, loop: { on: false }, ctxState: "running", wave };
    listeners.forEach((f) => f(msg));
    // シーン別の操作
    const $ = (s) => document.querySelector(s);
    setTimeout(() => {
      if (scene === "library") $("#btnLib").click();
      if (scene === "mix") document.querySelector('[data-tab="mix"]').click();
      if (scene === "eq") $("#eqCard").click();
      document.body.dataset.ready = "1";
    }, 400);
  }, 200));
})();
