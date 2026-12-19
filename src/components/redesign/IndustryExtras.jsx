import React from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import useReveal from "./useReveal.js";
import { industryExtras, proofWork } from "../../data/industryExtras.js";
import "./industry-extras.css";

// "Sound familiar?" pain points for one industry. Rendered near the top of an industry page.
export function IndustryPains({ slug }) {
  const data = industryExtras[slug];
  useReveal([slug]);
  if (!data?.pains) return null;
  return (
    <div className="rd">
      <section className="rd-sec rd-ix-pains" aria-labelledby={`ix-pains-${slug}`}>
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2 id={`ix-pains-${slug}`}>Sound familiar?</h2>
            <p className="rd-lede">The work that keeps a {data.label} business visible and organized rarely fits between customers. These are the jobs owners tell us slip first.</p>
          </div>
          <div className="rd-needs">
            {data.pains.map(([title, text]) => (
              <div className="rd-need rd-need-static rd-ix-pain rd-rv" key={title}>
                <AlertCircle size={22} className="rd-need-ic" aria-hidden="true" />
                <h3>{title}</h3><p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// Real Biz3X work (confirmed facts only) and industry FAQs, with a consultation CTA.
// `ctaHref` points at the consultation form on the page the visitor is on.
export default function IndustryExtras({ slug, ctaHref = "#contact", onCta }) {
  const data = industryExtras[slug];
  useReveal([slug]);
  if (!data) return null;
  const ctaProps = onCta ? { href: ctaHref, onClick: (e) => { e.preventDefault(); onCta(); } } : { href: ctaHref };
  return (
    <div className="rd">
      <section className="rd-sec rd-soft rd-ix-proof" id="our-work" aria-labelledby={`ix-work-${slug}`}>
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2 id={`ix-work-${slug}`}>Work Biz3X is doing right now</h2>
            <p className="rd-lede">Businesses already hand this work to Biz3X. Here is exactly what we do for them, with no inflated claims.</p>
          </div>
          <div className="rd-works rd-ix-works">
            {proofWork.map((w) => (
              <div className="rd-wk rd-ix-wk rd-rv rd-lift" key={w.name}>
                <small>{w.tag}</small>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                <ul className="rd-ix-svcs" aria-label="Services">{w.services.map((x) => <li key={x}>{x}</li>)}</ul>
                {w.stat && <div className="rd-ix-stat"><b>{w.stat}</b><span>{w.statLabel}</span></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec" id="industry-faq" aria-labelledby={`ix-faq-${slug}`}>
        <div className="rd-wrap rd-faqwrap">
          <div className="rd-headcard rd-rv">
            <h2 id={`ix-faq-${slug}`}>Questions {data.label} owners ask us</h2>
            <p className="rd-lede">Straight answers before you book a call. <a className="rd-ul rd-tealtx" href="/faqs">See all FAQs →</a></p>
            <p className="rd-ix-cta"><a className="rd-btn" {...ctaProps}>Book a free consultation <ArrowRight size={18} /></a></p>
          </div>
          <div className="rd-faq rd-rv">
            {data.faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </div>
  );
}
