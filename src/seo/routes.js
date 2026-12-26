// Single source of truth for page-level SEO. Used by the build step (scripts/prerender-seo.mjs) to write
// real HTML for each page, and by the browser (applySeo.js) to keep tags right while visitors navigate.
import { industryExtras } from "../data/industryExtras.js";
import { webDesign2027, webDesign2027Sections, virtualAssistant, virtualAssistantSections, WEB_DESIGN_2027_PUBLISHED } from "../data/seoContent.js";

export const SITE = "https://biz3xglobal.com";
export const ORG_ID = `${SITE}/#organization`;
export const EMAIL = "biz3xofficial@gmail.com";

const industryCommon = "Remote support for small businesses in the US and the UK. Scope and price are agreed in writing before any work begins, and Biz3X does not guarantee leads, sales or search rankings.";

export const homeFaqs = [
  ["How much does it cost?", "Our monthly support packages, website prices and add-ons are all listed upfront on our pricing page. Every proposal confirms the exact scope and price before you commit."],
  ["Who pays for advertising?", "Ads Management is an optional add-on. Advertising spend is not included: you pay Google, Meta or the advertising platform directly, and you approve the budget before any campaign launches or a budget increases."],
  ["Do you provide accounting or tax services?", "No. Our accounting administration is limited to structured record entry and organisation. It is not licensed public accounting, auditing, legal advice or tax advice."],
  ["Do you guarantee results?", "No. We don't promise guaranteed leads, sales or search rankings. We commit to the agreed work, delivered carefully, with regular reporting so you can see what was done."],
];

