import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, LoaderCircle, MessageCircle, Eye } from "lucide-react";
import { supabase } from "../lib/supabase";
import { openChat } from "./ConversionKit.jsx";
import { foundingOffer, isFoundingOfferLive } from "../data/foundingOffer.js";
import "./business-launch.css";
import "./business-launch-motion.css";
 
const CHECKOUT_API = "https://biz3x-checkout.ar468jun.workers.dev";
const INDUSTRIES = [
  "Restaurant / Food & Beverage","Retail / Grocery / Liquor Store","Salon / Beauty / Makeup Artist",
  "Home Services / Contractor / Painter","Cleaning Services","Professional Services",
  "Health / Fitness / Wellness","E-commerce / Online Store","Real Estate / Property",
  "Hospitality / Travel","Other"
];

const initialForm = {
  businessName:"", ownerName:"", email:"", phone:"", country:"United States",
  industry:"", website:"", socialProfile:"", city:"", state:"", countryLocation:"United States",
  description:"", goals:"", domainPreference:"", privacyConsent:false, marketingConsent:false, companyWebsite:""
};

export default function BusinessLaunchPage() {
  const [form,setForm] = useState(initialForm);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [registrationId,setRegistrationId] = useState("");
  const [paymentState,setPaymentState] = useState("ready");
  const [visits,setVisits] = useState(null);

  // Load the counter after the primary page has rendered; it never delays the offer or form.
  useEffect(() => {
    if (!supabase) return undefined;
    const timer = window.setTimeout(() => {
      let counted = false;
      try { counted = window.sessionStorage.getItem("b3x_launch_visit") === "1"; } catch { /* storage unavailable */ }
      supabase.rpc("record_page_visit", { p_slug:"business-launch", p_count:!counted })
        .then(({ data, error:rpcError }) => {
          if (rpcError || typeof data !== "number") return;
          try { window.sessionStorage.setItem("b3x_launch_visit","1"); } catch { /* ignore */ }
          setVisits(data);
        }).catch(() => {});
    }, 1800);
    return () => window.clearTimeout(timer);
  },[]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("registrationId") || "";
    const subscriptionID = params.get("subscription_id") || params.get("subscriptionID") || "";
    if (id && params.get("cancelled") === "1") {
      setRegistrationId(id);
      setPaymentState("cancelled");
      setMessage("You cancelled PayPal approval. Your business registration is saved, but no subscription has been activated or payment confirmed.");
      return;
    }
    if (!id || !subscriptionID) return;
    setRegistrationId(id);
    setPaymentState("verifying");
    fetch(CHECKOUT_API + "/api/verify-subscription", {
      method:"POST", headers:{"content-type":"application/json"},
      body:JSON.stringify({subscriptionID})
    }).then(async response => {
      const data = await response.json();
      if (!response.ok || data.status !== "ACTIVE") throw new Error(data.error || "PayPal has not confirmed an active subscription yet.");
      setPaymentState("active");
      setMessage("Your payment and subscription have been verified. Biz3X has received your business registration and will contact you about the next steps.");
      window.history.replaceState({}, "", window.location.pathname + "?registrationId=" + encodeURIComponent(id) + "&payment=verified");
    }).catch(err => {
      setPaymentState("pending");
      setError(err.message || "We could not verify the subscription yet. Please contact Biz3X with your registration reference.");
    });
  },[]);

  const update = (key) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm(current => ({...current,[key]:value}));
  };

  async function submit(event) {
    event.preventDefault();
    setError(""); setMessage("");
    if (form.companyWebsite) { setMessage("Thank you. Your registration has been received."); return; }
    if (!form.privacyConsent) { setError("Please agree to the privacy notice so we can process your registration."); return; }
    setBusy(true);
    try {
      const registrationResponse = await fetch(CHECKOUT_API + "/api/register-business", {
        method:"POST", headers:{"content-type":"application/json"},
        body:JSON.stringify({
          businessName:form.businessName, ownerName:form.ownerName, email:form.email,
          phone:form.phone, country:form.country, industry:form.industry, website:form.website,
          socialProfile:form.socialProfile, city:form.city, state:form.state,
          countryLocation:form.countryLocation, description:form.description,
          goals:form.goals, domainPreference:form.domainPreference,
          privacyConsent:form.privacyConsent, marketingConsent:form.marketingConsent,
          website:form.website
        })
      });
      const registration = await registrationResponse.json();
      if (!registrationResponse.ok || !registration.registrationId) throw new Error(registration.error || "We could not save your business details. Please try again.");
      setRegistrationId(registration.registrationId);
      const checkoutParams = new URLSearchParams();
      checkoutParams.set("registrationId", registration.registrationId);
      // Preserve campaign attribution from the registration entry URL through to checkout.
      const entryParams = new URLSearchParams(window.location.search);
      for (const [key, value] of entryParams.entries()) {
        if (/^utm_(source|medium|campaign|term|content)$/i.test(key)) checkoutParams.set(key, value);
      }
      window.location.assign("https://checkout.biz3xglobal.com/business-launch-checkout?" + checkoutParams.toString());
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  const offerLive = isFoundingOfferLive();
  const included = [
    ["A custom business landing page","Built around your business details."],
    ["Works on mobile, tablet and desktop","Customers see a clean page on any screen."],
    ["Business details and a contact enquiry section","Customers can find you and get in touch."],
    ["Secure PayPal checkout","You pay through PayPal, not through us."],
    [`For the first ${foundingOffer.places} businesses`,`Ends ${foundingOffer.endsLabel}, or sooner if all ${foundingOffer.places} places are taken. Hosting is a flat $49 a month.`]
  ];
  const faqs = [
    ["What do I pay?","A one-time $99 setup fee, then $49 per month for hosting. Both are authorized through PayPal at checkout."],
    ["Do I need a website already?","No. We build your landing page from the details you share in the form."],
    ["Is checkout secure?","Yes. PayPal handles payment, and your order is not complete until PayPal confirms the subscription."],
    ["Can I use my own domain name?","Enter your preferred domain in the form and the team will follow up with you."]
  ];

  return (
    <main className="bl">
      <header className="bl-top"><div className="bl-wrap">
        <nav className="bl-nav"><a className="bl-logo" href="https://biz3xglobal.com" aria-label="Biz3X home">BIZ<i>3</i>X</a><a href="https://biz3xglobal.com">Back to Biz3X</a></nav>
        {paymentState === "verifying" ? <section className="bl-status"><LoaderCircle size={38}/><h1>Verifying your subscription</h1><p>We're confirming the payment directly with PayPal. Please keep this page open.</p></section> :
         paymentState === "active" ? <section className="bl-status"><CheckCircle2 size={44}/><h1>You're registered with Biz3X.</h1><p>{message}</p><p><strong>Registration reference:</strong> {registrationId}</p><a className="bl-btn bl-amber" href="https://biz3xglobal.com">Return to Biz3X</a></section> :
         paymentState === "cancelled" ? <section className="bl-status"><ShieldCheck size={40}/><h1>PayPal approval cancelled</h1><p>{message}</p><p><strong>Registration reference:</strong> {registrationId}</p><a className="bl-btn bl-amber" href={"https://checkout.biz3xglobal.com/business-launch-checkout?registrationId=" + encodeURIComponent(registrationId)}>Try checkout again</a></section> :
         paymentState === "pending" ? <section className="bl-status"><ShieldCheck size={40}/><h1>Payment verification pending</h1><p>{error}</p><p><strong>Registration reference:</strong> {registrationId}</p><a href="mailto:hello@biz3xglobal.com">Contact Biz3X</a></section> :
         !offerLive ? <section className="bl-status"><h1>The $99 launch offer has ended</h1><p>Landing pages are now {foundingOffer.regularPrice} one-time plus {foundingOffer.hosting} hosting. You can still see every website package and book a free consultation.</p><a className="bl-btn bl-amber" href="https://biz3xglobal.com/pricing/">See website pricing</a></section> :
        <div className="bl-hero">
          <div>
            <h1>Your business deserves a better first impression.</h1>
            <p className="bl-lede">Get a professional, mobile-ready landing page where customers see what you do and contact you. Share your details, then check out securely with PayPal.</p>
            <div className="bl-price" role="group" aria-label="Pricing"><div className="bl-big"><sup>$</sup>99</div><div className="bl-sub">one-time setup<span>then $49/month hosting</span></div></div>
            <p className="bl-fine">Both charges are authorized through your PayPal subscription at checkout. For the first {foundingOffer.places} businesses, until {foundingOffer.endsDetail}.</p>
            <div className="bl-cta"><a className="bl-btn bl-amber" href="#contact">Register my business</a><button type="button" className="bl-btn bl-ghost" onClick={() => openChat("business-launch")}><MessageCircle size={18} aria-hidden="true"/> Chat with us</button></div>
          </div>
          <div className="bl-mock" aria-hidden="true"><div className="bl-bar"><i/><i/><i/><u>yourbusiness.com</u></div><div className="bl-pg"><h2>Your Business Name</h2><p>What you do, where you are, and how to reach you, on one clean page.</p><div className="bl-row"><b/><b/><b/></div><span className="bl-pill">Contact us</span><div className="bl-meta">Sample layout. Your page is built from your details.</div></div></div>
        </div>}
      </div></header>
      {paymentState === "ready" && offerLive && <>
        <section className="bl-inc" aria-labelledby="bl-inc-h"><div className="bl-wrap bl-g"><h2 id="bl-inc-h">What the $99 gets you</h2>
          <ul>{included.map(([t,d]) => <li key={t}><CheckCircle2 className="bl-tick" size={24} aria-hidden="true"/><span>{t}<small>{d}</small></span></li>)}</ul></div></section>
        <section className="bl-how" aria-labelledby="bl-how-h"><div className="bl-wrap"><h2 id="bl-how-h">How it works</h2>
          <ol><li><h3>Tell us about your business</h3><p>Fill in the short form below with your name, industry and what you do.</p></li><li><h3>Authorize with PayPal</h3><p>Approve the $99 setup fee and the $49 monthly hosting subscription.</p></li><li><h3>We build your page</h3><p>The Biz3X team creates your landing page and contacts you about the details.</p></li></ol></div></section>
        <section className="bl-reg" id="contact" aria-labelledby="bl-reg-h"><div className="bl-wrap bl-g">
          <div className="bl-side"><h2 id="bl-reg-h">Tell us about your business</h2><p>Complete the form to register. You'll continue to PayPal to authorize the $99 setup fee and $49 monthly hosting subscription.</p><div className="bl-secure"><ShieldCheck size={18} aria-hidden="true"/> Secure checkout by PayPal</div></div>
          <form className="bl-form" onSubmit={submit}>
            <div className="bl-f"><label htmlFor="b3x-business">Business name *</label><input id="b3x-business" required maxLength="120" value={form.businessName} onChange={update("businessName")} placeholder="Your business name"/></div>
                <div className="bl-f"><label htmlFor="b3x-owner">Your full name *</label><input id="b3x-owner" required maxLength="120" value={form.ownerName} onChange={update("ownerName")} placeholder="Business owner / contact"/></div>
                <div className="bl-f"><label htmlFor="b3x-email">Business email *</label><input id="b3x-email" type="email" required maxLength="254" value={form.email} onChange={update("email")} placeholder="you@business.com"/></div>
                <div className="bl-f"><label htmlFor="b3x-phone">Phone number with country code *</label><input id="b3x-phone" type="tel" required maxLength="30" value={form.phone} onChange={update("phone")} placeholder="+1 555 123 4567"/></div>
                <div className="bl-f"><label htmlFor="b3x-country">Phone country</label><select id="b3x-country" value={form.country} onChange={update("country")}><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>India</option><option>Other</option></select></div>
                <div className="bl-f"><label htmlFor="b3x-industry">Business industry *</label><select id="b3x-industry" required value={form.industry} onChange={update("industry")}><option value="">Choose your industry</option>{INDUSTRIES.map(x=><option key={x}>{x}</option>)}</select></div>
                <div className="bl-f"><label htmlFor="b3x-website">Current website (if any)</label><input id="b3x-website" type="url" maxLength="300" value={form.website} onChange={update("website")} placeholder="https://"/></div>
                <div className="bl-f"><label htmlFor="b3x-social">Facebook / Instagram profile</label><input id="b3x-social" maxLength="300" value={form.socialProfile} onChange={update("socialProfile")} placeholder="Social media link"/></div>
                <div className="bl-f"><label htmlFor="b3x-city">City *</label><input id="b3x-city" required maxLength="100" value={form.city} onChange={update("city")} placeholder="City"/></div>
                <div className="bl-f"><label htmlFor="b3x-state">State / Region</label><input id="b3x-state" maxLength="100" value={form.state} onChange={update("state")} placeholder="State or region"/></div>
                <div className="bl-f"><label htmlFor="b3x-location-country">Business country *</label><select id="b3x-location-country" required value={form.countryLocation} onChange={update("countryLocation")}><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>India</option><option>Other</option></select></div>
                <div className="bl-f"><label htmlFor="b3x-domain">Preferred domain name (optional)</label><input id="b3x-domain" maxLength="180" value={form.domainPreference} onChange={update("domainPreference")} placeholder="yourbusiness.com"/></div>
                <div className="bl-f full"><label htmlFor="b3x-description">What does your business do? *</label><textarea id="b3x-description" required maxLength="2000" value={form.description} onChange={update("description")} placeholder="Tell us about your products, services and the customers you serve."/></div>
                <div className="bl-f full"><label htmlFor="b3x-goals">What would you like your website to help you achieve?</label><textarea id="b3x-goals" maxLength="1500" value={form.goals} onChange={update("goals")} placeholder="For example: more calls, quote requests, bookings, menu views or customer enquiries."/></div>
            <div className="bl-hp" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}} aria-hidden="true"><label htmlFor="b3x-company">Leave this field empty</label><input id="b3x-company" tabIndex="-1" autoComplete="off" value={form.companyWebsite} onChange={update("companyWebsite")}/></div>
            <label className="bl-chk full"><input type="checkbox" checked={form.privacyConsent} onChange={update("privacyConsent")}/><span>I agree that Biz3X may use the details above to process my registration and contact me about this website order. Read the <a href="https://biz3xglobal.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>. *</span></label>
            <label className="bl-chk full"><input type="checkbox" checked={form.marketingConsent} onChange={update("marketingConsent")}/><span>I'd also like to receive occasional Biz3X updates and offers. (Optional)</span></label>
            <button className="bl-btn bl-amber full" type="submit" disabled={busy}>{busy ? "Saving details & opening secure checkout…" : "Register my business & continue to secure checkout"} <ArrowRight size={18}/></button>
            <p className="bl-note full">Your business details are saved securely before checkout. Payment is not complete until PayPal confirms the subscription. The $49 hosting charge recurs monthly under the subscription terms shown by PayPal.</p>
            {error && <div className="bl-alert error full" role="alert">{error}</div>}
            {message && <div className="bl-alert success full" role="status">{message}</div>}
          </form></div></section>
        <section className="bl-faq" aria-labelledby="bl-faq-h"><div className="bl-wrap"><h2 id="bl-faq-h">Common questions</h2>
          {faqs.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          <details><summary>Still have a question?</summary><p>Use <strong>Chat with us</strong> and we'll answer right here, or write to <a href="mailto:hello@biz3xglobal.com">hello@biz3xglobal.com</a>.</p></details></div></section>
      </>}
      <footer className="bl-foot"><div className="bl-wrap">Biz3X, your business operations and digital growth partner. Questions? <a href="mailto:hello@biz3xglobal.com">hello@biz3xglobal.com</a> · <a href="https://biz3xglobal.com/terms">Terms</a> · <a href="https://biz3xglobal.com/privacy">Privacy</a></div></footer>
    </main>
  );
}
