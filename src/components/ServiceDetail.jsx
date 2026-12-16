import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, CalendarDays, ClipboardList, Mail, MessageCircle, ShieldCheck , CalendarClock } from "lucide-react";
import CountrySearchSelect from "./CountrySearchSelect.jsx";
import { aiVisibilityPrices } from "./PricingSection.jsx";

const details = {
  "01": {
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=76",
    imageAlt: "Invoice processing and finance administration workspace",
    intro: "Clear, dependable invoice administration that helps you keep supplier records organized and gives your team a more reliable view of what needs attention.",
    overview: "We support the administrative side of your accounts payable workflow. From capturing invoice information to organizing supporting documents and matching invoices against purchase orders, we help make routine finance administration more consistent.",
    deliverables: ["Supplier invoice data entry and indexing", "Purchase-order and delivery-document matching support", "Expense categorization using your existing chart or rules", "Accounts payable trackers and due-date visibility", "Duplicate checks and missing-information flags", "Organized digital folders and periodic status reports"],
    fit: "Small and growing businesses, retailers, distributors and service teams handling recurring supplier bills.",
    boundary: "Biz3X provides administrative processing and record organization—not statutory accounting, tax advice, audit, payment authorization or regulated financial services."
  },
  "02": {
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=76",
    imageAlt: "Organized warehouse inventory and product storage",
    intro: "Better product information and stock visibility, with practical support for the catalogues, supplier lists and inventory records your team relies on.",
    overview: "We help maintain accurate, consistent product and inventory information across spreadsheets, POS tools and e-commerce platforms. The workflow is shaped around your existing systems and the way your products move.",
    deliverables: ["SKU and product master creation or cleanup", "Product descriptions, attributes and category organization", "Supplier price-list entry and comparison support", "Stock movement and replenishment trackers", "Catalogue uploads and routine listing updates", "Inventory summaries and exception reports"],
    fit: "Retailers, wholesalers, distributors and online sellers managing large or frequently changing product ranges.",
    boundary: "Inventory updates depend on the source records and system access you authorize. Physical stock counts and independent verification are scoped separately."
  },
  "03": {
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=76",
    imageAlt: "Remote team collaborating on business operations",
    intro: "A reliable extra pair of hands for the daily coordination tasks that compete with your time and attention.",
    overview: "We provide remote administrative assistance built around agreed priorities. Work can be scheduled as recurring support or arranged for a defined project, with clear task lists and communication routines.",
    deliverables: ["Inbox sorting, drafting and follow-up tracking", "Calendar coordination and appointment scheduling", "Vendor and customer follow-up administration", "Document formatting, filing and data entry", "Research and preparation of routine summaries", "Recurring task lists and weekly activity updates"],
    fit: "Founders, owner-managed businesses and lean teams that need consistent administrative capacity.",
    boundary: "We work within permissions and instructions you provide. Sensitive approvals, financial transactions and legally binding decisions remain with your authorized team."
  },
  "04": {
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=76",
    imageAlt: "Business data analytics dashboard on a screen",
    intro: "Turn scattered spreadsheets and operational records into structured information your team can understand and act on.",
    overview: "We clean, organize and consolidate business data, then prepare practical trackers and reports around the questions you need answered. We focus on clarity, consistency and repeatable reporting.",
    deliverables: ["Spreadsheet cleanup, formatting and deduplication", "Data consolidation from agreed source files", "Operational trackers and reusable templates", "Sales, stock, expense or activity summaries", "Dashboard preparation and KPI visualization", "Scheduled reporting packs and data-quality checks"],
    fit: "Small businesses that manage important operational information across multiple spreadsheets or tools.",
    boundary: "Reports are based on the completeness and accuracy of source data supplied. We do not provide statutory audit, assurance or regulated financial advice."
  },
  "05": {
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=76",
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
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=76",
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
  "09": {
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=76",
    imageAlt: "Business visibility analytics on a laptop dashboard",
    intro: "Find out whether AI assistants such as ChatGPT, Gemini, Perplexity and Google AI Mode mention your business when customers ask for recommendations, and improve the information they rely on.",
    overview: "More customers now ask AI assistants where to eat, shop or book. Biz3X checks what these tools say about your business and your competitors, reviews the listings, reviews and website details they draw on, and helps correct what is missing or wrong. Every check is repeated several times, because AI answers vary, and results are reported as mention rates rather than rankings.",
    deliverables: [
      "AI Visibility Audit: customer-style questions asked in ChatGPT, Gemini, Perplexity and Google AI Mode, with mention rates and accuracy notes",
      "AI Competitor Analysis: the same questions scored for up to three competitors, with the sources each AI cites",
      "Website AI Readiness Audit: schema markup, sitemap, technical SEO, content structure and trust signals",
      "Generative Engine Optimisation (GEO): approved fixes to listings, schema markup, FAQ and About content",
      "AI Visibility Monitoring: a monthly re-check of the same questions with a short report",
      "A prioritised fix list and a before-and-after comparison after approved changes"
    ],
    fit: "Restaurants, liquor and wine stores, salons, grocery and convenience stores and other local businesses that want to know how AI assistants describe them to nearby customers.",
    boundary: "AI answers are produced by third-party companies and change often. Biz3X does not guarantee that any AI assistant will mention or recommend your business, or any ranking, lead or sale. Changes to your listings or website are made only with your approval and the access you authorise. Paid tools or platform fees, if any are needed, are agreed in advance."
  },
  "07": {
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=76",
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
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=76",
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
      { title: "Food delivery & restaurant marketplaces", description: "Menu, modifier, photo, price, availability and store-hour maintenance for restaurant merchants.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75", imageAlt: "Restaurant dining room prepared for online food orders", platforms: ["DoorDash", "Uber Eats", "Grubhub", "Postmates legacy support"] },
      { title: "E-commerce marketplaces", description: "Product listings, catalog attributes, SKU data, approved price and stock updates.", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=75", imageAlt: "E-commerce order and product management workspace", platforms: ["Amazon Seller Central", "Walmart Marketplace", "eBay", "Etsy", "Target Plus", "Faire"] },
      { title: "Online store platforms", description: "Storefront catalog, collections, product content, promotions and routine store administration.", image: "https://images.unsplash.com/photo-1556741979-3b7e2e5c6f4d?auto=format&fit=crop&w=900&q=75", imageAlt: "Online retail product packing and fulfillment workspace", platforms: ["Shopify", "WooCommerce", "BigCommerce", "Squarespace Commerce"] },
      { title: "Grocery & local delivery", description: "Grocery product catalogs, store information, availability and local delivery listings.", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=75", imageAlt: "Fresh grocery produce displayed in a store", platforms: ["Instacart", "Shipt", "Uber Direct", "Gopuff"] },
      { title: "Reservations, appointments & services", description: "Business profiles, service menus, booking information, hours and appointment details.", image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=75", imageAlt: "Service business team coordinating customer appointments", platforms: ["OpenTable", "Resy", "Mindbody", "Fresha"] }
    ]
  }
};


const serviceSeo = {
  "01": {
    title: "Invoice Processing & Accounts Administration | Biz3X",
    description: "Organize supplier invoices, purchase-order matching, expense records and accounts payable tracking with remote invoice administration support from Biz3X."
  },
  "02": {
    title: "Inventory & Product Management Services | Biz3X",
    description: "Improve product data and stock visibility with SKU setup, supplier price-list updates, catalogue maintenance and inventory reporting support from Biz3X."
  },
  "03": {
    title: "Virtual Assistant & Back-Office Support | Biz3X",
    description: "Delegate inbox management, calendar coordination, vendor follow-ups, document organization and routine administration to Biz3X's remote support team."
  },
  "04": {
    title: "Data Management & Business Reporting Services | Biz3X",
    description: "Turn scattered spreadsheets into organized business information with data cleanup, consolidation, operational trackers, dashboards and recurring reports."
  },
  "05": {
    title: "Website Design & Custom Software Development | Biz3X",
    description: "Plan and build responsive business websites, e-commerce storefronts, customer portals, web applications, dashboards and workflow integrations with Biz3X."
  },
  "06": {
    title: "Digital Marketing, SEO & Social Media Services | Biz3X",
    description: "Strengthen online visibility with SEO, local search support, social media management, content planning and Google or Meta advertising campaign support."
  },
  "07": {
    title: "E-Commerce & Online Order Processing Support | Biz3X",
    description: "Manage product listings, catalogue updates, order queues, fulfilment coordination, returns administration and customer enquiries with Biz3X e-commerce support."
  },
  "09": {
    title: "AI Visibility & Generative Engine Optimisation (GEO) | Biz3X",
    description: "See whether ChatGPT, Gemini, Perplexity and Google AI mention your business, and fix the listings and website details they rely on. No guaranteed rankings."
  },
  "08": {
    title: "Online Platform & Marketplace Management | Biz3X",
    description: "Maintain restaurant delivery menus, marketplace listings, online store catalogues, grocery delivery details and booking profiles across supported platforms."
  }
};

// Typical timelines shown on each service page. Estimates only; the proposal confirms dates.
export const serviceTimelines = {
  "01": [["Setup", "about 1 week (access, formats, first batch)"], ["Then", "ongoing, to an agreed weekly or monthly schedule"]],
  "02": [["Setup", "1–2 weeks to organise product and stock data"], ["Then", "ongoing updates as products and prices change"]],
  "03": [["Start", "within about 1 week of agreeing tasks and access"], ["Then", "ongoing, during agreed hours"]],
  "04": [["First report", "1–2 weeks after we receive your data"], ["Then", "weekly or monthly reporting, as agreed"]],
  "05": [["One-page website", "about 1–2 weeks"], ["Multi-page website", "about 3–4 weeks"], ["Online store or web app", "about 4–8 weeks, depending on scope"]],
  "06": [["Setup", "1–2 weeks (profiles, listings, content plan)"], ["Then", "ongoing monthly work and reporting"]],
  "07": [["Setup", "about 1 week"], ["Then", "ongoing order and support handling"]],
  "08": [["Setup", "1–2 weeks to align listings across platforms"], ["Then", "ongoing updates as menus, products and hours change"]],
  "09": [["Free snapshot", "about 2 business days"], ["AI Visibility Audit", "about 5–7 business days"], ["GEO fixes", "about 2–4 weeks"], ["Monitoring", "a monthly re-check"]],
};

const caseStudies = {
  restaurant: {
    category: "Restaurants & hospitality",
    title: "When every delivery platform becomes another job",
    challenge: "A restaurant team is balancing dine-in service, phone enquiries and several delivery marketplaces. A menu price changes, but one platform still shows the old version. Promotions, opening hours and item availability need repeated updates, leaving the owner with admin after closing.",
    approach: ["Maintain a single approved menu and update checklist for the channels in scope.", "Coordinate menu, price, availability and opening-hour updates across authorized platforms.", "Organize customer review and enquiry responses using agreed brand guidance.", "Provide recurring admin support around the restaurant's operating priorities."],
    value: "A defined block of recurring work can be scoped by platform, update volume and response coverage, rather than hiring separate help for each platform task.",
    note: "Platform access, account permissions and each marketplace's rules apply."
  },
  retail: {
    category: "Liquor & beverage retail",
    title: "The store is busy, but product information is scattered",
    challenge: "A neighborhood beverage retailer has supplier price lists in email, product details in spreadsheets and frequent customer questions about availability. New products arrive, but online listings and social posts fall behind. The owner spends evenings reconciling information.",
    approach: ["Clean and organize product and supplier data in an agreed catalogue format.", "Assist with product listing updates and approved promotional content.", "Organize invoice entry and supplier-document records for owner review.", "Keep business information and customer-facing updates consistent across approved channels."],
    value: "A focused monthly support allocation can cover product data, routine listing changes and administration. Stock, pricing and regulated sales decisions remain with the retailer.",
    note: "Alcohol-related advertising, age-gating, sales and platform activity must follow applicable local laws and channel policies. Biz3X does not provide licensing or legal advice."
  },
  salon: {
    category: "Salons, spas & beauty",
    title: "Missed enquiries mean empty appointment slots",
    challenge: "A salon receives booking requests through calls, social messages and its website. Replies are delayed during appointments, reminders are inconsistent and customer details sit in different places.",
    approach: ["Connect or configure the booking journey using the salon's chosen tools.", "Create clear enquiry, confirmation and reminder workflows.", "Organize customer follow-up lists and service information with appropriate consent.", "Support local search presence and a practical social content calendar."],
    value: "The salon can begin with booking workflow setup and a clearly defined admin allocation, then add social or search support when useful.",
    note: "Booking software subscriptions and third-party messaging fees are separate unless expressly included."
  },
  grocery: {
    category: "Grocery & convenience",
    title: "Thousands of small product changes create a big workload",
    challenge: "A grocery store has frequent supplier changes, new SKUs, price adjustments and out-of-stock items. Product information is inconsistent across spreadsheets, point-of-sale records and online ordering channels.",
    approach: ["Standardize product data, categories, identifiers and update sheets.", "Process approved catalogue and price changes with a review trail.", "Assist with online ordering catalogue maintenance and order administration.", "Prepare exception reports for missing, duplicate or outdated product details."],
    value: "A repeatable catalogue process can reduce rework and let the store delegate batches of data maintenance rather than diverting floor staff.",
    note: "Inventory counts, final prices and stock availability must be confirmed by the retailer or its connected system."
  },
  ecommerce: {
    category: "Retail & e-commerce",
    title: "More products online, but operations cannot keep up",
    challenge: "A small retailer is expanding from a physical shop to an online store. Product photos, descriptions, variants and shipping details are incomplete. Orders arrive from different channels, and customer questions about delivery and returns interrupt the team.",
    approach: ["Build or improve the online storefront and product-page structure.", "Prepare consistent product descriptions, attributes and image specifications.", "Support order-status administration and customer-service queues.", "Set up practical reporting for catalogue completeness and recurring issues."],
    value: "The retailer can phase the work: first improve storefront essentials, then outsource a defined number of listings or support hours as the workload grows.",
    note: "Payment processing, shipping, marketplace and software subscriptions remain subject to provider fees."
  },
  professional: {
    category: "Professional & home services",
    title: "Good work gets delivered, but follow-up gets lost",
    challenge: "A small consultancy or home-service contractor receives enquiries from referrals, web forms and social channels. Details are spread across inboxes, estimates take time to prepare and follow-ups depend on memory.",
    approach: ["Create a simple lead intake and tracking process.", "Organize appointment, estimate and follow-up administration.", "Improve website service pages and enquiry forms around the services offered.", "Support local SEO and content that answers common customer questions."],
    value: "A small business can delegate repeatable administration and maintain a professional digital presence without adding multiple permanent roles.",
    note: "Professional advice, regulated services, estimates and contractual decisions remain the responsibility of the business."
  }
};

const relatedScenarios = {
  "01": [caseStudies.retail],
  "02": [caseStudies.retail, caseStudies.grocery],
  "03": [caseStudies.professional],
  "04": [caseStudies.grocery],
  "05": [caseStudies.ecommerce, caseStudies.professional],
  "06": [caseStudies.salon, caseStudies.professional],
  "07": [caseStudies.ecommerce],
  "08": [caseStudies.restaurant],
  "09": [caseStudies.retail, caseStudies.salon]
};

export default function ServiceDetail({ service, services = [], onSelectService, onBack, form, update, onSubmit, submitBusy, submitError, submitted }) {
  if (!service) return null;
  const detail = details[service.number] || details["01"];
  const seo = serviceSeo[service.number] || serviceSeo["01"];
  useEffect(() => {
    const pageUrl = `https://biz3x.pages.dev/services/${service.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    document.title = seo.title;

    const setMeta = (selector, attribute, value, create) => {
      let element = document.head.querySelector(selector);
      if (!element && create) {
        element = document.createElement("meta");
        if (selector.includes('property=')) element.setAttribute("property", create);
        else element.setAttribute("name", create);
        document.head.appendChild(element);
      }
      if (element) element.setAttribute(attribute, value);
    };
    setMeta('meta[name="description"]', "content", seo.description, "description");
    setMeta('meta[property="og:type"]', "content", "website", "og:type");
    setMeta('meta[property="og:title"]', "content", seo.title, "og:title");
    setMeta('meta[property="og:description"]', "content", seo.description, "og:description");
    setMeta('meta[property="og:url"]', "content", pageUrl, "og:url");
    setMeta('meta[name="twitter:card"]', "content", "summary_large_image", "twitter:card");
    setMeta('meta[name="twitter:title"]', "content", seo.title, "twitter:title");
    setMeta('meta[name="twitter:description"]', "content", seo.description, "twitter:description");

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", pageUrl);

    const serviceUrl = pageUrl;
    const serviceStructuredData = {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${serviceUrl}#service`,
      "name": service.title,
      "serviceType": service.title,
      "description": seo.description,
      "url": serviceUrl,
      "provider": { "@id": "https://biz3x.pages.dev/#organization" },
      "areaServed": "Worldwide",
      "availableChannel": {
        "@type": "ServiceChannel",
        "serviceUrl": "https://biz3x.pages.dev/#contact"
      }
    };
    let serviceSchema = document.head.querySelector('script[data-biz3x-service-schema="true"]');
    if (!serviceSchema) {
      serviceSchema = document.createElement("script");
      serviceSchema.type = "application/ld+json";
      serviceSchema.setAttribute("data-biz3x-service-schema", "true");
      document.head.appendChild(serviceSchema);
    }
    serviceSchema.textContent = JSON.stringify(serviceStructuredData);

  }, [service.number, service.title, seo.description, seo.title]);

  const scrollToForm = (type) => {
    update("requestType")({ target: { value: type } });
    window.setTimeout(() => document.getElementById("service-request")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  return (
    <div className="site-shell service-detail-shell">
      <div className="rd-wrap rd-backbar"><button className="service-back-link" type="button" onClick={onBack}><ArrowLeft size={16}/> All services</button></div>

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
          <div className="eyebrow"><span className="eyebrow-line"/> YOUR BUSINESS OPERATIONS &amp; DIGITAL GROWTH PARTNER · SERVICE {service.number}</div>
          <div className="service-detail-title-row"><div><h1>{service.title}</h1><p>{detail.intro}</p></div><span className="service-detail-icon"><service.icon size={34}/></span></div>
          <div className="service-detail-cta"><button className="button button-primary" type="button" onClick={() => scrollToForm("quote")}>Request a quotation <ArrowRight size={17}/></button><button className="button button-secondary" type="button" onClick={() => scrollToForm("consultation")}>Schedule a consultation <CalendarDays size={17}/></button></div>
          <figure className="service-hero-image"><img src={detail.image} alt={detail.imageAlt} loading="eager" fetchPriority="high" decoding="async"/><figcaption>{service.title} · Biz3X remote business support</figcaption></figure>
          <div className="service-detail-meta"><span>TAILORED TO YOUR BUSINESS</span><span>FLEXIBLE SCOPE</span><span>REMOTE-FIRST SUPPORT</span></div>
        </section>

        <section className="service-detail-content section-wrap">
          <article className="service-detail-overview"><div className="eyebrow"><span className="eyebrow-line"/> PRACTICAL BUSINESS SUPPORT</div><h2>We understand the work behind your business.<br/><span>Support built around your workflow.</span></h2><p>{detail.overview} We take time to understand the real-life process this service supports, so the work is shaped around your business rather than delivered as a disconnected task.</p><div className="service-fit"><b>Who this is for</b><p>{detail.fit}</p></div></article>
          <article className="service-deliverables"><div className="eyebrow"><span className="eyebrow-line"/> TYPICAL SCOPE</div><h3>What we can take care of</h3><ul>{detail.deliverables.map(item => <li key={item}><CheckCircle2 size={17}/>{item}</li>)}</ul>{serviceTimelines[service.number] && <div className="service-timeline"><h4><CalendarClock size={17}/> Typical timeline</h4><dl>{serviceTimelines[service.number].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p>Estimates only. Your proposal confirms the dates.</p></div>}<div className="service-boundary"><ShieldCheck size={18}/><p>{detail.boundary}</p></div></article>
        </section>

        {service.number === "06" && <section className="section-wrap ai-visibility-panel" aria-labelledby="ai-visibility-heading">
          <style>{`.ai-visibility-panel{margin-top:24px;margin-bottom:24px}.aiv-box{background:#0B1D3A;color:#fff;border-radius:18px;padding:44px;display:flex;flex-direction:column;gap:28px}.aiv-top{display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:flex-end}.aiv-top>div{flex:1 1 520px}.aiv-kicker{font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#F5821F;margin:0 0 10px}.aiv-box h2{color:#fff;margin:0 0 10px;font-size:clamp(26px,3vw,32px);line-height:1.2}.aiv-box p{color:#CBD5E1;margin:0}.aiv-cta{background:#F5821F;color:#0B1D3A;font-weight:600;text-decoration:none;padding:14px 20px;border-radius:12px;display:inline-flex;gap:8px;align-items:center}.aiv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.aiv-card{background:#13284A;border:1px solid #23406B;border-radius:12px;padding:22px}.aiv-card h3{color:#fff;font-size:18px;margin:0 0 8px}.aiv-card b{display:block;color:#5FD4D4;font-size:22px}.aiv-card small{color:#A8B5C8;font-size:13px}.aiv-note{font-size:14px;color:#A8B5C8 !important;border-top:1px solid #23406B;padding-top:18px}@media(max-width:640px){.aiv-box{padding:28px 22px}}`}</style>
          <div className="aiv-box">
            <div className="aiv-top">
              <div>
                <p className="aiv-kicker">New · AI Visibility &amp; GEO</p>
                <h2 id="ai-visibility-heading">Does ChatGPT recommend you, or your competitor?</h2>
                <p>We check how AI assistants describe your business, fix the listings and website details they rely on, and track the change.</p>
              </div>
              <a className="aiv-cta" href="/services/ai-visibility-geo">Explore AI Visibility &amp; GEO <ArrowRight size={18}/></a>
            </div>
            <div className="aiv-grid">
              {aiVisibilityPrices.map(([label, price, unit]) => <div className="aiv-card" key={label}><h3>{label}</h3><b>{price}</b><small>{unit}</small></div>)}
            </div>
            <p className="aiv-note">AI answers are controlled by third parties and change often. We don't guarantee rankings or recommendations; we measure, improve and report.</p>
          </div>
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

        <section className="service-related-insights section-wrap" aria-labelledby="service-related-heading">
          <div className="eyebrow"><span className="eyebrow-line"/> FURTHER READING</div>
          <div className="service-related-inner">
            <div><h2 id="service-related-heading">More practical business insights</h2><p>Explore guidance related to this service and the day-to-day work behind it.</p></div>
            <a className="button button-secondary" href={({"01":{"title":"Outsourcing Back-Office Work for Small Businesses","url":"/insights/outsourcing-back-office-work-small-business"},"02":{"title":"E-Commerce Product Listing & Catalogue Checklist","url":"/insights/ecommerce-product-listing-catalogue-checklist"},"03":{"title":"Outsourcing Back-Office Work for Small Businesses","url":"/insights/outsourcing-back-office-work-small-business"},"04":{"title":"Outsourcing Back-Office Work for Small Businesses","url":"/insights/outsourcing-back-office-work-small-business"},"05":{"title":"Local SEO Foundations for Small Businesses","url":"/insights/local-seo-foundations-small-business"},"06":{"title":"Local SEO Foundations for Small Businesses","url":"/insights/local-seo-foundations-small-business"},"09":{"title":"Local SEO Foundations for Small Businesses","url":"/insights/local-seo-foundations-small-business"},"07":{"title":"E-Commerce Product Listing & Catalogue Checklist","url":"/insights/ecommerce-product-listing-catalogue-checklist"},"08":{"title":"Keeping Restaurant Delivery Menus Consistent","url":"/insights/restaurant-delivery-platform-menu-consistency"}})[service.number].url}>Read related insight <ArrowUpRight size={16}/></a>
          </div>
        </section>

        <section className="service-custom-band"><div className="section-wrap service-custom-inner"><div><div className="eyebrow"><span className="eyebrow-line"/> NOT A ONE-SIZE-FITS-ALL PACKAGE</div><h2>Need something a little<br/><span>different?</span></h2><p>We do custom services too. Combine tasks, request a dedicated workflow or tell us about a challenge that doesn't fit neatly into a service list. We'll review your requirements and propose a scope that makes sense.</p></div><div className="custom-points"><div><CheckCircle2/><span><b>Choose only what you need</b><small>Start small or combine multiple services.</small></span></div><div><CheckCircle2/><span><b>Scope around your process</b><small>We discuss tools, volume, timelines and outcomes.</small></span></div><div><CheckCircle2/><span><b>Clear quotation before work</b><small>Deliverables, assumptions and pricing are agreed first.</small></span></div></div></div></section>

        <section className="service-request-section" id="service-request"><div className="section-wrap service-request-layout"><div className="service-request-copy"><div className="eyebrow"><span className="eyebrow-line"/> LET'S PLAN YOUR NEXT STEP</div><h2>Tell us what<br/><span>you have in mind.</span></h2><p>Share a few details and choose whether you'd like a quotation or a consultation. For larger requirements, include the scope, expected volumes, systems involved and target dates. We can review an RFQ or detailed brief you provide and follow up to clarify anything needed.</p><div className="service-request-points"><div><ClipboardList/><span><b>Detailed RFQ welcome</b><small>Describe your requirements or reference an attached brief in your message.</small></span></div><div><CalendarDays/><span><b>Consultation available</b><small>Request a call to discuss the project and possible approach.</small></span></div><div><Mail/><span><b>Direct follow-up</b><small>We'll review your enquiry and respond using your contact details.</small></span></div></div></div>

          <form className="contact-form service-rfq-form" onSubmit={onSubmit} noValidate>
            <div className="form-heading"><span>REQUEST A QUOTE / SCHEDULE A CONSULTATION</span><small>Tell us about your business and the support you need.</small></div>
            <div className="request-type-toggle"><button type="button" className={form.requestType === "quote" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"quote"}})}>Request a quotation</button><button type="button" className={form.requestType === "consultation" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"consultation"}})}>Schedule a consultation</button></div>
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
      
    </div>
  );
}
