import React from "react";
import { ArrowRight, Check, X } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import useReveal from "./useReveal.js";
import { websitePrices, hostingNotes } from "../PricingSection.jsx";
import { webDesign2027 as c } from "../../data/seoContent.js";

// Guide page for people researching 2027 web design. Copy lives in src/data/seoContent.js (shared with the
// build step) and prices come from the pricing page, so neither can drift.
export default function WebDesign2027Page({ contactForm }) {
  useReveal([]);
  return (
    <div className="rd">
      <section className="rd-hero rd-ind-hero">
        <div className="rd-wrap">
          <p className="rd-lab">2027 web design guide</p>
          <h1 className="rd-ind-h1">{c.h1}</h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">{c.intro}</p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Book a free consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="/web-development">See website packages</a>
            </div>
          </div>
        </div>
      </section>

      <section className="rd-sec" id="trends">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>6 web design trends for 2027 worth using</h2>
            <p className="rd-lede">Chosen for local businesses, where a visitor usually wants one thing: to call, book, order or find you.</p>
          </div>
          <div className="rd-needs">
            {c.trends.map(([title, text]) => <div className="rd-need rd-need-static rd-rv" key={title}><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="skip">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv"><h2>What to skip</h2></div>
          <ul className="rd-keep">{c.skip.map((t) => <li className="rd-rv" key={t}><X size={18} aria-hidden="true" /><span>{t}</span></li>)}</ul>
        </div>
      </section>

      <section className="rd-sec" id="cost">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>What a small business website costs in 2027</h2>
            <p className="rd-lede">These are Biz3X's published one-time build prices in US dollars. Your proposal confirms the exact scope before you commit.</p>
          </div>
          <div className="rd-pricelist">
            {websitePrices.map(([label, price]) => <div className="rd-priceitem rd-rv" key={label}><span>{label}</span><b>{price}</b></div>)}
            <div className="rd-priceitem rd-priceitem-host rd-rv"><span>Website hosting (required)</span><b>$49<small>/month</small></b></div>
          </div>
          <p className="rd-fine rd-rv">{hostingNotes[2]}</p>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="by-business">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Website design ideas by business type</h2>
            <p className="rd-lede">What customers look for first, and what to put at the top of the page.</p>
          </div>
          <div className="rd-needs">
            {c.industries.map(([title, href, text]) => <a className="rd-need rd-rv" href={href} key={title}><h3>{title}</h3><p>{text}</p></a>)}
          </div>
        </div>
      </section>

      <section className="rd-sec" id="checklist">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>2027 website checklist</h2>
            <p className="rd-lede">Open your site on your phone and go through this list. It takes about ten minutes.</p>
          </div>
          <ul className="rd-keep">{c.checklist.map((t) => <li className="rd-rv" key={t}><Check size={18} aria-hidden="true" /><span>{t}</span></li>)}</ul>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap rd-faqwrap">
          <div className="rd-headcard rd-rv"><h2>2027 web design questions</h2></div>
          <div className="rd-faq rd-rv">{c.faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <div className="rd-chips rd-ind-chips rd-rv">
            <b>Related:</b>
            <a href="/web-development">Small business website design packages</a>
            <a href="/services/digital-marketing-seo">Digital marketing &amp; SEO</a>
            <a href="/services/virtual-assistant-back-office-support">Virtual assistant services</a>
            <a href="/pricing">Pricing</a>
          </div>
        </div>
      </section>

      <ConsultationSection form={contactForm} />
    </div>
  );
}
