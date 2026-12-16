import React, { useEffect } from "react";
import { ArrowRight, Check, Clock3, Globe2, Mail } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import ServicesFan from "./ServicesFan.jsx";
import useReveal from "./useReveal.js";

const areas = [
  ["Back-office support", "Invoices, product data, inbox, vendor follow-ups and reports, handled carefully so you get your evenings back."],
  ["Digital marketing", "Social media, Google Business Profile and local search, so nearby customers can find you and choose you."],
  ["Websites & software", "Websites built around how your business works, from a one-page site to an online store."],
  ["E-commerce & platforms", "Your products, menus and listings kept accurate across online stores, marketplaces and delivery apps."],
];

const steps = [
  ["Step one", "Tell us what you need", "Share your goals, workload and timeline on a free call. We learn how your business runs and where your time goes."],
  ["Step two", "Get a clear proposal", "Deliverables, pricing and terms in writing. Approve it and pay securely through a custom payment link."],
  ["Step three", "We get to work", "Onboarding, delivery against the agreed scope, and regular check-ins as your needs change."],
];

const industries = [
  ["Restaurants & cafés", "/industries/restaurants"],
  ["Liquor & wine stores", "/industries/liquor-stores"],
  ["Convenience stores", "/industries/convenience-stores"],
  ["Grocery", "/industries/grocery"],
  ["Salons", "/industries/salons"],
];

const ways = [
  ["Monthly", "Support package", "Ongoing social media, local search and website upkeep, with published monthly prices.", "/pricing", "See packages"],
  ["One-time", "Website project", "A new website or a redesign, with monthly hosting. Prices are listed on the pricing page.", "/pricing", "See website pricing"],
  ["Custom", "Tell us what you need", "Something else on your plate? We'll agree the scope and price with you before any work begins.", "#contact", "Schedule a consultation"],
];

const fixes = [
  ["Not showing up on Google?", "We work on your local SEO, Google Business Profile and site content so more nearby customers can find you."],
  ["No time to post on social media?", "We plan, create and publish your posts on your handles, with your approval."],
  ["Want customers from ads?", "We set up and run your Google and Meta (Facebook and Instagram) ads. Ad spend is paid directly to the platforms."],
  ["Don't have a website yet?", "We design and build one for you: clear, mobile-friendly and ready for enquiries."],
  ["Website looks outdated?", "We redesign it so it looks professional and is easier for customers to use."],
  ["Drowning in admin and invoices?", "We handle invoice entry, product data and everyday back-office work."],
];

const doSteps = [
  "Tell us what takes up your time on a free call.",
  "Get a clear proposal with deliverables, pricing and terms in writing.",
  "We do the agreed work, using the access you authorise.",
  "We report back, and adjust as your needs change.",
];

const monthTasks = [
  "Google Business Profile and listings kept current",
  "Social posts planned, approved by you and published",
  "Ad campaigns managed, if you add Ads Management",
  "Website updates and fixes as agreed",
  "Invoices and product data organised for your review",
  "A monthly report on what was done",
];

const doCards = [
  ["Get found on Google", "Local SEO, Google Business Profile and listings, so nearby customers can find you.", "/services/digital-marketing-seo"],
  ["Social media posting", "Content planned with you and published on your handles.", "/services/digital-marketing-seo"],
  ["Google & Meta ads", "Campaign setup and management as an add-on. Ad spend is separate.", "/services/digital-marketing-seo"],
  ["New websites", "A responsive website or online store built around how you work.", "/web-development"],
  ["Website redesign", "Refresh an outdated site so it looks professional and works on every screen.", "/web-development"],
  ["Back-office support", "Invoice entry, product data, listings and everyday admin kept on track.", "/services/invoice-processing-accounts-administration"],
];

const work = [
  ["Knoxville, Tennessee", "Meg's Wine & Spirits", "Social media, back-office support, invoice processing and Google Ads for a wine and spirits store. About 6 hours a week saved for the owner.", "/case-studies/megs-wine-and-spirits"],
  ["Website development", "Vasati Group", "A business website designed, built and run by Biz3X."],
  ["Product design", "Business & Wages", "A digital product for business and workforce management."],
];

// Scrolling banner under the hero (moves left to right; static for reduced motion).
const stripItems = ["Remote support for small businesses, worldwide", "Websites", "Marketing", "Online stores", "Back office", "AI visibility"];

const values = [
  ["Reliable by design", "Clear scope and prices agreed before any work starts."],
  ["Open by nature", "Honest updates, and we tell you when something isn't a fit."],
  ["Connected thinking", "Your operations and your online presence handled together."],
];


