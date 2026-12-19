import React from "react";

const PHONE = "918977944703";
const MESSAGE = "Hi Biz3X! I'd like to know more about your services.";

export default function WhatsAppButton() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/checkout") || path.startsWith("/payment-status") || path.startsWith("/unsubscribe")) return null;

  const href = `https://wa.me/${PHONE}?text=${encodeURIComponent(MESSAGE)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Biz3X on WhatsApp"
      title="Chat with Biz3X"
      className="biz3x-whatsapp-float"
      style={{
        position: "fixed", right: "16px", bottom: "96px", zIndex: 10000,
        width: "58px", height: "58px", borderRadius: "50%",
        display: "grid", placeItems: "center", background: "#25D366",
        color: "#fff", boxShadow: "0 8px 26px rgba(0,0,0,.28)",
        textDecoration: "none", fontSize: "30px", lineHeight: 1
      }}
    >
      <svg viewBox="0 0 32 32" width="31" height="31" fill="currentColor" aria-hidden="true">
        <path d="M16.04 3C8.87 3 3.04 8.82 3.04 15.99c0 2.29.6 4.53 1.74 6.51L3 29l6.66-1.75a12.96 12.96 0 0 0 6.38 1.67h.01c7.16 0 13-5.83 13-13S23.21 3 16.04 3Zm0 23.73h-.01a10.8 10.8 0 0 1-5.5-1.51l-.39-.23-3.95 1.04 1.05-3.85-.25-.4a10.75 10.75 0 1 1 9.05 4.95Zm5.9-8.06c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.73.16-.21.32-.84 1.05-1.03 1.27-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.57-.08-.16-.73-1.75-1-2.39-.26-.62-.53-.54-.73-.55h-.62c-.21 0-.57.08-.86.4-.3.32-1.13 1.1-1.13 2.68s1.16 3.11 1.32 3.33c.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.54.27-.75.27-1.4.19-1.54-.08-.14-.29-.22-.62-.38Z"/>
      </svg>
    </a>
  );
}
