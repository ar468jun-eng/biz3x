import React, { useEffect } from "react";
import { ArrowRight, Check, MapPin, Search } from "lucide-react";
import ConsultationSection from "./ConsultationSection.jsx";
import IndustryExtras, { IndustryPains } from "./IndustryExtras.jsx";
import useReveal from "./useReveal.js";
import { fanServices } from "./ServicesFan.jsx";

// Industry pages reuse the eight existing services. Each card links to the real service page,
// so nothing here promises anything the service pages don't already cover.
export const industryPages = {
  "convenience-stores": {
    name: "Convenience stores",
    title: "Back-office and digital support for convenience stores",
    meta: "Remote back-office, product data, local search and website support for independent convenience stores in the US and UK.",
    lede: "Between vendor deliveries, price changes and a busy counter, the paperwork and online details tend to wait. Biz3X helps keep them organised, remotely, so you can stay on the shop floor.",
    seo: {
      searches: ["convenience store near me", "open late near me", "snacks and groceries nearby"],
      intro: "When someone needs milk, a snack or a quick top-up, they search on their phone and choose from what Google shows. A listing with the right hours, address, photos and phone number is far easier to choose than one that is out of date.",
      listing: { name: "Your Convenience Store", meta: "Convenience store · Open today", rows: ["Correct opening hours, including holidays", "Address, map pin and phone number", "Photos of the store front and shelves", "Posts about new products and offers"] },
      helps: [
        ["Google Business Profile upkeep", "Hours, address, phone, categories, photos and posts kept current, with your approval on anything customer-facing."],
        ["Local search & listings", "Consistent business details across the places customers look, so people see the same information everywhere."],
        ["A simple website", "A clear page with your hours, location and what you stock, so customers who click through find what they need."],
        ["Social media & offers", "Posts about new products and offers, planned with you and kept in step with what is on the shelf."],
        ["Messages & reviews", "Customer enquiries and review replies organised using brand guidance you agree with us."],
        ["Ads support (add-on)", "Campaign support is available as an add-on. Ad spend is paid directly to the platform and you approve the budget first."],
      ],
    },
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
    seo: {
      searches: ["grocery store near me", "fresh produce nearby", "grocery delivery near me"],
      intro: "Shoppers compare nearby stores by location, opening hours, what they stock and whether they deliver. When your profile, website and delivery listings all say the same accurate thing, it is easier for local customers to choose you.",
      listing: { name: "Your Grocery Store", meta: "Grocery store · Open today", rows: ["Accurate hours and store address", "Departments and products you want shown", "Delivery or pickup details, where offered", "Posts about weekly offers"] },
      helps: [
        ["Google Business Profile upkeep", "Hours, address, categories, photos and posts kept current, with your approval on anything customer-facing."],
        ["Local search & listings", "Store details kept consistent across maps, directories and local search, so customers see the same information everywhere."],
        ["Website & product information", "A clear website that explains your store, departments and any delivery or pickup options."],
        ["Delivery platform listings", "Store information and product catalogues kept accurate on the grocery delivery platforms you choose to use."],
        ["Social media & weekly offers", "Content planning for offers and seasonal products, approved by you before it goes out."],
        ["Ads support (add-on)", "Campaign support is available as an add-on. Ad spend is paid directly to the platform and you approve the budget first."],
      ],
    },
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
    seo: {
      searches: ["hair salon near me", "nail salon open Saturday", "book a haircut"],
      intro: "Most new clients find a salon by searching on their phone, then comparing profiles, photos and service menus. A complete Google profile, a clear website and active social pages help the right clients see what you offer and how to book.",
      listing: { name: "Your Salon", meta: "Hair salon · Open today", rows: ["Service menu and opening hours", "Photos of your work and salon", "Booking link or phone number", "Posts about offers and availability"] },
      helps: [
        ["Google Business Profile upkeep", "Services, hours, photos, booking link and posts kept current, with your approval on anything customer-facing."],
        ["Local search", "Your salon information kept consistent across the places clients search, so they find the same details everywhere."],
        ["Website & booking links", "A website built around your services, with a clear way to call or book an appointment."],
        ["Social media & content", "Content planning around your work, offers and availability, approved by you before posting."],
        ["Enquiries & review replies", "Booking requests and review responses organised using brand guidance you agree with us, so fewer enquiries slip through."],
        ["Ads support (add-on)", "Campaign support is available as an add-on. Ad spend is paid directly to the platform and you approve the budget first."],
      ],
    },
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
              <a className="rd-btn" href="#contact">Book a free consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="/pricing">See pricing</a>
            </div>
          </div>
        </div>
      </section>

      <IndustryPains slug={slug} />

      <section className="rd-sec" id="get-found">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Get found on Google by nearby customers</h2>
            <p className="rd-lede">{data.seo.intro}</p>
          </div>
          <div className="rd-seo">
            <div className="rd-seo-left">
              <p className="rd-seo-q rd-rv">Customers might search for:</p>
              <div className="rd-search-list">
                {data.seo.searches.map((q) => <div className="rd-search rd-rv" key={q}><Search size={18} /> <span>{q}</span></div>)}
              </div>
              <ol className="rd-flow">
                {["A customer searches for what they need nearby.", "They compare listings: hours, photos, services and website.", "They choose the business that looks accurate and active.", "They call, visit, order or book."].map((t, i) => <li className="rd-rv" key={t}><b>{i + 1}</b><span>{t}</span></li>)}
              </ol>
            </div>
            <aside className="rd-listing rd-rv" aria-label="Example of a complete business listing">
              <span className="rd-listing-tag">Example listing (illustration)</span>
              <div className="rd-listing-top"><div className="rd-listing-pin"><MapPin size={22} /></div><div><b>{data.seo.listing.name}</b><small>{data.seo.listing.meta}</small></div></div>
              <ul>{data.seo.listing.rows.map((r) => <li key={r}><Check size={16} /><span>{r}</span></li>)}</ul>
            </aside>
          </div>
          <h3 className="rd-sub rd-rv">How Biz3X helps your business get found</h3>
          <div className="rd-needs">
            {data.seo.helps.map(([title, text]) => <div className="rd-need rd-need-static rd-rv" key={title}><h3>{title}</h3><p>{text}</p></div>)}
          </div>
          <p className="rd-fine rd-rv">Search results take time and depend on many things outside anyone's control. Biz3X doesn't promise guaranteed rankings, leads or sales. We commit to the agreed work, delivered carefully, with regular reporting.</p>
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


      <section className="rd-sec" id="all-services">
        <div className="rd-wrap">
          <div className="rd-headcard rd-rv">
            <h2>Everything Biz3X can do for your business</h2>
            <p className="rd-lede">One partner for the back office, your online presence and growth. Start with what matters most and add more when you are ready.</p>
          </div>
          <div className="rd-svcgrid">
            {fanServices.map(([name, slugSvc, text]) => (
              <a className="rd-svc rd-rv" href={`/services/${slugSvc}`} key={slugSvc}><h3>{name}</h3><p>{text}</p><span>Learn more <ArrowRight size={16} /></span></a>
            ))}
          </div>
          <p className="rd-rv" style={{ marginTop: 24 }}><a className="rd-ul rd-tealtx" href="/pricing">See packages and pricing →</a></p>
        </div>
      </section>

      <section className="rd-sec rd-soft">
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

      <section className="rd-sec">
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


      <IndustryExtras slug={slug} />

      <section className="rd-pcta rd-ind-cta">
        <div className="rd-wrap">
          <div>
            <h2>Ready to get more from your {data.name.toLowerCase()} business?</h2>
            <p className="rd-ind-cta-p">Schedule a free consultation. We'll listen, learn how your business works and suggest a practical next step, with the scope and price agreed in writing before any work begins.</p>
          </div>
          <a className="rd-btn" href="#contact">Book a free consultation <ArrowRight size={18} /></a>
        </div>
      </section>

      <ConsultationSection form={contactForm} />
    </div>
  );
}
