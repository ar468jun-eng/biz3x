import React from "react";
import { ArrowRight, BadgeCheck, Check, ClipboardList, Globe, ListChecks, MapPin, MessageSquareText, Scale, Search, Users } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import useReveal from "./useReveal.js";
import { aiVisibilityPrices } from "../PricingSection.jsx";
import AiSelfCheck from "./AiSelfCheck.jsx";
import { serviceTimelines } from "../ServiceDetail.jsx";

// Service 09: AI Visibility & GEO, at /services/ai-visibility-geo (approved mockup design, Dec 2026).
// Snapshot requests use the existing public enquiry form (public.enquiries + public-enquiry-notification),
// with the service preset to "AI Visibility Audit – free snapshot" by App.jsx on this route.
// Prices come from PricingSection.jsx (aiVisibilityPrices), the same list the pricing page shows.

export const AI_SNAPSHOT_SERVICE = "AI Visibility Audit – free snapshot";
export const CAL_LINK = "https://cal.com/biz3xofficial/30min";

export const aiVisibilityFaqs = [
  ["Can you guarantee ChatGPT will recommend my business?", "No. AI answers are controlled by the companies that run these tools, and they change from one question to the next and from week to week. We measure how often you're mentioned, improve the information AI tools rely on, and show you the before and after."],
  ["Which AI assistants do you check?", "ChatGPT, Gemini, Perplexity and Google AI Mode. We ask each one the kinds of questions your customers ask, several times, because a single answer can be misleading."],
  ["What do you need from me?", "Your business name, city, website and the competitors you care about. We don't need passwords for the audit. If you later approve fixes to your listings or website, we agree the access needed in writing first."],
  ["How is this different from local SEO?", "They overlap. AI assistants lean heavily on the same listings, reviews and website details that local search uses. The audit shows how that information is coming through in AI answers, and where it's missing or wrong."],
];

const covers = [
  [MessageSquareText, "AI Visibility Audit", "We ask ChatGPT, Gemini, Perplexity and Google AI Mode the questions your customers ask, several times each, and record whether you're named and what they say about you."],
  [Users, "AI Competitor Analysis", "The same questions, scored for up to three competitors, so you can see who gets named more often and which sources the AI relies on."],
  [Globe, "Website AI Readiness Audit", "A check of your listings, schema markup, sitemap, page speed, content structure and trust signals such as reviews and contact details."],
];

const reasons = [
  [MapPin, "Wrong details get repeated", "Old hours, a closed location or the wrong phone number can show up in AI answers."],
  [Scale, "Competitors get named first", "If they have stronger listings and reviews, AI tends to mention them more often."],
  [Search, "AI reads your listings", "Google Business Profile, Yelp and reviews feed many local AI answers."],
  [ListChecks, "Your website has to be clear", "Clear pages and structured data help AI understand what you offer."],
];

const receive = [
  ["Mention rate", "how often each AI assistant names you, as a percentage of runs"],
  ["Competitor comparison", "your mention rate next to theirs"],
  ["Source map", "the websites the AI cites for your type of business"],
  ["Accuracy check", "wrong hours, addresses or claims we found"],
  ["Readiness scorecard", "pass or fail on each website and listing check"],
  ["Fix list", "what to change, in priority order"],
];

const steps = [
  ["Tell us about your business", "and the competitors you care about."],
  ["We run the checks", "across the AI assistants, your listings and your website."],
  ["You get the report", "and a fix list, explained on a call."],
  ["Optional:", "we make the approved fixes and check again after 30–60 days."],
];

const sample = [
  ["ChatGPT", "Not mentioned", false],
  ["Gemini", "Mentioned", true],
  ["Perplexity", "Not mentioned", false],
  ["Google AI Mode", "Mentioned, wrong hours", false],
];

