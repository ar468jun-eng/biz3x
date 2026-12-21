import React, { useEffect, useState } from "react";
import { CalendarCheck, MessageCircle, Mail, X } from "lucide-react";
import { whatsappHref, CONTACT_EMAIL } from "../lib/contact.js";
import { track } from "../lib/analytics.js";
import "./conversion.css";

const HIDDEN_PATHS = ["/checkout", "/payment-status", "/unsubscribe"];
const hiddenHere = () => {
  const p = window.location.pathname.replace(/\/+$/, "") || "/";
  return HIDDEN_PATHS.some((x) => p.startsWith(x));
};

// Opens the live chat. If the chat widget is unavailable (blocked, still loading or not
// configured for this domain), fall back to the hosted Tawk chat page in a new tab.
export function openChat(source = "button") {
  track("chat_open_request", { source });
  const api = window.Tawk_API;
  if (api && typeof api.maximize === "function") {
    try { api.maximize(); } catch { /* fall through to the fallback below */ }
    window.setTimeout(() => {
      let open = false;
      try { open = !!api.isChatMaximized?.(); } catch { /* ignore */ }
      if (!open) window.open("/chat", "_blank", "noopener");
    }, 1400);
    return;
  }
  window.open("/chat", "_blank", "noopener");
}

// Mobile only: a bottom bar with the three fastest ways to reach us. It appears after the
// visitor starts scrolling and steps aside while the contact form is on screen.
export function MobileCtaBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (hiddenHere()) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const form = document.getElementById("contact");
      if (!form) { setShow(false); return; }
      const r = form.getBoundingClientRect();
      const formOnScreen = r.top < window.innerHeight * 0.85 && r.bottom > 0;
      setShow(window.scrollY > 320 && !formOnScreen);
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const t = window.setTimeout(update, 1200);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); window.clearTimeout(t); if (raf) window.cancelAnimationFrame(raf); };
  }, []);
  if (hiddenHere()) return null;
  return (
    <nav className={show ? "b3x-mbar b3x-mbar-on" : "b3x-mbar"} aria-label="Quick contact" aria-hidden={!show}>
      <a className="b3x-mbar-main" href="#contact" tabIndex={show ? 0 : -1} data-cta="mobile-bar-book"><CalendarCheck size={18} /> Book a free call</a>
      <a className="b3x-mbar-ico b3x-wa" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat with Biz3X on WhatsApp" tabIndex={show ? 0 : -1}><MessageCircle size={20} /></a>
      <a className="b3x-mbar-ico" href={`mailto:${CONTACT_EMAIL}`} aria-label="Email Biz3X" tabIndex={show ? 0 : -1}><Mail size={20} /></a>
    </nav>
  );
}

// A small, dismissible "questions?" prompt that appears once per visit, after the visitor has
// had time to read. It never shows while the contact form is on screen.
export function ChatNudge() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (hiddenHere()) return undefined;
    let seen = false;
    try { seen = sessionStorage.getItem("b3x-nudge") === "1"; } catch { /* storage unavailable */ }
    if (seen) return undefined;
    const t = window.setTimeout(() => {
      const form = document.getElementById("contact");
      if (form) {
        const r = form.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return;
      }
      setShow(true);
      track("chat_nudge_shown");
      try { sessionStorage.setItem("b3x-nudge", "1"); } catch { /* ignore */ }
    }, 22000);
    return () => window.clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="b3x-nudge" role="dialog" aria-label="Chat with Biz3X">
      <button type="button" className="b3x-nudge-x" aria-label="Dismiss" onClick={() => setShow(false)}><X size={14} /></button>
      <b>Not sure where to start?</b>
      <span>Tell us what takes up your time and we'll point you to the right support.</span>
      <button type="button" className="b3x-nudge-go" onClick={() => { track("chat_nudge_click"); setShow(false); openChat("nudge"); }}>Chat with us</button>
    </div>
  );
}
