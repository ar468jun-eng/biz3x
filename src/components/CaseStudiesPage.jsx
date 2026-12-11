import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { buildEnquiryPayload, validateEnquiry } from "../lib/validation.js";
import CountrySearchSelect, { countryFromValue } from "./CountrySearchSelect.jsx";
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock3, Layers3, ShieldCheck, Sparkles } from "lucide-react";

const stories = [
  {
    number: "01",
    category: "RESTAURANTS & HOSPITALITY",
    title: "When every delivery platform becomes another job",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85",
    problem: "A restaurant team is juggling dine-in service, phone enquiries and several delivery marketplaces. A menu price changes, but one platform still shows the old version. Promotions, opening hours and item availability need repeated updates. The owner ends up doing admin after closing.",
    fix: ["Maintain a single approved menu and update checklist for the channels in scope.", "Coordinate menu, price, availability and opening-hour updates across authorised platforms.", "Organise customer review and enquiry responses using agreed brand guidance.", "Provide recurring admin support so owners can focus on service and food quality."],
    value: "Instead of hiring a separate person for every platform task, the restaurant can outsource a defined block of recurring work. We agree which platforms, how many updates and what response coverage are included—so the cost is predictable.",
    combination: "Menu & platform management · Customer support · Social media · Local SEO",
    note: "Platform access, account permissions and each marketplace's rules apply."
  },
  {
    number: "02",
    category: "LIQUOR & BEVERAGE RETAIL",
    title: "The store is busy, but product information is scattered",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1400&q=85",
    problem: "A neighbourhood beverage retailer has supplier price lists in email, product details in spreadsheets and frequent customer questions about availability. New products arrive, but online listings and social posts fall behind. The owner spends evenings reconciling information instead of planning the store.",
    fix: ["Clean and organise product and supplier data in an agreed catalogue format.", "Assist with product listing updates and approved promotional content.", "Organise invoice entry and supplier-document records for owner review.", "Keep business information and customer-facing updates consistent across approved channels."],
    value: "A focused monthly support allocation can cover product data, routine listing changes and admin without the overhead of several separate hires. Work is limited to the agreed tasks; stock, pricing and regulated sales decisions remain with the retailer.",
    combination: "Product data · Back-office administration · Listing management · Compliant content support",
    note: "Alcohol-related advertising, age-gating, sales and platform activity must follow applicable local laws and channel policies. Biz3X does not provide licensing or legal advice."
  },
  {
    number: "03",
    category: "SALONS, SPAS & BEAUTY",
    title: "Missed enquiries mean empty appointment slots",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1400&q=85",
    problem: "A salon receives booking requests through calls, social messages and its website. Replies are delayed during appointments, reminders are inconsistent and customer details sit in different places. The result is avoidable admin and gaps in the calendar.",
    fix: ["Connect or configure the booking journey using the salon's chosen tools.", "Create clear enquiry, confirmation and reminder workflows.", "Organise customer follow-up lists and service information with appropriate consent.", "Support local search presence and a practical social content calendar."],
    value: "The salon can start with booking workflow setup and a small, clearly defined admin retainer, then add social or search support only when useful. It pays for the workload it needs rather than a large agency bundle.",
    combination: "Booking workflow · Enquiry support · Local SEO · Social media management",
    note: "Booking software subscriptions and third-party messaging fees are separate unless expressly included."
  },
  {
    number: "04",
    category: "GROCERY & CONVENIENCE",
    title: "Thousands of small product changes create a big workload",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85",
    problem: "A grocery store has frequent supplier changes, new SKUs, price adjustments and out-of-stock items. Product information is inconsistent across spreadsheets, point-of-sale records and online ordering channels. Staff lose time correcting listings and answering avoidable availability questions.",
    fix: ["Standardise product data, categories, identifiers and update sheets.", "Process approved catalogue and price changes with a review trail.", "Assist with online ordering catalogue maintenance and order administration.", "Prepare simple exception reports for missing, duplicate or outdated product details."],
    value: "A repeatable catalogue process reduces rework. The store can outsource batches of data maintenance and recurring updates instead of diverting floor staff or employing a full-time catalogue administrator.",
    combination: "Catalogue management · Data processing · Order support · Platform coordination",
    note: "Inventory counts, final prices and stock availability must be confirmed by the retailer or its connected system."
  },
  {
    number: "05",
    category: "RETAIL & E-COMMERCE",
    title: "More products online, but operations cannot keep up",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=85",
    problem: "A small retailer is expanding from a physical shop to an online store. Product photos, descriptions, variants and shipping details are incomplete. Orders arrive from different channels, and customer questions about delivery and returns interrupt the team.",
    fix: ["Build or improve the online storefront and product-page structure.", "Prepare consistent product descriptions, attributes and image specifications.", "Support order-status administration and customer-service queues.", "Set up practical reporting for catalogue completeness and recurring issues."],
    value: "The retailer can phase the work: first fix the storefront essentials, then outsource a defined number of listings or support hours each month. This avoids paying for a large transformation before the business is ready.",
    combination: "E-commerce setup · Product listings · Order processing · Customer support",
    note: "Payment processing, shipping, marketplace and software subscriptions remain subject to provider fees."
  },
  {
    number: "06",
    category: "PROFESSIONAL & HOME SERVICES",
    title: "Good work gets delivered, but follow-up gets lost",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85",
    problem: "A small consultancy or home-service contractor receives enquiries from referrals, web forms and social channels. Details are spread across inboxes, estimates take time to prepare and follow-ups depend on memory. The business has limited time to improve its website or local visibility.",
    fix: ["Create a simple lead intake and tracking process.", "Organise appointment, estimate and follow-up administration.", "Improve website service pages and enquiry forms around the services offered.", "Support local SEO and content that answers common customer questions."],
    value: "A small business can delegate repeatable admin and maintain a professional digital presence without adding multiple permanent roles. The scope can grow only when enquiry volume and workload justify it.",
    combination: "Lead administration · Website improvements · Local SEO · Virtual assistance",
    note: "Professional advice, regulated services, estimates and contractual decisions remain the responsibility of the business."
  }
];

