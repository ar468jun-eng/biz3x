import React, { useEffect, useState } from "react";
import { ArrowRight, Check, Globe, LayoutDashboard, Palette, ShoppingCart, Smartphone, Search, Plug, Rocket, Wrench } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import useReveal from "./useReveal.js";
import { websitePrices, basicWebsiteIncludes, hostingIncludes, hostingNotes } from "../PricingSection.jsx";

// Everything on this page comes from what Biz3X already publishes: the website service page
// ("Website & software solutions") and the pricing page. Prices are imported, not retyped, so they
// can never drift from the pricing page.

export const webDevFaqs = [
  ["How much does a website cost?", "Website prices are listed on our pricing page: a basic one-page website is $399, a 5-page website is $1,199, a 10-page website is $2,499, an e-commerce website starts from $2,999 and a redesign starts from $299. Every website also needs hosting at $49 per month. Your proposal confirms the exact scope and price before you commit."],
  ["Is hosting really required?", "Yes. Website hosting at $49 per month is required for every website Biz3X builds. It includes hosting, SSL configuration, basic uptime monitoring, routine backups where supported by the hosting setup and basic technical support."],
  ["Is the domain name included?", "Not unless your proposal says so. Domain registration and renewal are charged separately unless expressly included."],
  ["Will my website rank first on Google?", "We can't promise rankings. A basic on-page SEO setup is part of the basic website, and our Digital marketing & SEO service can build on it. Search results depend on many things outside anyone's control."],
  ["Can you build something custom, such as a customer portal?", "Yes, we plan and build web applications, customer portals and dashboards. Anything beyond the listed website packages is scoped separately, and no feature is treated as included until it is written into the agreed scope."],
];

const kinds = [
  [Globe, "One-page website", "A focused page with your business details, services and a way to get in touch.", "Basic one-page business website"],
  [Smartphone, "Multi-page business website", "Service pages, an about page and clear paths to contact you, for businesses that need more room.", "5-page business website"],
  [ShoppingCart, "Online store", "A storefront with a product catalogue and enquiry or checkout journeys, planned around how you sell.", "E-commerce website"],
  [Palette, "Website redesign", "A refresh for an outdated site, so it looks professional and works on every screen.", "Website redesign"],
  [LayoutDashboard, "Web apps & portals", "Customer portals, dashboards and data-entry workflows built around an internal process. Scoped and quoted separately.", null],
];

const essentials = [
  [Smartphone, "Responsive on every screen", "Mobile-friendly design, tested across devices before launch."],
  [Search, "SEO-ready foundations", "Basic on-page SEO setup on every basic website. Our SEO service can build on it."],
  [Plug, "Forms & integrations", "Enquiry forms, notifications, API connections and third-party system integrations, as agreed."],
  [Check, "Secure hosting", "SSL configuration, basic uptime monitoring and routine backups where supported."],
  [Rocket, "Launch & handover", "Deployment, launch support and documentation, so you know how your site works."],
  [Wrench, "Ongoing updates", "Maintenance, content updates and agreed technical improvements after launch."],
];

const process = [
  ["Discovery", "We learn about your audience, workflow and what the site needs to do."],
  ["Plan & scope", "Pages, features and costs are agreed in writing before any work begins."],
  ["Design & build", "We design and develop the site around the agreed scope."],
  ["Test", "We check the site across devices before it goes live."],
  ["Launch & handover", "Deployment, documentation and support so you can run it with confidence."],
];


const siteTypes = {
  restaurant: { label: "Restaurant or café", tag: "Fresh food, friendly service.", sub: (n) => `See the menu, check our hours and plan your visit to ${n}.`, cta: "View menu", cards: ["Our menu", "Opening hours", "Order or reserve"] },
  salon: { label: "Salon or studio", tag: "Look good. Feel good.", sub: (n) => `Meet the team and book your next appointment at ${n}.`, cta: "Book now", cards: ["Services", "Our team", "Book online"] },
  store: { label: "Store or shop", tag: "Everything you need, close to home.", sub: (n) => `Browse what ${n} has in store and find out when we're open.`, cta: "See what's in store", cards: ["Products", "Today's hours", "Find us"] },
  service: { label: "Service business", tag: "Reliable help, when you need it.", sub: (n) => `${n} is here to help. See what we do and get in touch.`, cta: "Request a quote", cards: ["What we do", "About us", "Contact us"] },
};
const accents = [["Navy", "#0B1D3A"], ["Teal", "#00A3A3"], ["Orange", "#F5821F"]];

