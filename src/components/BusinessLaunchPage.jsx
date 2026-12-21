import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, Globe2, Store, Sparkles, LoaderCircle } from "lucide-react";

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("registrationId") || "";
    const subscriptionID = params.get("subscription_id") || params.get("subscriptionID") || "";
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
      const checkoutResponse = await fetch(CHECKOUT_API + "/api/create-subscription", {
        method:"POST", headers:{"content-type":"application/json"},
        body:JSON.stringify({service:"founder25",registrationId:registration.registrationId})
      });
      const checkout = await checkoutResponse.json();
      if (!checkoutResponse.ok || !checkout.approvalUrl) throw new Error(checkout.error || "Your details were saved, but secure checkout could not be started. Please contact Biz3X and quote " + registration.registrationId + ".");
      window.location.assign(checkout.approvalUrl);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <main className="b3x-launch">
      <style>{`
        .b3x-launch{min-height:100vh;background:#080d18;color:#f4f7fb;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:30px 18px 64px;box-sizing:border-box}
        .b3x-launch *{box-sizing:border-box}.b3x-wrap{max-width:1120px;margin:0 auto}.b3x-nav{display:flex;justify-content:space-between;align-items:center;margin:0 auto 54px;gap:18px}.b3x-brand{font-weight:900;letter-spacing:.16em;font-size:19px}.b3x-brand span{color:#a9e86e}.b3x-nav a{color:#c8d3e2;text-decoration:none;font-size:14px}
        .b3x-hero{display:grid;grid-template-columns:1fr .88fr;gap:48px;align-items:center;margin-bottom:42px}.b3x-eyebrow{color:#a9e86e;font-size:11px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;display:flex;align-items:center;gap:9px}.b3x-eyebrow:before{content:"";width:26px;height:1px;background:#a9e86e}.b3x-hero h1{font-size:clamp(38px,6vw,68px);line-height:1.02;letter-spacing:-.055em;margin:18px 0}.b3x-hero h1 span{color:#a9e86e}.b3x-hero p{font-size:17px;line-height:1.75;color:#aebbd0;max-width:630px}.b3x-pricecard{border:1px solid rgba(169,232,110,.3);border-radius:24px;padding:30px;background:linear-gradient(145deg,rgba(25,43,59,.96),rgba(13,23,39,.96));box-shadow:0 25px 90px rgba(0,0,0,.25)}.b3x-price{font-size:54px;font-weight:850;letter-spacing:-.06em}.b3x-price small{font-size:14px;color:#aebbd0;letter-spacing:0;font-weight:500}.b3x-pricecard h2{font-size:18px;margin:0 0 14px}.b3x-pricecard ul{list-style:none;padding:0;margin:20px 0 0;display:grid;gap:13px;color:#d4deeb;font-size:14px}.b3x-pricecard li{display:flex;gap:10px;align-items:flex-start}.b3x-pricecard li svg{color:#a9e86e;flex:0 0 auto}
        .b3x-form-shell{border:1px solid rgba(255,255,255,.12);border-radius:24px;background:#101a2a;padding:clamp(22px,4vw,42px);box-shadow:0 28px 100px rgba(0,0,0,.22)}.b3x-form-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin-bottom:26px}.b3x-form-head h2{font-size:27px;letter-spacing:-.035em;margin:0 0 8px}.b3x-form-head p{color:#9eacc0;line-height:1.6;margin:0;font-size:14px}.b3x-secure{display:flex;align-items:center;gap:7px;color:#b6c6d8;font-size:12px;white-space:nowrap}
        .b3x-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}.b3x-field{display:grid;gap:8px;min-width:0}.b3x-field.full{grid-column:1/-1}.b3x-field label{font-size:13px;font-weight:650;color:#dbe4ef}.b3x-field input,.b3x-field select,.b3x-field textarea{width:100%;border:1px solid rgba(255,255,255,.15);background:#0a1321;color:#f5f7fb;border-radius:11px;padding:13px 14px;font:inherit;font-size:14px;min-height:48px;outline:none}.b3x-field textarea{min-height:104px;resize:vertical}.b3x-field input:focus,.b3x-field select:focus,.b3x-field textarea:focus{border-color:#a9e86e;box-shadow:0 0 0 3px rgba(169,232,110,.1)}.b3x-field input::placeholder,.b3x-field textarea::placeholder{color:#68788f}.b3x-check{display:flex;gap:10px;align-items:flex-start;color:#aebbd0;font-size:13px;line-height:1.55}.b3x-check input{margin-top:3px;accent-color:#a9e86e}.b3x-check a,.b3x-footer a{color:#b8ed82}.b3x-submit{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;border:0;border-radius:12px;background:#b8ed82;color:#101a20;font-size:15px;font-weight:850;cursor:pointer;margin-top:20px}.b3x-submit:disabled{opacity:.65;cursor:wait}.b3x-note{font-size:12px;color:#8999ae;text-align:center;line-height:1.6;margin:13px 0 0}.b3x-alert{margin-top:18px;padding:14px 16px;border-radius:12px;font-size:14px;line-height:1.6}.b3x-alert.error{background:rgba(255,93,93,.1);border:1px solid rgba(255,93,93,.3);color:#ffc0c0}.b3x-alert.success{background:rgba(169,232,110,.1);border:1px solid rgba(169,232,110,.3);color:#d8f8bc}.b3x-status{max-width:740px;margin:80px auto;padding:34px;border:1px solid rgba(169,232,110,.3);border-radius:20px;background:#101a2a;text-align:center}.b3x-status svg{color:#a9e86e}.b3x-footer{max-width:1120px;margin:30px auto 0;text-align:center;color:#7f8da2;font-size:12px;line-height:1.7}
        @media(max-width:760px){.b3x-launch{padding:20px 13px 42px}.b3x-nav{margin-bottom:36px}.b3x-hero{grid-template-columns:1fr;gap:24px;margin-bottom:25px}.b3x-hero h1{font-size:43px}.b3x-pricecard{padding:24px}.b3x-form-head{display:block}.b3x-secure{margin-top:13px}.b3x-fields{grid-template-columns:1fr}.b3x-field.full{grid-column:auto}.b3x-status{margin:36px auto;padding:25px}}
        @media(prefers-reduced-motion:reduce){.b3x-launch *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
      `}</style>
      <div className="b3x-wrap">
        <nav className="b3x-nav"><a className="b3x-brand" href="https://biz3xglobal.com" aria-label="Biz3X home">BIZ<span>3</span>X</a><a href="https://biz3xglobal.com">Back to Biz3X <ArrowRight size={14} style={{verticalAlign:"middle"}}/></a></nav>
        {paymentState === "verifying" ? <section className="b3x-status"><LoaderCircle size={38}/><h1>Verifying your subscription</h1><p>We're confirming the payment directly with PayPal. Please keep this page open.</p></section> :
         paymentState === "active" ? <section className="b3x-status"><CheckCircle2 size={44}/><h1>You're registered with Biz3X.</h1><p>{message}</p><p><strong>Registration reference:</strong> {registrationId}</p><a className="b3x-submit" style={{textDecoration:"none"}} href="https://biz3xglobal.com">Return to Biz3X</a></section> :
         paymentState === "pending" ? <section className="b3x-status"><ShieldCheck size={40}/><h1>Payment verification pending</h1><p>{error}</p><p><strong>Registration reference:</strong> {registrationId}</p><a href="mailto:hello@biz3xglobal.com">Contact Biz3X</a></section> :
        <>
          <section className="b3x-hero">
            <div><div className="b3x-eyebrow">A simpler way to get online</div><h1>Your business deserves a <span>better first impression.</span></h1><p>Get a professional, mobile-ready business landing page and a clear place for customers to discover what you do and contact you. Share your details, then complete secure checkout with PayPal.</p></div>
            <aside className="b3x-pricecard"><h2>Biz3X Business Launch Offer</h2><div className="b3x-price">$99 <small>one-time setup</small></div><div style={{fontSize:17,fontWeight:750,marginTop:8}}>$49/month <small style={{fontSize:12,color:"#aebbd0",fontWeight:500}}>hosting subscription</small></div><ul><li><CheckCircle2 size={17}/> Custom business landing page</li><li><CheckCircle2 size={17}/> Responsive on mobile, tablet and desktop</li><li><CheckCircle2 size={17}/> Business details and contact enquiry section</li><li><CheckCircle2 size={17}/> Secure PayPal checkout</li><li><CheckCircle2 size={17}/> No artificial customer limit</li></ul></aside>
          </section>
          <section className="b3x-form-shell">
            <div className="b3x-form-head"><div><h2>Tell us about your business</h2><p>Complete the form to register. You'll continue to PayPal to authorize the $99 setup fee and $49 monthly hosting subscription.</p></div><div className="b3x-secure"><ShieldCheck size={16}/> Secure checkout by PayPal</div></div>
            <form onSubmit={submit}>
              <div className="b3x-fields">
                <div className="b3x-field"><label htmlFor="b3x-business">Business name *</label><input id="b3x-business" required maxLength="120" value={form.businessName} onChange={update("businessName")} placeholder="Your business name"/></div>
                <div className="b3x-field"><label htmlFor="b3x-owner">Your full name *</label><input id="b3x-owner" required maxLength="120" value={form.ownerName} onChange={update("ownerName")} placeholder="Business owner / contact"/></div>
                <div className="b3x-field"><label htmlFor="b3x-email">Business email *</label><input id="b3x-email" type="email" required maxLength="254" value={form.email} onChange={update("email")} placeholder="you@business.com"/></div>
                <div className="b3x-field"><label htmlFor="b3x-phone">Phone number with country code *</label><input id="b3x-phone" type="tel" required maxLength="30" value={form.phone} onChange={update("phone")} placeholder="+1 555 123 4567"/></div>
                <div className="b3x-field"><label htmlFor="b3x-country">Phone country</label><select id="b3x-country" value={form.country} onChange={update("country")}><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>India</option><option>Other</option></select></div>
                <div className="b3x-field"><label htmlFor="b3x-industry">Business industry *</label><select id="b3x-industry" required value={form.industry} onChange={update("industry")}><option value="">Choose your industry</option>{INDUSTRIES.map(x=><option key={x}>{x}</option>)}</select></div>
                <div className="b3x-field"><label htmlFor="b3x-website">Current website (if any)</label><input id="b3x-website" type="url" maxLength="300" value={form.website} onChange={update("website")} placeholder="https://"/></div>
                <div className="b3x-field"><label htmlFor="b3x-social">Facebook / Instagram profile</label><input id="b3x-social" maxLength="300" value={form.socialProfile} onChange={update("socialProfile")} placeholder="Social media link"/></div>
                <div className="b3x-field"><label htmlFor="b3x-city">City *</label><input id="b3x-city" required maxLength="100" value={form.city} onChange={update("city")} placeholder="City"/></div>
                <div className="b3x-field"><label htmlFor="b3x-state">State / Region</label><input id="b3x-state" maxLength="100" value={form.state} onChange={update("state")} placeholder="State or region"/></div>
                <div className="b3x-field"><label htmlFor="b3x-location-country">Business country *</label><select id="b3x-location-country" required value={form.countryLocation} onChange={update("countryLocation")}><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>India</option><option>Other</option></select></div>
                <div className="b3x-field"><label htmlFor="b3x-domain">Preferred domain name (optional)</label><input id="b3x-domain" maxLength="180" value={form.domainPreference} onChange={update("domainPreference")} placeholder="yourbusiness.com"/></div>
                <div className="b3x-field full"><label htmlFor="b3x-description">What does your business do? *</label><textarea id="b3x-description" required maxLength="2000" value={form.description} onChange={update("description")} placeholder="Tell us about your products, services and the customers you serve."/></div>
                <div className="b3x-field full"><label htmlFor="b3x-goals">What would you like your website to help you achieve?</label><textarea id="b3x-goals" maxLength="1500" value={form.goals} onChange={update("goals")} placeholder="For example: more calls, quote requests, bookings, menu views or customer enquiries."/></div>
                <div className="b3x-field full" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}} aria-hidden="true"><label htmlFor="b3x-company">Leave this field empty</label><input id="b3x-company" tabIndex="-1" autoComplete="off" value={form.companyWebsite} onChange={update("companyWebsite")}/></div>
              </div>
              <div style={{display:"grid",gap:13,marginTop:22}}>
                <label className="b3x-check"><input type="checkbox" checked={form.privacyConsent} onChange={update("privacyConsent")}/><span>I agree that Biz3X may use the details above to process my registration and contact me about this website order. Read the <a href="https://biz3xglobal.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>. *</span></label>
                <label className="b3x-check"><input type="checkbox" checked={form.marketingConsent} onChange={update("marketingConsent")}/><span>I'd also like to receive occasional Biz3X updates and offers. (Optional)</span></label>
              </div>
              <button className="b3x-submit" type="submit" disabled={busy}>{busy ? "Saving details & opening PayPal…" : "Register my business & continue to PayPal"} <ArrowRight size={18}/></button>
              <p className="b3x-note">Your business details are saved securely before checkout. Payment is not complete until PayPal confirms the subscription. The $49 hosting charge recurs monthly under the subscription terms shown by PayPal.</p>
              {error && <div className="b3x-alert error" role="alert">{error}</div>}
              {message && <div className="b3x-alert success" role="status">{message}</div>}
            </form>
          </section>
        </>}
      </div>
      <footer className="b3x-footer">Biz3X — Your Business Operations &amp; Digital Growth Partner.<br/>Questions? <a href="mailto:hello@biz3xglobal.com">hello@biz3xglobal.com</a> · <a href="https://biz3xglobal.com/terms">Terms</a> · <a href="https://biz3xglobal.com/privacy">Privacy</a></footer>
    </main>
  );
}
