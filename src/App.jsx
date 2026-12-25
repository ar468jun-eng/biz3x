import React, { useEffect, useRef, useState } from "react";
import { track } from "./lib/analytics.js";
import { whatsappHref, BOOKING_URL } from "./lib/contact.js";
import AuthModal from "./components/AuthModal.jsx";
import ClientDashboard from "./components/ClientDashboard.jsx";
import WorkspaceErrorBoundary from "./components/WorkspaceErrorBoundary.jsx";
import ServiceDetail from "./components/ServiceDetail.jsx";
import RestaurantOperations from "./components/RestaurantOperations.jsx";
import LiquorStoreOperations from "./components/LiquorStoreOperations.jsx";
import AboutBiz3X from "./components/AboutBiz3X.jsx";
import applySeo from "./seo/applySeo.js";
import WebDevelopmentPage from "./components/redesign/WebDevelopmentPage.jsx";
import WebDesign2027Page from "./components/redesign/WebDesign2027Page.jsx";
import IndustryPage, { industryPages } from "./components/redesign/IndustryPage.jsx";
import AiVisibilityPage, { AI_SNAPSHOT_SERVICE } from "./components/redesign/AiVisibilityPage.jsx";
import BrandLoader from "./components/BrandLoader.jsx";
import RedesignHome from "./components/redesign/RedesignHome.jsx";
import PricingPage from "./components/redesign/PricingPage.jsx";
import ConsultationSection from "./components/redesign/ConsultationSection.jsx";
import SiteEffects from "./components/redesign/SiteEffects.jsx";
import SiteChrome, { SiteHeader, SiteFooter } from "./components/redesign/SiteChrome.jsx";
import "./components/redesign/redesign.css";
import "./components/redesign/polish.css";
import FirstVisitPage from "./components/FirstVisitPage.jsx";
import BusinessLaunchPage from "./components/BusinessLaunchPage.jsx";
import BusinessLaunchCheckoutPage from "./components/BusinessLaunchCheckoutPage.jsx";
import { InsightsHome, InsightsArticle, InsightsAdmin, LegalPage } from "./components/InsightsBlog.jsx";
import { supabase } from "./lib/supabase";
import { buildEnquiryPayload, validateEnquiry } from "./lib/validation.js";
import CountrySearchSelect from "./components/CountrySearchSelect.jsx";
import {
  ArrowRight, ArrowUpRight, Menu, X, Check, Sparkles, Globe2,
  Code2, Megaphone, ShoppingBag, ClipboardList, BarChart3, Store,
  Boxes, Headphones, Search, Zap, ShieldCheck, Target, Layers,
  ChevronDown, Mail, MessageCircle, CalendarDays, BookOpen, ScanSearch
} from "lucide-react";

const services = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Invoice Processing & Accounts Administration",
    text: "Keep your back-office records organized with structured invoice entry, purchase-order matching, expense categorization and payable tracking."
  },
  {
    number: "02",
    icon: Boxes,
    title: "Inventory & Product Management",
    text: "Bring clarity to product data, SKU structures, supplier price lists, stock movement records and catalog updates."
  },
  {
    number: "03",
    icon: Headphones,
    title: "Virtual Assistant & Back-Office Support",
    text: "Get dependable support for inboxes, calendars, vendor follow-ups, document organization and everyday administration."
  },
  {
    number: "04",
    icon: BarChart3,
    title: "Data Management & Reporting",
    text: "Turn scattered spreadsheets into clean, useful information with data cleanup, practical templates and management summaries."
  },
  {
    number: "05",
    icon: Code2,
    title: "Website & Software Solutions",
    text: "Create a stronger digital foundation with responsive websites, e-commerce storefronts, custom web apps and business dashboards."
  },
  {
    number: "06",
    icon: Megaphone,
    title: "Digital Marketing & SEO",
    text: "Improve how customers discover you through SEO, local search, social media management, content and paid advertising support."
  },
  {
    number: "07",
    icon: ShoppingBag,
    title: "E-Commerce & Order Processing Support",
    text: "Support your online store with product listings, catalog updates, order monitoring, fulfilment coordination and customer enquiries."
  },
  {
    number: "08",
    icon: Store,
    title: "Online Platform Management",
    text: "Keep your business listings accurate and up to date across food delivery, e-commerce marketplaces, online stores, grocery delivery and booking platforms."
  },
  {
    number: "09",
    icon: ScanSearch,
    title: "AI Visibility & GEO",
    text: "See how ChatGPT, Gemini and Google's AI describe your business, and fix the listings and website details they rely on."
  }
];

const industries = [
  ["Liquor & Wine Retailers", "Shift scheduling, high-SKU vendor invoice administration and catalog updates."],
  ["Convenience Stores", "Multi-shift attendance visibility and vendor bill administration for extended-hour stores."],
  ["Grocery Stores", "Workforce registers, supplier billing administration and broad product catalog upkeep."],
  ["Restaurants & Hospitality", "Kitchen and floor shift records, wage tracking, supplier invoice administration and local digital presence."],
  ["Wholesale Distributors", "Warehouse workforce tracking, B2B billing administration and structured product data."],
  ["Small Retail Businesses", "Staff attendance, simple payroll records and practical digital growth support."],
  ["E-Commerce Businesses", "Catalog administration, order processing and stronger digital visibility."],
  ["Professional Service Businesses", "Team attendance visibility, client administration, reporting and web presence."]
];

const process = [
  ["01", "Understand your needs", "We listen, learn how your business works and identify the right priorities."],
  ["02", "Plan & execute", "We shape a clear scope, agree the next steps and get to work with your team."],
  ["03", "Review & support", "We keep communication open, review progress and refine the work as your needs evolve."]
];


function UnsubscribePage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError(""); setSuccess(false);
    const normalized = email.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Please enter a valid email address."); return;
    }
    if (!supabase) { setError("The unsubscribe service is temporarily unavailable. Please try again shortly."); return; }
    setBusy(true);
    try {
      const { data, error: requestError } = await supabase.functions.invoke("public-unsubscribe", { body: { email: normalized } });
      if (requestError) throw requestError;
      if (!data?.success) throw new Error(data?.error || "We couldn't process your request.");
      setSuccess(true); setEmail("");
    } catch (requestError) {
      console.error("Biz3X unsubscribe request failed:", requestError);
      setError(requestError?.message || "We couldn't process your request. Please try again shortly.");
    } finally { setBusy(false); }
  };
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "40px 20px", background: "radial-gradient(circle at 15% 10%, rgba(35,112,116,.22), transparent 34%), #071a25", color: "#f4f7f8", fontFamily: "inherit" }}>
      <section style={{ width: "100%", maxWidth: 540, padding: "clamp(28px, 6vw, 52px)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 24, background: "rgba(12,35,47,.94)", boxShadow: "0 28px 90px rgba(0,0,0,.3)" }}>
        <a href="/" aria-label="Biz3X home" style={{ display: "inline-flex", alignItems: "center", gap: 9, color: "#fff", textDecoration: "none", fontWeight: 800, letterSpacing: ".02em", marginBottom: 38 }}>
          <span style={{ display: "inline-block", background: "#fff", borderRadius: 12, padding: "8px 14px" }}><img src="/biz3x-logo-600.png" alt="Biz3X" width="104" height="36" style={{ display: "block", height: 36, width: "auto" }} /></span>
        </a>
        <p style={{ color: "#8fd0c5", fontSize:14, fontWeight: 800, letterSpacing: ".18em", margin: "0 0 12px" }}>EMAIL PREFERENCES</p>
        <h1 style={{ fontSize: "clamp(32px,6vw,46px)", lineHeight: 1.08, letterSpacing: "-.04em", margin: "0 0 16px" }}>Unsubscribe from Biz3X emails</h1>
        <p style={{ color: "#bdcbd0", fontSize: 16, lineHeight: 1.7, margin: "0 0 30px" }}>Enter the email address where you receive our updates. We’ll add it to our Do Not Contact list and stop marketing emails and newsletters to that address.</p>
        {success ? (
          <div role="status" aria-live="polite" style={{ padding: 22, borderRadius: 16, border: "1px solid rgba(143,208,197,.35)", background: "rgba(50,125,113,.16)" }}>
            <div style={{ color: "#a9e3d5", fontWeight: 800, fontSize: 18, marginBottom: 8 }}>Your request has been received.</div>
            <p style={{ color: "#d4e3e3", lineHeight: 1.65, margin: 0 }}>Biz3X marketing emails and newsletters will be stopped for this address shortly. You do not need to submit the request again.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor="unsubscribe-email" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 9, color: "#e5eeee" }}>Email address</label>
            <input id="unsubscribe-email" type="email" required autoComplete="email" inputMode="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder="you@example.com" style={{ boxSizing: "border-box", width: "100%", minHeight: 54, borderRadius: 12, border: "1px solid rgba(255,255,255,.2)", background: "#f7faf9", color: "#102630", padding: "0 16px", fontSize: 16 }} />
            <button type="submit" disabled={busy} style={{ width: "100%", minHeight: 54, marginTop: 16, border: 0, borderRadius: 12, background: busy ? "#527b7c" : "linear-gradient(100deg,#8fd0c5,#c5e2d7)", color: "#09232b", fontSize: 15, fontWeight: 800, cursor: busy ? "wait" : "pointer" }}>{busy ? "Processing request…" : "Unsubscribe"}</button>
            {error && <p role="alert" style={{ color: "#ffb7ae", fontSize: 13, lineHeight: 1.5, margin: "14px 0 0" }}>{error}</p>}
          </form>
        )}
        <p style={{ color: "#91a5ad", fontSize:14, lineHeight: 1.6, margin: "26px 0 0" }}>This request applies to Biz3X marketing communications and newsletters. Essential service or account messages, if applicable, may still be sent.</p>
        <a href="/" style={{ display: "inline-block", marginTop: 24, color: "#9edbd0", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>← Return to Biz3X</a>
      </section>
    </main>
  );
}


