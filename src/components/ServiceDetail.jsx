import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, CalendarDays, ClipboardList, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { countries } from "../data/countries.js";

const details = {
  "01": {
    intro: "Clear, dependable invoice administration that helps you keep supplier records organized and gives your team a more reliable view of what needs attention.",
    overview: "We support the administrative side of your accounts payable workflow. From capturing invoice information to organizing supporting documents and matching invoices against purchase orders, we help make routine finance administration more consistent.",
    deliverables: ["Supplier invoice data entry and indexing", "Purchase-order and delivery-document matching support", "Expense categorization using your existing chart or rules", "Accounts payable trackers and due-date visibility", "Duplicate checks and missing-information flags", "Organized digital folders and periodic status reports"],
    fit: "Small and growing businesses, retailers, distributors and service teams handling recurring supplier bills.",
    boundary: "Biz3X provides administrative processing and record organization—not statutory accounting, tax advice, audit, payment authorization or regulated financial services."
  },
  "02": {
    intro: "Better product information and stock visibility, with practical support for the catalogues, supplier lists and inventory records your team relies on.",
    overview: "We help maintain accurate, consistent product and inventory information across spreadsheets, POS tools and e-commerce platforms. The workflow is shaped around your existing systems and the way your products move.",
    deliverables: ["SKU and product master creation or cleanup", "Product descriptions, attributes and category organization", "Supplier price-list entry and comparison support", "Stock movement and replenishment trackers", "Catalogue uploads and routine listing updates", "Inventory summaries and exception reports"],
    fit: "Retailers, wholesalers, distributors and online sellers managing large or frequently changing product ranges.",
    boundary: "Inventory updates depend on the source records and system access you authorize. Physical stock counts and independent verification are scoped separately."
  },
  "03": {
    intro: "A reliable extra pair of hands for the daily coordination tasks that compete with your time and attention.",
    overview: "We provide remote administrative assistance built around agreed priorities. Work can be scheduled as recurring support or arranged for a defined project, with clear task lists and communication routines.",
    deliverables: ["Inbox sorting, drafting and follow-up tracking", "Calendar coordination and appointment scheduling", "Vendor and customer follow-up administration", "Document formatting, filing and data entry", "Research and preparation of routine summaries", "Recurring task lists and weekly activity updates"],
    fit: "Founders, owner-managed businesses and lean teams that need consistent administrative capacity.",
    boundary: "We work within permissions and instructions you provide. Sensitive approvals, financial transactions and legally binding decisions remain with your authorized team."
  },
  "04": {
    intro: "Turn scattered spreadsheets and operational records into structured information your team can understand and act on.",
    overview: "We clean, organize and consolidate business data, then prepare practical trackers and reports around the questions you need answered. We focus on clarity, consistency and repeatable reporting.",
    deliverables: ["Spreadsheet cleanup, formatting and deduplication", "Data consolidation from agreed source files", "Operational trackers and reusable templates", "Sales, stock, expense or activity summaries", "Dashboard preparation and KPI visualization", "Scheduled reporting packs and data-quality checks"],
    fit: "Small businesses that manage important operational information across multiple spreadsheets or tools.",
    boundary: "Reports are based on the completeness and accuracy of source data supplied. We do not provide statutory audit, assurance or regulated financial advice."
  },
  "05": {
    intro: "A practical digital foundation—from a professional website to custom software that fits the way your business actually operates.",
    overview: "We plan, design and develop digital experiences around your goals. Depending on scope, this can mean a new website, a customer portal, an internal dashboard, a workflow tool or an integration between systems.",
    deliverables: ["Business websites and landing pages", "E-commerce storefronts and catalogue experiences", "Custom web applications and client portals", "Internal dashboards and reporting interfaces", "Workflow automation and system integrations", "Ongoing maintenance, improvements and technical support"],
    fit: "Businesses that need a stronger online presence or software shaped around a specific operational process.",
    boundary: "Features, integrations, hosting, third-party subscriptions, support levels and handover documentation are agreed in the project quotation."
  },
  "06": {
    intro: "A consistent digital presence that helps the right customers discover your business and understand what you offer.",
    overview: "We help plan and manage practical digital marketing activities. The mix is tailored to your audience, location, capacity and goals—without promising artificial rankings or guaranteed advertising outcomes.",
    deliverables: ["SEO foundations and on-page content improvements", "Local search and Google Business Profile support", "Social media planning, publishing and coordination", "Website content and campaign landing pages", "Paid campaign setup and performance reporting support", "Content calendars and monthly activity summaries"],
    fit: "Local businesses and growing brands that want a more organized, consistent approach to digital visibility.",
    boundary: "Advertising spend, platform subscriptions, photography and specialist production are quoted separately where applicable. Search and campaign outcomes are not guaranteed."
  },
  "07": {
    intro: "Keep the moving parts of your online store organized—from product listings and order monitoring to customer and fulfilment coordination.",
    overview: "We support the operational work that keeps e-commerce orders moving. We can assist with catalogue upkeep, order status administration and coordination across your existing store, marketplace and fulfilment workflows.",
    deliverables: ["Product listing creation and catalogue maintenance", "Price, description and availability updates", "Order monitoring and exception tracking", "Customer enquiry and order-status administration", "Returns and fulfilment coordination support", "Daily or weekly store activity reports"],
    fit: "Online retailers and multi-channel sellers who need help maintaining store operations as order volumes grow.",
    boundary: "Refunds, payment handling, account ownership and fulfilment decisions remain under your control unless a specific authorized workflow is agreed."
  }
};