function CaseStudiesPage() {
  const [form, setForm] = useState({name:"",business:"",businessType:"",email:"",phone:"",phoneCountryCode:"US",service:"Not sure yet",message:"",projectDetails:"",requestType:"quote",startDate:"",consultationDate:"",budget:"",website:""});
  const [submitBusy,setSubmitBusy] = useState(false);
  const [submitted,setSubmitted] = useState(false);
  const [submitError,setSubmitError] = useState("");
  const update = key => event => setForm(old=>({...old,[key]:event.target.value}));
  const submitEnquiry = async event => {
    event.preventDefault();
    if(submitBusy) return;
    setSubmitError(""); setSubmitted(false);
    const validationError=validateEnquiry(form);
    if(validationError){setSubmitError(validationError);return;}
    if(form.website.trim()){setSubmitted(true);return;}
    if(!supabase){setSubmitError("The enquiry service is temporarily unavailable. Please email biz3xofficial@gmail.com.");return;}
    setSubmitBusy(true);
    try {
      const {data:{session},error:sessionError}=await supabase.auth.getSession();
      if(sessionError) throw sessionError;
      const enquiryMessage=[form.businessType ? "BUSINESS TYPE: "+form.businessType : "",form.message].filter(Boolean).join("\\n\\n");
      const payload=buildEnquiryPayload({...form,projectDetails:form.message,message:enquiryMessage},session?.user?.id??null);
      payload.source_url="https://biz3x.pages.dev/case-studies";
      const {error}=await supabase.from("enquiries").insert(payload);
      if(error) throw error;
      try {
        const response=await fetch("https://formsubmit.co/ajax/biz3xofficial@gmail.com",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({name:form.name,email:form.email,_replyto:form.email,_subject:"New Biz3X case study enquiry — "+form.name,_template:"table",business:form.business||"Not provided",business_type:form.businessType||"Not provided",phone:(countryFromValue(form.phoneCountryCode)?.callingCode||form.phoneCountryCode)+" "+form.phone,requested_service:form.service,message:enquiryMessage||"No additional message provided",source:"https://biz3x.pages.dev/case-studies"})});
        const result=await response.json();
        if(String(result?.success)!=="true") throw new Error(result?.message||"Email notification was not accepted.");
      } catch(emailError){console.error("Case study email notification failed:",emailError);setSubmitError("Your enquiry is saved, but the email notification could not be sent. Please email biz3xofficial@gmail.com as well.");}
      setSubmitted(true);
      setForm({name:"",business:"",businessType:"",email:"",phone:"",phoneCountryCode:"US",service:"Not sure yet",message:"",projectDetails:"",requestType:"quote",startDate:"",consultationDate:"",budget:"",website:""});
    } catch(error){console.error("Case study enquiry submission failed:",error);setSubmitError("We couldn't submit your enquiry. Please try again or email biz3xofficial@gmail.com.");}
    finally{setSubmitBusy(false);}
  };
  return (
    <div className="site-shell case-studies-page">
      <div className="announcement"><span className="announcement-dot" /> YOUR BUSINESS SUPPORT PARTNER. YOUR DIGITAL GROWTH PARTNER. <span className="announcement-arrow">↗</span></div>
      <header className="header">
        <a className="brand" href="/" aria-label="Biz3X home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a>
        <nav className="nav case-nav">
          <a href="/#services">Services</a><a href="/#our-work">Our Work</a><a href="/#custom-packages">Custom Packages</a><a className="active" href="/case-studies">Case Studies</a><a href="/#about">About</a><a href="/#insights">Insights</a>
          <a className="nav-cta" href="#case-enquiry">Contact <ArrowUpRight size={16}/></a>
        </nav>
        <a className="case-mobile-contact" href="/#contact">Contact <ArrowUpRight size={15}/></a>
      </header>

      <main>
        <section className="case-hero">
          <div className="section-wrap case-hero-inner">
            <div className="case-hero-copy">
              <div className="eyebrow"><span className="eyebrow-line"/> REAL-WORLD BUSINESS SCENARIOS</div>
              <h1>Less time fixing<br/><span>the same problems.</span><br/>More time to grow.</h1>
              <p>Running a small business means balancing customers, daily operations and the work that brings in the next sale. Biz3X connects dependable business support with digital marketing and technology—so the moving parts work better together.</p>
              <div className="case-hero-actions"><a className="button button-primary" href="/#contact">Discuss your business <ArrowRight size={18}/></a><a className="text-link" href="#case-library">Explore the case studies <ArrowUpRight size={16}/></a></div>
              <div className="case-trust-line"><ShieldCheck size={17}/> Practical scopes. Clear deliverables. No one-size-fits-all bundles.</div>
            </div>
            <div className="case-hero-art"><img src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85" alt="Small business team reviewing plans together"/><div className="case-art-note"><span>ONE CONNECTED PARTNER</span><strong>Business operations<br/>+ digital growth</strong></div></div>
          </div>
        </section>

        <section className="case-value-strip"><div className="section-wrap case-value-grid"><div><span>01</span><b>Understand the real work</b><small>We start with the tasks and bottlenecks behind the customer experience.</small></div><div><span>02</span><b>Fix what matters first</b><small>Prioritise the most useful changes instead of selling a bloated package.</small></div><div><span>03</span><b>Keep costs proportionate</b><small>Agree workload, turnaround, tools and review points before work begins.</small></div></div></section>

        <section className="daily-case-series" id="daily-case-series">
          <div className="section-wrap">
            <div className="daily-series-heading">
              <div><div className="eyebrow"><span className="eyebrow-line"/> THE BIZ3X DAILY BUSINESS PLAYBOOK</div><h2>30 days. 30 business challenges.<br/><span>Practical ways forward.</span></h2></div>
              <p>A dedicated series for in-depth business case studies. We will add one researched, detailed feature at a time—covering the problem, root causes, business impact, proposed solution, tools, implementation, value and measurable targets.</p>
            </div>
            <div className="daily-series-banner"><div><span>THE 30-DAY CASE STUDY SERIES</span><strong>A growing library of practical business solutions.</strong><small>Illustrative scenarios and research-backed insights are labelled clearly. Verified client outcomes are published only with evidence and permission.</small></div><a className="button button-primary" href="#case-enquiry">Discuss a similar challenge <ArrowRight size={17}/></a></div>
            <div className="daily-case-grid">
            <a className="daily-case-card daily-case-card-published" key="01" href="/case-studies/restaurant-delivery-menu-management"><div className="daily-case-card-top"><span>DAY 01</span><span className="daily-case-status daily-case-status-published">PUBLISHED</span></div><small>Restaurants & hospitality</small><h3>Restaurant delivery platform and menu management</h3><p className="daily-case-summary">See how a restaurant can reduce the daily admin of managing DoorDash, Uber Eats and other delivery channels. The article explores common menu, pricing, availability and opening-hours inconsistencies, then outlines a practical process for coordinating approved updates, customer messages and recurring platform support—with clear responsibilities and scope.</p><span className="daily-case-read">Read detailed case study <ArrowUpRight size={14}/></span></a>
            <article className="daily-case-card" key="02"><div className="daily-case-card-top"><span>DAY 02</span><span className="daily-case-status">IN THE SERIES</span></div><small>Cafes & customer experience</small><h3>Cafe enquiries, reservations and customer follow-ups</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="03"><div className="daily-case-card-top"><span>DAY 03</span><span className="daily-case-status">IN THE SERIES</span></div><small>Beverage retail</small><h3>Liquor store digital operations and product administration</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="04"><div className="daily-case-card-top"><span>DAY 04</span><span className="daily-case-status">IN THE SERIES</span></div><small>Grocery & convenience</small><h3>Inventory and product data management</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="05"><div className="daily-case-card-top"><span>DAY 05</span><span className="daily-case-status">IN THE SERIES</span></div><small>Retail & e-commerce</small><h3>Retail digital presence and customer acquisition</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="06"><div className="daily-case-card-top"><span>DAY 06</span><span className="daily-case-status">IN THE SERIES</span></div><small>Salons & wellness</small><h3>Appointment and customer management</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="07"><div className="daily-case-card-top"><span>DAY 07</span><span className="daily-case-status">IN THE SERIES</span></div><small>Hotels & hospitality</small><h3>Hotel and hospitality back-office operations</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="08"><div className="daily-case-card-top"><span>DAY 08</span><span className="daily-case-status">IN THE SERIES</span></div><small>E-commerce</small><h3>Shopify store and product catalogue administration</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="09"><div className="daily-case-card-top"><span>DAY 09</span><span className="daily-case-status">IN THE SERIES</span></div><small>Online marketplaces</small><h3>Amazon seller account administration</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="10"><div className="daily-case-card-top"><span>DAY 10</span><span className="daily-case-status">IN THE SERIES</span></div><small>Customer experience</small><h3>Online store customer support management</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="11"><div className="daily-case-card-top"><span>DAY 11</span><span className="daily-case-status">IN THE SERIES</span></div><small>E-commerce operations</small><h3>Returns, refund requests and after-sales administration</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="12"><div className="daily-case-card-top"><span>DAY 12</span><span className="daily-case-status">IN THE SERIES</span></div><small>Product information</small><h3>Product data errors and catalogue quality</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="13"><div className="daily-case-card-top"><span>DAY 13</span><span className="daily-case-status">IN THE SERIES</span></div><small>Small business websites</small><h3>Website problems and digital transformation</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="14"><div className="daily-case-card-top"><span>DAY 14</span><span className="daily-case-status">IN THE SERIES</span></div><small>Multi-channel commerce</small><h3>Managing multiple online sales channels</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="15"><div className="daily-case-card-top"><span>DAY 15</span><span className="daily-case-status">IN THE SERIES</span></div><small>Back-office administration</small><h3>Invoice processing and accounts administration backlog</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="16"><div className="daily-case-card-top"><span>DAY 16</span><span className="daily-case-status">IN THE SERIES</span></div><small>Document operations</small><h3>Business document management and record organisation</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="17"><div className="daily-case-card-top"><span>DAY 17</span><span className="daily-case-status">IN THE SERIES</span></div><small>Data management</small><h3>Spreadsheet management and business data processing</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="18"><div className="daily-case-card-top"><span>DAY 18</span><span className="daily-case-status">IN THE SERIES</span></div><small>Procurement operations</small><h3>Supplier management and procurement administration</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="19"><div className="daily-case-card-top"><span>DAY 19</span><span className="daily-case-status">IN THE SERIES</span></div><small>People operations</small><h3>Payroll administration and employee records</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="20"><div className="daily-case-card-top"><span>DAY 20</span><span className="daily-case-status">IN THE SERIES</span></div><small>CRM & sales operations</small><h3>Customer database and CRM management</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="21"><div className="daily-case-card-top"><span>DAY 21</span><span className="daily-case-status">IN THE SERIES</span></div><small>HR administration</small><h3>Recruitment administration and HR documentation</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="22"><div className="daily-case-card-top"><span>DAY 22</span><span className="daily-case-status">IN THE SERIES</span></div><small>Local business growth</small><h3>Local visibility and local SEO</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="23"><div className="daily-case-card-top"><span>DAY 23</span><span className="daily-case-status">IN THE SERIES</span></div><small>Social media</small><h3>Inconsistent social media and content management</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="24"><div className="daily-case-card-top"><span>DAY 24</span><span className="daily-case-status">IN THE SERIES</span></div><small>Paid advertising</small><h3>Advertising without a clear marketing process</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="25"><div className="daily-case-card-top"><span>DAY 25</span><span className="daily-case-status">IN THE SERIES</span></div><small>Website conversion</small><h3>Turning website visitors into customer enquiries</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="26"><div className="daily-case-card-top"><span>DAY 26</span><span className="daily-case-status">IN THE SERIES</span></div><small>Workflow automation</small><h3>Manual customer follow-ups and process automation</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="27"><div className="daily-case-card-top"><span>DAY 27</span><span className="daily-case-status">IN THE SERIES</span></div><small>Customer support</small><h3>Messages scattered across multiple channels</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="28"><div className="daily-case-card-top"><span>DAY 28</span><span className="daily-case-status">IN THE SERIES</span></div><small>Business technology</small><h3>Disconnected software and integration challenges</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="29"><div className="daily-case-card-top"><span>DAY 29</span><span className="daily-case-status">IN THE SERIES</span></div><small>Business scaling</small><h3>Scaling without expanding the internal team</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            <article className="daily-case-card" key="30"><div className="daily-case-card-top"><span>DAY 30</span><span className="daily-case-status">IN THE SERIES</span></div><small>Complete Biz3X model</small><h3>One partner for back-office support and digital growth</h3><span className="daily-case-read">Detailed case study <ArrowUpRight size={14}/></span></article>
            </div>
            <p className="daily-series-note">This is the editorial roadmap. A topic becomes a published case study when its full article is researched, reviewed and added. The roadmap itself does not imply that all 30 articles are already published.</p>
          </div>
        </section>

        <section className="case-library section section-wrap" id="case-library">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE EVERYDAY REALITIES OF RUNNING A BUSINESS</div><h2>Problems we recognise.<br/><span>Solutions we can deliver.</span></h2></div><p>These are illustrative business scenarios based on common operating challenges—not claims that every scenario is a completed client project. Each engagement is tailored to the business, its systems and its budget.</p></div>
          <div className="case-study-list">
            {stories.map((story) => <article className="case-study-card" key={story.number}>
              <div className="case-study-image"><img src={story.image} alt={story.category.toLowerCase()+" business environment"} loading="lazy"/><span>{story.number} / CASE STUDY</span></div>
              <div className="case-study-content">
                <div className="case-category">{story.category}</div><h3>{story.title}</h3>
                <div className="case-problem"><b><span>THE REAL-LIFE PROBLEM</span></b><p>{story.problem}</p></div>
                <div className="case-solution"><b><span>HOW BIZ3X HELPS</span></b><ul>{story.fix.map((item) => <li key={item}><CheckCircle2 size={16}/>{item}</li>)}</ul></div>
                <div className="case-value"><b><Sparkles size={16}/> WHY THIS CAN BE VALUE FOR MONEY</b><p>{story.value}</p></div>
                <div className="case-tags"><Layers3 size={15}/>{story.combination}</div>
                <small className="case-caveat">{story.note}</small>
                <a className="case-inline-cta" href="/#contact">Build a solution for this business <ArrowUpRight size={16}/></a>
              </div>
            </article>)}
          </div>
        </section>

        <section className="case-faq-section section section-wrap" id="business-faqs">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> BUSINESS SUPPORT, CASE BY CASE</div><h2>What can Biz3X<br/><span>help you handle?</span></h2></div><p>Explore common business situations and the practical support we can provide. These examples are a guide, not a closed list.</p></div>
          <div className="case-faq-groups">
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>01</span><div><h3>Restaurants, cafes & hospitality</h3><p>Menus, delivery platforms, orders and customer operations.</p></div></div><div className="case-faq-items">
              <details><summary>Can you manage DoorDash, Uber Eats, Grubhub and other delivery menus?</summary><p>We can maintain approved menu items, descriptions, prices, images, availability, hours and promotions on platforms where you grant authorised access. Platform permissions and policies apply.</p></details>
              <details><summary>Can you help with orders, customer messages and reviews?</summary><p>We can handle agreed order administration, order-status enquiries, support queues and review-response workflows. Refunds, food safety and business decisions remain with your team unless specifically authorised.</p></details>
              <details><summary>Can you help our restaurant get found online?</summary><p>We can support website updates, local SEO, Google Business Profile, social content, review management and approved advertising campaigns.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>02</span><div><h3>Salons, spas, beauty & wellness</h3><p>Appointments, enquiries, reminders and customer retention.</p></div></div><div className="case-faq-items">
              <details><summary>Can you manage appointment enquiries and booking follow-ups?</summary><p>We can organise enquiries, booking requests, confirmations, reminders and follow-ups using your existing booking tools and agreed workflows.</p></details>
              <details><summary>Can you manage salon social media and local search?</summary><p>We can plan content, prepare posts and creatives, update service pages, support local SEO and coordinate review responses.</p></details>
              <details><summary>Can you organise customer records?</summary><p>We can maintain customer and service records in your approved system, subject to access controls, consent and privacy requirements.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>03</span><div><h3>Liquor stores & beverage retail</h3><p>Product catalogues, supplier records and compliant promotion.</p></div></div><div className="case-faq-items">
              <details><summary>Can you organise product lists, SKUs and supplier data?</summary><p>Yes. We can clean spreadsheets, standardise product details, organise SKUs and supplier records, process approved catalogue changes and flag missing information.</p></details>
              <details><summary>Can you help with invoices and store administration?</summary><p>We can enter invoice data, organise supplier documents and maintain purchase records for owner review. Payment approvals, accounting judgements and tax filings remain with your business and qualified advisers.</p></details>
              <details><summary>Can you market a liquor or beverage store online?</summary><p>We can support permitted website updates, general brand content and local business information. Alcohol promotions must comply with local laws, age restrictions and platform rules. We do not provide licensing or legal advice.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>04</span><div><h3>Grocery & convenience stores</h3><p>High-volume product data, stock updates and online ordering.</p></div></div><div className="case-faq-items">
              <details><summary>Can you maintain large product catalogues?</summary><p>We can process product names, categories, SKUs, barcodes, descriptions, variants and images in agreed batches, and flag duplicates or missing fields.</p></details>
              <details><summary>Can you update prices, availability and online listings?</summary><p>We can process retailer-approved updates in authorised systems and maintain update logs. Your team confirms actual stock, final prices and inventory counts.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>05</span><div><h3>Retail, e-commerce & online sellers</h3><p>Storefronts, listings, orders, returns and customer care.</p></div></div><div className="case-faq-items">
              <details><summary>Can you manage Shopify, WooCommerce or online marketplaces?</summary><p>We can assist with product uploads, descriptions, categories, variants, images, store content and listing maintenance. Examples include Amazon Seller Central, eBay, Etsy and Walmart Marketplace, subject to access and platform rules.</p></details>
              <details><summary>Can you handle order processing and customer emails?</summary><p>We can maintain order trackers, prepare order-status responses, organise returns enquiries and escalate exceptions. Refunds and financial approvals remain with authorised account owners.</p></details>
              <details><summary>Can you help launch an online store?</summary><p>We can scope store setup, product catalogue preparation, essential pages, payment and shipping configuration support, enquiry forms and launch checks. Third-party subscriptions and transaction fees are separate.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>06</span><div><h3>Professional services & consultants</h3><p>Lead handling, documents, scheduling and client administration.</p></div></div><div className="case-faq-items">
              <details><summary>Can you manage leads, CRM records and follow-ups?</summary><p>We can capture enquiries, update CRM records, organise pipeline stages, schedule follow-ups, prepare appointment lists and compile reports.</p></details>
              <details><summary>Can you prepare proposals, presentations and client documents?</summary><p>We can format proposal drafts, quotations, presentations, business profiles and onboarding documents using information approved by your team. Final professional advice and contractual terms remain yours.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>07</span><div><h3>Home services, contractors & automotive</h3><p>Enquiries, estimates administration, scheduling and local marketing.</p></div></div><div className="case-faq-items">
              <details><summary>Can you manage service enquiries and appointment scheduling?</summary><p>We can organise website, email and social enquiries, collect required details, route requests and coordinate callbacks or bookings. Technical assessments and final quotes are made by your business.</p></details>
              <details><summary>Can you help with estimates, job trackers and follow-ups?</summary><p>We can prepare estimate documents from your approved pricing, maintain job trackers, coordinate appointments and send agreed follow-up communications.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>08</span><div><h3>Data entry, documents & research</h3><p>Turn scattered information into organised, usable records.</p></div></div><div className="case-faq-items">
              <details><summary>What data entry and processing do you provide?</summary><p>Spreadsheet and bulk data entry, data cleaning, formatting, validation, deduplication, PDF-to-Excel or Word conversion, CRM updates, database maintenance, product data processing, web research, data extraction and report preparation.</p></details>
              <details><summary>Can you digitise and organise paper, PDF and office records?</summary><p>We can convert supplied records into structured digital files, organise folders, apply naming conventions, index documents and maintain version-controlled records.</p></details>
              <details><summary>Can you research suppliers, competitors and business contacts?</summary><p>We can collect publicly available information, organise supplier or prospect lists and prepare competitor or market summaries, subject to privacy and marketing rules.</p></details>
              <details><summary>Can you prepare Excel reports and dashboards?</summary><p>Yes. We can organise source data and prepare spreadsheets, charts, summaries and operational dashboards. Accuracy depends on the data supplied.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>09</span><div><h3>Back-office, finance & payroll administration</h3><p>Invoices, expenses, records and recurring office tasks.</p></div></div><div className="case-faq-items">
              <details><summary>Can you help with invoices, expenses and accounts records?</summary><p>We can enter invoice and expense data, organise receipts, maintain payable and receivable trackers and compile information for your accountant. We do not replace a licensed accountant or provide tax, audit or financial advice.</p></details>
              <details><summary>Can you support transaction matching and payment follow-ups?</summary><p>We can organise transaction data, match records for review, flag apparent differences and maintain reminder lists. Your authorised staff or finance professional approves reconciliations and payments.</p></details>
              <details><summary>Can you help with payroll inputs and employee records?</summary><p>We can prepare timesheet data, attendance records, leave trackers, payroll inputs and employee files. Payroll approval, statutory calculations and employment compliance remain with the employer or qualified provider.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>10</span><div><h3>Customer service, sales & CRM</h3><p>Keep customer conversations and opportunities organised.</p></div></div><div className="case-faq-items">
              <details><summary>Which customer support channels can you manage?</summary><p>Depending on agreed hours and access, we can support email, website forms, live chat, helpdesk tickets, social messages and order-status enquiries. Response targets and escalation rules are agreed in advance.</p></details>
              <details><summary>Can you work with HubSpot, Salesforce, Zoho or Pipedrive?</summary><p>We can support CRM data entry, contact updates, pipeline hygiene, lead assignment, task reminders and reporting where access and workflows permit.</p></details>
              <details><summary>Can you help with prospect research and appointment setting?</summary><p>We can research prospects, organise contact data, maintain outreach records, coordinate follow-ups and schedule appointments. Outreach must follow privacy, consent and anti-spam rules.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>11</span><div><h3>Websites, digital marketing & technology</h3><p>Build visibility, improve customer journeys and connect systems.</p></div></div><div className="case-faq-items">
              <details><summary>Can you design, build and maintain our website?</summary><p>We can scope business websites, landing pages, service pages, contact forms, booking journeys, e-commerce features, content updates, maintenance and performance improvements.</p></details>
              <details><summary>What digital marketing services are available?</summary><p>SEO, local SEO, Google Business Profile support, social media management, content calendars, creative production, email newsletters, Google Ads and Meta Ads management, landing pages, analytics and reporting. Advertising spend is separate from management fees.</p></details>
              <details><summary>Can you automate repetitive tasks and connect software?</summary><p>We can assess and configure supported forms, notifications, CRM updates, reporting, appointment reminders and integrations. Feasibility depends on provider permissions, APIs and technical limits.</p></details>
              <details><summary>Can you help us use AI tools?</summary><p>We can identify suitable AI-assisted tasks such as drafting, document classification, knowledge-base search, enquiry routing and report preparation. Sensitive decisions require human review and suitable data safeguards.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>12</span><div><h3>HR, documents, operations & reporting</h3><p>Support the internal work behind a well-run business.</p></div></div><div className="case-faq-items">
              <details><summary>Can you help with recruitment and employee administration?</summary><p>We can organise job descriptions and postings, sort applications, schedule interviews, prepare onboarding checklists, maintain employee files and process attendance or timesheet data. Hiring decisions and compliance stay with the employer.</p></details>
              <details><summary>Can you track licences, certificates and document renewals?</summary><p>We can maintain document registers, organise files and set reminders based on dates supplied by the business. We do not certify compliance or provide legal advice.</p></details>
              <details><summary>Can you create brochures, presentations, training materials and SOPs?</summary><p>Yes. We can prepare business profiles, pitch decks, catalogues, newsletters, process documents, training materials and internal guides using your brand and approved information.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>13</span><div><h3>Tools and platforms</h3><p>We aim to work with the systems you already use.</p></div></div><div className="case-faq-items">
              <details><summary>Which business and productivity tools can you support?</summary><p>Examples include Microsoft 365, Google Workspace, Excel, Google Sheets, Notion, Trello, Asana and Monday.com.</p></details>
              <details><summary>Which CRM, e-commerce and marketplace platforms can you work with?</summary><p>Examples include HubSpot, Salesforce, Zoho CRM, Pipedrive, Shopify, WooCommerce, Amazon Seller Central, Etsy, eBay and Walmart Marketplace, depending on permissions and scope.</p></details>
              <details><summary>Which accounting, payroll, restaurant and POS tools can you support?</summary><p>Potential tools include QuickBooks, Xero, FreshBooks, Wave, Gusto, ADP, Toast, Square and Lightspeed. Available work depends on provider plans, permissions and integrations.</p></details>
              <details><summary>What marketing, automation and support tools do you know?</summary><p>Examples include Meta Business Suite, Google Ads, Mailchimp, Brevo, Canva, Hootsuite, Buffer, Google Analytics, Zapier, Make, n8n, Intercom, Zendesk, Freshdesk and Tawk.to. Listing a platform is not a claim of formal partnership or certification.</p></details>
              <details><summary>Can you work with a tool that is not listed?</summary><p>Tell us the tool and task. We will check access and technical feasibility before including it in a proposal. We do not assume every integration is possible.</p></details>
            </div></div>
            <div className="case-faq-group"><div className="case-faq-group-heading"><span>14</span><div><h3>Pricing, scope & getting started</h3><p>Flexible support without paying for services you do not need.</p></div></div><div className="case-faq-items">
              <details><summary>Do we have to buy a complete package?</summary><p>No. Start with one task, combine services or request a custom scope. We recommend work based on your priorities and budget.</p></details>
              <details><summary>How does Biz3X keep the service value for money?</summary><p>We agree task volumes, hours, platforms, turnaround times, deliverables and exclusions in advance. You pay for a defined scope rather than a broad bundle of unused services or several separate hires.</p></details>
              <details><summary>Can we start small and expand later?</summary><p>Yes. Begin with a priority task, review the outputs and add support when useful. Any minimum term or recurring commitment is stated in the proposal before you agree.</p></details>
              <details><summary>How is pricing calculated?</summary><p>Pricing depends on task complexity, volume, frequency, tools, service hours, turnaround and expertise. We can propose a one-time project, recurring support or a combination.</p></details>
              <details><summary>What if my business or task is not listed?</summary><p>The examples are not a closed list. Describe the outcome you need and the tools you use. We will assess the work and confirm whether Biz3X can deliver it directly or whether a specialist partner is needed.</p></details>
            </div></div>
          </div>
          <div className="case-faq-bottom"><div><b>Have a different business challenge?</b><p>Tell us what is taking time, what tools you use and what outcome you need.</p></div><a className="button button-primary" href="#case-enquiry">Ask Biz3X <ArrowRight size={17}/></a></div>
        </section>

        <section className="case-enquiry-section" id="case-enquiry">
          <div className="section-wrap case-enquiry-layout">
            <div className="case-enquiry-copy">
              <div className="eyebrow"><span className="eyebrow-line"/> LET'S TALK ABOUT YOUR BUSINESS</div>
              <h2>Tell us what you<br/><span>need help with.</span></h2>
              <p>Share a few details about your business and the challenges you're facing. We'll review your requirements and prepare a suitable next step—without pushing services you don't need.</p>
              <div className="case-enquiry-promise"><ShieldCheck size={18}/> Your enquiry goes directly into the Biz3X enquiry workflow.</div>
            </div>
            <form className="contact-form case-enquiry-form" onSubmit={submitEnquiry} noValidate>
              <div className="form-heading"><span>REQUEST A CUSTOM PROPOSAL</span><small>All fields marked required must be completed.</small></div>
              <label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={update("website")}/></label>
              <div className="form-row"><label>Your name *<input required value={form.name} onChange={update("name")} placeholder="Full name"/></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name"/></label></div>
              <div className="form-row"><label>Email address *<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com"/></label></div>
              <label>Phone number *<div className="phone-input-group"><CountrySearchSelect value={form.phoneCountryCode} onChange={code=>setForm(old=>({...old,phoneCountryCode:code}))} label="Search country and calling code" placeholder="Search country or dial code…"/><input required type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number"/></div></label>
              <label>What type of business do you operate?<select value={form.businessType || ""} onChange={update("businessType")}><option value="">Select your industry</option><option>Restaurant / Hospitality</option><option>Liquor / Beverage Retail</option><option>Salon / Beauty / Wellness</option><option>Grocery / Convenience Store</option><option>Retail / E-commerce</option><option>Professional Services</option><option>Home Services / Contractor</option><option>Other</option></select></label>
              <label>What do you need help with?<select value={form.service} onChange={update("service")}><option>Not sure yet</option><option>Business Support / Back-office</option><option>Customer Support & Order Processing</option><option>Inventory / Product / Catalogue Management</option><option>Website Design & Development</option><option>Digital Marketing & SEO</option><option>Social Media Management</option><option>Online Platform / Marketplace Management</option><option>Workflow Automation & Integrations</option><option>Multiple Services / Combined Requirements</option><option>Other / Custom Request</option></select></label>
              <label>Tell us about your challenges or requirements<textarea rows="5" value={form.message} onChange={event=>setForm(old=>({...old,message:event.target.value,projectDetails:event.target.value}))} placeholder="What is taking too much time? What would you like Biz3X to help improve?"/></label>
              <button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy?"Submitting enquiry…":"Submit enquiry"} <ArrowRight size={18}/></button>
              {submitError&&<p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}
              {submitted&&<p className="form-feedback" role="status">Thank you. Your enquiry has been received by Biz3X. Our team will review your requirements and get back to you.</p>}
              <small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your enquiry.</small>
            </form>
          </div>
        </section>

        <section className="case-pricing">
          <div className="section-wrap case-pricing-layout">
            <div><div className="eyebrow light-eyebrow"><span className="eyebrow-line"/> VALUE WITHOUT THE OVERHEAD</div><h2>Get the support you need.<br/><span>Not a bigger bill.</span></h2><p>Biz3X is designed to make specialist support accessible to small businesses. We build a scope around real tasks and priorities, not a fixed bundle of services you may never use.</p></div>
            <div className="case-pricing-points">
              <div><Clock3/><span><b>Start with a defined workload</b><small>Set weekly or monthly task volumes, hours, platforms and response expectations.</small></span></div>
              <div><Layers3/><span><b>Combine skills in one engagement</b><small>Bring admin, customer support, websites and marketing together where it makes sense.</small></span></div>
              <div><ShieldCheck/><span><b>Keep scope transparent</b><small>Agree deliverables, exclusions, revisions, dependencies and review dates in writing.</small></span></div>
              <div><CheckCircle2/><span><b>Scale only when useful</b><small>Begin with a priority task, review the value and expand based on actual need.</small></span></div>
            </div>
          </div>
        </section>

        <section className="case-how section section-wrap">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> A PRACTICAL WAY TO WORK TOGETHER</div><h2>Small steps.<br/><span>Clear value.</span></h2></div><p>We do not promise guaranteed sales or savings. We agree what success looks like for the work in scope, then report on what was completed and what needs attention.</p></div>
          <div className="case-how-grid"><div><span>01</span><h3>Tell us what is slowing you down</h3><p>Share the repetitive work, missed opportunities or digital tasks taking time away from customers.</p></div><div><span>02</span><h3>Get a tailored proposal</h3><p>We map the tasks, deliverables, schedule, tools, responsibilities and price before starting.</p></div><div><span>03</span><h3>Review and refine</h3><p>Check progress against agreed outputs. Keep, adjust or add work based on what the business actually needs.</p></div></div>
          <div className="case-final-cta"><div><span>LET'S MAKE THE WORK EASIER</span><h3>Your business has its own way of working. Your support should too.</h3></div><a className="button button-primary" href="/#contact">Talk to Biz3X <ArrowRight size={18}/></a></div>
        </section>
      </main>

      <footer className="footer"><div className="section-wrap"><div className="footer-main"><div className="footer-brand"><a className="brand" href="/"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><p>Practical business support and digital solutions for small businesses ready to move forward.</p></div><div className="footer-links"><div><b>Explore</b><a href="/#services">Services</a><a href="/#our-work">Our Work</a><a href="/#custom-packages">Custom packages</a><a href="/case-studies">Case Studies</a><a href="/#about">About Biz3X</a></div><div><b>Get started</b><a href="/#contact">Contact us</a><a href="/#contact">Request a quote</a></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Made for businesses moving forward <i>✳</i></span><a href="#top">Back to top ↑</a></div></div></footer>
    </div>
  );
}

export default CaseStudiesPage;
