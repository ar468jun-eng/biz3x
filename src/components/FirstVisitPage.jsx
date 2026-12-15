import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ShieldCheck, ClipboardList, Sparkles, Globe2, FileText, CreditCard, MessageCircle, Menu, X, Megaphone, Code2, ShoppingBag } from "lucide-react";
import AuthModal from "./AuthModal.jsx";
import { supabase } from "../lib/supabase";
import { countries } from "../data/countries.js";
import { buildEnquiryPayload, validateEnquiry } from "../lib/validation.js";
import "./first-visit.css";

const benefits = [
  { icon: ClipboardList, title: "Keep conversations moving", copy: "Send an enquiry and keep the next steps clear from your first conversation with Biz3X." },
  { icon: FileText, title: "See proposals and requests", copy: "Keep service requests, proposals and project details together in one client workspace." },
  { icon: CreditCard, title: "Manage the commercial side", copy: "Access invoices, payment instructions and payment status in your account." }
];

const steps = [
  ["01", "Create your account", "Register with your name, business and email. Confirm your email to activate sign-in."],
  ["02", "Tell us what you need", "Explore our services or send an enquiry with the details that matter to your business."],
  ["03", "Review your next steps", "When a proposal or service request is ready, access the relevant information in your workspace."]
];

export default function FirstVisitPage() {
  const [authMode, setAuthMode] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [requestType, setRequestType] = useState("quote");
  const [enquiry, setEnquiry] = useState({name:"",business:"",email:"",phoneCountryCode:"US",phone:"",service:"Not sure yet",startDate:"",consultationDate:"",budget:"",projectDetails:"",website:""});
  const [submitting,setSubmitting]=useState(false);
  const [formError,setFormError]=useState("");
  const [formSuccess,setFormSuccess]=useState(false);
  const updateEnquiry=(key)=>(event)=>{setEnquiry(old=>({...old,[key]:event.target.value}));setFormError("");setFormSuccess(false);};
  const submitEnquiry=async(event)=>{
    event.preventDefault();
    if(submitting)return;
    const payloadForm={...enquiry,requestType,projectDetails:enquiry.projectDetails.trim(),message:enquiry.projectDetails.trim()};
    const validationError=validateEnquiry(payloadForm);
    if(validationError){setFormError(validationError);return;}
    if(enquiry.website.trim()){setFormSuccess(true);return;}
    if(!supabase){setFormError("The enquiry service is temporarily unavailable. Please email biz3xofficial@gmail.com.");return;}
    setSubmitting(true);setFormError("");
    try{
      const message=["PROJECT REQUIREMENTS:\\n"+enquiry.projectDetails,enquiry.startDate?"EXPECTED START DATE: "+enquiry.startDate:"",enquiry.consultationDate?"PREFERRED CONSULTATION DATE: "+enquiry.consultationDate:"",enquiry.budget?"ESTIMATED BUDGET: "+enquiry.budget:""].filter(Boolean).join("\\n\\n");
      // Generate the record ID client-side and perform INSERT only. Public
      // submissions must not depend on SELECT/RETURNING permissions.
      const enquiryId=crypto.randomUUID();
      const enquiryPayload={...buildEnquiryPayload({...payloadForm,message},null),id:enquiryId};
      enquiryPayload.source_url="https://biz3x.pages.dev/get-started#tell-us";
      const {error}=await supabase.from("enquiries").insert(enquiryPayload);
      if(error)throw error;
      setFormSuccess(true);
      setEnquiry({name:"",business:"",email:"",phoneCountryCode:"US",phone:"",service:"Not sure yet",startDate:"",consultationDate:"",budget:"",projectDetails:"",website:""});
      void supabase.functions.invoke("public-enquiry-notification",{body:{enquiryId}}).then(({error})=>{if(error)console.error("Biz3X enquiry notification failed:",error);}).catch(error=>console.error("Biz3X enquiry notification failed:",error));
    }catch(error){console.error("First visit enquiry failed:",error);setFormError("We couldn't submit your request. Please try again or email biz3xofficial@gmail.com.");}
    finally{setSubmitting(false);}
  };

  const startRegistration = () => { setMenuOpen(false); setAuthMode("register"); };
  const startLogin = () => { setMenuOpen(false); setAuthMode("login"); };

  return (
    <main className="first-visit">
      <div className="fv-topline"><span className="fv-live-dot" /> REMOTE BUSINESS SUPPORT · DIGITAL SOLUTIONS · WORLDWIDE</div>
      <header className="fv-header">
        <a href="/" className="fv-brand" aria-label="Biz3X home">
          <span className="fv-brand-mark">B<span>3</span>X</span>
          <span className="fv-brand-name">Biz3X<small>BUSINESS OPERATIONS. DIGITAL SOLUTIONS. GROWTH.</small></span>
        </a>
        <nav className={menuOpen ? "fv-nav is-open" : "fv-nav"} aria-label="Main navigation">
          <a href="/#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="/#how-we-work" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#tell-us" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="fv-login" onClick={startLogin}>Log in</button>
          <a className="fv-nav-cta" href="#tell-us" onClick={() => setMenuOpen(false)}>Send enquiry <ArrowUpRight size={16}/></a>
        </nav>
        <button className="fv-menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      <section className="fv-hero">
        <div className="fv-hero-copy">
          <div className="fv-eyebrow"><span/> A CLEARER WAY TO WORK WITH BIZ3X</div>
          <h1>Good business support starts with <em>one simple step.</em></h1>
          <p className="fv-lede">Your Business Operations &amp; Digital Growth Partner. We understand the work behind running a business—not just its digital presence. Tell us what takes up your time, and let's explore practical support that makes everyday work easier.</p>
          <div className="fv-actions">
            <a className="fv-primary" href="#tell-us">Tell us what you need <ArrowRight size={18}/></a>
            <button className="fv-secondary fv-secondary-button" onClick={startRegistration}>Create your account <ArrowUpRight size={16}/></button>
          </div>
          <div className="fv-reassurance"><ShieldCheck size={17}/> Secure account access <span/> No commitment to a service by registering</div>
        </div>
        <div className="fv-hero-art" aria-label="Illustration of a connected business workspace">
          <div className="fv-art-glow"/>
          <div className="fv-orbit fv-orbit-a"/><div className="fv-orbit fv-orbit-b"/>
          <div className="fv-workspace-card">
            <div className="fv-card-head"><span>YOUR BIZ3X WORKSPACE</span><i>● SECURE ACCESS</i></div>
            <div className="fv-card-welcome"><small>YOUR BUSINESS, CONNECTED</small><strong>One place for the next step.</strong><p>From first enquiry to ongoing support.</p></div>
            <div className="fv-workflow">
              <div><span className="fv-work-icon"><MessageCircle size={17}/></span><span><b>Enquiry</b><small>Tell us what you need</small></span><Check size={16}/></div>
              <div><span className="fv-work-icon"><FileText size={17}/></span><span><b>Proposal</b><small>Review scope and details</small></span><ArrowRight size={16}/></div>
              <div><span className="fv-work-icon"><CreditCard size={17}/></span><span><b>Workspace</b><small>Keep key information together</small></span><ArrowRight size={16}/></div>
            </div>
            <div className="fv-card-foot"><span><i/> YOUR WORKSPACE, WHEN YOU NEED IT</span><b>Biz3X</b></div>
          </div>
          <div className="fv-float fv-float-top"><Sparkles size={15}/> Practical support, connected</div>
          <div className="fv-float fv-float-bottom"><Globe2 size={16}/> Remote · Worldwide</div>
        </div>
      </section>

      <section className="fv-services" id="services">
        <div className="fv-section-intro">
          <span>WHAT BIZ3X CAN DO FOR YOUR BUSINESS</span>
          <h2>Four connected service areas. Practical work that moves business forward.</h2>
          <p>From day-to-day operations to digital growth, we look at the bigger picture. We learn how your business works, identify where support can help and agree a practical scope around your needs.</p>
        </div>

        <div className="fv-pillar-grid">
          <article className="fv-pillar fv-pillar-business">
            <div className="fv-pillar-photo" aria-hidden="true"><span>OPERATIONS THAT KEEP BUSINESS MOVING</span></div>
            <div className="fv-pillar-heading"><span className="fv-pillar-number">01</span><span className="fv-pillar-icon"><ClipboardList size={20}/></span></div>
            <h3>Business &amp; Back-Office Support</h3>
            <p className="fv-pillar-intro">Reliable administrative support to help keep everyday business operations organised.</p>
            <ul>
              <li><b>Invoice &amp; accounts administration</b><small>Invoice entry, purchase-order matching, expense categorisation and payable tracking.</small></li>
              <li><b>Inventory &amp; product management</b><small>SKU records, supplier price lists, stock movement data and catalogue updates.</small></li>
              <li><b>Virtual assistant support</b><small>Inbox and calendar coordination, vendor follow-ups and document organisation.</small></li>
              <li><b>Data management &amp; reporting</b><small>Spreadsheet clean-up, data processing, reporting templates and management summaries.</small></li>
            </ul>
          </article>

          <article className="fv-pillar fv-pillar-marketing">
            <div className="fv-pillar-photo" aria-hidden="true"><span>REACH THE RIGHT AUDIENCE</span></div>
            <div className="fv-pillar-heading"><span className="fv-pillar-number">02</span><span className="fv-pillar-icon"><Megaphone size={20}/></span></div>
            <h3>Digital Marketing &amp; Growth</h3>
            <p className="fv-pillar-intro">Build visibility, reach the right audience and turn digital channels into useful customer touchpoints.</p>
            <ul>
              <li><b>Search engine optimisation</b><small>On-page SEO, local search foundations, keyword-led content and website optimisation.</small></li>
              <li><b>Social media management</b><small>Content planning, post creation, publishing coordination and channel upkeep.</small></li>
              <li><b>Google &amp; Meta advertising</b><small>Campaign planning, ad setup support, creative coordination and performance reporting.</small></li>
              <li><b>Content &amp; brand communication</b><small>Website copy, campaign messaging, email content and consistent brand presentation.</small></li>
            </ul>
          </article>

          <article className="fv-pillar fv-pillar-development">
            <div className="fv-pillar-photo" aria-hidden="true"><span>BUILD YOUR DIGITAL PRESENCE</span></div>
            <div className="fv-pillar-heading"><span className="fv-pillar-number">03</span><span className="fv-pillar-icon"><Code2 size={20}/></span></div>
            <h3>Website &amp; Software Development</h3>
            <p className="fv-pillar-intro">Create and improve the digital tools your customers and team use every day.</p>
            <ul>
              <li><b>Business websites &amp; landing pages</b><small>Responsive websites, service pages, enquiry journeys and conversion-focused design.</small></li>
              <li><b>Business software &amp; web applications</b><small>Custom web apps, internal tools, dashboards and workflow solutions.</small></li>
              <li><b>E-commerce storefronts</b><small>Online store setup, product presentation and customer purchase journeys.</small></li>
              <li><b>Website care &amp; improvements</b><small>Content updates, usability improvements, technical maintenance and ongoing enhancements.</small></li>
            </ul>
          </article>

          <article className="fv-pillar fv-pillar-commerce">
            <div className="fv-pillar-photo" aria-hidden="true"><span>MANAGE EVERY ONLINE TOUCHPOINT</span></div>
            <div className="fv-pillar-heading"><span className="fv-pillar-number">04</span><span className="fv-pillar-icon"><ShoppingBag size={20}/></span></div>
            <h3>E-commerce &amp; Platform Management</h3>
            <p className="fv-pillar-intro">Keep online catalogues, ordering channels and customer-facing business listings accurate and coordinated.</p>
            <ul>
              <li><b>Online store &amp; marketplace operations</b><small>Product listings, catalogue maintenance, order monitoring and fulfilment coordination.</small></li>
              <li><b>Restaurant delivery platform support</b><small>Approved menu, price, photo, opening-hour and item-availability updates on platforms such as DoorDash and Uber Eats.</small></li>
              <li><b>Customer enquiry coordination</b><small>Organising incoming online requests, routine follow-ups and customer information.</small></li>
              <li><b>Online business listing management</b><small>Keeping approved business details and service information consistent across relevant platforms.</small></li>
            </ul>
          </article>
        </div>
        <div className="fv-services-note"><ShieldCheck size={18}/><p><b>Clear scope before work begins.</b> Services are tailored to your requirements. We agree deliverables, access, timelines and pricing with you before starting.</p></div>
        <div className="fv-services-cta"><span>Not sure which service fits?</span><a className="fv-primary" href="#tell-us">Tell us what your business needs <ArrowRight size={17}/></a></div>
      </section>


      <section className="fv-enquiry" id="tell-us">
        <div className="fv-enquiry-copy">
          <div className="fv-eyebrow"><span/> LET'S PLAN YOUR NEXT STEP</div>
          <h2>Tell us what <em>your business</em> needs.</h2>
          <p>Share a few details and choose whether you’d like a quotation or a consultation. We’ll review your requirements and follow up using your contact details.</p>
          <div className="fv-enquiry-points">
            <div><FileText/><span><b>Detailed request welcome</b><small>Describe the work, workload, systems and outcomes you have in mind.</small></span></div>
            <div><MessageCircle/><span><b>Consultation available</b><small>Request a conversation to discuss your goals and possible approach.</small></span></div>
            <div><ShieldCheck/><span><b>Clear next steps</b><small>We’ll review your enquiry and respond with relevant questions or next steps.</small></span></div>
          </div>
        </div>
        <div className="fv-form-card">
          <div className="fv-form-heading"><span>REQUEST A QUOTE / SCHEDULE A CONSULTATION</span><p>Tell us about your business and the support you need.</p><a className="fv-form-email" href="mailto:biz3xofficial@gmail.com"><MessageCircle size={14}/> Prefer email? biz3xofficial@gmail.com</a></div>
          {formSuccess ? <div className="fv-form-success" role="status" aria-live="polite"><span><Check size={22}/></span><h3>Thank you. Your request is with our team.</h3><p>We’ve received your details. A Biz3X team member will review your requirements and follow up using the contact information you provided.</p><button type="button" onClick={()=>setFormSuccess(false)}>Submit another request</button></div> : <form className="fv-enquiry-form" onSubmit={submitEnquiry} noValidate>
            <div className="fv-request-tabs"><button type="button" className={requestType==="quote"?"active":""} onClick={()=>setRequestType("quote")}>Request a quotation</button><button type="button" className={requestType==="consultation"?"active":""} onClick={()=>setRequestType("consultation")}>Schedule a consultation</button></div>
            <div className="fv-form-grid">
              <label>Your name *<input required autoComplete="name" value={enquiry.name} onChange={updateEnquiry("name")} placeholder="Full name"/></label>
              <label>Business name<input autoComplete="organization" value={enquiry.business} onChange={updateEnquiry("business")} placeholder="Business / organization"/></label>
              <label>Email address *<input required type="email" autoComplete="email" value={enquiry.email} onChange={updateEnquiry("email")} placeholder="you@company.com"/></label>
              <label>Phone number *<div className="fv-phone-fields"><select aria-label="Country calling code" value={enquiry.phoneCountryCode} onChange={updateEnquiry("phoneCountryCode")}>{countries.map(country=><option key={country.code} value={country.code}>{country.flag} {country.name} ({country.callingCode})</option>)}</select><input required type="tel" inputMode="tel" autoComplete="tel-national" value={enquiry.phone} onChange={updateEnquiry("phone")} placeholder="Phone number"/></div></label>
              <label className="fv-form-wide">What service do you need? *<select required value={enquiry.service} onChange={updateEnquiry("service")}><option>Not sure yet</option><option>Business & Back-Office Support</option><option>Digital Marketing & Growth</option><option>Website & Software Development</option><option>E-commerce & Platform Management</option><option>Multiple services / Custom package</option></select><small>Select the closest match. You can request multiple services or describe a custom requirement below.</small></label>
              <label>Expected start date<input type="date" value={enquiry.startDate} onChange={updateEnquiry("startDate")}/></label>
              <label>Estimated budget<select value={enquiry.budget} onChange={updateEnquiry("budget")}><option value="">Select if known</option><option>Under $500</option><option>$500 – $1,000</option><option>$1,000 – $2,500</option><option>$2,500 – $5,000</option><option>$5,000+</option><option>Prefer to discuss</option></select></label>
              <label className="fv-form-wide">Preferred consultation date (optional)<input type="date" value={enquiry.consultationDate} onChange={updateEnquiry("consultationDate")}/></label>
              <label className="fv-form-wide">Project requirements *<textarea required rows="5" value={enquiry.projectDetails} onChange={updateEnquiry("projectDetails")} placeholder="Describe the work, expected volume, current tools or systems, deliverables, timeline and any specific requirements. You can mention an RFQ or brief you would like us to review."/></label>
            </div>
            <input className="fv-honeypot" tabIndex="-1" autoComplete="off" aria-hidden="true" value={enquiry.website} onChange={updateEnquiry("website")}/>
            {formError&&<p className="fv-form-error" role="alert">{formError}</p>}
            <button className="fv-primary fv-submit" type="submit" disabled={submitting}>{submitting?"Submitting your request…":requestType==="consultation"?"Request consultation":"Send quotation request"} <ArrowRight size={18}/></button>
            <p className="fv-form-privacy">By submitting, you agree Biz3X may use these details to respond to your request. Please do not include passwords, payment-card data or other sensitive credentials.</p>
          </form>}
        </div>
      </section>

      <section className="fv-benefits">
        <div className="fv-section-intro"><span>BUILT AROUND YOUR WORKFLOW</span><h2>More clarity from the first conversation.</h2><p>Your account gives you a central place to work with the Biz3X team as your needs take shape.</p></div>
        <div className="fv-benefit-grid">{benefits.map(({icon:Icon,title,copy})=><article className="fv-benefit" key={title}><span className="fv-benefit-icon"><Icon size={21}/></span><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="fv-steps" id="how-it-works">
        <div className="fv-section-intro"><span>YOUR FIRST THREE STEPS</span><h2>Simple to get started. Clear as you go.</h2></div>
        <div className="fv-step-grid">{steps.map(([number,title,copy])=><article className="fv-step" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>

      <section className="fv-final-cta">
        <div><span>READY WHEN YOU ARE</span><h2>Let’s make your next business step easier.</h2><p>Create an account to introduce your business to Biz3X. Our team can take it from there.</p></div>
        <button className="fv-primary fv-final-button" onClick={startRegistration}>Get started with Biz3X <ArrowRight size={18}/></button>
      </section>

      <footer className="fv-footer"><a href="/" className="fv-footer-brand">Biz<span>3X</span></a><span>Business Operations. Digital Solutions. Growth.</span><div><a href="/#contact">Contact</a><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a><a href="/unsubscribe">Email preferences</a></div><small>© {new Date().getFullYear()} Biz3X. Remote worldwide.</small></footer>

      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)}/>}
    </main>
  );
}
