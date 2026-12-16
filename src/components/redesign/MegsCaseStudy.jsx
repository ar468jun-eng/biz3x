import React from "react";
import { ArrowRight, Clock3, FileText, Megaphone, Quote, Search, Store } from "lucide-react";
import useReveal from "./useReveal.js";

// Case study: Meg's Wine & Spirits, Knoxville, Tennessee.
// Facts supplied by the Biz3X founder (Dec 2026). Publish only with the client's permission.
const results = [
  [Clock3, "About 6 hours a week", "saved for the owner, who no longer handles the routine admin and posting"],
  [FileText, "About 400 invoices", "processed and entered by Biz3X"],
  [Search, "More visible on Google", "with Google Ads and social media managed by Biz3X"],
];

const services = [
  [Megaphone, "Social media", "Posts planned and published on the store's handles, with the owner's approval."],
  [Store, "Back-office support", "Everyday admin kept on track remotely."],
  [FileText, "Invoice processing", "Supplier invoices entered and organised."],
  [Search, "Google Ads", "Campaigns set up and managed. Ad spend paid directly to Google."],
];

export default function MegsCaseStudy() {
  useReveal();
  return (
    <div className="rd">
      <section className="rd-hero rd-ind-hero">
        <div className="rd-wrap">
          <p className="rd-lab">Case study · Liquor &amp; wine retail · Knoxville, Tennessee</p>
          <h1 className="rd-ind-h1">Meg's Wine &amp; Spirits: about 6 hours a week back for the owner.</h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">An independent wine and spirits store. Biz3X supports the business remotely with social media, back-office work, invoice processing and Google Ads, so the owner can spend more time in the store.</p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="/#contact">Talk to us about your store <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="/industries/liquor-stores">Support for liquor &amp; wine stores</a>
            </div>
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv"><h2>The results so far</h2><p className="rd-lede">Figures are approximate and reported by Biz3X from the work delivered.</p></div>
          <div className="rd-needs">
            {results.map(([Icon, big, text]) => (
              <div className="rd-need rd-need-static rd-rv" key={big}><Icon size={26} className="rd-need-ic" /><h3>{big}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv"><h2>What Biz3X handles</h2><p className="rd-lede">One remote partner across the store's marketing and paperwork, instead of separate providers for each task.</p></div>
          <div className="rd-needs" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {services.map(([Icon, title, text]) => (
              <div className="rd-need rd-need-static rd-rv" key={title}><Icon size={26} className="rd-need-ic" /><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <figure className="rd-rv" style={{ margin: 0, maxWidth: 820, background: "#0B1D3A", color: "#fff", borderRadius: 18, padding: "40px 44px" }}>
            <Quote size={32} style={{ color: "#F5821F" }} aria-hidden="true" />
            <blockquote style={{ margin: "14px 0 18px", fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(22px, 3vw, 30px)", lineHeight: 1.3 }}>“Biz3X delivers on time and has increased my visibility.”</blockquote>
            <figcaption style={{ color: "#CBD5E1" }}>Owner, Meg's Wine &amp; Spirits</figcaption>
          </figure>
        </div>
      </section>

      <section className="rd-pcta rd-ind-cta">
        <div className="rd-wrap">
          <div>
            <h2>Want the same kind of help for your store?</h2>
            <p className="rd-ind-cta-p">Tell us what takes up your time. The first consultation is free, and we agree scope and price before any work starts.</p>
          </div>
          <a className="rd-btn" href="/#contact">Schedule a consultation <ArrowRight size={18} /></a>
        </div>
      </section>
    </div>
  );
}