export default function AiVisibilityPage({ contactForm, onUseResults }) {
  useReveal();
  return (
    <div className="rd">
      <section className="rd-hero rd-ind-hero">
        <div className="rd-wrap">
          <p className="rd-lab">Service 09 · AI Visibility &amp; GEO</p>
          <h1 className="rd-ind-h1">When customers ask AI where to go, does it name you?</h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">People now ask ChatGPT, Gemini and Google's AI for the best place nearby. We check what these assistants say about your business and your competitors, fix the information they rely on, then check again.</p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Get a free AI visibility snapshot <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href={CAL_LINK} target="_blank" rel="noopener noreferrer">Book a 30-minute call</a>
            </div>
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <div className="rd-seo">
            <div className="rd-seo-left">
              <div className="rd-headcard rd-rv">
                <h2>AI is becoming the new “near me” search.</h2>
                <p className="rd-lede">More than half of US consumers used an AI tool to find or research a local business in the past 30 days, up from 9% a year earlier.</p>
                <p className="rd-fine">Source: SOCi 2026 Local Discovery Index</p>
              </div>
            </div>
            <aside className="rd-listing rd-rv" aria-label="Sample AI visibility snapshot, for illustration only">
              <span className="rd-listing-tag">Sample snapshot · illustration only</span>
              <div className="rd-listing-top"><div className="rd-listing-pin"><MessageSquareText size={22} /></div><div><b>“Best liquor store in downtown Austin that's open late?”</b><small>One customer-style question, asked in four AI assistants</small></div></div>
              <ul>
                {sample.map(([engine, result, ok]) => (
                  <li key={engine}>{ok ? <Check size={16} /> : <span aria-hidden="true" style={{ width: 16, display: "inline-block", textAlign: "center", color: "#B45309", fontWeight: 700 }}>!</span>}<span><b>{engine}:</b> {result}</span></li>
                ))}
              </ul>
              <p className="rd-fine" style={{ marginTop: 14 }}>Your report shows a mention rate across repeated runs, for you and your competitors.</p>
            </aside>
          </div>
          <div className="rd-needs" style={{ marginTop: 40, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
            {reasons.map(([Icon, title, text]) => (
              <div className="rd-need rd-need-static rd-rv" key={title}><Icon size={26} className="rd-need-ic" /><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="self-check">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Free AI visibility self-check</h2>
            <p className="rd-lede">Answer eight quick questions (about 2 minutes) about the information AI assistants rely on. You'll get a score and the three fixes to start with.</p>
          </div>
          <AiSelfCheck onUseResults={onUseResults} />
        </div>
      </section>

      <section className="rd-sec" id="what-the-audit-covers">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>What the AI Visibility Audit covers</h2>
            <p className="rd-lede">One report, three checks, written in plain English.</p>
          </div>
          <div className="rd-needs">
            {covers.map(([Icon, title, text]) => (
              <div className="rd-need rd-need-static rd-rv" key={title}><Icon size={26} className="rd-need-ic" /><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <div className="rd-seo">
            <div className="rd-seo-left">
              <div className="rd-headcard rd-rv"><h2>What you receive</h2></div>
              <ul className="rd-keep">
                {receive.map(([b, t]) => <li className="rd-rv" key={b}><ClipboardList size={18} /><span><strong>{b}:</strong> {t}</span></li>)}
              </ul>
            </div>
            <div className="rd-seo-left">
              <div className="rd-headcard rd-rv"><h2>How it works</h2></div>
              <ol className="rd-flow">
                {steps.map(([t, p], i) => <li className="rd-rv" key={t}><b>{i + 1}</b><span><strong>{t}</strong> {p}</span></li>)}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="rd-sec" id="ai-visibility-pricing">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Clear AI visibility pricing</h2>
            <p className="rd-lede">Start with a free snapshot, then choose a one-time audit, fixes, or monthly monitoring. Prices in US dollars. <a className="rd-ul rd-tealtx" href="/pricing#ai-visibility-pricing">See all pricing →</a></p>
          </div>
          <div className="rd-pricelist" style={{ marginTop: 32 }}>
            {aiVisibilityPrices.map(([label, price, unit]) => <div className="rd-priceitem rd-rv" key={label}><span>{label}</span><b>{price}{unit && <small> {unit}</small>}</b></div>)}
          </div>
          <div className="service-timeline rd-rv" style={{ maxWidth: 640 }}><h4>Typical timeline</h4><dl>{serviceTimelines["09"].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>Estimates only. Your proposal confirms the dates.</p></div>
          <p className="rd-fine rd-rv">Essential and Growth monthly packages include a lighter AI visibility check. Paid tools or platform fees, if any are needed, are agreed in advance.</p>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2><BadgeCheck size={26} style={{ verticalAlign: "-4px", marginRight: 8 }} />What we don't promise</h2>
            <p className="rd-lede">No one controls what ChatGPT or Google's AI says. Answers change from one question to the next and from week to week. We don't guarantee a ranking, a recommendation or more customers. We measure how often you're mentioned, improve the information AI tools rely on, and show you the before and after.</p>
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap rd-faqwrap">
          <div className="rd-headcard rd-rv">
            <h2>AI visibility questions, answered.</h2>
            <p className="rd-lede">Straight answers before you request a snapshot. <a className="rd-ul rd-tealtx" href="/faqs">See all FAQs →</a></p>
          </div>
          <div className="rd-faq rd-rv">{aiVisibilityFaqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-chips rd-ind-chips rd-rv">
            <b>Related:</b>
            <a href="/services/digital-marketing-seo">Digital marketing &amp; SEO</a>
            <a href="/web-development">Website design &amp; development</a>
            <a href="/industries/restaurants">Restaurants</a>
            <a href="/industries/liquor-stores">Liquor &amp; wine stores</a>
            <a href="/industries/salons">Salons</a>
            <a href="/pricing">Pricing</a>
          </div>
        </div>
      </section>

      <section className="rd-pcta rd-ind-cta">
        <div className="rd-wrap">
          <div>
            <h2>Start with a free snapshot.</h2>
            <p className="rd-ind-cta-p">We'll ask three AI assistants a few questions your customers might ask and show you what comes back, for you and one competitor. No obligation.</p>
          </div>
          <a className="rd-btn" href="#contact">Request my snapshot <ArrowRight size={18} /></a>
        </div>
      </section>

      <ConsultationSection
        form={contactForm}
        title="Request your free AI visibility snapshot."
        lede="Tell us your business, city and one competitor. We'll check what AI assistants say and send you the results. Prefer to talk first?"
        calLink={CAL_LINK}
      />
    </div>
  );
}
