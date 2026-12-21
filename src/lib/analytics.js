// Lightweight, consent-friendly analytics. Every provider is optional: it only loads
// when its ID is set as a Cloudflare Pages environment variable (build time).
//   VITE_GA_MEASUREMENT_ID  e.g. G-XXXXXXXXXX
//   VITE_META_PIXEL_ID      e.g. 123456789012345
//   VITE_CLARITY_ID         e.g. abcd1234ef
// Without any IDs, track() is a safe no-op, so the site never breaks.

const env = (typeof import.meta !== "undefined" && import.meta.env) || {};
const GA_ID = env.VITE_GA_MEASUREMENT_ID || "";
const PIXEL_ID = env.VITE_META_PIXEL_ID || "";
const CLARITY_ID = env.VITE_CLARITY_ID || "";

let started = false;

function loadScript(src) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function initAnalytics() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.dataLayer = window.dataLayer || [];

  if (GA_ID && /^G-[A-Z0-9]+$/i.test(GA_ID)) {
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
  }

  if (PIXEL_ID && /^\d+$/.test(PIXEL_ID)) {
    /* eslint-disable */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
  }

  if (CLARITY_ID && /^[a-z0-9]+$/i.test(CLARITY_ID)) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    loadScript(`https://www.clarity.ms/tag/${CLARITY_ID}`);
  }
}

// Meta standard events for the few that matter for ads optimisation.
const META_EVENT = { generate_lead: "Lead", whatsapp_click: "Contact", email_click: "Contact", chat_start: "Contact", calendar_click: "Schedule" };

export function track(name, params = {}) {
  if (typeof window === "undefined") return;
  const payload = { page_path: window.location.pathname, ...params };
  try { if (typeof window.gtag === "function") window.gtag("event", name, payload); } catch { /* never block the UI */ }
  try { if (typeof window.fbq === "function" && META_EVENT[name]) window.fbq("track", META_EVENT[name], params); } catch { /* ignore */ }
  try { if (typeof window.clarity === "function") window.clarity("event", name); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent("biz3x:track", { detail: { name, ...payload } })); } catch { /* ignore */ }
}

function sectionOf(el) {
  const sec = el.closest("section, header, footer, nav");
  return sec ? (sec.id || sec.className.toString().split(" ")[0] || sec.tagName.toLowerCase()) : "page";
}

// One delegated listener tracks every CTA, WhatsApp, email, phone and calendar click on the site,
// including links added later. Each link reports its own text and where on the page it sits.
export function trackClicks() {
  if (typeof document === "undefined") return;
  document.addEventListener("click", (event) => {
    const a = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    const label = (a.getAttribute("data-cta") || a.getAttribute("aria-label") || a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);
    const where = sectionOf(a);
    if (href.includes("wa.me/")) track("whatsapp_click", { label, where });
    else if (href.startsWith("mailto:")) track("email_click", { label, where });
    else if (href.startsWith("tel:")) track("phone_click", { label, where });
    else if (href.includes("cal.com/")) track("calendar_click", { label, where });
    else if (href === "#contact" || href.endsWith("/#contact")) track("cta_click", { label, where });
  }, true);
}

// Chat (Tawk.to) events. Tawk calls these callbacks; we only set them if the page hasn't.
export function trackChat() {
  if (typeof window === "undefined") return;
  const api = (window.Tawk_API = window.Tawk_API || {});
  const wrap = (key, name) => {
    const prev = api[key];
    api[key] = function () { track(name); if (typeof prev === "function") return prev.apply(this, arguments); };
  };
  wrap("onChatMaximized", "chat_open");
  wrap("onChatStarted", "chat_start");
  wrap("onPrechatSubmit", "chat_start");
  wrap("onOfflineSubmit", "chat_offline_message");
}
