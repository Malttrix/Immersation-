/** First-party, cookieless events. Never pass emails, names, answers or free text here. */
export type SiteEvent = "page_view" | "essay_open" | "essay_read" | "book_card_click" | "product_view" | "sample_open" | "checkout_start" | "newsletter_signup" | "support_view" | "cta_click";

const optedOut = () => {
  const n = navigator as any;
  return n.globalPrivacyControl === true || n.doNotTrack === "1";
};

export function track(name: SiteEvent, detail: { item?: string; source?: string } = {}) {
  try {
    if (optedOut() || location.pathname.startsWith("/admin")) return;
    const width = window.innerWidth;
    const body = JSON.stringify({
      name, path: location.pathname, ...detail,
      viewport: width < 640 ? "mobile" : width < 1024 ? "tablet" : "desktop",
      lang: document.documentElement.lang.startsWith("zh") ? "zh" : "en",
    });
    void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true, credentials: "omit" }).catch(() => {});
  } catch { /* measurement must never break a page */ }
}