function SubscriptionCheckoutTestPage() {
  const query = new URLSearchParams(window.location.search);
  const subscriptionId = query.get("subscription_id") || query.get("subscriptionID");
  const approved = query.get("subscription") === "approved" || Boolean(subscriptionId);
  const cancelled = query.get("subscription") === "cancelled";
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(cancelled ? "cancelled" : approved ? "verifying" : "ready");
  const [message, setMessage] = useState(cancelled ? "You cancelled the PayPal subscription approval. No subscription was activated." : "");
  const [reference, setReference] = useState(subscriptionId || "");
  useEffect(() => {
    if (!subscriptionId) {
      if (approved) { setStatus("pending"); setMessage("PayPal returned without a subscription reference. Please contact Biz3X before retrying."); }
      return;
    }
    let active = true;
    fetch("https://biz3x-checkout.ar468jun.workers.dev/api/verify-subscription", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ subscriptionID: subscriptionId })
    }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Subscription verification failed.");
      if (!active) return;
      setStatus(data.status === "ACTIVE" ? "success" : "pending");
      setMessage(data.status === "ACTIVE" ? "PayPal has confirmed the $1.00 test subscription is ACTIVE. Biz3X has verified the subscription server-side." : data.error || "PayPal has not confirmed an active subscription yet. Do not retry until checked.");
    }).catch(error => { if (active) { setStatus("error"); setMessage(error.message || "We could not verify this subscription."); } });
    return () => { active = false; };
  }, [subscriptionId, approved]);
  const start = async () => {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("https://biz3x-checkout.ar468jun.workers.dev/api/create-subscription", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ service: "test" })
      });
      const data = await response.json();
      if (!response.ok || !data.approvalUrl) throw new Error(data.error || "Could not create the test subscription.");
      setReference(data.id || "");
      window.location.assign(data.approvalUrl);
    } catch (error) { setMessage(error.message || "Could not start subscription approval."); setBusy(false); }
  };
  const finished = ["success", "cancelled", "pending", "error"].includes(status);
  return (
    <main className="biz3x-checkout-page" style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"36px 18px",background:"radial-gradient(ellipse at 12% 8%,rgba(44,214,204,.22),transparent 36%),radial-gradient(ellipse at 88% 85%,rgba(245,130,31,.13),transparent 34%),#080f20",color:"#f4f7f8"}}>
      <section className="biz3x-checkout-card" style={{width:"100%",maxWidth:660,padding:"clamp(26px,5vw,48px)",border:"1px solid rgba(119,210,225,.22)",borderRadius:24,background:"linear-gradient(155deg,rgba(20,39,64,.98),rgba(13,25,45,.98))",boxShadow:"0 28px 90px rgba(0,0,0,.48)"}}>
        <a href="/" style={{display:"inline-flex",marginBottom:30}}><img src="/biz3x-logo-600.png" alt="Biz3X" style={{width:126,height:"auto",background:"#fff",borderRadius:10,padding:8}} /></a>
        <p style={{color:"#55e2d2",fontSize:12,fontWeight:800,letterSpacing:".18em"}}>PAYPAL SUBSCRIPTION TEST</p>
        <h1 style={{fontSize:"clamp(32px,6vw,46px)",lineHeight:1.08,letterSpacing:"-.04em"}}>Biz3X test product</h1>
        <p style={{color:"#c6d5e8",lineHeight:1.7}}>A dedicated live PayPal subscription test using the plan you created in PayPal.</p>
        <div style={{padding:18,borderRadius:14,background:"rgba(255,255,255,.045)",border:"1px solid rgba(255,255,255,.12)",margin:"22px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12}}><strong>Test subscription</strong><strong style={{fontSize:25}}>$1.00 USD</strong></div>
          <p style={{color:"#c6d5e8",fontSize:14,lineHeight:1.6,marginBottom:0}}>One monthly billing cycle · One cycle only · $0 setup fee · No tax.</p>
        </div>
        {status === "ready" && <button type="button" onClick={start} disabled={busy} style={{width:"100%",minHeight:56,border:0,borderRadius:12,background:"linear-gradient(105deg,#4ce0d0,#8be7c2)",color:"#071b2a",fontSize:16,fontWeight:800,cursor:busy?"wait":"pointer"}}>{busy ? "Connecting to PayPal…" : "Continue to PayPal · $1.00"}</button>}
        {status === "verifying" && <p role="status">Verifying subscription directly with PayPal…</p>}
        {finished && <div role="status" style={{padding:18,borderRadius:14,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.12)"}}><strong>{status === "success" ? "Subscription verified" : status === "cancelled" ? "Approval cancelled" : status === "pending" ? "Verification pending" : "Verification issue"}</strong><p style={{color:"#c6d5e8",lineHeight:1.65}}>{message}</p>{reference && <small style={{color:"#a9bad1",wordBreak:"break-all"}}>PayPal subscription: {reference}</small>}</div>}
        {message && status !== "success" && status !== "cancelled" && status !== "pending" && <p role="alert" style={{color:"#ffb7ae"}}>{message}</p>}
        <p style={{color:"#a9bad1",fontSize:12,lineHeight:1.6,marginTop:22}}>This is a live PayPal test. PayPal will display the final billing terms before you approve. Do not approve if the amount or billing schedule differs from $1.00 for one monthly cycle.</p>
        <a href="/" style={{display:"inline-block",marginTop:20,color:"#63e4d4",fontWeight:700,textDecoration:"none"}}>← Return to Biz3X</a>
      </section>
    </main>
  );
}

function CheckoutTestPage() {
  const params = new URLSearchParams(window.location.search);
  const initialPackage = params.get("packageKey") || (window.location.pathname === "/checkout" ? "starter_bundle" : "checkout_test");
  const [packageKey, setPackageKey] = useState(initialPackage);
  const [supportPlan, setSupportPlan] = useState("essential");
  const [includeAds, setIncludeAds] = useState(true);
  const [includeSeo, setIncludeSeo] = useState(false);
  const bundle = packageKey === "starter_bundle";
  const packages = {
    basic: { name: "Business Starter", amount: 399, pages: "Landing Page", description: "A professional, conversion-focused landing page to establish your business online." },
    starter_bundle: { name: "Small Business Bundle", amount: 699, pages: "Up to 3 pages", description: "Home, About and Services / Products / Menu pages, mobile-responsive design, contact form, click-to-call and WhatsApp buttons, Google Maps, social links, basic SEO, sitemap, robots.txt, favicon, basic analytics, testing and deployment." },
    five_page: { name: "Business Professional Bundle", amount: 1199, pages: "Up to 5 pages", description: "A polished five-page business website with responsive design, contact options, SEO basics, testing and deployment." },
    ten_page: { name: "Corporate Bundle", amount: 2499, pages: "Up to 10 pages", description: "A comprehensive corporate website with up to ten pages, responsive design, structured content, contact options, SEO basics, testing and deployment." },
    ecommerce: { name: "E-Commerce Bundle", amount: 2999, pages: "Online store", description: "A tailored e-commerce website with product catalogue, shopping cart and checkout. Final scope confirmed before payment." }
  };
  const product = packages[packageKey] || { name: "Biz3X Checkout Test", amount: 1, pages: "Test", description: "A fixed-value live payment test." };
  const buildAndAuditTotal = product.amount;
  const supportMonthly = supportPlan === "growth" ? 599 : supportPlan === "essential" ? 399 : 0;
  const adsMonthly = includeAds && supportPlan !== "none" ? 99 : 0;
  const recurringMonthly = packageKey === "checkout_test" ? 0 : 49 + supportMonthly + adsMonthly;
  const total = buildAndAuditTotal + (packageKey === "checkout_test" ? 0 : supportMonthly + adsMonthly);
  const money = value => "$" + value.toLocaleString("en-US", {minimumFractionDigits:2,maximumFractionDigits:2});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("ready");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("cancelled") === "1") {
      setStatus("cancelled");
      setMessage("You cancelled the payment. No payment was captured.");
      return;
    }
    const token = query.get("token");
    if (!token) return;
    let active = true;
    setStatus("verifying");
    fetch("https://biz3x-checkout.ar468jun.workers.dev/api/capture-order", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ orderID: token, packageKey })
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment verification failed.");
      if (!active) return;
      setOrderId(data.id || token);
      if (data.status === "COMPLETED") {
        setStatus("success");
        setMessage(packageKey === "checkout_test"
          ? "PayPal has confirmed and Biz3X has recorded your $1.00 test payment."
          : `Your ${product.name} payment of ${money(Number(data.amount || total))} has been captured and verified by PayPal. Selected support: ${data.supportPlan === "growth" ? "Business Growth Plus" : data.supportPlan === "essential" ? "Small Business Growth" : "None"}. Biz3X will contact you to arrange the required hosting and any selected support subscription separately.`);
      } else {
        setStatus("pending");
        setMessage("PayPal has not confirmed a completed payment yet. Please do not retry until the status is checked.");
      }
    }).catch((error) => {
      if (active) { setStatus("error"); setMessage(error.message || "We could not verify this payment."); }
    });
    return () => { active = false; };
  }, [packageKey, bundle]);
  const startPayment = async () => {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("https://biz3x-checkout.ar468jun.workers.dev/api/create-order", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(packageKey === "checkout_test" ? { packageKey, addons: [], supportPlan: "none" } : { packageKey, addons: [...(includeAds && supportPlan !== "none" ? ["ads_management"] : [])], supportPlan })
      });
      const data = await response.json();
      if (!response.ok || !data.approvalUrl) throw new Error(data.error || "Checkout could not be started.");
      window.location.assign(data.approvalUrl);
    } catch (error) {
      setMessage(error.message || "Checkout could not be started.");
      setBusy(false);
    }
  };
  const done = status === "success" || status === "cancelled" || status === "error" || status === "pending";
  return (
    <main className="biz3x-checkout-page" style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"36px 18px",background:"radial-gradient(ellipse at 12% 8%,rgba(44,214,204,.22),transparent 36%),radial-gradient(ellipse at 88% 85%,rgba(245,130,31,.13),transparent 34%),#080f20",color:"#f4f7f8"}}>
      <style>{`.biz3x-checkout-page{box-sizing:border-box;width:100%;padding:clamp(16px,3vw,36px)!important}.biz3x-checkout-page *{box-sizing:border-box}.biz3x-checkout-card{width:100%;max-width:720px;min-width:0;padding:clamp(20px,4vw,44px)!important;border-radius:24px!important}.biz3x-checkout-page input,.biz3x-checkout-page select,.biz3x-checkout-page button{font:inherit}.biz3x-checkout-page select,.biz3x-checkout-page input[type=checkbox]{min-height:48px}.biz3x-checkout-page button{touch-action:manipulation}.biz3x-checkout-page a:focus-visible,.biz3x-checkout-page button:focus-visible,.biz3x-checkout-page input:focus-visible,.biz3x-checkout-page select:focus-visible{outline:3px solid #F5821F;outline-offset:3px}@media(max-width:600px){.biz3x-checkout-page{display:block!important;padding:12px!important}.biz3x-checkout-card{padding:20px 16px!important;border-radius:18px!important}.biz3x-checkout-card h1{font-size:clamp(29px,8vw,38px)!important}.biz3x-checkout-card p{overflow-wrap:anywhere}.biz3x-checkout-card select{font-size:16px!important;min-height:52px;padding:13px!important}.biz3x-checkout-card button{width:100%;min-height:54px!important}.biz3x-checkout-card img{max-width:112px}.biz3x-checkout-card [style*='justify-content:space-between']{gap:8px!important;flex-wrap:wrap}.biz3x-checkout-card [style*='fontSize:30']{font-size:25px!important}.biz3x-checkout-card [style*='padding:16px 18px']{padding:14px!important}.biz3x-checkout-card label{line-height:1.45}.biz3x-checkout-card input[type=checkbox]{width:22px!important;height:22px!important;min-width:22px;min-height:22px}.biz3x-checkout-card small{font-size:12px!important}}@media(prefers-reduced-motion:reduce){.biz3x-checkout-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}`}</style>
      <section className="biz3x-checkout-card" style={{width:"100%",maxWidth:660,padding:"clamp(26px,5vw,48px)",border:"1px solid rgba(119,210,225,.22)",borderRadius:24,background:"linear-gradient(155deg,rgba(20,39,64,.98),rgba(13,25,45,.98))",boxShadow:"0 28px 90px rgba(0,0,0,.48),0 0 55px rgba(42,193,190,.08)"}}>
        <a href="/" style={{display:"inline-flex",alignItems:"center",marginBottom:32}}><img src="/biz3x-logo-600.png" alt="Biz3X" style={{width:126,height:"auto",background:"#fff",borderRadius:10,padding:8}} /></a>
        <p style={{color:"#55e2d2",fontSize:12,fontWeight:800,letterSpacing:".18em",margin:"0 0 12px"}}>SECURE PAYPAL CHECKOUT</p>
        <h1 style={{fontSize:"clamp(32px,6vw,46px)",lineHeight:1.08,letterSpacing:"-.04em",margin:"0 0 14px"}}>{packageKey === "checkout_test" ? "Test the Biz3X checkout" : "Build your business website"}</h1>
        <p style={{color:"#c6d5e8",lineHeight:1.7,margin:"0 0 26px"}}>{product.description}</p>
        {packageKey !== "checkout_test" && status === "ready" && <div style={{display:"grid",gap:10,marginBottom:20}}>
          <label style={{fontSize:13,fontWeight:700,color:"#b9cbe2"}}>Choose your website package</label>
          <select value={packageKey} onChange={event=>setPackageKey(event.target.value)} style={{width:"100%",padding:"15px 14px",borderRadius:10,border:"1px solid rgba(242,140,40,.75)",background:"linear-gradient(120deg,#102b3c,#172b49)",color:"#ff9b3d",fontSize:15,fontWeight:750,boxShadow:"0 0 0 1px rgba(24,183,165,.18),0 8px 24px rgba(0,0,0,.16)"}}>
            <option value="basic" style={{background:"#102b3c",color:"#ff9b3d"}}>Business Starter — Landing Page — $399</option>
            <option value="starter_bundle" style={{background:"#102b3c",color:"#ff9b3d"}}>Small Business Bundle — $699 (Recommended)</option>
            <option value="five_page" style={{background:"#102b3c",color:"#ff9b3d"}}>Business Professional Bundle — $1,199</option>
            <option value="ten_page" style={{background:"#102b3c",color:"#ff9b3d"}}>Corporate Bundle — $2,499</option>
            <option value="ecommerce" style={{background:"#102b3c",color:"#ff9b3d"}}>E-Commerce Bundle — From $2,999</option>
          </select>
          <div style={{padding:"13px 15px",borderRadius:10,background:"linear-gradient(120deg,rgba(51,91,130,.32),rgba(34,53,87,.45))",border:"1px solid rgba(123,177,224,.15)",color:"#c6d5e8",fontSize:13,lineHeight:1.6}}>
            <strong style={{color:"#ff9b3d"}}>{product.pages}</strong><br/>{product.description}
          </div>
          <div style={{padding:"15px 16px",borderRadius:12,border:"1px solid rgba(74,221,204,.3)",background:"linear-gradient(120deg,rgba(41,193,179,.13),rgba(71,105,190,.13))",marginTop:8}}>
            <label style={{display:"flex",alignItems:"center",gap:9,color:"#6de8d7",fontWeight:800,fontSize:14,cursor:"pointer"}}><input type="checkbox" checked={includeSeo} onChange={event=>setIncludeSeo(event.target.checked)} style={{width:18,height:18,accentColor:"#f28c28",cursor:"pointer",flexShrink:0}}/> Optional add-on: AI Search Visibility &amp; SEO Monitoring — $79/month</label>
            <p style={{margin:"7px 0 10px",color:"#c6d5e8",fontSize:13,lineHeight:1.6}}>Give your new website a better chance of being found. We monitor keyword rankings and Google search visibility, identify SEO issues, improve search readiness and track visibility across supported AI search platforms. Our goal is to help your business climb towards Google's first page—not promise a position no provider can guarantee.</p>
            <small style={{display:"block",color:"#a9bad1",lineHeight:1.5}}>Optional monthly service. Select the checkbox above to add it to your requested services. Recurring billing will only begin after separate authorisation and confirmation by Biz3X.</small>
            <button type="button" onClick={()=>setIncludeSeo(true)} style={{display:"inline-block",marginTop:9,border:0,borderRadius:8,padding:"10px 14px",background:includeSeo?"rgba(109,232,215,.16)":"linear-gradient(105deg,#f28c28,#ffb45f)",color:includeSeo?"#6de8d7":"#102033",fontWeight:800,cursor:"pointer"}}>{includeSeo?"Service added ✓":"Add this service"}</button>
          </div>
         <label style={{fontSize:13,fontWeight:700,color:"#b9cbe2",marginTop:8}}>Choose your ongoing growth support</label>
          <select value={supportPlan} onChange={event=>{const value=event.target.value;setSupportPlan(value);if(value==="none")setIncludeAds(false);}} style={{width:"100%",padding:"15px 14px",borderRadius:10,border:"1px solid rgba(255,255,255,.18)",background:"#172b49",color:"#fff",fontSize:15}}>
            <option value="none">No growth support — $0/month</option>
            <option value="essential">Small Business Growth — $399/month</option>
            <option value="growth">Business Growth Plus — $599/month</option>
          </select>
          <div style={{padding:"13px 15px",borderRadius:10,background:"linear-gradient(120deg,rgba(51,91,130,.32),rgba(34,53,87,.45))",border:"1px solid rgba(123,177,224,.15)",color:"#c6d5e8",fontSize:13,lineHeight:1.65}}>
            {supportPlan === "essential" ? <><strong style={{color:"#f3f7ff"}}>Small Business Growth — $399/month</strong><br/>Designed for businesses that need consistent visibility without hiring an in-house marketing team.<ul style={{paddingLeft:19,margin:"8px 0"}}><li>10 social media posts + 10 short-form videos every month</li><li>Content calendar, creative design, captions and hashtags</li><li>Scheduling and publishing across agreed platforms</li><li>Google Business Profile management</li><li>Standard local SEO and business listing updates</li><li>Basic website maintenance and content updates</li><li>Quarterly AI visibility check and monthly activity report</li></ul><strong style={{color:"#6de8d7"}}>Why it matters:</strong> Your business stays active and discoverable, while you spend less time creating posts, updating listings and managing routine digital tasks.</> : supportPlan === "growth" ? <><strong style={{color:"#f3f7ff"}}>Business Growth Plus — $599/month</strong><br/>For businesses ready for a more active, insight-led growth programme.<ul style={{paddingLeft:19,margin:"8px 0"}}><li>15 social media posts + 15 short-form videos every month</li><li>Content planning, creative design, captions and publishing</li><li>Google Business Profile management</li><li>Enhanced local SEO and listing optimisation</li><li>Enhanced website maintenance and content updates</li><li>Monthly AI visibility review with competitor comparison</li><li>Monthly performance report and priority support</li></ul><strong style={{color:"#6de8d7"}}>Why upgrade:</strong> More frequent content, stronger local optimisation and monthly competitor/AI visibility insights help identify gaps and guide better marketing decisions.</> : <><strong style={{display:"block",color:"#f3f7ff",fontSize:15,marginBottom:6}}>Give your new website the ongoing attention it needs.</strong><p style={{margin:"0 0 10px",color:"#c6d5e8"}}>A website is the starting point. Consistent content, an up-to-date Google Business Profile and local SEO help customers discover and trust your business. Without ongoing support, you will need to manage these tasks yourself and your website may not reach its full potential.</p><strong style={{color:"#6de8d7"}}>Recommended: Small Business Growth — $399/month</strong><p style={{margin:"6px 0 12px",color:"#b8c9df"}}>Get 10 social posts and 10 short videos every month, publishing support, Google Business Profile management, local SEO updates and website content maintenance.</p><button type="button" onClick={()=>{setSupportPlan("essential");setIncludeAds(true);}} style={{border:0,borderRadius:8,padding:"10px 14px",background:"linear-gradient(105deg,#4ce0d0,#8be7c2)",color:"#071b2a",fontWeight:800,cursor:"pointer"}}>Add Small Business Growth — $399/month</button><p style={{margin:"9px 0 0",fontSize:12,color:"#a9bad1"}}>Prefer to manage everything yourself? You can continue without growth support.</p></>}
          </div>

          <label style={{display:"flex",alignItems:"flex-start",gap:11,padding:"14px",borderRadius:10,border:"1px solid rgba(74,221,204,.28)",background:"linear-gradient(110deg,rgba(48,194,181,.11),rgba(95,113,220,.10))",cursor:supportPlan==="none"?"not-allowed":"pointer",opacity:supportPlan==="none"?.55:1}}>
            <input type="checkbox" checked={includeAds && supportPlan!=="none"} disabled={supportPlan==="none"} onChange={event=>setIncludeAds(event.target.checked)} style={{marginTop:4,accentColor:"#8fd0c5"}}/>
            <span><strong style={{display:"block",color:"#e5f3ef"}}>Add Ads Campaign Management — $99/month</strong><small style={{display:"block",color:"#b5c9cb",lineHeight:1.55,marginTop:4}}>Selected by default with a growth package. Includes campaign setup, management and optimisation. Advertising budget is not included; you pay Google/Meta directly and approve the spend. If you select No growth support, this add-on is automatically removed.</small></span>
          </label>
        </div>}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,padding:"20px 0",borderTop:"1px solid rgba(130,173,220,.2)",borderBottom:"1px solid rgba(130,173,220,.2)",marginBottom:18}}>
          <div><strong style={{display:"block",fontSize:17}}>{product.name}</strong><small style={{color:"#a9bad1"}}>Total due today · USD</small></div>
          <strong style={{fontSize:30,whiteSpace:"nowrap"}}>{money(total)}</strong>
        </div>
        {packageKey !== "checkout_test" && <div style={{padding:"16px 18px",borderRadius:14,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.12)",marginBottom:18}}>
          <strong style={{display:"block",color:"#f3f7ff",marginBottom:8}}>Your payment summary</strong>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7"}}><span>Website package</span><strong>{money(buildAndAuditTotal)}</strong></div>
          {supportMonthly > 0 && <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7",marginTop:7}}><span>First growth support payment due today</span><strong>{money(supportMonthly)}</strong></div>}
          {adsMonthly > 0 && <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7",marginTop:7}}><span>First Ads Campaign Management payment due today</span><strong>{money(adsMonthly)}</strong></div>}
          <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#f3f7ff",marginTop:7}}><strong>Total due today</strong><strong>{money(total)}</strong></div>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7",marginTop:7}}><span>Required hosting after 30 days free</span><strong>$49.00/month</strong></div>
          {supportMonthly > 0 && <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7",marginTop:7}}><span>{supportPlan === "growth" ? "Business Growth Plus" : "Small Business Growth"}</span><strong>{money(supportMonthly)}/month</strong></div>}
          {adsMonthly > 0 && <div style={{display:"flex",justifyContent:"space-between",gap:12,fontSize:14,color:"#c4d3d7",marginTop:7}}><span>Ads Campaign Management</span><strong>{money(adsMonthly)}/month</strong></div>}
          <div style={{borderTop:"1px solid rgba(255,255,255,.12)",marginTop:10,paddingTop:10,display:"flex",justifyContent:"space-between",gap:12,color:"#6de8d7"}}><strong>Ongoing monthly total after hosting trial</strong><strong>{money(recurringMonthly)}/month</strong></div>
          <small style={{display:"block",color:"#a9bad1",lineHeight:1.55,marginTop:8}}>The website package is a one-time charge. Each selected monthly service is created and authorised as an individual subscription, not combined into one subscription. Complete every PayPal approval requested for your selected services. Please do not cancel any approved subscription while setup is in progress. Keep each one active until Biz3X confirms that all selected subscriptions show Active. Hosting is free for the first 30 days, then $49/month; its separate subscription authorisation is arranged after the website payment is verified. The combined recurring total after the hosting trial is shown above.</small>
        </div>}
        {packageKey !== "checkout_test" && <div style={{padding:"16px 18px",borderRadius:14,background:"linear-gradient(120deg,rgba(41,193,179,.13),rgba(71,105,190,.13))",border:"1px solid rgba(76,224,208,.28)",marginBottom:22}}>
          <strong style={{display:"block",marginBottom:6,color:"#6de8d7"}}>Required website hosting — included in every website package</strong>
          <p style={{margin:0,color:"#c6d5e8",fontSize:14,lineHeight:1.65}}>$49/month, billed separately. First 30 days are free. Hosting is mandatory and cannot be removed from a Biz3X-built website. Domain registration and renewal are separate. Hosting subscription authorisation will be arranged after the build payment is verified.</p>
        </div>}
        {status === "ready" && <button type="button" onClick={startPayment} disabled={busy} style={{width:"100%",minHeight:56,border:0,borderRadius:12,background:"linear-gradient(105deg,#4ce0d0,#8be7c2)",color:"#071b2a",fontSize:16,fontWeight:800,cursor:busy?"wait":"pointer"}}>{busy?"Connecting to PayPal…":`Buy Now · ${money(total)}`}</button>}
        {status === "verifying" && <p role="status">Verifying the payment directly with PayPal…</p>}
        {done && <div role="status" style={{padding:18,borderRadius:14,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.12)"}}><strong>{status==="success"?"Payment completed":status==="cancelled"?"Payment cancelled":status==="pending"?"Payment pending":"Verification issue"}</strong><p style={{lineHeight:1.65,color:"#c2d0d4"}}>{message}</p>{orderId&&<small style={{color:"#a9bad1",wordBreak:"break-all"}}>PayPal order: {orderId}</small>}</div>}
        {message && status !== "success" && status !== "cancelled" && status !== "pending" && <p role="alert" style={{color:"#ffb7ae",lineHeight:1.6}}>{message}</p>}
        {packageKey !== "checkout_test" && <p style={{color:"#a9bad1",fontSize:12,lineHeight:1.6,margin:"22px 0 0"}}>Your selected website package is a one-time charge. Required hosting is separate at $49/month after the first 30 days free. No domain purchase is included.</p>}
        {!bundle && <p style={{color:"#a9bad1",fontSize:12,lineHeight:1.6,margin:"24px 0 0"}}>Only proceed if you intend to make this $1.00 live charge. Your bank or PayPal may apply its own currency conversion or fees. Biz3X does not capture the payment until PayPal returns and server-side verification succeeds.</p>}
        <a href="/" style={{display:"inline-block",marginTop:22,color:"#63e4d4",fontWeight:700,textDecoration:"none"}}>← Return to Biz3X</a>
      </section>
    </main>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeServiceSlug, setActiveServiceSlug] = useState(() => window.location.pathname.match(/^\/services\/([^/]+)/)?.[1] || "");
  const [faqOpen, setFaqOpen] = useState("");
  const [faqCategory, setFaqCategory] = useState("All industries");
  const [faqQuery, setFaqQuery] = useState("");
  const [form, setForm] = useState({ name: "", business: "", email: "", phone: "", phoneCountryCode: "US", service: "Not sure yet", message: "", projectDetails: "", requestType: "general", startDate: "", consultationDate: "", budget: "", website: "", aiCity: "", aiSite: "", aiCompetitor: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [authMode, setAuthMode] = useState(null);
  const [recoveryAuthorized, setRecoveryAuthorized] = useState(false);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [verifiedClientRedirect, setVerifiedClientRedirect] = useState(() => window.location.hash === "#billing-details");

  useEffect(() => {
    const syncServiceRoute = () => setActiveServiceSlug(window.location.pathname.match(/^\/services\/([^/]+)/)?.[1] || "");
    window.addEventListener("popstate", syncServiceRoute);
    return () => window.removeEventListener("popstate", syncServiceRoute);
  }, []);

  // Deep links such as /#contact must scroll to their target after React
  // finishes restoring the session and rendering the public homepage.
  useEffect(() => {
    if (authLoading || session || window.location.hash !== "#contact") return undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.getElementById("contact");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [authLoading, session]);

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return undefined; }
    let active = true;

    const removeAuthParams = () => {
      const url = new URL(window.location.href);
      const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
      ["access_token", "refresh_token", "expires_in", "expires_at", "token_type", "provider_token", "provider_refresh_token", "error", "error_description", "code", "flow", "token_hash", "type", "next"].forEach((key) => {
        hash.delete(key);
        url.searchParams.delete(key);
      });
      const nextHash = hash.toString();
      window.history.replaceState({}, document.title, url.pathname + url.search + (nextHash ? "#" + nextHash : ""));
    };

    // Subscribe before processing the callback so no auth event is missed.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryAuthorized(true);
        setAuthMode("recovery");
      }
      if (event === "SIGNED_OUT") {
        setRecoveryAuthorized(false);
        setProfile(null);
        setProfileError("");
        setAuthMode(null);
      }
    });

    const restoreSession = async () => {
      try {
        const url = new URL(window.location.href);
        const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");
        const tokenHash = url.searchParams.get("token_hash");
        const tokenType = url.searchParams.get("type");
        let sessionResult;

        // Recovery links use a one-time token hash, independent of the requesting
        // browser's locally stored PKCE verifier. This supports cross-device resets.
        if (tokenHash && tokenType === "recovery") {
          sessionResult = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
          if (sessionResult.error) throw sessionResult.error;
          if (!sessionResult.data?.session) throw new Error("The password-reset link could not establish a secure session. Request a new reset link.");
          removeAuthParams();
          setRecoveryAuthorized(true);
          setAuthMode("recovery");
        } else if (tokenHash && tokenType === "email") {
          sessionResult = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "email"
          });
          if (!sessionResult.error) {
            removeAuthParams();
            setVerifiedClientRedirect(true);
            window.history.replaceState({}, document.title, "/#billing-details");
          }
        } else if (accessToken && refreshToken) {
          sessionResult = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          if (!sessionResult.error) removeAuthParams();
        } else if (url.searchParams.get("code")) {
          sessionResult = await supabase.auth.exchangeCodeForSession(url.searchParams.get("code"));
          if (!sessionResult.error) removeAuthParams();
        } else {
          sessionResult = await supabase.auth.getSession();
        }

        if (sessionResult?.error) throw sessionResult.error;
        if (!active) return;
        // A bare flow=recovery query is never trusted. Legacy PKCE recovery is
        // accepted only after a successful code exchange on this browser.
        if (url.searchParams.get("flow") === "recovery" && url.searchParams.has("code") && sessionResult?.data?.session) {
          setRecoveryAuthorized(true);
          setAuthMode("recovery");
        }
        setSession(sessionResult?.data?.session ?? null);
      } catch (error) {
        if (!active) return;
        console.error("Biz3X authentication callback failed:", error);
        setProfileError(error?.message || "We couldn't complete sign-in. Please try again.");
        setSession(null);
        setRecoveryAuthorized(false);
        // A failed PKCE exchange cannot reuse the same one-time code.
        if (new URL(window.location.href).searchParams.has("code")) {
          const clean = new URL(window.location.href);
          clean.searchParams.delete("code");
          window.history.replaceState({}, document.title, clean.pathname + clean.search + clean.hash);
        }
        setAuthMode("login");
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user?.id || !supabase) {
      setProfile(null); setProfileLoading(false); return undefined;
    }
    let active = true;
    setProfileLoading(true); setProfileError("");
    supabase.from("profiles")
      .select("id,full_name,business_name,role,account_status,created_at")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setProfileError("We couldn't load your account profile. Please try again or contact Biz3X support.");
          setProfile(null);
        } else if (!data) {
          setProfileError("Your sign-in succeeded, but your Biz3X profile has not been created yet. Please contact Biz3X support.");
          setProfile(null);
        } else { setProfile(data); setProfileError(""); }
        setProfileLoading(false);
      });
    return () => { active = false; };
  }, [session?.user?.id]);

  const closeMenu = () => setMenuOpen(false);
  const navigateToService = (service) => {
    const slug = service.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    window.history.pushState({}, "", `/services/${slug}`);
    setActiveServiceSlug(slug);
    setForm((old) => ({ ...old, service: service.title, requestType: "quote" }));
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const returnToServices = () => {
    window.history.pushState({}, "", "/");
    setActiveServiceSlug("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const requestMessage = () => [
    form.requestType === "consultation" ? "REQUEST TYPE: Book a consultation" : form.requestType === "quote" ? "REQUEST TYPE: Request for quotation" : "",
    form.projectDetails ? `PROJECT REQUIREMENTS:\n${form.projectDetails}` : "",
    form.startDate ? `EXPECTED START DATE: ${form.startDate}` : "",
    form.consultationDate ? `${form.requestType === "consultation" ? "PREFERRED CONSULTATION DATE" : "TARGET COMPLETION DATE"}: ${form.consultationDate}` : "",
    form.budget ? `ESTIMATED BUDGET: ${form.budget}` : "",
    form.aiCity ? `CITY / AREA: ${form.aiCity}` : "",
    form.aiSite ? `BUSINESS WEBSITE: ${form.aiSite}` : "",
    form.aiCompetitor ? `COMPETITOR TO COMPARE: ${form.aiCompetitor}` : "",
    form.message ? `ADDITIONAL MESSAGE:\n${form.message}` : ""
  ].filter(Boolean).join("\n\n");
  const signOut = async () => {
    if (!supabase) {
      setProfileError("Authentication is unavailable. Please refresh and try again.");
      return;
    }
    setProfileError("");
    setAuthLoading(true);
    try {
      // End this browser's Supabase session. Local scope avoids a failed
      // remote sign-out request leaving the admin dashboard visibly signed in.
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      setSession(null);
      setProfile(null);
      setAuthMode(null);
      setProfileLoading(false);
      window.history.replaceState({}, document.title, "/");
    } catch (error) {
      console.error("Biz3X sign-out failed:", error);
      setProfileError(error?.message || "We couldn't sign you out. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };
  const formStartedRef = useRef(false);
  const update = (key) => (event) => {
    if (!formStartedRef.current && key !== "website") { formStartedRef.current = true; track("form_start", { field: key }); }
    setForm((old) => ({ ...old, [key]: event.target.value }));
    setSubmitted(false);
    setSubmitError("");
  };
  const submitEnquiry = async (event) => {
    event.preventDefault();
    if (submitBusy) return;
    setSubmitError("");
    setSubmitted(false);

    const validationError = validateEnquiry(form);
    if (validationError) {
      track("form_error", { reason: validationError.slice(0, 60) });
      setSubmitError(validationError);
      return;
    }

    // A hidden honeypot field filters basic automated form submissions.
    if (form.website.trim()) {
      setSubmitted(true);
      return;
    }

    if (!supabase) {
      setSubmitError("The enquiry service is temporarily unavailable. Please email biz3xofficial@gmail.com.");
      return;
    }

    setSubmitBusy(true);
    try {
      // Use the already-restored React session instead of making an extra
      // getSession network round-trip before every public form submission.
      // Generate the record ID client-side so the insert does not request
      // SELECT/RETURNING privileges from the public anon role.
      const enquiryId = crypto.randomUUID();
      const enquiryPayload = {
        ...buildEnquiryPayload({ ...form, message: requestMessage() }, session?.user?.id ?? null),
        id: enquiryId
      };
      const { error } = await supabase.from("enquiries").insert(enquiryPayload);
      if (error) throw error;

      // The database insert is the submission's success condition. Trigger
      // email delivery in the background so SMTP latency never holds the form open.
      setSubmitted(true);
      track("generate_lead", { service: String(form.service || "").slice(0, 60), has_phone: Boolean(form.phone.trim()) });
      formStartedRef.current = false;
      setForm({ name: "", business: "", email: "", phone: "", phoneCountryCode: "US", service: "Not sure yet", message: "", projectDetails: "", requestType: "general", startDate: "", consultationDate: "", budget: "", website: "", aiCity: "", aiSite: "", aiCompetitor: "" });

      void supabase.functions.invoke("public-enquiry-notification", {
        body: { enquiryId }
      }).then(({ error: notificationError }) => {
        if (notificationError) console.error("Biz3X enquiry notification queued but delivery failed:", notificationError);
      }).catch((notificationError) => {
        console.error("Biz3X enquiry notification request failed:", notificationError);
      });
    } catch (error) {
      console.error("Biz3X enquiry submission failed:", error);
      track("form_error", { reason: "submit_failed" });
      setSubmitError("We couldn't submit your enquiry. Please try again or email biz3xofficial@gmail.com.");
    } finally {
      setSubmitBusy(false);
    }
  };

  const faqs = [
  {
    "category": "Restaurants & Food",
    "q": "How can you help restaurants overwhelmed by delivery apps?",
    "a": "Menus, prices, photos, modifiers, hours and item availability can drift across DoorDash, Uber Eats, Grubhub and direct ordering. Biz3X can maintain approved listings, organize menu data, coordinate routine updates and prepare order or sales summaries using the access you authorize. Platform integrations and account changes are scoped before work begins."
  },
  {
    "category": "Restaurants & Food",
    "q": "Can you support cafés, bakeries, food trucks and catering teams?",
    "a": "We can organize catering and custom-order enquiries, update approved menus, coordinate follow-ups, maintain website details, schedule approved content and track customer requests. This reduces missed enquiries and repetitive administration."
  },
  {
    "category": "Hospitality & Travel",
    "q": "How can you help hotels, guest houses and serviced apartments?",
    "a": "We can maintain approved website and listing information, organize booking enquiries, coordinate routine guest follow-ups, prepare message templates and compile reports from your systems. We do not replace property-management or booking platforms."
  },
  {
    "category": "Hospitality & Travel",
    "q": "Can you support travel agencies and tour operators?",
    "a": "We can structure quote enquiries, organize lead records, prepare itinerary and quotation templates from your information, update destination pages and track follow-ups. Your team controls travel advice, availability and final bookings."
  },
  {
    "category": "Retail & E-commerce",
    "q": "How can you help physical retail stores and boutiques?",
    "a": "We can maintain product catalogues, SKU and variant data, supplier price lists, approved promotions, customer enquiry workflows and inventory spreadsheets—helping keep store and online information consistent."
  },
  {
    "category": "Retail & E-commerce",
    "q": "Can you manage e-commerce product listings and online orders?",
    "a": "Yes. We can support product uploads, titles, descriptions, categories, images, variants, approved price and stock updates, routine order administration and customer enquiry tracking on agreed platforms."
  },
  {
    "category": "Retail & E-commerce",
    "q": "What can you do for grocery, supermarket and convenience stores?",
    "a": "We can organize large product masters, supplier data, promotional updates, stock spreadsheets and online grocery catalogue information. We can also help track recurring customer enquiries and routine admin tasks."
  },
  {
    "category": "Healthcare & Wellness",
    "q": "How can you help clinics, dental practices and diagnostic centres?",
    "a": "We can organize non-clinical enquiries, appointment-request workflows, approved reminders, website information and administrative trackers. We do not diagnose, triage emergencies, provide medical advice or make clinical decisions. Patient-data handling requires an explicit privacy and security review."
  },
  {
    "category": "Healthcare & Wellness",
    "q": "Can you support physiotherapy, counselling and wellness practices?",
    "a": "We can maintain service pages, organize non-clinical enquiries, coordinate appointment requests and prepare approved informational content. Practitioners retain responsibility for clinical advice, records and care decisions."
  },
  {
    "category": "Professional Services",
    "q": "How can you help accounting, bookkeeping and tax practices?",
    "a": "We can assist with administrative data entry, invoice processing, document checklists, file organization, client follow-up tracking and report preparation. Licensed professionals remain responsible for accounting judgments, tax advice, filings and regulatory sign-off."
  },
  {
    "category": "Professional Services",
    "q": "What support can law firms and legal consultants outsource?",
    "a": "We can help with non-legal administration such as enquiry logging, calendar coordination, document formatting, file naming, CRM updates and website administration. We do not provide legal advice or case strategy; confidentiality and access controls are agreed first."
  },
  {
    "category": "Professional Services",
    "q": "Can consultants, coaches and agencies use Biz3X?",
    "a": "Yes. We can organize prospect enquiries, CRM records, schedules, proposals using your approved templates, project trackers, invoices, newsletters, website updates and social content."
  },
  {
    "category": "Real Estate & Property",
    "q": "How can you help real estate agents and brokers?",
    "a": "We can organize leads from portals and websites, maintain approved property descriptions and images, update listing information, schedule content and track viewing follow-ups. Your licensed team handles representations, negotiations and transactions."
  },
  {
    "category": "Real Estate & Property",
    "q": "Can you support property managers and landlords?",
    "a": "We can maintain maintenance-request logs, coordinate non-emergency follow-ups, organize vendor and property records, prepare notices from approved templates and produce status reports. Emergency response and regulated property decisions remain with your local team."
  },
  {
    "category": "Construction & Home Services",
    "q": "How can you help construction companies and contractors?",
    "a": "We can organize RFQs, supplier and job records, format quotations from approved pricing, track document status, process invoices and update websites or project portfolios. Technical estimates and site-safety decisions stay with qualified staff."
  },
  {
    "category": "Construction & Home Services",
    "q": "Can plumbers, electricians and HVAC businesses outsource admin?",
    "a": "We can organize incoming enquiries, maintain job schedules and customer records, send approved follow-ups, track estimates and invoices, and improve local service pages. Your team confirms availability, diagnosis, pricing and on-site work."
  },
  {
    "category": "Manufacturing & Distribution",
    "q": "How can you help manufacturers manage product and supplier information?",
    "a": "We can structure product masters, maintain approved catalogue data, organize supplier records, process routine purchase and sales documents, track RFQs and prepare operational reports. Engineering approvals and quality release remain with your specialists."
  },
  {
    "category": "Manufacturing & Distribution",
    "q": "What can you do for wholesalers, importers and distributors?",
    "a": "We can maintain SKU data and approved price lists, organize orders and invoices, track supplier follow-ups, clean customer records and prepare stock or sales summaries from your systems."
  },
  {
    "category": "Automotive & Mobility",
    "q": "How can you support dealerships, repair shops and auto-parts sellers?",
    "a": "We can maintain approved inventory details, organize service requests, update parts catalogues, track customer follow-ups, prepare promotions and keep website information current. Mechanical assessments and safety advice remain with qualified staff."
  },
  {
    "category": "Education & Training",
    "q": "Can you help schools, tutors and training institutes?",
    "a": "We can organize admissions enquiries, maintain course pages, update schedules supplied by your team, prepare communication templates and track registrations. Academic decisions, safeguarding and assessments remain with your institution."
  },
  {
    "category": "Logistics & Transportation",
    "q": "How can you help courier, freight and fleet businesses?",
    "a": "We can assist with data entry, shipment-document organization, customer enquiry routing, status trackers, billing administration and recurring reports using your systems. We do not control dispatch decisions or guarantee delivery outcomes."
  },
  {
    "category": "Fitness & Personal Care",
    "q": "What can you do for gyms, yoga studios and personal trainers?",
    "a": "We can maintain service and timetable pages, organize membership enquiries, track trial follow-ups, prepare approved promotional content and compile attendance or lead reports from your records."
  },
  {
    "category": "Fitness & Personal Care",
    "q": "Can salons, spas and beauty clinics outsource customer admin?",
    "a": "We can maintain service listings, organize booking enquiries, update approved menus and prices, prepare response templates and coordinate content. Treatments and suitability advice remain with qualified practitioners."
  },
  {
    "category": "Non-profits & Community",
    "q": "How can you help charities, NGOs and membership organizations?",
    "a": "We can organize contact records, maintain website updates, process routine documents, prepare approved communications and compile activity reports. Fundraising compliance, beneficiary decisions and financial oversight stay with your organization."
  },
  {
    "category": "Technology & SaaS",
    "q": "Can Biz3X support software companies and SaaS startups?",
    "a": "We can support CRM administration, non-technical customer support workflows, data cleanup, help-centre content, website updates, email campaigns and reporting. Product engineering and security incident response remain with your team."
  },
  {
    "category": "Finance & Insurance",
    "q": "Can you help financial advisers, brokers and insurance businesses?",
    "a": "We can support approved non-advisory workflows such as enquiry routing, document checklists, CRM updates, appointment coordination and administration. We do not provide financial, lending, tax or insurance advice or make regulated decisions."
  },
  {
    "category": "Agriculture & Food Production",
    "q": "How can you help farms, food producers and agricultural suppliers?",
    "a": "We can organize inventory and order spreadsheets, maintain product catalogues, track supplier follow-ups, process routine invoices and prepare sales or operations summaries. Food-safety and technical decisions remain with qualified personnel."
  },
  {
    "category": "Events & Entertainment",
    "q": "Can you help event planners, venues and entertainment businesses?",
    "a": "We can organize enquiries and registrations, maintain event pages, prepare approved promotional content, coordinate routine vendor follow-ups and compile post-event reports. Contracting, crowd safety and on-site decisions remain with your team."
  },
  {
    "category": "Pet Care & Veterinary",
    "q": "How can you support veterinary clinics, groomers and pet-care businesses?",
    "a": "We can organize non-clinical enquiries, maintain service pages, coordinate appointment requests and prepare approved reminders. Veterinary diagnosis, treatment and animal-welfare decisions remain with qualified professionals."
  },
  {
    "category": "General & Getting Started",
    "q": "Do you work with industries not listed here?",
    "a": "Yes. These examples are not a closed list. If your business has recurring administration, customer communication, product-data, website, marketing or reporting work, tell us how it operates and we will assess whether it fits our capabilities."
  },
  {
    "category": "General & Getting Started",
    "q": "Do you work remotely with businesses outside India?",
    "a": "Biz3X operates remotely from India and can support businesses in the USA, UK and other locations where working hours, communication and scope can be agreed."
  },
  {
    "category": "General & Getting Started",
    "q": "Can I combine back-office support, websites and marketing?",
    "a": "Yes. We can combine services into one tailored scope—for example, catalogue administration with e-commerce support, or enquiry management with website updates and social media. Dependencies and deliverables are agreed before work starts."
  },
  {
    "category": "General & Getting Started",
    "q": "How do pricing and minimum commitment work?",
    "a": "Pricing depends on the agreed services, workload, complexity and service levels. For ongoing services, we recommend an initial six-month engagement to allow time for consistent delivery, optimisation and measurable progress. We provide the scope and quotation before work starts."
  },
  {
    "category": "General & Getting Started",
    "q": "How do you protect business information?",
    "a": "We use only the access and information needed for the agreed work. Sensitive or regulated data requires a specific review of systems, safeguards, contractual terms and applicable privacy obligations. Never send passwords or unnecessary personal or payment information through the public enquiry form."
  }
];

  // Keep page title, description and canonical link correct as visitors move between pages.
  useEffect(() => { applySeo(window.location.pathname); });

  // Service 09 (AI Visibility & GEO) has its own page design; its enquiry form doubles as the free snapshot request.
  const onAiVisibilityPage = activeServiceSlug === "ai-visibility-geo";
  useEffect(() => {
    if (!onAiVisibilityPage) return;
    // This page uses the simple enquiry form, which has no project-requirements field, so keep it a general request.
    if (form.service === "Not sure yet" || form.requestType !== "general") setForm((old) => ({ ...old, service: old.service === "Not sure yet" ? AI_SNAPSHOT_SERVICE : old.service, requestType: "general" }));
  }, [onAiVisibilityPage, form.service, form.requestType]);

  if (authLoading) return <BrandLoader message="Restoring your secure Biz3X session…" />;

  // A verified password-recovery session must show the password form before the normal workspace.
  // Do not let profile loading/dashboard rendering obscure the recovery action.
  if (session && authMode === "recovery") {
    return <AuthModal mode="recovery" recoveryAuthorized={recoveryAuthorized} onClose={() => setAuthMode(null)} />;
  }

  if (session) {
    return (
      <>
        {profileLoading && <BrandLoader message="Loading your Biz3X workspace…" />}
        {!profileLoading && profile && profile.account_status === "active" && <WorkspaceErrorBoundary><ClientDashboard profile={profile} user={session.user} onSignOut={signOut} initialTab={verifiedClientRedirect && profile.role === "client" ? "billing-details" : "overview"} /></WorkspaceErrorBoundary>}
        {!profileLoading && profile && profile.account_status !== "active" && (
          <div className="biz-dashboard-loading"><div className="biz-dashboard-message">
            <strong>Your Biz3X account is not active.</strong>
            <p>This account is currently {profile.account_status}. Workspace access is disabled. Please contact Biz3X support if you believe this is a mistake.</p>
            <button type="button" onClick={signOut}>Sign out</button>
            <a href="mailto:biz3xofficial@gmail.com">Contact Biz3X support</a>
          </div></div>
        )}
        {!profileLoading && !profile && (
          <div className="biz-dashboard-loading"><div className="biz-dashboard-message">
            <strong>We couldn't open your workspace.</strong><p>{profileError || "Your account profile is not available."}</p>
            <button type="button" onClick={signOut}>Sign out</button><a href="mailto:biz3xofficial@gmail.com">Contact Biz3X support</a>
          </div></div>
        )}
        {authMode === "recovery" && <AuthModal mode="recovery" onClose={() => setAuthMode(null)} />}
      </>
    );
  }

  const activeService = services.find((service) => service.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === activeServiceSlug);
  const visibleFaqs = faqs.filter((item) => (faqCategory === "All industries" || item.category === faqCategory) && (!faqQuery.trim() || `${item.q} ${item.a} ${item.category}`.toLowerCase().includes(faqQuery.trim().toLowerCase())));


  const contactForm = (<form className="contact-form" onSubmit={submitEnquiry} noValidate><div className="form-heading"><span>LET'S START A CONVERSATION</span><small>{onAiVisibilityPage ? "Tell us a little about your business." : "Takes about a minute. Your first consultation is free."}</small></div><label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={update("website")} /></label><div className="form-row"><label>Your name<input required value={form.name} onChange={update("name")} placeholder="Name" /></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name" /></label></div><div className="form-row"><label>Email address<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" /></label></div>{onAiVisibilityPage&&<><div className="form-row"><label>City or area<input value={form.aiCity} onChange={update("aiCity")} placeholder="e.g. Austin, TX" /></label><label>Business website<input value={form.aiSite} onChange={update("aiSite")} placeholder="yourbusiness.com" /></label></div><label>One competitor to compare<input value={form.aiCompetitor} onChange={update("aiCompetitor")} placeholder="Competitor's business name" /></label></>}<label className="contact-phone-field">Phone number <span style={{fontWeight:400,color:"#64748B",fontSize:"0.85em"}}>(optional, if you prefer a call)</span><div className="phone-input-group"><CountrySearchSelect value={form.phoneCountryCode} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Search country and calling code" placeholder="Search country or dial code…" /><input type="tel" inputMode="tel" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number" /></div></label><label>What can we help with?<select value={form.service} onChange={update("service")}>
<option value="Not sure yet">Not sure yet — help me choose</option>
<optgroup label="Remote Business Support"><option>Invoice Processing & Accounts Administration</option><option>Bookkeeping & Reconciliation Support</option><option>Payroll Administration Support</option><option>Inventory & Product Management</option><option>Virtual Assistant & Back-Office Support</option><option>Customer Support & Helpdesk</option><option>Data Entry, Management & Reporting</option><option>Order Processing & Operations Support</option></optgroup>
<optgroup label="Digital Solutions"><option>Website Design & Development</option><option>E-Commerce Website Development</option><option>Custom Software & Web Applications</option><option>Website Maintenance & Support</option><option>Workflow Automation & Integrations</option><option>Digital Marketing & SEO</option><option>AI Visibility & GEO</option><option>{AI_SNAPSHOT_SERVICE}</option><option>Social Media Management</option><option>Google Ads Management</option><option>Meta Ads Management</option><option>Email Marketing & Automation</option><option>Restaurant Menu Design & Digital Menu Management</option></optgroup>
<optgroup label="Platform & Marketplace Management"><option>Restaurant & Food Delivery Platform Management</option><option>DoorDash Management</option><option>Uber Eats Management</option><option>Grubhub Management</option><option>Online Marketplace Management</option><option>Amazon Seller Central Management</option><option>Walmart Marketplace Management</option><option>eBay Store Management</option><option>Shopify Store Management</option><option>WooCommerce Store Management</option><option>Grocery & On-Demand Platform Management</option><option>Reservations & Appointment Platform Management</option><option>Third-Party Delivery Menu & Listing Management</option></optgroup>
<optgroup label="Custom Business Solutions"><option>Custom Service Request</option><option>Multiple Services / Combined Requirements</option><option>Other / Not Listed</option></optgroup>
</select></label><label>Anything else we should know?<textarea rows="4" value={form.message} onChange={update("message")} placeholder="Tell us about your goals, challenges or project..." /></label><button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy ? "Sending…" : onAiVisibilityPage ? "Request my free snapshot" : "Book my free consultation"} <ArrowRight size={18}/></button>{!onAiVisibilityPage&&<p className="form-promise"><span>✓ Free first call</span><span>✓ Price and scope agreed in writing</span><span>✓ No obligation</span></p>}{submitError&&<p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}{submitted&&<p className="form-feedback" role="status">Thank you. Your enquiry has been received by Biz3X. Our team will review it and get back to you. Want to speak sooner? <a href={whatsappHref} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a> or <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">pick a time for a call</a>.</p>}{!onAiVisibilityPage&&!submitted&&<p className="form-quick">Prefer to talk now? <a href={whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a><a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a time</a><a href="mailto:biz3xofficial@gmail.com">Email</a></p>}<small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your enquiry.</small></form>);

  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const openLogin = () => setAuthMode("login");
  const isAdmin = profile?.role === "owner" || profile?.role === "admin";
  const loginModal = authMode && <AuthModal mode={authMode} recoveryAuthorized={recoveryAuthorized} onClose={() => setAuthMode(null)} />;
  const page = (node, contactHref = "#contact") => <SiteChrome currentPath={currentPath} contactHref={contactHref} onLogin={openLogin} showAdmin={isAdmin}>{node}{loginModal}</SiteChrome>;
  if (currentPath === "/business-launch-checkout") return <BusinessLaunchCheckoutPage />;
  if (currentPath === "/business-launch") return <BusinessLaunchPage />;
  if (currentPath === "/checkout-subscription-test") return <SubscriptionCheckoutTestPage />;
  if (currentPath === "/checkout-test" || currentPath === "/payment-status" || currentPath === "/checkout") return <CheckoutTestPage />;
  if (currentPath === "/about") return page(<AboutBiz3X contactForm={contactForm} />);
  if (currentPath.replace(/\/+$/, "") === "/web-development") return page(<WebDevelopmentPage contactForm={contactForm} />);
  if (currentPath === "/web-design-2027") return page(<WebDesign2027Page contactForm={contactForm} />);
  if (currentPath === "/industries/restaurants") return page(<RestaurantOperations form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />, "#restaurant-enquiry");
  {
    const industrySlug = currentPath.replace(/\/+$/, "").startsWith("/industries/") ? currentPath.replace(/\/+$/, "").slice("/industries/".length) : "";
    if (industryPages[industrySlug]) return page(<IndustryPage slug={industrySlug} contactForm={contactForm} />);
  }
  if (currentPath === "/industries/liquor-stores") return page(<LiquorStoreOperations form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />, "#liquor-enquiry");
  if (currentPath === "/insights/manage") return page(<InsightsAdmin />, "/#contact");
  if (currentPath === "/privacy") return page(<LegalPage type="privacy" />, "/#contact");
  if (currentPath === "/terms") return page(<LegalPage type="terms" />, "/#contact");
  if (currentPath === "/refund-policy") return page(<LegalPage type="refund" />, "/#contact");
  if (currentPath === "/insights") return page(<InsightsHome contactForm={contactForm} />);
  if (currentPath.startsWith("/insights/")) return page(<InsightsArticle slug={decodeURIComponent(currentPath.slice("/insights/".length))} contactForm={contactForm} />);

  if (onAiVisibilityPage) return page(<AiVisibilityPage contactForm={contactForm} />);

  if (activeService) {
    return page(<ServiceDetail service={activeService} services={services} onSelectService={navigateToService} onBack={returnToServices} form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />, "#service-request");
  }

  if (window.location.pathname === "/get-started" || window.location.pathname === "/get-started/") return page(<FirstVisitPage />, "#tell-us");

  if (window.location.pathname === "/unsubscribe" || window.location.pathname === "/unsubscribe/") return page(<UnsubscribePage />, "/#contact");

  return (
    <div className="site-shell rd-shell">
      <SiteEffects path={currentPath} />
      <SiteHeader currentPath={currentPath} contactHref="#contact" onLogin={openLogin} />

      {profileError && <div role="alert" style={{maxWidth:1000,margin:"12px auto",padding:"14px 18px",border:"1px solid #e7a5a5",borderRadius:12,color:"#8b1e1e",background:"#fff5f5"}}><strong>Sign-in could not be completed.</strong> {profileError} Please click Log in and try again.</div>}
      <main>
        {window.location.pathname.replace(/\/+$/, "") === "/faqs" ? (
          <>
          <div className="section-wrap" style={{paddingTop:"72px",paddingBottom:"88px"}}>
            <div style={{marginBottom:"24px"}}><a className="text-link" href="/">← Back to home</a></div>
            <section className="section section-wrap biz3x-industry-faq" id="faq">
<style>{`
.biz3x-industry-faq{scroll-margin-top:100px}.biz3x-faq-heading{max-width:760px;margin-bottom:26px}.biz3x-faq-heading h2{margin:12px 0}.biz3x-faq-heading p{max-width:680px;line-height:1.75}.biz3x-faq-search{display:block;position:relative;margin:24px 0 16px}.biz3x-faq-search input{width:100%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.045);color:inherit;border-radius:12px;padding:14px 16px 14px 42px;font:inherit;outline:none}.biz3x-faq-search input:focus{border-color:#8d7aff}.biz3x-faq-search svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);opacity:.65}.biz3x-faq-categories{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px}.biz3x-faq-categories button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.035);color:inherit;border-radius:999px;padding:9px 13px;font:inherit;font-size:14px;cursor:pointer}.biz3x-faq-categories button[aria-pressed="true"]{background:#b9f36b;color:#101326;border-color:#b9f36b;font-weight:700}.biz3x-faq-count{font-size:14px;opacity:.62;margin:0 0 14px}.biz3x-faq-list{display:grid;gap:10px}.biz3x-faq-item{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.025);border-radius:14px;overflow:hidden}.biz3x-faq-item>button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:18px;text-align:left;padding:19px 20px;border:0;background:transparent;color:inherit;font:inherit;font-weight:650;cursor:pointer}.biz3x-faq-item>button svg{flex:0 0 auto;transition:transform .2s}.biz3x-faq-item.biz3x-faq-open>button svg{transform:rotate(180deg)}.biz3x-faq-answer{padding:0 20px 20px;max-width:940px;line-height:1.8;opacity:.82;margin:0}.biz3x-faq-empty{padding:24px;border:1px dashed rgba(255,255,255,.2);border-radius:14px;opacity:.8}@media(max-width:640px){.biz3x-faq-item>button{padding:16px}.biz3x-faq-answer{padding:0 16px 18px}}`}</style>
<div className="biz3x-faq-heading"><div className="eyebrow"><span className="eyebrow-line" /> INDUSTRY-SPECIFIC SUPPORT</div><h1>Real business challenges.<br /><span>Practical Biz3X solutions.</span></h1><p>Every industry has its own day-to-day pressures. Explore how Biz3X can help reduce admin overload, organize customer operations, improve digital visibility and give your team more time to focus on the work that matters.</p><a className="text-link" href="/#contact">Discuss your business with us <ArrowUpRight size={17} /></a></div>
<label className="biz3x-faq-search"><Search size={17}/><input type="search" value={faqQuery} onChange={(event)=>{setFaqQuery(event.target.value);setFaqOpen("");}} placeholder="Search an industry or business challenge…" aria-label="Search industry FAQs"/></label>
<div className="biz3x-faq-categories" aria-label="Filter FAQs by industry"><button type="button" aria-pressed={faqCategory==="All industries"} onClick={()=>{setFaqCategory("All industries");setFaqOpen("");}}>All industries</button>{["Restaurants & Food","Hospitality & Travel","Retail & E-commerce","Healthcare & Wellness","Professional Services","Real Estate & Property","Construction & Home Services","Manufacturing & Distribution","Automotive & Mobility","Education & Training","Logistics & Transportation","Fitness & Personal Care","Non-profits & Community","Technology & SaaS","Finance & Insurance","Agriculture & Food Production","Events & Entertainment","Pet Care & Veterinary","General & Getting Started"].map((category)=><button type="button" key={category} aria-pressed={faqCategory===category} onClick={()=>{setFaqCategory(category);setFaqOpen("");}}>{category}</button>)}</div>
<p className="biz3x-faq-count">Showing {visibleFaqs.length} of {faqs.length} answers</p>
<div className="biz3x-faq-list">{visibleFaqs.length?visibleFaqs.map(item=><article className={faqOpen===item.q?"biz3x-faq-item biz3x-faq-open":"biz3x-faq-item"} key={item.q}><button type="button" aria-expanded={faqOpen===item.q} onClick={()=>setFaqOpen(faqOpen===item.q?"":item.q)}><span><small style={{display:"block",fontSize:13,letterSpacing:".12em",textTransform:"uppercase",opacity:.55,marginBottom:6}}>{item.category}</small>{item.q}</span><ChevronDown size={19}/></button>{faqOpen===item.q&&<p className="biz3x-faq-answer">{item.a}</p>}</article>):<div className="biz3x-faq-empty">No matching answers yet. Try another search, or <a href="#contact">tell us about your business</a>.</div>}</div>
</section>
          </div>
          <ConsultationSection form={contactForm} />
          </>
        ) : (
          <>

        {currentPath === "/pricing" ? <PricingPage contactForm={contactForm} /> : <RedesignHome contactForm={contactForm} />}
          </>
        )}
      </main>

      <SiteFooter contactHref="#contact" onLogin={openLogin} showAdmin={isAdmin} hideDisclaimer={currentPath === "/"} />
      {loginModal}
    </div>
  );
}

export default App;
