import React, { useEffect, useState } from "react";

const CONSENT_KEY = "biz3x-cookie-consent-v1";

function loadChat() {
  if (document.getElementById("biz3x-tawk-script")) return;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  window.Tawk_API.customStyle = {
    visibility: {
      desktop: { position: "br", xOffset: 16, yOffset: 16 },
      mobile: { position: "br", xOffset: 10, yOffset: 10 }
    }
  };
  const script = document.createElement("script");
  script.id = "biz3x-tawk-script";
  script.async = true;
  script.src = "https://embed.tawk.to/6b1b4883d2407843c541ba95/1k9h96gtt";
  script.charset = "UTF-8";
  script.setAttribute("crossorigin", "*");
  document.body.appendChild(script);
}

export default function CookieConsent() {
  const [choice, setChoice] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (saved === "all") {
        setChoice("all");
        loadChat();
      } else if (saved === "necessary") {
        setChoice("necessary");
      } else {
        setShowBanner(true);
      }
    } catch {
      setShowBanner(true);
    }
  }, []);

  const save = (value) => {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch { /* Consent remains session-only if storage is unavailable. */ }
    setChoice(value);
    setShowBanner(false);
    if (value === "all") loadChat();
    if (value === "necessary") {
      const script = document.getElementById("biz3x-tawk-script");
      script?.remove();
      if (window.Tawk_API?.hideWidget) window.Tawk_API.hideWidget();
    }
  };

  return (
    <>
      {showBanner && (
        <section role="dialog" aria-label="Cookie preferences" aria-modal="false" className="b3x-cookie-banner">
          <div className="b3x-cookie-copy">
            <strong>Your privacy matters</strong>
            <p>Biz3X uses essential storage to run this website. With your permission, we also load Tawk.to live chat, which may use cookies or similar technologies. You can accept or reject optional chat cookies.</p>
            <a href="/privacy">Read our privacy policy</a>
          </div>
          <div className="b3x-cookie-actions">
            <button type="button" onClick={() => save("necessary")}>Reject optional</button>
            <button type="button" onClick={() => save("all")}>Accept all</button>
          </div>
        </section>
      )}
      {!showBanner && (
        <button type="button" className="b3x-cookie-settings" onClick={() => setShowBanner(true)} aria-label="Open cookie preferences">
          Cookie settings{choice === "necessary" ? " · Optional off" : ""}
        </button>
      )}
      <style>{`
        .b3x-cookie-banner{position:fixed;z-index:9998;left:18px;right:18px;bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:22px;max-width:1040px;margin:0 auto;padding:18px 20px;border:1px solid rgba(255,255,255,.18);border-radius:18px;background:#101c2b;color:#f7f9fc;box-shadow:0 18px 60px rgba(0,0,0,.32);font-family:Inter,Arial,sans-serif}
        .b3x-cookie-copy{max-width:690px}.b3x-cookie-copy strong{font-size:16px}.b3x-cookie-copy p{margin:6px 0;font-size:13px;line-height:1.55;color:#d0d9e4}.b3x-cookie-copy a{font-size:12px;color:#b9f36b}
        .b3x-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0}.b3x-cookie-actions button,.b3x-cookie-settings{border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:10px 14px;background:transparent;color:#fff;font:600 12px Inter,Arial,sans-serif;cursor:pointer}.b3x-cookie-actions button:last-child{background:#b9f36b;color:#101326;border-color:#b9f36b}
        .b3x-cookie-settings{position:fixed;z-index:9997;bottom:12px;left:12px;background:#101c2b;color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18)}
        @media(max-width:650px){.b3x-cookie-banner{left:10px;right:10px;bottom:10px;display:block;padding:16px}.b3x-cookie-actions{margin-top:12px}.b3x-cookie-actions button{flex:1}.b3x-cookie-settings{bottom:8px;left:8px}}
      `}</style>
    </>
  );
}
