import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Globe2, Video, CheckCircle2 } from "lucide-react";
import "./book-consultation.css";

// Public Cal.com scheduling link for Biz3X consultations.
export const BOOKING_URL = "https://cal.com/biz3xofficial/30min";
const CAL_LINK = "biz3xofficial/30min";
const CAL_EMBED_SCRIPT = "https://app.cal.com/embed/embed.js";

// Official Cal.com embed loader: defines window.Cal and queues calls until embed.js loads.
function loadCal() {
  (function (C, A, L) {
    const p = function (a, ar) { a.q.push(ar); };
    const d = C.document;
    C.Cal = C.Cal || function () {
      const cal = C.Cal;
      const ar = arguments;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        const script = d.createElement("script");
        script.src = A;
        script.async = true;
        d.head.appendChild(script);
        cal.loaded = true;
      }
      if (ar[0] === L) {
        const api = function () { p(api, arguments); };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar);
          p(cal, ["initNamespace", namespace]);
        } else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, CAL_EMBED_SCRIPT, "init");
  return window.Cal;
}

export default function BookConsultation() {
  const [status, setStatus] = useState("loading"); // loading | ready | failed
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    document.title = "Book a Free Consultation | Biz3X";
    const container = document.getElementById("biz3x-cal-inline");
    if (!container) return undefined;
    container.innerHTML = "";

    const Cal = loadCal();
    Cal("init", "biz3x", { origin: "https://app.cal.com" });
    const ns = Cal.ns.biz3x;
    ns("inline", {
      elementOrSelector: "#biz3x-cal-inline",
      calLink: CAL_LINK,
      config: { layout: "month_view", theme: "light" }
    });
    ns("ui", {
      theme: "light",
      hideEventTypeDetails: false,
      layout: "month_view",
      cssVarsPerTheme: { light: { "cal-brand": "#7960ed" } }
    });
    ns("on", { action: "linkReady", callback: () => setStatus("ready") });
    ns("on", { action: "linkFailed", callback: () => setStatus("failed") });
    ns("on", { action: "bookingSuccessful", callback: () => setBooked(true) });
    ns("on", { action: "bookingSuccessfulV2", callback: () => setBooked(true) });

    // Treat the scheduler as loaded as soon as Cal.com inserts its iframe.
    const observer = new MutationObserver(() => {
      if (container.querySelector("iframe")) setStatus((current) => (current === "failed" ? current : "ready"));
    });
    observer.observe(container, { childList: true, subtree: true });

    // Only fall back to the direct link if nothing has appeared (ad blocker, strict privacy settings).
    const timeout = window.setTimeout(() => {
      if (!container.querySelector("iframe")) setStatus("failed");
    }, 20000);
    return () => {
      window.clearTimeout(timeout);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="book-page">
      <header className="book-header">
        <a className="brand" href="/" aria-label="Biz3X home">
          <span className="brand-mark"><span>B</span><i>3</i><b>X</b></span>
          <span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span>
        </a>
        <a className="book-back" href="/"><ArrowLeft size={16} /> Back to website</a>
      </header>

      <main className="book-layout">
        <section className="book-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> FREE CONSULTATION</div>
          <h1>Let's talk about<br /><span>your business.</span></h1>
          <p className="book-lede">Pick a time that suits you. In 30 minutes we'll learn how your business runs, where time is being lost, and whether Biz3X is the right partner to help. No obligation and no sales pressure.</p>

          <ul className="book-facts">
            <li><Clock3 size={18} /><span><b>30 minutes</b><small>Free, with no commitment</small></span></li>
            <li><Video size={18} /><span><b>Online video call</b><small>The meeting link is in your confirmation email</small></span></li>
            <li><Globe2 size={18} /><span><b>Your time zone</b><small>Times are shown in your local time, for the US, UK and beyond</small></span></li>
          </ul>

          <div className="book-agenda">
            <span>WHAT WE'LL COVER</span>
            <ol>
              <li>Your business and the work that takes up your time</li>
              <li>Where operations, marketing or your website could work better</li>
              <li>Practical next steps, and a tailored proposal if you'd like one</li>
            </ol>
          </div>

          <p className="book-alt">Prefer to write to us? <a href="/#contact">Send an enquiry</a> or email <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a>.</p>
        </section>

        <section className="book-scheduler" aria-label="Choose a consultation time">
          {booked && (
            <div className="book-confirmed" role="status">
              <CheckCircle2 size={20} />
              <span><b>You're booked.</b> Check your email for the confirmation and meeting link. We look forward to speaking with you.</span>
            </div>
          )}
          {status === "loading" && <div className="book-loading"><CalendarDays size={22} /> Loading available times…</div>}
          {status === "failed" && (
            <div className="book-fallback">
              <CalendarDays size={28} />
              <h2>The scheduler couldn't load here.</h2>
              <p>This can happen with some ad blockers or privacy settings. You can book on our scheduling page instead.</p>
              <a className="button button-primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open the booking page <ArrowUpRight size={17} /></a>
            </div>
          )}
          <div id="biz3x-cal-inline" className={status === "failed" ? "book-widget book-widget-hidden" : "book-widget"} />
        </section>
      </main>
    </div>
  );
}