export const routes = [
  { path: "/", type: "home", title: "Biz3X | Your Business Operations & Digital Growth Partner",
    description: "Biz3X is your business operations and digital growth partner. Get back-office support, digital marketing, website development and e-commerce operations for your small business.",
    h1: "More than an agency. A partner in your business growth.",
    summary: "Biz3X takes time to understand your business, your challenges and your goals, then gives you the right support to move forward: website design and development, digital marketing, online store management and back-office support, under one roof. Biz3X works remotely with small businesses in the US and the UK.",
    points: ["Nine services under one roof: invoices and accounts, inventory and products, virtual assistant, data and reporting, marketing and SEO, websites and software, e-commerce and orders, online platforms, AI visibility and GEO.", "Monthly support packages from $399 per month, with website projects and optional Ads Management priced on the pricing page.", "Scope and price are agreed with you before any work begins.", "Biz3X does not guarantee leads, sales or search rankings."],
    faqs: homeFaqs },
  { path: "/pricing", type: "page", title: "Pricing | Biz3X Monthly Support Packages & Website Pricing",
    description: "Biz3X pricing in US dollars: Essential Support $399/month, Growth Support $599/month, optional Ads Management +$99/month, and one-time website builds from $399 with required $49/month hosting.",
    h1: "Clear pricing. No surprises.",
    summary: "Every package starts with a conversation about your business, so the work fits what you actually need. All prices are in US dollars.",
    points: ["Essential Support: $399 per month. Social media content, Google Business Profile management, standard local SEO and listing updates, basic website maintenance, a quarterly AI visibility check and a monthly activity report.", "Growth Support: $599 per month. More content, enhanced local SEO and listing optimisation, enhanced website maintenance, a monthly AI visibility check, monthly performance reporting and priority support.", "Ads Management add-on: +$99 per month management fee for Google Ads and/or Meta Ads. Advertising spend is not included and is paid directly to the platform. Biz3X does not guarantee leads, sales, clicks or conversions.", "Website development, one time: basic one-page website $399, 5-page website $1,199, 10-page website $2,499, e-commerce website from $2,999, website redesign from $599.", "Website hosting at $49 per month is required for every website Biz3X builds. Domain registration is charged separately unless expressly included.", "AI Visibility & GEO: free AI visibility snapshot, AI Visibility Audit $199 one-time, Generative Engine Optimisation (GEO) from $399, AI Visibility Monitoring $79 per month. Biz3X does not guarantee AI mentions, recommendations or rankings.", "Other services, such as invoice processing, virtual assistant support and platform management, are quoted for your needs."] },
  { path: "/about/", type: "page", title: "About Biz3X | Business Operations & Digital Growth Partner",
    description: "Learn about Biz3X, a remote business operations and digital growth partner for small businesses. Simplify. Strengthen. Scale.",
    h1: "About Biz3X: Simplify. Strengthen. Scale.",
    summary: "Your Business Operations & Digital Growth Partner. Biz3X brings business support, digital expertise and technology together to help simplify time-consuming work, ease everyday pressure and support the way your business operates." },
  { path: "/faqs", type: "page", title: "FAQs | Biz3X Business Operations & Digital Growth Support",
    description: "Answers to common questions about Biz3X services for restaurants, retail, grocery, salons, e-commerce and professional services, including scope, pricing and what we do not do.",
    h1: "Frequently asked questions", summary: "Straight answers about how Biz3X works with small businesses, what is included and what is not.", faqsFromApp: true },
  { path: "/industries/restaurants", type: "industry", name: "Restaurants & cafés", title: "Restaurant Digital Operations Support | Biz3X",
    description: "Practical digital operations support for independent restaurants: delivery menu maintenance, online ordering coordination, website updates and customer enquiry administration.",
    h1: "Digital operations support for independent restaurants",
    summary: "Biz3X helps restaurants keep delivery menus, ordering links, website details and customer enquiries accurate and organised, so owners and managers can focus on guests. " + industryCommon },
  { path: "/industries/liquor-stores", type: "industry", name: "Liquor & wine stores", title: "Liquor & Wine Store Operations Support | Biz3X",
    description: "Back-office and digital support for liquor and wine retailers: product data, vendor invoices, catalogue updates and local presence, delivered remotely by Biz3X.",
    h1: "Operations support for liquor and wine retailers",
    summary: "Biz3X helps liquor and wine retailers organise high-SKU product data, vendor invoices and catalogue updates, and keep their local presence accurate. Pricing, stock and regulated sales decisions remain with the retailer. " + industryCommon },
  { path: "/industries/convenience-stores", type: "industry", name: "Convenience stores", title: "Convenience Store Back-Office & Local SEO Support | Biz3X",
    description: "Remote back-office, product data, Google Business Profile and local search support for independent convenience stores in the US and UK.",
    h1: "Back-office and digital support for convenience stores",
    summary: "Biz3X helps convenience stores keep product and price records, vendor invoices, Google Business Profile, local listings, website and social media organised and current, so nearby customers find accurate hours and offers. " + industryCommon,
    points: ["Product and price records, vendor invoices and payables.", "Google Business Profile upkeep and local search.", "A simple website with hours, location and what you stock.", "Social media and offers, with Ads Management available as an add-on."] },
  { path: "/industries/grocery", type: "industry", name: "Grocery", title: "Grocery Store Catalogue & Local SEO Support | Biz3X",
    description: "Catalogue, supplier invoice, Google Business Profile and delivery-listing support for independent grocery stores, delivered remotely by Biz3X.",
    h1: "Back-office and digital support for independent grocery stores",
    summary: "Biz3X helps grocery stores manage product catalogues, supplier invoices, delivery-platform listings, Google Business Profile and local search, with your team approving anything customer-facing. " + industryCommon,
    points: ["Product catalogue care and supplier invoices.", "Grocery and delivery listings kept accurate.", "Google Business Profile, local search and website.", "Social media for weekly offers and seasonal products."] },
  { path: "/industries/salons", type: "industry", name: "Salons", title: "Salon Marketing, Booking Profiles & Local SEO Support | Biz3X",
    description: "Booking profiles, Google Business Profile, social media, website and admin support for independent salons, delivered remotely by Biz3X.",
    h1: "Back-office and digital support for salons",
    summary: "Biz3X helps salons keep their Google profile, booking links, service menus, website, social media and enquiries accurate and organised, so the right clients can see what you offer and how to book. " + industryCommon,
    points: ["Booking and business profiles kept accurate.", "Google Business Profile upkeep and local search.", "Website with a clear way to call or book.", "Social media content and enquiry organisation."] },
  { path: "/insights", type: "page", title: "Insights & Blog | Biz3X",
    description: "Practical guides on back-office work, local SEO, delivery platforms and e-commerce listings for small businesses, from Biz3X.",
    h1: "Insights & Blog", summary: "Practical guides for small businesses on back-office work, local search, delivery platforms and product listings." },
  { path: "/web-development", type: "page", title: "Small Business Website Design Packages 2027 | Biz3X", description: "Small business website design packages for 2027: landing pages from $399, 5-page sites $1,199, online stores and redesigns. Clear prices agreed in writing.", h1: "Small business website design that makes it easy for customers to choose you.",
    summary: "Biz3X plans, designs, builds and launches responsive business websites, online stores, redesigns and custom web apps, remotely, with the scope and price agreed in writing before any work begins.",
    points: ["Website prices: basic one-page business website $399, 5-page business website $1,199, 10-page business website $2,499, e-commerce website from $2,999, website redesign from $599.", "Website hosting at $49 per month is required for every website Biz3X builds and includes SSL configuration, basic uptime monitoring and basic technical support.", "A basic website includes responsive design, contact and enquiry section, basic on-page SEO setup, testing and deployment.", "Custom web apps, customer portals and dashboards are scoped and quoted separately.", "Biz3X does not guarantee search rankings, leads or sales."],
    faqs: [
      ["How much does a website cost?", "Website prices are listed on our pricing page: a basic one-page website is $399, a 5-page website is $1,199, a 10-page website is $2,499, an e-commerce website starts from $2,999 and a redesign starts from $599. Every website also needs hosting at $49 per month. Your proposal confirms the exact scope and price before you commit."],
      ["Is hosting really required?", "Yes. Website hosting at $49 per month is required for every website Biz3X builds. It includes hosting, SSL configuration, basic uptime monitoring, routine backups where supported by the hosting setup and basic technical support."],
      ["Is the domain name included?", "Not unless your proposal says so. Domain registration and renewal are charged separately unless expressly included."],
      ["Will my website rank first on Google?", "We can't promise rankings. A basic on-page SEO setup is part of the basic website, and our Digital marketing & SEO service can build on it. Search results depend on many things outside anyone's control."],
      ["Can you build something custom, such as a customer portal?", "Yes, we plan and build web applications, customer portals and dashboards. Anything beyond the listed website packages is scoped separately, and no feature is treated as included until it is written into the agreed scope."],
    ] },
  { path: "/web-design-2027", type: "guide", name: "Web design in 2027", published: WEB_DESIGN_2027_PUBLISHED, title: "Web Design Trends 2027 for Small Businesses | Biz3X",
    description: "6 web design trends for 2027 that help small businesses, what to skip, what a website costs, ideas by industry and a 10-minute checklist.",
    h1: webDesign2027.h1, summary: webDesign2027.intro, sections: webDesign2027Sections, faqs: webDesign2027.faqs },
  { path: "/privacy", type: "page", title: "Privacy Policy | Biz3X", description: "How Biz3X collects, uses and protects information.", h1: "Privacy Policy", summary: "How Biz3X collects, uses and protects information.", noindexFallback: false },
  { path: "/terms", type: "page", title: "Terms of Service | Biz3X", description: "The terms that apply when you use the Biz3X website and services.", h1: "Terms of Service", summary: "The terms that apply when you use the Biz3X website and services." },
  { path: "/refund-policy", type: "page", title: "Refund Policy | Biz3X", description: "Biz3X has a strict no-refund policy. All fees paid for services are non-refundable. Read how payments, cancellations and ad spend work.", h1: "Refund Policy", summary: "Biz3X has a strict no-refund policy: all fees paid for services are non-refundable. Ad spend is paid directly to the advertising platforms." },
  { path: "/services/invoice-processing-accounts-administration", type: "service", name: "Invoice processing & accounts administration", title: "Invoice Processing & Accounts Administration | Biz3X", description: "Organize supplier invoices, purchase-order matching, expense records and accounts payable tracking with remote invoice administration support from Biz3X.", h1: "Invoice processing & accounts administration", summary: "Invoice entry, purchase-order matching, expense categorisation and payables tracking." },
  { path: "/services/inventory-product-management", type: "service", name: "Inventory & product management", title: "Inventory & Product Management Services | Biz3X", description: "Improve product data and stock visibility with SKU setup, supplier price-list updates, catalogue maintenance and inventory reporting support from Biz3X.", h1: "Inventory & product management", summary: "Product data, SKUs, supplier price lists, stock records and catalogue updates." },
  { path: "/services/virtual-assistant-back-office-support", type: "service", name: "Virtual assistant & back-office support", title: "Virtual Assistant Services for Small Business | Biz3X", description: "Virtual assistant services for small businesses in the US and UK: inbox, calendar, data entry, vendor follow-ups and back-office support. Get a written quote.", h1: virtualAssistant.h1, summary: virtualAssistant.intro, sections: virtualAssistantSections, faqs: virtualAssistant.faqs },
  { path: "/services/data-management-reporting", type: "service", name: "Data management & reporting", title: "Data Management & Business Reporting Services | Biz3X", description: "Turn scattered spreadsheets into organized business information with data cleanup, consolidation, operational trackers, dashboards and recurring reports.", h1: "Data management & reporting", summary: "Data clean-up, practical templates and management summaries." },
  { path: "/services/website-software-solutions", type: "service", name: "Website & software solutions", title: "Custom Web Apps, Portals & Business Software | Biz3X", description: "Custom web applications, customer portals, dashboards, online stores and workflow integrations for small businesses, planned and built by Biz3X.", h1: "Website & software solutions", summary: "Responsive websites, online storefronts, web apps and business dashboards." },
  { path: "/services/digital-marketing-seo", type: "service", name: "Digital marketing & SEO", title: "Digital Marketing, SEO & Social Media Services | Biz3X", description: "Strengthen online visibility with SEO, local search support, social media management, content planning and Google or Meta advertising campaign support.", h1: "Digital marketing & SEO", summary: "SEO, local search, social media, content and paid ads support." },
  { path: "/services/e-commerce-order-processing-support", type: "service", name: "E-commerce & order processing support", title: "E-Commerce & Online Order Processing Support | Biz3X", description: "Manage product listings, catalogue updates, order queues, fulfilment coordination, returns administration and customer enquiries with Biz3X e-commerce support.", h1: "E-commerce & order processing support", summary: "Product listings, catalogue updates, order monitoring and customer enquiries." },
  { path: "/services/ai-visibility-geo", type: "service", name: "AI visibility & GEO", title: "AI Visibility & Generative Engine Optimisation (GEO) | Biz3X", description: "See whether ChatGPT, Gemini, Perplexity and Google AI mention your business, and fix the listings and website details they rely on. No guaranteed rankings.", h1: "When customers ask AI where to go, does it name you?", summary: "Biz3X checks what AI assistants such as ChatGPT, Gemini, Perplexity and Google AI Mode say about your business and your competitors, fixes the listings and website details they rely on, then checks again. Services: AI Visibility Audit, AI Competitor Analysis, Website AI Readiness Audit, Generative Engine Optimisation (GEO) and AI Visibility Monitoring. No guaranteed AI rankings or recommendations." },
  { path: "/services/online-platform-management", type: "service", name: "Online platform management", title: "Online Platform & Marketplace Management | Biz3X", description: "Maintain restaurant delivery menus, marketplace listings, online store catalogues, grocery delivery details and booking profiles across supported platforms.", h1: "Online platform management", summary: "Accurate listings on delivery apps, marketplaces and booking platforms." },
  { path: "/business-launch", type: "offer", title: "$99 Business Website Launch Offer | Biz3X",
    description: "Get a custom, mobile-ready business landing page for a $99 one-time setup plus $49/month hosting. Register in minutes and check out securely with PayPal.",
    h1: "Your business deserves a better first impression.",
    summary: "The Biz3X Business Launch offer gives a small business a professional, mobile-ready landing page where customers can see what it does and get in touch. Pay a $99 one-time setup fee and $49 per month for hosting, both authorized through PayPal.",
    points: ["$99 one-time setup fee, then $49 per month hosting subscription.", "A custom business landing page that works on mobile, tablet and desktop.", "A business details and contact enquiry section.", "Secure checkout through PayPal; payment is complete only when PayPal confirms the subscription.", "No artificial customer limit."],
    faqs: [
      ["What do I pay for the Business Launch offer?", "A one-time $99 setup fee, then a $49 monthly hosting subscription. Both are authorized through PayPal at checkout."],
      ["Do I need a website already?", "No. Biz3X builds a custom business landing page from the details you share in the registration form."],
      ["Is checkout secure?", "Yes. Payment is handled by PayPal, and your order is not complete until PayPal confirms the subscription."],
      ["Can I use my own domain name?", "Enter your preferred domain name in the registration form and the Biz3X team will follow up with you."]
    ] },
];

// Industry pages show their FAQs on the page (IndustryExtras.jsx); mirror them here for FAQPage markup.
routes.forEach((r) => {
  if (r.type !== "industry" || r.faqs) return;
  const extras = industryExtras[r.path.slice("/industries/".length)];
  if (extras) r.faqs = extras.faqs;
});

// Cloudflare Pages serves each page at its address with a trailing slash and redirects the version without one,
// so canonical links, the sitemap and structured data all use the slash.
export const urlFor = (path) => `${SITE}${/[#?]/.test(path) || path.endsWith("/") ? path : `${path}/`}`;
export const pageUrl = (r) => urlFor(r.path);

export const byPath = (path) => {
  const norm = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
  return routes.find((r) => norm(r.path) === norm(path)) || null;
};