const compareCols = ["Hiring someone", "Marketing agency", "Do-it-yourself apps", "Biz3X"];
const compareRows = [
  ["Does the work for you", "Yes, once you train and manage them", "Marketing only", "No, you do it", "Yes"],
  ["Back-office admin (invoices, product data, listings)", "Depends on the person", "Usually not", "No", "Yes"],
  ["Social media, Google profile and website", "Depends on the person", "Yes", "Tools only", "Yes"],
  ["One point of contact for all of it", "Yes", "For marketing", "No", "Yes"],
  ["Cost to you", "Salary, taxes and training", "Monthly retainer", "Subscriptions plus your time", "Published monthly packages"],
];

const homeFaqs = [
  ["How much does it cost?", <>Our monthly support packages, website prices and add-ons are all listed upfront on our <a href="/pricing">pricing page</a>. Every proposal confirms the exact scope and price before you commit.</>],
  ["How long do I need to commit for?", "For ongoing monthly services we recommend an initial six-month engagement, so the work has time to show progress. Your exact duration and terms are confirmed in your proposal and agreement. Project-based work follows its own agreed terms."],
  ["Who pays for advertising?", "Ads Management is an optional add-on. Advertising spend is not included: you pay Google, Meta or the advertising platform directly, and you approve the budget before any campaign launches or a budget increases."],
  ["Do you provide accounting or tax services?", "No. Our accounting administration is limited to structured record entry and organisation. It is not licensed public accounting, auditing, legal advice or tax advice."],
  ["Do you guarantee results?", "No. We don't promise guaranteed leads, sales or search rankings. We commit to the agreed work, delivered carefully, with regular reporting so you can see what was done."],
  ["What happens after I schedule a consultation?", "We listen and learn how your business works. Then we send a proposal with deliverables, pricing and terms. Once you approve, we send an invoice and secure payment link, confirm access and responsibilities, and start work."],
];

