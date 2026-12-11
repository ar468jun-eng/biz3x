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
