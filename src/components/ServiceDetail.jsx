import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, CalendarDays, ClipboardList, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import CountrySearchSelect from "./CountrySearchSelect.jsx";

const details = {
  "01": {
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Invoice processing and finance administration workspace",
    intro: "Clear, dependable invoice administration that helps you keep supplier records organized and gives your team a more reliable view of what needs attention.",
    overview: "We support the administrative side of your accounts payable workflow. From capturing invoice information to organizing supporting documents and matching invoices against purchase orders, we help make routine finance administration more consistent.",
    deliverables: ["Supplier invoice data entry and indexing", "Purchase-order and delivery-document matching support", "Expense categorization using your existing chart or rules", "Accounts payable trackers and due-date visibility", "Duplicate checks and missing-information flags", "Organized digital folders and periodic status reports"],
    fit: "Small and growing businesses, retailers, distributors and service teams handling recurring supplier bills.",
    boundary: "Biz3X provides administrative processing and record organization—not statutory accounting, tax advice, audit, payment authorization or regulated financial services."
  },
  "02": {
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Organized warehouse inventory and product storage",
    intro: "Better product information and stock visibility, with practical support for the catalogues, supplier lists and inventory records your team relies on.",
    overview: "We help maintain accurate, consistent product and inventory information across spreadsheets, POS tools and e-commerce platforms. The workflow is shaped around your existing systems and the way your products move.",
    deliverables: ["SKU and product master creation or cleanup", "Product descriptions, attributes and category organization", "Supplier price-list entry and comparison support", "Stock movement and replenishment trackers", "Catalogue uploads and routine listing updates", "Inventory summaries and exception reports"],
    fit: "Retailers, wholesalers, distributors and online sellers managing large or frequently changing product ranges.",
    boundary: "Inventory updates depend on the source records and system access you authorize. Physical stock counts and independent verification are scoped separately."
  },
  "03": {
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Remote team collaborating on business operations",
    intro: "A reliable extra pair of hands for the daily coordination tasks that compete with your time and attention.",
    overview: "We provide remote administrative assistance built around agreed priorities. Work can be scheduled as recurring support or arranged for a defined project, with clear task lists and communication routines.",
    deliverables: ["Inbox sorting, drafting and follow-up tracking", "Calendar coordination and appointment scheduling", "Vendor and customer follow-up administration", "Document formatting, filing and data entry", "Research and preparation of routine summaries", "Recurring task lists and weekly activity updates"],
    fit: "Founders, owner-managed businesses and lean teams that need consistent administrative capacity.",
    boundary: "We work within permissions and instructions you provide. Sensitive approvals, financial transactions and legally binding decisions remain with your authorized team."
  },
  "04": {
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Business data analytics dashboard on a screen",
    intro: "Turn scattered spreadsheets and operational records into structured information your team can understand and act on.",
    overview: "We clean, organize and consolidate business data, then prepare practical trackers and reports around the questions you need answered. We focus on clarity, consistency and repeatable reporting.",
    deliverables: ["Spreadsheet cleanup, formatting and deduplication", "Data consolidation from agreed source files", "Operational trackers and reusable templates", "Sales, stock, expense or activity summaries", "Dashboard preparation and KPI visualization", "Scheduled reporting packs and data-quality checks"],
    fit: "Small businesses that manage important operational information across multiple spreadsheets or tools.",
    boundary: "Reports are based on the completeness and accuracy of source data supplied. We do not provide statutory audit, assurance or regulated financial advice."
  },
  "05": {
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Web developer workspace with code on a laptop",
    intro: "Build a digital presence and practical business software that make it easier for customers to engage with you and for your team to get work done.",
    overview: "Biz3X plans, designs and develops websites and web-based tools around your business goals. We begin by understanding your audience, workflows and required features, then shape the right solution—from a focused landing page to a multi-page website, e-commerce storefront, customer portal or internal business application. The agreed scope covers the design, development, testing and handover needed for a usable launch.",
    deliverables: [
      "Discovery, requirements mapping and website or application planning",
      "Responsive corporate websites, service websites and conversion-focused landing pages",
      "E-commerce storefronts, product catalogue layouts and enquiry or checkout journeys",
      "Custom web applications, customer portals and role-based business interfaces",
      "Operational dashboards, reporting screens and data-entry workflows",
      "Forms, notifications, API connections and third-party system integrations",
      "Cross-device testing, launch support, documentation and handover",
      "Ongoing maintenance, content updates and agreed technical improvements"
    ],
    fit: "Start-ups, professional service firms, retailers and growing businesses that need a credible online presence, a better customer journey or software tailored to an internal process.",
    boundary: "The proposal will specify pages, features, user roles, integrations, hosting, domain costs, third-party subscriptions, data migration, maintenance and support. Paid services and external platform charges are separate unless expressly included. No feature is treated as included until it is documented in the agreed scope."
  },
  "06": {
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Digital marketing analytics and performance dashboard",
    intro: "Make your business easier to find, clearer to understand and more consistent across the digital channels your customers use.",
    overview: "Biz3X helps organize digital marketing around your audience, location and business objectives. We can strengthen the foundations of your website, improve local-search information, plan useful content and coordinate social or paid campaigns. Activities are agreed in advance and reported transparently, with an emphasis on sustainable visibility rather than unrealistic ranking or sales promises.",
    deliverables: [
      "Initial digital presence review and practical priority recommendations",
      "SEO foundations, keyword research and on-page content recommendations",
      "Page titles, meta descriptions, heading structure and internal-link improvements",
      "Local SEO support and Google Business Profile updates",
      "Website content planning, service-page copy and campaign landing-page support",
      "Social media calendars, post copy, publishing coordination and profile upkeep",
      "Paid search or social campaign setup and monitoring support",
      "Performance summaries covering agreed activity and available platform metrics"
    ],
    fit: "Local service providers, independent retailers, professional firms and growing brands that want a more consistent online presence and a structured approach to customer discovery.",
    boundary: "Advertising budgets, platform subscriptions, premium tools, photography, video and specialist creative production are quoted separately where applicable. Search rankings, reach, leads, sales and advertising performance depend on factors outside Biz3X's control and are not guaranteed. Client approval is required for campaign spend and published claims."
  },
  "07": {
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "E-commerce checkout and online order payment",
    intro: "Keep your online store organized and customers informed with dependable remote support for catalogue, order and fulfilment administration.",
    overview: "Biz3X supports the day-to-day operational tasks behind online selling. We can maintain product information, coordinate catalogue changes, monitor order queues, track exceptions and help keep customer communications moving. Work is carried out within the permissions and procedures agreed with you, using your existing e-commerce platform, marketplace and fulfilment partners.",
    deliverables: [
      "Product listing creation, editing and catalogue maintenance",
      "Product titles, descriptions, attributes, variants and image coordination",
      "Price, promotion and availability updates based on approved source information",
      "Order queue monitoring and order-status record maintenance",
      "Exception tracking for delayed, incomplete or flagged orders",
      "Customer enquiry and order-status response administration using approved templates",
      "Returns, cancellations and fulfilment-partner coordination support",
      "Daily or weekly order, listing and store-activity summaries"
    ],
    fit: "Independent online stores, marketplace sellers and multi-channel retailers that need reliable administrative capacity as their product range or order volume grows.",
    boundary: "The client retains ownership and control of store and marketplace accounts, pricing decisions, refunds, payment processing, customer-data permissions and fulfilment approvals. Biz3X performs only the tasks and system actions explicitly authorized in the agreed scope; inventory accuracy depends on the source data and integrations provided."
  },
  "08": {
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=2000&q=88",
    imageAlt: "Online marketplace and digital storefront operations displayed on a laptop",
    intro: "Keep your products, menus, services and business listings accurate across the online platforms where customers discover, order and book.",
    overview: "Biz3X provides remote operational support for businesses selling or accepting bookings through third-party platforms. We maintain the information customers see—product and menu listings, descriptions, images, categories, prices, availability, store details and agreed order or booking administration. We work within client-authorized merchant access, platform permissions and documented approval workflows.",
    deliverables: [
      "Food delivery menu maintenance, item descriptions, modifiers, images and availability updates",
      "Marketplace product listing creation, SKU attributes, catalog cleanup and listing quality checks",
      "Approved price, promotion, inventory and product availability updates",
      "Online store product, collection, category and content maintenance",
      "Grocery and local delivery catalog updates and store information maintenance",
      "Booking profile, service listing, operating hours and appointment information updates",
      "Order queue, exception, return and booking administration using client-approved procedures",
      "Cross-platform consistency checks, change logs and weekly or monthly activity reports"
    ],
    fit: "Restaurants, grocery retailers, independent retailers, marketplace sellers, online stores, salons, wellness businesses and other service providers that rely on third-party digital platforms.",
    boundary: "The client retains ownership and control of all platform accounts, pricing decisions, refunds, payouts, customer-data permissions and business approvals. Biz3X acts only through authorized staff access and permitted platform tools or integrations. Some marketplaces require seller approval or invitation; POS-connected menus may need changes made through the POS. Platform availability, permissions and features vary by provider and region. Postmates is treated as a legacy Uber Eats-related workflow where applicable, not as a separate currently operating marketplace.",
    platformGroups: [
      { title: "Food delivery & restaurant marketplaces", description: "Menu, modifier, photo, price, availability and store-hour maintenance for restaurant merchants.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85", imageAlt: "Restaurant dining room prepared for online food orders", platforms: ["DoorDash", "Uber Eats", "Grubhub", "Postmates legacy support"] },
      { title: "E-commerce marketplaces", description: "Product listings, catalog attributes, SKU data, approved price and stock updates.", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=85", imageAlt: "E-commerce order and product management workspace", platforms: ["Amazon Seller Central", "Walmart Marketplace", "eBay", "Etsy", "Target Plus", "Faire"] },
      { title: "Online store platforms", description: "Storefront catalog, collections, product content, promotions and routine store administration.", image: "https://images.unsplash.com/photo-1556741979-3b7e2e5c6f4d?auto=format&fit=crop&w=1200&q=85", imageAlt: "Online retail product packing and fulfillment workspace", platforms: ["Shopify", "WooCommerce", "BigCommerce", "Squarespace Commerce"] },
      { title: "Grocery & local delivery", description: "Grocery product catalogs, store information, availability and local delivery listings.", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85", imageAlt: "Fresh grocery produce displayed in a store", platforms: ["Instacart", "Shipt", "Uber Direct", "Gopuff"] },
      { title: "Reservations, appointments & services", description: "Business profiles, service menus, booking information, hours and appointment details.", image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85", imageAlt: "Service business team coordinating customer appointments", platforms: ["OpenTable", "Resy", "Mindbody", "Fresha"] }
    ]
  }
};

const relatedScenarios = {
  "01": [{ title: "Supplier invoices spread across inboxes and spreadsheets", category: "Wholesale & distribution", challenge: "A growing distributor needs a repeatable way to capture supplier invoices, match supporting documents and track exceptions.", approach: "Biz3X can organize invoice entry, purchase-order reference checks and a clear payable tracker for the client's review." }],
  "02": [{ title: "Product information changes faster than the catalogue", category: "Retail & grocery", challenge: "A retailer manages frequent SKU, price-list and product-detail changes across several source files.", approach: "Biz3X can standardize product records, maintain approved catalogue updates and flag missing or inconsistent data." }],
  "03": [{ title: "Daily coordination takes time away from customers", category: "Professional services", challenge: "A lean team needs help keeping inbox follow-ups, calendars, vendor communication and routine documents organized.", approach: "Biz3X can provide a defined remote admin workflow with agreed priorities, task ownership and regular progress updates." }],
  "04": [{ title: "Operational reports rely on disconnected spreadsheets", category: "Small business operations", challenge: "Managers spend time reconciling multiple spreadsheets before they can review activity, exceptions or trends.", approach: "Biz3X can clean and consolidate agreed source data into repeatable trackers and management summaries." }],
  "05": [{ title: "A growing business needs a more capable digital front door", category: "Digital transformation", challenge: "A business needs a clearer website journey and practical tools for enquiries, customer access or internal workflows.", approach: "Biz3X can scope and deliver the website or web application, then test the agreed user journeys before handover." }],
  "06": [{ title: "Customers struggle to find clear, consistent service information", category: "Local and professional services", challenge: "A service business has useful expertise but inconsistent website content, local business information and social updates.", approach: "Biz3X can organize service-page content, improve on-page SEO foundations and coordinate an approved content calendar." }],
  "07": [{ title: "Online orders grow while catalogue administration falls behind", category: "E-commerce retail", challenge: "Product variants, listing details and order exceptions need consistent attention as a store expands across channels.", approach: "Biz3X can maintain approved product data, monitor agreed order queues and prepare exception summaries for the store team." }],
  "08": [{ title: "Every delivery platform becomes another job", category: "Restaurants & hospitality", challenge: "A restaurant manages menus, modifiers, availability, store hours and customer-facing information across several delivery platforms.", approach: "Biz3X can maintain an approved menu reference, coordinate authorized listing updates and run a recurring consistency checklist." }]
};

export default function ServiceDetail({ service, services = [], onSelectService, onBack, form, update, onSubmit, submitBusy, submitError, submitted }) {
  if (!service) return null;
  const detail = details[service.number] || details["01"];
  const scrollToForm = (type) => {
    update("requestType")({ target: { value: type } });
    window.setTimeout(() => document.getElementById("service-request")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <div className="site-shell service-detail-shell">
      <div className="announcement"><span className="announcement-dot" /> A smarter way to move your business forward <span className="announcement-arrow">↗</span></div>
      <header className="header service-detail-header">
        <a className="brand" href="/" aria-label="Biz3X home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a>
        <button className="service-back-link" type="button" onClick={onBack}><ArrowLeft size={16}/> All services</button>
      </header>

      <nav className="service-explorer" aria-label="Explore Biz3X services">
        <div className="service-explorer-inner">
          <div className="service-explorer-label"><span>EXPLORE SERVICES</span><small>Choose another service</small></div>
          <button className="service-explorer-arrow" type="button" aria-label="Previous service" onClick={() => { const i=services.findIndex(s=>s.number===service.number); onSelectService?.(services[(i-1+services.length)%services.length]); }}><ArrowLeft size={17}/></button>
          <div className="service-explorer-track">
            <div className="service-explorer-marquee">
              <div className="service-explorer-group">
                {services.map(item=><button type="button" key={item.number} className={item.number===service.number?"service-explorer-card is-current":"service-explorer-card"} aria-current={item.number===service.number?"page":undefined} onClick={()=>onSelectService?.(item)}>
                  <span className="service-explorer-icon"><item.icon size={17}/></span><span className="service-explorer-card-copy"><small>SERVICE {item.number}</small><b>{item.title}</b></span><ArrowUpRight size={14}/>
                </button>)}
              </div>
              <div className="service-explorer-group" aria-hidden="true">
                {services.map(item=><button type="button" tabIndex={-1} key={item.number} className={item.number===service.number?"service-explorer-card is-current":"service-explorer-card"} onClick={()=>onSelectService?.(item)}>
                  <span className="service-explorer-icon"><item.icon size={17}/></span><span className="service-explorer-card-copy"><small>SERVICE {item.number}</small><b>{item.title}</b></span><ArrowUpRight size={14}/>
                </button>)}
              </div>
            </div>
          </div>
          <button className="service-explorer-arrow" type="button" aria-label="Next service" onClick={() => { const i=services.findIndex(s=>s.number===service.number); onSelectService?.(services[(i+1)%services.length]); }}><ArrowRight size={17}/></button>
        </div>
      </nav>

      <main>
        <section className="service-detail-hero section-wrap">
          <div className="eyebrow"><span className="eyebrow-line"/> SERVICE {service.number} / BIZ3X SOLUTIONS</div>
          <div className="service-detail-title-row"><div><h1>{service.title}</h1><p>{detail.intro}</p></div><span className="service-detail-icon"><service.icon size={34}/></span></div>
          <div className="service-detail-cta"><button className="button button-primary" type="button" onClick={() => scrollToForm("quote")}>Request a quotation <ArrowRight size={17}/></button><button className="button button-secondary" type="button" onClick={() => scrollToForm("consultation")}>Book a consultation <CalendarDays size={17}/></button></div>
          <figure className="service-hero-image"><img src={detail.image} alt={detail.imageAlt} loading="eager" fetchPriority="high" decoding="async"/><figcaption>{service.title} · Biz3X remote business support</figcaption></figure>
          <div className="service-detail-meta"><span>TAILORED TO YOUR BUSINESS</span><span>FLEXIBLE SCOPE</span><span>REMOTE-FIRST SUPPORT</span></div>
        </section>

        <section className="service-detail-content section-wrap">
          <article className="service-detail-overview"><div className="eyebrow"><span className="eyebrow-line"/> HOW WE CAN HELP</div><h2>Practical support.<br/><span>Built around your workflow.</span></h2><p>{detail.overview}</p><div className="service-fit"><b>Who this is for</b><p>{detail.fit}</p></div></article>
          <article className="service-deliverables"><div className="eyebrow"><span className="eyebrow-line"/> TYPICAL SCOPE</div><h3>What we can take care of</h3><ul>{detail.deliverables.map(item => <li key={item}><CheckCircle2 size={17}/>{item}</li>)}</ul><div className="service-boundary"><ShieldCheck size={18}/><p>{detail.boundary}</p></div></article>
        </section>

        {relatedScenarios[service.number] && <section className="b3x-service-cases section-wrap">
          <div className="eyebrow"><span className="eyebrow-line"/> RELATED BUSINESS SCENARIOS</div>
          <div className="b3x-service-cases-heading"><h2>How this support can<br/><span>work in practice.</span></h2><p>Illustrative scenarios based on common business challenges. They describe possible approaches, not verified client outcomes or performance guarantees.</p></div>
          <div className="b3x-service-cases-grid">{relatedScenarios[service.number].map((item)=><article className="b3x-service-case-card" key={item.title}><span>{item.category}</span><h3>{item.title}</h3><div><b>The challenge</b><p>{item.challenge}</p></div><div><b>A possible Biz3X approach</b><p>{item.approach}</p></div><a className="text-link" href="/#contact">Discuss a similar requirement <ArrowUpRight size={16}/></a></article>)}</div>
        </section>}

        {service.number === "08" && <section className="platform-coverage section-wrap">
          <div className="eyebrow"><span className="eyebrow-line"/> PLATFORMS WE CAN SUPPORT</div>
          <div className="platform-coverage-heading"><h2>One operations partner.<br/><span>Multiple online platforms.</span></h2><p>Support is scoped around the platforms your business already uses. We confirm account eligibility, permissions and available workflows before work begins.</p></div>
          <div className="platform-group-grid">{detail.platformGroups.map((group) => <article className="platform-group-card" key={group.title}>
            <img src={group.image} alt={group.imageAlt} loading="lazy" decoding="async"/>
            <div className="platform-group-copy"><h3>{group.title}</h3><p>{group.description}</p><div className="platform-brand-list">{group.platforms.map((platform) => <span key={platform}>{platform}</span>)}</div></div>
          </article>)}</div>
          <p className="platform-availability-note">Platform names are shown to describe the types of systems we may support. Biz3X is an independent service provider and is not affiliated with or endorsed by these platforms. Support depends on client authorization, platform terms, account eligibility, regional availability and any required POS or marketplace integrations. Postmates is listed for legacy transition support only.</p>
        </section>}

        <section className="service-custom-band"><div className="section-wrap service-custom-inner"><div><div className="eyebrow"><span className="eyebrow-line"/> NOT A ONE-SIZE-FITS-ALL PACKAGE</div><h2>Need something a little<br/><span>different?</span></h2><p>We do custom services too. Combine tasks, request a dedicated workflow or tell us about a challenge that doesn't fit neatly into a service list. We'll review your requirements and propose a scope that makes sense.</p></div><div className="custom-points"><div><CheckCircle2/><span><b>Choose only what you need</b><small>Start small or combine multiple services.</small></span></div><div><CheckCircle2/><span><b>Scope around your process</b><small>We discuss tools, volume, timelines and outcomes.</small></span></div><div><CheckCircle2/><span><b>Clear quotation before work</b><small>Deliverables, assumptions and pricing are agreed first.</small></span></div></div></div></section>

        <section className="service-request-section" id="service-request"><div className="section-wrap service-request-layout"><div className="service-request-copy"><div className="eyebrow"><span className="eyebrow-line"/> LET'S PLAN YOUR NEXT STEP</div><h2>Tell us what<br/><span>you have in mind.</span></h2><p>Share a few details and choose whether you'd like a quotation or a consultation. For larger requirements, include the scope, expected volumes, systems involved and target dates. We can review an RFQ or detailed brief you provide and follow up to clarify anything needed.</p><div className="service-request-points"><div><ClipboardList/><span><b>Detailed RFQ welcome</b><small>Describe your requirements or reference an attached brief in your message.</small></span></div><div><CalendarDays/><span><b>Consultation available</b><small>Request a call to discuss the project and possible approach.</small></span></div><div><Mail/><span><b>Direct follow-up</b><small>We'll review your enquiry and respond using your contact details.</small></span></div></div></div>

          <form className="contact-form service-rfq-form" onSubmit={onSubmit} noValidate>
            <div className="form-heading"><span>REQUEST FOR QUOTATION / BOOK CONSULTATION</span><small>Tell us about your business and the support you need.</small></div>
            <div className="request-type-toggle"><button type="button" className={form.requestType === "quote" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"quote"}})}>Request a quotation</button><button type="button" className={form.requestType === "consultation" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"consultation"}})}>Book a consultation</button></div>
            <div className="form-row"><label>Your name *<input required value={form.name} onChange={update("name")} placeholder="Full name"/></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business / organization"/></label></div>
            <div className="form-row"><label>Email address *<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com"/></label><label>Phone number *<div className="phone-input-group" style={{display:"flex",gap:"8px"}}><CountrySearchSelect value={form.phoneCountryCode} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Search country and calling code" placeholder="Search country or dial code…" /><input required type="tel" inputMode="tel" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number"/></div></label></div>
            <label>What service do you need? *<select required value={form.service} onChange={update("service")}>
              <option value="Not sure yet">Not sure yet — help me choose</option>
              {[
                ["Remote Business Support",["Invoice Processing & Accounts Administration","Bookkeeping & Reconciliation Support","Payroll Administration Support","Inventory & Product Management","Virtual Assistant & Back-Office Support","Customer Support & Helpdesk","Data Entry, Management & Reporting","Order Processing & Operations Support"]],
                ["Digital Solutions",["Website Design & Development","E-Commerce Website Development","Custom Software & Web Applications","Website Maintenance & Support","Workflow Automation & Integrations","Digital Marketing & SEO","Social Media Management","Google Ads Management","Meta Ads Management","Email Marketing & Automation","Restaurant Menu Design & Digital Menu Management"]],
                ["Platform & Marketplace Management",["Restaurant & Food Delivery Platform Management","DoorDash Management","Uber Eats Management","Grubhub Management","Online Marketplace Management","Amazon Seller Central Management","Walmart Marketplace Management","eBay Store Management","Shopify Store Management","WooCommerce Store Management","Grocery & On-Demand Platform Management","Reservations & Appointment Platform Management","Third-Party Delivery Menu & Listing Management"]],
                ["Custom Business Solutions",["Custom Service Request","Multiple Services / Combined Requirements","Other / Not Listed"]]
              ].map(([group,items])=><optgroup key={group} label={group}>{items.map(name=><option key={name} value={name}>{name}</option>)}</optgroup>)}
              {!["Invoice Processing & Accounts Administration","Bookkeeping & Reconciliation Support","Payroll Administration Support","Inventory & Product Management","Virtual Assistant & Back-Office Support","Customer Support & Helpdesk","Data Entry, Management & Reporting","Order Processing & Operations Support","Website Design & Development","E-Commerce Website Development","Custom Software & Web Applications","Website Maintenance & Support","Workflow Automation & Integrations","Digital Marketing & SEO","Social Media Management","Google Ads Management","Meta Ads Management","Email Marketing & Automation","Restaurant Menu Design & Digital Menu Management","Restaurant & Food Delivery Platform Management","DoorDash Management","Uber Eats Management","Grubhub Management","Online Marketplace Management","Amazon Seller Central Management","Walmart Marketplace Management","eBay Store Management","Shopify Store Management","WooCommerce Store Management","Grocery & On-Demand Platform Management","Reservations & Appointment Platform Management","Third-Party Delivery Menu & Listing Management","Custom Service Request","Multiple Services / Combined Requirements","Other / Not Listed"].includes(service.title) && <option value={service.title}>{service.title} (this page)</option>}
            </select><small>Select the closest match. You can request multiple services or describe a custom requirement below.</small></label>
            <div className="form-row"><label>Expected start date<input type="date" value={form.startDate || ""} onChange={update("startDate")}/></label><label>Estimated budget<select value={form.budget || ""} onChange={update("budget")}><option value="">Select if known</option><option>Under $500</option><option>$500–$2,000</option><option>$2,000–$5,000</option><option>$5,000–$10,000</option><option>$10,000+</option><option>Prefer to discuss</option></select></label></div>
            <label>{form.requestType === "consultation" ? "Preferred consultation date (optional)" : "Target completion date (optional)"}<input type="date" value={form.consultationDate || ""} onChange={update("consultationDate")}/></label>
            <label>Project requirements *<textarea required rows="6" value={form.projectDetails || ""} onChange={update("projectDetails")} placeholder="Describe the work, expected volume, current tools or systems, deliverables, timeline and any specific requirements. You can mention an RFQ or brief you would like us to review."/></label>
            <button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy ? "Sending request…" : form.requestType === "consultation" ? "Request consultation" : "Submit RFQ"} <ArrowRight size={18}/></button>
            {submitError && <p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}
            {submitted && <p className="form-feedback" role="status">Thank you. Your request has been received by Biz3X. Our team will review the details and contact you.</p>}
            <small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your request. Please do not include passwords, payment-card data or other sensitive credentials.</small>
          </form>
        </div></section>
      </main>
      <footer className="footer"><div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Business Growth. Simplified.</span><button type="button" onClick={onBack}>Back to all services</button></div></footer>
    </div>
  );
}