export default function ServiceDetail({ service, onBack, form, update, onSubmit, submitBusy, submitError, submitted }) {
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

      <main>
        <section className="service-detail-hero section-wrap">
          <div className="eyebrow"><span className="eyebrow-line"/> SERVICE {service.number} / BIZ3X SOLUTIONS</div>
          <div className="service-detail-title-row"><div><h1>{service.title}</h1><p>{detail.intro}</p></div><span className="service-detail-icon"><service.icon size={34}/></span></div>
          <div className="service-detail-cta"><button className="button button-primary" type="button" onClick={() => scrollToForm("quote")}>Request a quotation <ArrowRight size={17}/></button><button className="button button-secondary" type="button" onClick={() => scrollToForm("consultation")}>Book a consultation <CalendarDays size={17}/></button></div>
          <div className="service-detail-meta"><span>TAILORED TO YOUR BUSINESS</span><span>FLEXIBLE SCOPE</span><span>REMOTE-FIRST SUPPORT</span></div>
        </section>

        <section className="service-detail-content section-wrap">
          <article className="service-detail-overview"><div className="eyebrow"><span className="eyebrow-line"/> HOW WE CAN HELP</div><h2>Practical support.<br/><span>Built around your workflow.</span></h2><p>{detail.overview}</p><div className="service-fit"><b>Who this is for</b><p>{detail.fit}</p></div></article>
          <article className="service-deliverables"><div className="eyebrow"><span className="eyebrow-line"/> TYPICAL SCOPE</div><h3>What we can take care of</h3><ul>{detail.deliverables.map(item => <li key={item}><CheckCircle2 size={17}/>{item}</li>)}</ul><div className="service-boundary"><ShieldCheck size={18}/><p>{detail.boundary}</p></div></article>
        </section>

        <section className="service-custom-band"><div className="section-wrap service-custom-inner"><div><div className="eyebrow"><span className="eyebrow-line"/> NOT A ONE-SIZE-FITS-ALL PACKAGE</div><h2>Need something a little<br/><span>different?</span></h2><p>We do custom services too. Combine tasks, request a dedicated workflow or tell us about a challenge that doesn't fit neatly into a service list. We'll review your requirements and propose a scope that makes sense.</p></div><div className="custom-points"><div><CheckCircle2/><span><b>Choose only what you need</b><small>Start small or combine multiple services.</small></span></div><div><CheckCircle2/><span><b>Scope around your process</b><small>We discuss tools, volume, timelines and outcomes.</small></span></div><div><CheckCircle2/><span><b>Clear quotation before work</b><small>Deliverables, assumptions and pricing are agreed first.</small></span></div></div></div></section>

        <section className="service-request-section" id="service-request"><div className="section-wrap service-request-layout"><div className="service-request-copy"><div className="eyebrow"><span className="eyebrow-line"/> LET'S PLAN YOUR NEXT STEP</div><h2>Tell us what<br/><span>you have in mind.</span></h2><p>Share a few details and choose whether you'd like a quotation or a consultation. For larger requirements, include the scope, expected volumes, systems involved and target dates. We can review an RFQ or detailed brief you provide and follow up to clarify anything needed.</p><div className="service-request-points"><div><ClipboardList/><span><b>Detailed RFQ welcome</b><small>Describe your requirements or reference an attached brief in your message.</small></span></div><div><CalendarDays/><span><b>Consultation available</b><small>Request a call to discuss the project and possible approach.</small></span></div><div><Mail/><span><b>Direct follow-up</b><small>We'll review your enquiry and respond using your contact details.</small></span></div></div></div>

          <form className="contact-form service-rfq-form" onSubmit={onSubmit} noValidate>
            <div className="form-heading"><span>REQUEST FOR QUOTATION / BOOK CONSULTATION</span><small>Tell us about your business and the support you need.</small></div>
            <div className="request-type-toggle"><button type="button" className={form.requestType === "quote" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"quote"}})}>Request a quotation</button><button type="button" className={form.requestType === "consultation" ? "request-type-active" : ""} onClick={() => update("requestType")({target:{value:"consultation"}})}>Book a consultation</button></div>
            <div className="form-row"><label>Your name *<input required value={form.name} onChange={update("name")} placeholder="Full name"/></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business / organization"/></label></div>
            <div className="form-row"><label>Email address *<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com"/></label><label>Phone number *<div className="phone-input-group" style={{display:"flex",gap:"8px"}}><select aria-label="Country and calling code" required value={form.phoneCountryCode} onChange={update("phoneCountryCode")}>{countries.map(country=><option key={country.code} value={country.callingCode}>{country.flag} {country.name} ({country.callingCode})</option>)}</select><input required type="tel" inputMode="tel" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number"/></div></label></div>
            <label>Service required<select value={form.service} onChange={update("service")}>{["Not sure yet",service.title,"Multiple services / custom requirement"].filter((v,i,a)=>a.indexOf(v)===i).map(v=><option key={v}>{v}</option>)}</select></label>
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
