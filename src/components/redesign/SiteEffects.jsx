import React, { useEffect } from "react";

// Site-wide polish: scroll reveal for every page (including the older ones), a scroll progress bar,
// a header that tightens on scroll, and a soft light that follows the pointer on cards.
// Pure presentation. Visitors who prefer reduced motion get none of the movement.
const REVEAL = [
  ".rd-headcard", ".rd-step", ".rd-wk", ".rd-vals > div", ".rd-areas > div", ".rd-faq details", ".rd-cmp-scroll",
  ".pricing-package-col", ".pricing-onetime", ".pricing-hosting", ".pricing-custom", ".pricing-includes-box", ".pricing-ads", ".pricing-summary",
  ".about-hero-copy", ".about-hero-art", ".about-section-heading", ".about-pillar", ".about-step", ".about-value", ".about-fact", ".about-cta",
  ".rest-heading", ".rest-card", ".rest-step", ".rest-list-item", ".rest-why-grid > *", ".rest-photo", ".rest-enquiry",
  ".liq-heading", ".liq-card", ".liq-problem", ".liq-why-grid > *", ".liq-hero-photo", ".liq-form-section",
  ".service-detail-hero", ".service-detail-overview", ".service-deliverables", ".service-boundary", ".service-explorer-group", ".platform-group-card", ".service-custom-band",
  ".b3x-insights-hero", ".b3x-insights-card", ".b3x-insights-grid > *", ".b3x-article-hero", ".b3x-article-body", ".b3x-insights-cta", ".b3x-legal-page > *",
  ".fv-benefit", ".fv-pillar", ".fv-hero-copy", ".fv-final-cta", ".fv-enquiry-copy",
];
const GLOW = ".rd-step, .rd-wk, .rd-vals > div, .rd-areas > div, .pricing-package-col, .about-pillar, .about-value, .rest-card, .liq-card, .liq-problem, .b3x-insights-card, .fv-benefit, .fv-pillar, .service-explorer-group, .platform-group-card";

export default function SiteEffects({ path }) {
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const root = document.querySelector(".rd-shell");
    if (!root) return undefined;
    const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        el.classList.add("rd-fx-in");
        // After the entrance finishes, hand the element back to its own hover styles.
        setTimeout(() => el.classList.remove("rd-fx", "rd-fx-in"), 1100 + Number(el.style.getPropertyValue("--rd-i") || 0) * 90);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }) : null;
    const tag = () => {
      if (!io) return;
      const seen = new Map();
      root.querySelectorAll(REVEAL.join(",")).forEach((el) => {
        if (el.dataset.fx || el.classList.contains("rd-rv")) return; // rd-rv elements use the page's own reveal
        el.dataset.fx = "1";
        const parent = el.parentElement;
        const i = seen.get(parent) || 0;
        seen.set(parent, i + 1);
        el.style.setProperty("--rd-i", String(Math.min(i, 6)));
        el.classList.add("rd-fx");
        io.observe(el);
      });
    };
    tag();
    const mo = new MutationObserver(() => { clearTimeout(mo.t); mo.t = setTimeout(tag, 120); });
    mo.observe(root, { childList: true, subtree: true });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        root.style.setProperty("--rd-prog", max > 0 ? String(Math.min(1, h.scrollTop / max)) : "0");
        root.classList.toggle("rd-scrolled", h.scrollTop > 12);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onMove = (e) => {
      const card = e.target.closest && e.target.closest(GLOW);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
      card.classList.add("rd-glow");
    };
    root.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io && io.disconnect();
      mo.disconnect();
      clearTimeout(mo.t);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointermove", onMove);
      root.classList.remove("rd-scrolled");
    };
  }, [path]);
  return <div className="rd-progress" aria-hidden="true" />;
}
