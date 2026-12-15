import React, { useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import useReveal from "./useReveal.js";

// Industry pages reuse the eight existing services. Each card links to the real service page,
// so nothing here promises anything the service pages don't already cover.
export const industryPages = {
  "convenience-stores": {
    name: "Convenience stores",
    title: "Back-office and digital support for convenience stores",
    meta: "Remote back-office, product data, local search and website support for independent convenience stores in the US and UK.",
    lede: "Between vendor deliveries, price changes and a busy counter, the paperwork and online details tend to wait. Biz3X helps keep them organised, remotely, so you can stay on the shop floor.",
    needs: [
      ["Product & price records", "Product data, SKUs and supplier price lists kept tidy and up to date, so your catalogue matches what is on the shelf.", "inventory-product-management"],
      ["Vendor invoices & payables", "Invoice entry, purchase-order matching and payables tracking, handled carefully and reviewed with you.", "invoice-processing-accounts-administration"],
      ["Local search & social", "Google Business Profile, local search and social media, so nearby customers find the right hours and offers.", "digital-marketing-seo"],
      ["Simple reporting", "Data clean-up and plain summaries of your records, so you can see what the routine work looks like.", "data-management-reporting"],
      ["Inbox & everyday admin", "Vendor follow-ups, inbox, documents and scheduling handled as an extension of your team.", "virtual-assistant-back-office-support"],
      ["Delivery & online listings", "Accurate store information and listings on the delivery and ordering platforms you choose to use.", "online-platform-management"],
    ],
  },
  grocery: {
    name: "Grocery",
    title: "Back-office and digital support for independent grocery stores",
    meta: "Catalogue, supplier price list, invoice and delivery-listing support for independent grocery stores, delivered remotely.",
    lede: "A grocery store runs on thousands of small details: products, prices, availability and supplier paperwork. Biz3X takes on that recurring work remotely, under your instructions and approvals.",
    needs: [
      ["Product catalogue care", "Product data, SKUs and catalogue updates kept consistent across your records.", "inventory-product-management"],
      ["Supplier invoices & payables", "Invoice entry, purchase-order matching and expense categorisation, with your team approving the final figures.", "invoice-processing-accounts-administration"],
      ["Grocery & delivery listings", "Product catalogues, store information and availability on local delivery and marketplace listings.", "online-platform-management"],
      ["Online ordering support", "Product listings, catalogue updates, order monitoring and routine customer enquiries.", "e-commerce-order-processing-support"],
      ["Local search & social", "Google Business Profile, local search and social content that reflects your current offers.", "digital-marketing-seo"],
      ["Reports & records", "Data clean-up and practical summaries so routine activity is easy to review.", "data-management-reporting"],
    ],
  },
  salons: {
    name: "Salons",
    title: "Back-office and digital support for salons",
    meta: "Booking profiles, social media, local search, website and admin support for independent salons, delivered remotely.",
    lede: "Your hands are busy with clients. Biz3X helps with the online side of the business, such as your profiles, posts, website and enquiries, so appointment details stay accurate and your inbox stays on top of things.",
    needs: [
      ["Booking & business profiles", "Service menus, hours and appointment details kept accurate on booking and listing platforms.", "online-platform-management"],
      ["Social media & content", "Social posts and content planning that reflect your current services and offers, approved by you.", "digital-marketing-seo"],
      ["Local search", "Google Business Profile and local search upkeep, so nearby clients can find and choose you.", "digital-marketing-seo"],
      ["Website", "A website built around how your salon works, from a simple one-page site to online booking links.", "website-software-solutions"],
      ["Enquiries & admin", "Inbox, appointment follow-ups, documents and everyday admin handled for you.", "virtual-assistant-back-office-support"],
      ["Supplier invoices & records", "Invoice entry and organised records for product and supply purchases.", "invoice-processing-accounts-administration"],
    ],
  },
};

const steps = [
  ["Step one", "Tell us what takes up your time", "A free call to learn how your business runs and where the routine work piles up."],
  ["Step two", "Get a clear proposal", "Deliverables, pricing and terms in writing before any work begins."],
  ["Step three", "We get to work", "Delivery against the agreed scope, with regular check-ins as your needs change."],
];

const others = [
  ["Restaurants & cafés", "/industries/restaurants"],
  ["Liquor & wine stores", "/industries/liquor-stores"],
  ["Convenience stores", "/industries/convenience-stores"],
  ["Grocery", "/industries/grocery"],
  ["Salons", "/industries/salons"],
];

export default function IndustryPage({ slug, contactForm }) {
  const data = industryPages[slug];
  useReveal([slug]);
  useEffect(() => {
    if (!data) return undefined;
    const prev = document.title;
    document.title = `${data.name} | Biz3X`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = data.meta;
    return () => { document.title = prev; };
  }, [slug]);
  if (!data) return null;
  return (
    <div className="rd">
      <section className="rd-hero rd-ind-hero">
        <div className="rd-wrap">
          <p className="rd-lab">For {data.name.toLowerCase()}</p>
          <h1 className="rd-ind-h1">{data.title}</h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel rd-rv">{data.lede}</p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="/pricing">See pricing</a>
            </div>
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Where we can help</h2>
            <p className="rd-lede">Pick what you need. Every item below is one of our existing services, scoped and priced with you before work starts.</p>
          </div>
          <div className="rd-needs">
            {data.needs.map(([title, text, svc]) => (
              <a className="rd-need rd-rv" href={`/services/${svc}`} key={title}>
                <h3>{title}</h3><p>{text}</p>
                <span>About this service <ArrowRight size={16} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="rd-sec">
        <div className="rd-wrap rd-ab">
          <div className="rd-headcard rd-rv">
            <h2>You stay in control</h2>
            <p className="rd-lede">We work from your instructions and approvals. Prices, offers and policies remain your decisions.</p>
          </div>
          <ul className="rd-keep">
            {[
              "Scope and price agreed in writing before any work begins.",
              "Your team approves prices, offers and final figures.",
              "We don't promise guaranteed leads, sales or search rankings.",
              "Accounting support is record entry and organisation only. It is not licensed accounting, auditing, legal or tax advice.",
            ].map((t) => <li className="rd-rv" key={t}><Check size={18} /><span>{t}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="rd-sec rd-soft">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv"><h2>How it works</h2></div>
          <div className="rd-steps">
            {steps.map(([n, t, p]) => <div className="rd-step rd-rv rd-lift" key={t}><span>{n}</span><h3>{t}</h3><p>{p}</p></div>)}
          </div>
          <div className="rd-chips rd-ind-chips rd-rv">
            <b>Also supporting:</b>
            {others.filter(([, href]) => href !== `/industries/${slug}`).map(([n, href]) => <a key={n} href={href}>{n}</a>)}
          </div>
        </div>
      </section>

      <ConsultationSection form={contactForm} />
    </div>
  );
}