export default function RedesignHome({ contactForm }) {
  useReveal();

  // Deep links (/#services etc.) are scrolled by App.jsx once the page has loaded.

  return (
    <>
    <div className="rd">
      <section className="rd-hero" id="home">
        <div className="rd-wrap">
          <p className="rd-lab">Business operations &amp; digital growth partner</p>
          <h1>
            <span className="rd-ln"><span>More than an agency.</span></span>
            <span className="rd-ln"><span className="rd-teal">A partner in your business growth.</span></span>
          </h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">
              We take time to understand your business, your challenges and your goals, then give you the right support to move forward: website design and development, digital marketing, online store management and back-office support, under one roof.
              <b>You focus on running your business. We'll help you manage, strengthen and grow it.</b>
            </p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="#what-we-do">See what we do</a>
            </div>
          </div>
        </div>
      </section>
      <div className="rd-strip rd-marquee" aria-label="Remote support for small businesses, worldwide: websites, marketing, online stores, back office, AI visibility">
        <div className="rd-marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="rd-marquee-set" key={copy}>
              {stripItems.map((item, i) => <span key={i} className={i === 0 ? "rd-marquee-lead" : undefined}>{item}</span>)}
              {stripItems.map((item, i) => <span key={`b${i}`} className={i === 0 ? "rd-marquee-lead" : undefined}>{item}</span>)}
            </div>
          ))}
        </div>
      </div>

      <section className="rd-sec" id="what-we-do">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>What we do</h2>
            <p className="rd-lede">We take on the recurring work behind your business, so you can get on with running it. Here is what that looks like in practice.</p>
          </div>
          <div className="rd-seo">
            <div className="rd-seo-left">
              <p className="rd-seo-q rd-rv">Sound familiar? Here is what we do about it.</p>
              <div className="rd-fixlist">
                {fixes.map(([q, t]) => <div className="rd-fix rd-rv" key={q}><b><Clock3 size={16} /> {q}</b><span>{t}</span></div>)}
              </div>
              <ol className="rd-flow">
                {doSteps.map((t, i) => <li className="rd-rv" key={t}><b>{i + 1}</b><span>{t}</span></li>)}
              </ol>
            </div>
            <aside className="rd-listing rd-rv" aria-label="Example of a typical month with Biz3X">
              <span className="rd-listing-tag">A typical month (illustration)</span>
              <div className="rd-listing-top"><div className="rd-listing-pin"><Check size={22} /></div><div><b>Handled for you</b><small>Tasks depend on the scope we agree</small></div></div>
              <ul>{monthTasks.map((r) => <li key={r}><Check size={16} /><span>{r}</span></li>)}</ul>
            </aside>
          </div>
          <h3 className="rd-sub rd-rv">What we can do for you</h3>
          <div className="rd-needs">
            {doCards.map(([title, text, href]) => (
              <a className="rd-need rd-rv" href={href} key={title}><h3>{title}</h3><p>{text}</p><span>About this service <ArrowRight size={16} /></span></a>
            ))}
          </div>
          <div className="rd-ctas rd-rv" style={{ marginTop: 36 }}>
            <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
            <a className="rd-ul rd-tealtx" href="#services">See all nine services</a>
          </div>
        </div>
      </section>

      <section className="rd-sec" id="services">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Beyond marketing. Real support for real business needs.</h2>
          <p className="rd-lede">Most agencies stop at marketing. We look at the whole picture: the work behind the scenes, how customers find you, the website they land on and the online stores and platforms you sell through. Pick the support you need today and add more as your business grows.</p>
          </div>
          <ServicesFan />
          <div className="rd-areas">
            {areas.map(([title, text]) => <div className="rd-rv" key={title}><h4>{title}</h4><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="how">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>We understand your business. We help you move it forward.</h2>
          <p className="rd-lede">Every engagement starts with listening. We agree the scope and price with you before any work begins.</p>
          </div>
          <div className="rd-steps">
            {steps.map(([n, title, text]) => <div className="rd-step rd-rv rd-lift" key={title}><span>{n}</span><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec" id="compare">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>How Biz3X compares.</h2>
          <p className="rd-lede">Most small businesses choose between hiring someone, paying an agency or doing it themselves with apps. Here's how those options compare with working with Biz3X.</p>
          </div>
          <div className="rd-cmp-scroll rd-rv">
            <table className="rd-cmp">
              <thead><tr><th scope="col"><span className="rd-sr">What you get</span></th>{compareCols.map((c) => <th scope="col" key={c} className={c === "Biz3X" ? "rd-cmp-us" : undefined}>{c}</th>)}</tr></thead>
              <tbody>{compareRows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((c, i) => <td key={i} className={i === 3 ? "rd-cmp-us" : undefined}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="rd-sec rd-dark" id="bundle">
        <div className="rd-wrap">
        <div className="rd-bundle">
          <div>
          <div className="rd-headcard rd-rv">
            <h2>One partner for your business operations, digital presence and growth.</h2>
          <p className="rd-lede">Choose a monthly package, or tell us what you need and we'll build a custom plan. We work with independent businesses such as:</p>
          </div>
          <div className="rd-chips rd-rv">
            {industries.map(([name, href]) => href ? <a key={name} href={href}>{name}</a> : <span key={name}>{name}</span>)}
          </div>
          <a className="rd-btn rd-rv" href="#contact">Get a custom plan</a>
        </div>
          <div className="rd-ways">
            {ways.map(([tag, title, text, href, cta]) => <a className="rd-way rd-rv" href={href} key={title}><small>{tag}</small><h3>{title}</h3><p>{text}</p><span>{cta} <ArrowRight size={16} /></span></a>)}
          </div>
        </div>
        </div>
      </section>

      <section className="rd-sec" id="our-work">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv"><h2>Real businesses. Practical help.</h2></div>
          <div className="rd-works">
            {work.map(([tag, name, text, href]) => <div className="rd-wk rd-rv rd-lift" key={name}><small>{tag}</small><h3>{name}</h3><p>{text}</p>{href && <a className="rd-ul rd-tealtx" href={href}>Read the case study →</a>}</div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="about">
        <div className="rd-wrap rd-ab">
          <div>
            <div className="rd-headcard rd-rv">
              <h2>Practical help from people who listen first.</h2>
            <p className="rd-lede">Running a small business means wearing every hat. Biz3X works remotely with small businesses in the US and the UK to take some of that weight off: your website, your marketing, your online stores and listings, and the admin behind the scenes. One partner who knows your business, instead of several providers who each see one piece of it.</p>
            <p style={{ marginTop: 22 }}><a className="rd-ul rd-tealtx" href="/about/">Read more about Biz3X →</a></p>
            </div>
          </div>
          <div className="rd-vals">
            {values.map(([title, text]) => <div className="rd-rv" key={title}><b>{title}</b><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec" id="home-faq">
        <div className="rd-wrap rd-faqwrap">
          <div>
            <div className="rd-headcard rd-rv">
              <h2>Questions owners ask us first.</h2>
            <p className="rd-lede">Straight answers before you book a call. <a className="rd-ul rd-tealtx" href="/faqs">See all FAQs →</a></p>
            </div>
          </div>
          <div className="rd-faq rd-rv">
            {homeFaqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </div>
    <section className="rd-facts" aria-label="Service details"><div className="rd-wrap rd-facts-grid">
      <div className="rd-fact"><Globe2 size={26}/><span><b>Service location</b><small>Remote services · Worldwide</small></span></div>
      <div className="rd-fact"><Clock3 size={26}/><span><b>Online availability</b><small>Open 24 hours · 7 days a week</small></span></div>
      <div className="rd-fact"><Mail size={26}/><span><b>Email</b><small>biz3xofficial@gmail.com</small></span></div>
    </div></section>
    <ConsultationSection form={contactForm} />
    </>
  );
}
