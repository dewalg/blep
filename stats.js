// Counts visits with TelemetryDeck: the page, where the visitor came from, and taps on Install Blep. No cookies and nothing
// kept in the browser; TelemetryDeck tells visitors apart for one day only (privacy.html, "This website").
// Not in privacy.html: the app shows that page too.
//
// The site has its own app in TelemetryDeck, so its visitors are not counted as Blep's users. Empty: nothing is sent.
(() => {
  const appID = "";
  if (!appID) return;
  const isTestMode = String(["localhost", "127.0.0.1", ""].includes(location.hostname));
  const send = (type, more = {}) => fetch("https://nom.telemetrydeck.com/v3/w/", {  // docs.telemetrydeck.com/ingest/v3
    method: "POST", mode: "cors", keepalive: true, headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ appID, type, url: location.href, referrer: document.referrer, locale: navigator.language, isTestMode, ...more }),
  }).catch(() => {});
  window.blepStats = send;
  send("pageview");
  addEventListener("click", event => {
    const link = event.target.closest?.("[data-get]");
    if (link) send("Site.getTapped", { from: link.dataset.get });
  });
})();
