// モード: mini=true → ツールバー直下のポップアップ / false → サイドパネル
function mode(s) {
  const mini = !!(s && s.mini);
  chrome.action.setPopup({ popup: mini ? "sidepanel.html?mini=1" : "" });
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: !mini }).catch(() => {});
}
function badge(s) {
  const t = s && s.power !== false ? Math.round(s.transpose || 0) : 0;
  chrome.action.setBadgeText({ text: t ? (t > 0 ? "+" + t : String(t)) : "" });
  chrome.action.setBadgeBackgroundColor({ color: "#d6307f" });
  chrome.action.setBadgeTextColor?.({ color: "#ffffff" });
}
const init = () => chrome.storage.local.get("studio.settings").then((r) => { const s = r["studio.settings"]; mode(s); badge(s); });
chrome.runtime.onInstalled.addListener(init);
chrome.runtime.onStartup.addListener(init);
chrome.storage.onChanged.addListener((ch) => { const s = ch["studio.settings"]?.newValue; if (s) { mode(s); badge(s); } });
init();

// サイドパネル → コンパクト表示: パネルが閉じ終わってからポップアップを開く
chrome.runtime.onMessage.addListener((m) => {
  if (m && m.type === "open-popup-later") setTimeout(() => chrome.action.openPopup().catch(() => {}), Math.max(0, Math.min(2000, m.delay || 400)));
});