// Turns whatever the visitor types ("Joe's Salon" or "www.joessalon.com") into a display name and a
// sample address. It runs only in the browser; nothing is saved, sent or looked up.
function parseSiteName(raw) {
  const text = (raw || "").trim().slice(0, 40);
  if (!text) return { name: "Your Business", host: "yourbusiness.com" };
  const looksLikeDomain = /^[\w-]+(\.[\w-]+)+/.test(text.replace(/^https?:\/\//i, "").replace(/^www\./i, "")) && !/\s/.test(text);
  if (looksLikeDomain) {
    const host = text.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].toLowerCase();
    const label = host.split(".")[0].replace(/[-_]+/g, " ");
    return { name: label.replace(/\b\w/g, (c) => c.toUpperCase()) || "Your Business", host };
  }
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 28) || "yourbusiness";
  return { name: text, host: `${slug}.com` };
}

function SitePreviewPlayground() {
  const [raw, setRaw] = useState("");
  const [type, setType] = useState("restaurant");
  const [accent, setAccent] = useState(accents[1][1]);
  const { name, host } = parseSiteName(raw);
  const t = siteTypes[type];
  return (
    <div className="rd-play">
      <div className="rd-play-controls rd-rv">
        <label htmlFor="rd-play-name"><b>Your website or business name</b></label>
        <input id="rd-play-name" className="rd-play-input" type="text" value={raw} maxLength={40} autoComplete="off" onChange={(e) => setRaw(e.target.value)} placeholder="e.g. Maple Street Café or www.maplestreet.com" />
        <p className="rd-play-hint">Type a name and watch the sample update. Nothing you type is saved or sent anywhere.</p>
        <p className="rd-play-label"><b>What kind of business?</b></p>
        <div className="rd-play-chips" role="group" aria-label="Business type">
          {Object.entries(siteTypes).map(([k, v]) => <button type="button" key={k} className={type === k ? "on" : ""} aria-pressed={type === k} onClick={() => setType(k)}>{v.label}</button>)}
        </div>
        <p className="rd-play-label"><b>Pick a colour</b></p>
        <div className="rd-play-chips" role="group" aria-label="Accent colour">
          {accents.map(([n, c]) => <button type="button" key={n} className={accent === c ? "on" : ""} aria-pressed={accent === c} onClick={() => setAccent(c)}><i style={{ background: c }} />{n}</button>)}
        </div>
        <a className="rd-btn" href="#contact" style={{ marginTop: 22 }}>Want a site like this? Schedule a consultation <ArrowRight size={18} /></a>
      </div>
      <div className="rd-site rd-rv" aria-label="Sample website preview">
        <span className="rd-listing-tag">Sample preview (illustration)</span>
        <div className="rd-browser-bar"><i /><i /><i /><em>{host}</em></div>
        <div className="rd-site-page" key={type + accent} style={{ "--ac": accent }}>
          <div className="rd-site-nav"><strong>{name}</strong><span>Home</span><span>About</span><span>Contact</span></div>
          <div className="rd-site-hero"><h3>{t.tag}</h3><p>{t.sub(name)}</p><span className="rd-site-btn">{t.cta}</span></div>
          <div className="rd-site-cards">{t.cards.map((c) => <div key={c}><b>{c}</b><i /><i /></div>)}</div>
          <div className="rd-site-foot">Your hours · Your address · Your phone number</div>
        </div>
      </div>
    </div>
  );
}

export default function WebDevelopmentPage({ contactForm }) {
  useReveal([]);
  useEffect(() => {
    const prev = document.title;
    document.title = "Website Design & Development | Biz3X";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = "Responsive business websites, online stores, redesigns and web apps from Biz3X. One-page websites from $399. Scope and price agreed in writing before work begins.";
    return () => { document.title = prev; };
  }, []);
  const priceOf = (label) => (websitePrices.find(([l]) => l === label) || [])[1];
  return (
    <div className="rd">
      <section className="rd-hero rd-ind-hero">
        <div className="rd-wrap">
          <p className="rd-lab">Website design &amp; development</p>
          <h1 className="rd-ind-h1">A website that makes it easy for customers to choose you.</h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">From a simple one-page site to an online store or a custom web app, Biz3X plans, designs, builds and launches a website around how your business works. Remotely, with the scope and price agreed in writing first.</p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="/pricing">See pricing</a>
            </div>
          </div>
          <div className="rd-chips rd-ind-chips rd-rv" style={{ marginTop: 28 }}>
            <b>Websites from {priceOf("Basic one-page business website")}</b>
            <span>Hosting $49/month required</span>
          </div>
        </div>
      </section>

      <section className="rd-sec" id="what-we-build">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>What we build</h2>
            <p className="rd-lede">Pick the size that fits where your business is today. You can start small and add pages, features or a store later.</p>
          </div>
          <div className="rd-needs">
            {kinds.map(([Icon, title, text, label]) => (
              <div className="rd-need rd-need-static rd-rv" key={title}>
                <Icon size={26} className="rd-need-ic" />
                <h3>{title}</h3><p>{text}</p>
                <span className="rd-pricetag">{label ? priceOf(label) : "Quoted after consultation"}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="try-it">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Try it: see a sample site with your name</h2>
            <p className="rd-lede">Type your website or business name to see a sample of how your site could look. It is an illustration to spark ideas. Your real design is planned with you and agreed in writing before we build.</p>
          </div>
          <SitePreviewPlayground />
        </div>
      </section>

      <section className="rd-sec" id="website-pricing">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Clear website pricing</h2>
            <p className="rd-lede">One-time build fees, listed upfront. Every website also needs hosting. Your proposal confirms the exact scope before you commit.</p>
          </div>
          <div className="rd-seo">
            <div className="rd-seo-left">
              <div className="rd-pricelist">
                {websitePrices.map(([label, price]) => <div className="rd-priceitem rd-rv" key={label}><span>{label}</span><b>{price}</b></div>)}
                <div className="rd-priceitem rd-priceitem-host rd-rv"><span>Website hosting (required)</span><b>$49<small>/month</small></b></div>
              </div>
              <ul className="rd-keep" style={{ marginTop: 22 }}>
                {hostingNotes.filter((n) => !/Essential and Growth/.test(n)).map((t) => <li className="rd-rv" key={t}><Check size={18} /><span>{t}</span></li>)}
              </ul>
            </div>
            <aside className="rd-listing rd-rv" aria-label="What a basic website and hosting include">
              <span className="rd-listing-tag">What is included</span>
              <div className="rd-listing-top"><div className="rd-listing-pin"><Globe size={22} /></div><div><b>Basic one-page website</b><small>{priceOf("Basic one-page business website")} one-time build</small></div></div>
              <ul>{basicWebsiteIncludes.map((r) => <li key={r}><Check size={16} /><span>{r}</span></li>)}</ul>
              <div className="rd-listing-top" style={{ marginTop: 22 }}><div className="rd-listing-pin"><Check size={22} /></div><div><b>Hosting, $49/month</b><small>Required for every website we build</small></div></div>
              <ul>{hostingIncludes.map((r) => <li key={r}><Check size={16} /><span>{r}</span></li>)}</ul>
            </aside>
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Built with the essentials</h2>
            <p className="rd-lede">The basics that make a website useful, not just good-looking. What is included for your site is written into the agreed scope.</p>
          </div>
          <div className="rd-needs">
            {essentials.map(([Icon, title, text]) => <div className="rd-need rd-need-static rd-rv" key={title}><Icon size={26} className="rd-need-ic" /><h3>{title}</h3><p>{text}</p></div>)}
          </div>
          <p className="rd-fine rd-rv">Biz3X doesn't promise guaranteed rankings, leads or sales. Domain registration, third-party subscriptions and advertising budgets are separate unless your proposal says otherwise.</p>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>From first call to launch</h2>
            <p className="rd-lede">A simple path with approvals along the way, so there are no surprises.</p>
          </div>
          <div className="rd-seo">
            <div className="rd-seo-left">
              <ol className="rd-flow">
                {process.map(([t, p], i) => <li className="rd-rv" key={t}><b>{i + 1}</b><span><strong>{t}.</strong> {p}</span></li>)}
              </ol>
            </div>
            <aside className="rd-browser rd-rv" aria-label="Illustration of a website being assembled">
              <span className="rd-listing-tag">Illustration</span>
              <div className="rd-browser-bar"><i /><i /><i /><em>yourbusiness.com</em></div>
              <div className="rd-browser-body">
                <div className="rd-bw rd-bw-nav" /><div className="rd-bw rd-bw-hero" /><div className="rd-bw-row"><div className="rd-bw" /><div className="rd-bw" /><div className="rd-bw" /></div><div className="rd-bw rd-bw-cta" />
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap rd-faqwrap">
          <div className="rd-headcard rd-rv">
            <h2>Website questions, answered.</h2>
            <p className="rd-lede">Straight answers before you book a call. <a className="rd-ul rd-tealtx" href="/faqs">See all FAQs →</a></p>
          </div>
          <div className="rd-faq rd-rv">{webDevFaqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-chips rd-ind-chips rd-rv">
            <b>Related:</b>
            <a href="/services/website-software-solutions">Full website &amp; software service</a>
            <a href="/services/digital-marketing-seo">Digital marketing &amp; SEO</a>
            <a href="/industries/salons">Salons</a>
            <a href="/industries/convenience-stores">Convenience stores</a>
            <a href="/industries/grocery">Grocery</a>
            <a href="/pricing">Pricing</a>
          </div>
        </div>
      </section>

      <section className="rd-pcta rd-ind-cta">
        <div className="rd-wrap">
          <div>
            <h2>Ready for a website that works as hard as you do?</h2>
            <p className="rd-ind-cta-p">Schedule a free consultation. We'll listen, learn how your business works and suggest a practical next step, with the scope and price agreed in writing before any work begins.</p>
          </div>
          <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
        </div>
      </section>

      <ConsultationSection form={contactForm} />
    </div>
  );
}
