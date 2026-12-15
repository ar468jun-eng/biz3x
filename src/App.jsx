import React, { useEffect, useState } from "react";
import AuthModal from "./components/AuthModal.jsx";
import ClientDashboard from "./components/ClientDashboard.jsx";
import WorkspaceErrorBoundary from "./components/WorkspaceErrorBoundary.jsx";
import ServiceDetail from "./components/ServiceDetail.jsx";
import RestaurantOperations from "./components/RestaurantOperations.jsx";
import LiquorStoreOperations from "./components/LiquorStoreOperations.jsx";
import AboutBiz3X from "./components/AboutBiz3X.jsx";
import FirstVisitPage from "./components/FirstVisitPage.jsx";
import BookConsultation from "./components/BookConsultation.jsx";
import { InsightsHome, InsightsArticle, InsightsAdmin, LegalPage } from "./components/InsightsBlog.jsx";
import { supabase } from "./lib/supabase";
import { buildEnquiryPayload, validateEnquiry } from "./lib/validation.js";
import CountrySearchSelect from "./components/CountrySearchSelect.jsx";
import {
  ArrowRight, ArrowUpRight, Menu, X, Check, Sparkles, Globe2,
  Code2, Megaphone, ShoppingBag, ClipboardList, BarChart3, Store,
  Boxes, Headphones, Search, Zap, ShieldCheck, Target, Layers,
  ChevronDown, Mail, MessageCircle, CalendarDays, BookOpen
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
          <span style={{ display: "grid", placeItems: "center", width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg,#38a6a0,#b5d5ce)", color: "#08232c", fontSize: 17 }}>B3X</span><span style={{ fontSize: 20 }}>Biz3X</span>
        </a>
        <p style={{ color: "#8fd0c5", fontSize: 11, fontWeight: 800, letterSpacing: ".18em", margin: "0 0 12px" }}>EMAIL PREFERENCES</p>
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
        <p style={{ color: "#91a5ad", fontSize: 12, lineHeight: 1.6, margin: "26px 0 0" }}>This request applies to Biz3X marketing communications and newsletters. Essential service or account messages, if applicable, may still be sent.</p>
        <a href="/" style={{ display: "inline-block", marginTop: 24, color: "#9edbd0", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>← Return to Biz3X</a>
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
  const [form, setForm] = useState({ name: "", business: "", email: "", phone: "", phoneCountryCode: "US", service: "Not sure yet", message: "", projectDetails: "", requestType: "general", startDate: "", consultationDate: "", budget: "", website: "" });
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
  const update = (key) => (event) => {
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
      setForm({ name: "", business: "", email: "", phone: "", phoneCountryCode: "US", service: "Not sure yet", message: "", projectDetails: "", requestType: "general", startDate: "", consultationDate: "", budget: "", website: "" });

      void supabase.functions.invoke("public-enquiry-notification", {
        body: { enquiryId }
      }).then(({ error: notificationError }) => {
        if (notificationError) console.error("Biz3X enquiry notification queued but delivery failed:", notificationError);
      }).catch((notificationError) => {
        console.error("Biz3X enquiry notification request failed:", notificationError);
      });
    } catch (error) {
      console.error("Biz3X enquiry submission failed:", error);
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

  if (authLoading) return <div className="biz-dashboard-loading"><div className="biz-dashboard-spinner" /><p>Restoring your secure Biz3X session…</p></div>;

  // A verified password-recovery session must show the password form before the normal workspace.
  // Do not let profile loading/dashboard rendering obscure the recovery action.
  if (session && authMode === "recovery") {
    return <AuthModal mode="recovery" recoveryAuthorized={recoveryAuthorized} onClose={() => setAuthMode(null)} />;
  }

  if (session) {
    return (
      <>
        {profileLoading && <div className="biz-dashboard-loading"><div className="biz-dashboard-spinner" /><p>Loading your Biz3X workspace…</p></div>}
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


  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  if (currentPath === "/about") return <AboutBiz3X />;
  if (currentPath === "/book") return <BookConsultation />;
  if (currentPath === "/industries/restaurants") return <RestaurantOperations form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />;
  if (currentPath === "/industries/liquor-stores") return <LiquorStoreOperations form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />;
  if (currentPath === "/insights/manage") return <InsightsAdmin />;
  if (currentPath === "/privacy") return <LegalPage type="privacy" />;
  if (currentPath === "/terms") return <LegalPage type="terms" />;
  if (currentPath === "/insights") return <InsightsHome />;
  if (currentPath.startsWith("/insights/")) return <InsightsArticle slug={decodeURIComponent(currentPath.slice("/insights/".length))} />;

  if (activeService) {
    return <ServiceDetail service={activeService} services={services} onSelectService={navigateToService} onBack={returnToServices} form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />;
  }

  if (window.location.pathname === "/get-started" || window.location.pathname === "/get-started/") return <FirstVisitPage />;

  if (window.location.pathname === "/unsubscribe" || window.location.pathname === "/unsubscribe/") return <UnsubscribePage />;

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> A smarter way to move your business forward <span className="announcement-arrow">↗</span></div>
      <header className="header">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Biz3X home">
          <span className="brand-mark"><span>B</span><i>3</i><b>X</b></span>
          <span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          {[["Services", "/#services"], ["Our Work", "/#our-work"], ["Insights & Blog", "/insights"], ["Custom Packages", "/#custom-packages"], ["FAQs", "/faqs"], ["About", "/about/"], ["Contact", "/#contact"]].map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}
          <div className="nav-auth-actions"><button className="nav-cta nav-login" type="button" onClick={() => { closeMenu(); setAuthMode("login"); }}>Log in <ArrowUpRight size={16} /></button><a className="nav-cta nav-register" href="/get-started" onClick={closeMenu}>Create account <ArrowUpRight size={16} /></a></div><a className="nav-cta" href="/book" onClick={closeMenu}>Book a free call <ArrowUpRight size={16} /></a>
        </nav>
      </header>

      {profileError && <div role="alert" style={{maxWidth:1000,margin:"12px auto",padding:"14px 18px",border:"1px solid #e7a5a5",borderRadius:12,color:"#8b1e1e",background:"#fff5f5"}}><strong>Sign-in could not be completed.</strong> {profileError} Please click Log in and try again.</div>}
      <main>
        {window.location.pathname.replace(/\/+$/, "") === "/faqs" ? (
          <div className="section-wrap" style={{paddingTop:"72px",paddingBottom:"88px"}}>
            <div style={{marginBottom:"24px"}}><a className="text-link" href="/">← Back to home</a></div>
            <section className="section section-wrap biz3x-industry-faq" id="faq">
<style>{`
.biz3x-industry-faq{scroll-margin-top:100px}.biz3x-faq-heading{max-width:760px;margin-bottom:26px}.biz3x-faq-heading h2{margin:12px 0}.biz3x-faq-heading p{max-width:680px;line-height:1.75}.biz3x-faq-search{display:block;position:relative;margin:24px 0 16px}.biz3x-faq-search input{width:100%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.045);color:inherit;border-radius:12px;padding:14px 16px 14px 42px;font:inherit;outline:none}.biz3x-faq-search input:focus{border-color:#8d7aff}.biz3x-faq-search svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);opacity:.65}.biz3x-faq-categories{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px}.biz3x-faq-categories button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.035);color:inherit;border-radius:999px;padding:9px 13px;font:inherit;font-size:12px;cursor:pointer}.biz3x-faq-categories button[aria-pressed="true"]{background:#b9f36b;color:#101326;border-color:#b9f36b;font-weight:700}.biz3x-faq-count{font-size:12px;opacity:.62;margin:0 0 14px}.biz3x-faq-list{display:grid;gap:10px}.biz3x-faq-item{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.025);border-radius:14px;overflow:hidden}.biz3x-faq-item>button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:18px;text-align:left;padding:19px 20px;border:0;background:transparent;color:inherit;font:inherit;font-weight:650;cursor:pointer}.biz3x-faq-item>button svg{flex:0 0 auto;transition:transform .2s}.biz3x-faq-item.biz3x-faq-open>button svg{transform:rotate(180deg)}.biz3x-faq-answer{padding:0 20px 20px;max-width:940px;line-height:1.8;opacity:.82;margin:0}.biz3x-faq-empty{padding:24px;border:1px dashed rgba(255,255,255,.2);border-radius:14px;opacity:.8}@media(max-width:640px){.biz3x-faq-item>button{padding:16px}.biz3x-faq-answer{padding:0 16px 18px}}`}</style>
<div className="biz3x-faq-heading"><div className="eyebrow"><span className="eyebrow-line" /> INDUSTRY-SPECIFIC SUPPORT</div><h2>Real business challenges.<br /><span>Practical Biz3X solutions.</span></h2><p>Every industry has its own day-to-day pressures. Explore how Biz3X can help reduce admin overload, organize customer operations, improve digital visibility and give your team more time to focus on the work that matters.</p><a className="text-link" href="/#contact">Discuss your business with us <ArrowUpRight size={17} /></a></div>
<label className="biz3x-faq-search"><Search size={17}/><input type="search" value={faqQuery} onChange={(event)=>{setFaqQuery(event.target.value);setFaqOpen("");}} placeholder="Search an industry or business challenge…" aria-label="Search industry FAQs"/></label>
<div className="biz3x-faq-categories" aria-label="Filter FAQs by industry"><button type="button" aria-pressed={faqCategory==="All industries"} onClick={()=>{setFaqCategory("All industries");setFaqOpen("");}}>All industries</button>{["Restaurants & Food","Hospitality & Travel","Retail & E-commerce","Healthcare & Wellness","Professional Services","Real Estate & Property","Construction & Home Services","Manufacturing & Distribution","Automotive & Mobility","Education & Training","Logistics & Transportation","Fitness & Personal Care","Non-profits & Community","Technology & SaaS","Finance & Insurance","Agriculture & Food Production","Events & Entertainment","Pet Care & Veterinary","General & Getting Started"].map((category)=><button type="button" key={category} aria-pressed={faqCategory===category} onClick={()=>{setFaqCategory(category);setFaqOpen("");}}>{category}</button>)}</div>
<p className="biz3x-faq-count">Showing {visibleFaqs.length} of {faqs.length} answers</p>
<div className="biz3x-faq-list">{visibleFaqs.length?visibleFaqs.map(item=><article className={faqOpen===item.q?"biz3x-faq-item biz3x-faq-open":"biz3x-faq-item"} key={item.q}><button type="button" aria-expanded={faqOpen===item.q} onClick={()=>setFaqOpen(faqOpen===item.q?"":item.q)}><span><small style={{display:"block",fontSize:10,letterSpacing:".12em",textTransform:"uppercase",opacity:.55,marginBottom:6}}>{item.category}</small>{item.q}</span><ChevronDown size={19}/></button>{faqOpen===item.q&&<p className="biz3x-faq-answer">{item.a}</p>}</article>):<div className="biz3x-faq-empty">No matching answers yet. Try another search, or <a href="#contact">tell us about your business</a>.</div>}</div>
</section>
          </div>
        ) : (
          <>

        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR PARTNER IN PROGRESS</div>
            <h1>Business Operations.<br /><span>Digital Solutions.</span><br />Growth.</h1>
            <p className="hero-lede">Your Business Operations &amp; Digital Growth Partner. We understand the real work behind running a business—not just its digital presence. From time-consuming processes to customer-facing digital experiences, we provide practical support that helps reduce workload, ease day-to-day pressure and keep your business moving.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/book">Book a Free Consultation <ArrowRight size={18} /></a>
              <a className="text-link" href="#services">Explore what we do <ArrowUpRight size={17} /></a>
            </div>
            <div className="hero-proof"><div className="proof-avatars"><span>B</span><span>3</span><span>X</span></div><p><strong>One connected partner.</strong><br />More room to focus on growth.</p></div>
          </div>
          <div className="hero-visual" aria-label="Abstract digital business growth illustration">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="visual-glow" />
            <div className="visual-card card-main">
              <div className="visual-card-top"><span>YOUR BUSINESS, IN MOTION</span><span className="live-pill"><i /> LIVE</span></div>
              <div className="visual-chart"><div className="chart-label">Growth is a process.</div><svg viewBox="0 0 440 190" role="img" aria-label="Rising growth line"><defs><linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c5cff" stopOpacity=".35"/><stop offset="1" stopColor="#7c5cff" stopOpacity="0"/></linearGradient></defs><path d="M8 160 C55 150 66 132 103 139 S160 119 190 126 S250 78 284 91 S335 51 370 57 S405 20 432 14 L432 190 L8 190Z" fill="url(#lineFill)"/><path d="M8 160 C55 150 66 132 103 139 S160 119 190 126 S250 78 284 91 S335 51 370 57 S405 20 432 14" fill="none" stroke="#9d8aff" strokeWidth="4" strokeLinecap="round"/><circle cx="432" cy="14" r="6" fill="#2dd4bf" stroke="#fff" strokeWidth="3"/></svg></div>
              <div className="visual-metrics"><div><small>FOCUS</small><strong>Clear</strong><span>Priorities</span></div><div><small>SUPPORT</small><strong>Connected</strong><span>Solutions</span></div><div><small>GROWTH</small><strong>Forward</strong><span>Momentum</span></div></div>
            </div>
            <div className="floating-chip chip-top"><span className="chip-icon purple"><Zap size={17} /></span><span><b>Move with clarity</b><small>Less friction. More focus.</small></span></div>
            <div className="floating-chip chip-bottom"><span className="chip-icon cyan"><Globe2 size={18} /></span><span><b>Built for anywhere</b><small>Support without borders</small></span></div>
            <div className="visual-cross cross-a">✳</div><div className="visual-cross cross-b">✳</div>
          </div>
          <div className="hero-bottom-note"><span>01 / 04</span><span>BUSINESS SUPPORT <i /> DIGITAL SOLUTIONS <i /> SUSTAINABLE GROWTH</span><span>SCROLL TO EXPLORE ↓</span></div>
        </section>

        <section className="trust-strip"><div className="section-wrap trust-inner"><span>SIMPLIFY. STRENGTHEN. SCALE.</span><div><b>Business understanding</b><i /> <b>Practical support</b><i /> <b>Smarter processes</b><i /> <b>Shared growth</b></div></div></section>

        <section className="section section-wrap" id="services">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHAT WE BRING TO THE TABLE</div><h2>Good businesses need<br /><span>good systems.</span></h2></div><p>We are more than a digital services provider. We take time to understand how your business works, where everyday tasks consume time and where dependable support or better processes can make work easier.</p></div>
          <div className="service-category pillar-category">
            <div className="category-heading"><span className="category-icon"><Layers /></span><div><small>01 / THE FOUNDATION</small><h3>Business &amp; Back-Office Support</h3></div><p>Stronger operations behind the scenes.<br />More time for what matters.</p></div>
            <div className="service-grid pillar-grid-four">{services.filter((s) => ["01","02","03","04"].includes(s.number)).map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <div className="service-category pillar-category">
            <div className="category-heading"><span className="category-icon cyan-icon"><Megaphone /></span><div><small>02 / REACH &amp; GROWTH</small><h3>Digital Marketing &amp; Growth</h3></div><p>Get discovered.<br />Build lasting connections.</p></div>
            <div className="service-grid pillar-grid-one">{services.filter((s) => s.number === "06").map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <div className="service-category pillar-category">
            <div className="category-heading"><span className="category-icon"><Code2 /></span><div><small>03 / BUILD &amp; INNOVATE</small><h3>Website &amp; Software Development</h3></div><p>Digital foundations<br />built around your business.</p></div>
            <div className="service-grid pillar-grid-one">{services.filter((s) => s.number === "05").map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <div className="service-category pillar-category">
            <div className="category-heading"><span className="category-icon cyan-icon"><ShoppingBag /></span><div><small>04 / SELL &amp; SERVE</small><h3>E-commerce &amp; Platform Management</h3></div><p>Connected storefronts.<br />Smoother online operations.</p></div>
            <div className="service-grid pillar-grid-two">{services.filter((s) => ["07","08"].includes(s.number)).map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div>{s.number === "08" && <div className="service-card-image service-card-image-art" role="img" aria-label="Connected online storefronts"><span>ONLINE</span><strong>Storefronts</strong><i>MARKETPLACES · ORDERS · CATALOGUES</i></div>}<h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <p className="service-note">Our support is tailored to your goals, priorities and agreed scope. Accounting administration is limited to structured record entry and organization; it is not licensed public accounting, statutory auditing, legal advice or tax advisory work.</p>
        </section>

        <section className="portfolio-section section section-wrap" id="our-work">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> SELECTED PROJECTS & CLIENT WORK</div><h2>Our work.<br /><span>Real businesses. Practical solutions.</span></h2></div>
            <p>We bring operational support and digital expertise together to help businesses move forward. A selection of genuine projects and client support engagements.</p>
          </div>
          <div className="portfolio-grid">
            <article className="portfolio-card">
              <div className="portfolio-visual portfolio-visual-vasati" aria-label="Vasati Group project visual">
                <span className="portfolio-visual-kicker">WEBSITE DEVELOPMENT</span><strong>Vasati Group</strong><span className="portfolio-visual-caption">Digital presence · Website operations</span>
              </div>
              <div className="portfolio-card-copy"><span className="portfolio-number">01 / WEBSITE DEVELOPMENT & OPERATIONS</span><h3>Vasati Group</h3><p>A business website developed and operated by Biz3X, helping present the organization through a clear and professional digital presence.</p><div className="portfolio-tags"><span>Website design</span><span>Development</span><span>Ongoing operations</span></div></div>
            </article>
            <article className="portfolio-card">
              <div className="portfolio-visual portfolio-visual-wages" aria-label="Business & Wages digital product visual">
                <span className="portfolio-visual-kicker">DIGITAL PRODUCT DESIGN</span><strong>Business<br />& Wages</strong><span className="portfolio-visual-caption">Product concept · Interface design</span>
              </div>
              <div className="portfolio-card-copy"><span className="portfolio-number">02 / DIGITAL PRODUCT DESIGN</span><h3>Business & Wages</h3><p>A digital product designed by Biz3X to support business and workforce management needs.</p><div className="portfolio-tags"><span>Product concept</span><span>Interface design</span></div></div>
            </article>
            <article className="portfolio-card">
              <div className="portfolio-image-wrap portfolio-image-fallback" role="img" aria-label="Retail project in Knoxville, Tennessee"><span className="portfolio-image-label">KNOXVILLE, TENNESSEE, USA</span><strong>Wine &amp; Spirits</strong><small>RETAIL OPERATIONS · DIGITAL SUPPORT</small></div>
              <div className="portfolio-card-copy"><span className="portfolio-number">03 / BACK-OFFICE & SOCIAL MEDIA MANAGEMENT</span><h3>Meg's Wine &amp; Spirits</h3><p>Biz3X provides remote back-office support and social media management for this retail business in Knoxville, Tennessee.</p><div className="portfolio-tags"><span>Back-office support</span><span>Social media management</span></div></div>
            </article>
          </div>
          <p className="portfolio-note">Selected work shown with permission. Engagement descriptions are limited to the services actually provided.</p>
        </section>

        <section className="custom-packages-section" id="custom-packages">
          <div className="section-wrap custom-packages-layout">
            <div className="custom-packages-copy">
              <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> A BETTER FIT FOR YOUR BUSINESS</div>
              <h2>Every Business Is Different.<br /><span>So Is Our Approach.</span></h2>
              <p>Biz3X offers fully customized service packages designed around your business goals, operational needs and budget. Whether you need support with one specific task, ongoing operational assistance, digital solutions, or a combination of services, we'll build an engagement that fits your requirements.</p>
              <a className="button button-primary" href="#contact">Request a custom quote <ArrowRight size={18} /></a>
            </div>
            <div className="custom-packages-points">
              <div><span>01</span><section><h3>Choose what you need</h3><p>Select one service, multiple services, or describe a custom requirement.</p></section></div>
              <div><span>02</span><section><h3>Built around your business</h3><p>We tailor the scope, deliverables and level of support to your needs.</p></section></div>
              <div><span>03</span><section><h3>Flexible engagement</h3><p>Project-based work, ongoing monthly assistance, or a custom arrangement.</p></section></div>
              <div><span>04</span><section><h3>Transparent custom quotation</h3><p>Every proposal reflects the agreed workload, complexity, deliverables and duration.</p></section></div>
            </div>
          </div>
          <div className="section-wrap custom-packages-footnote">No fixed packages. No one-size-fits-all solutions. Just business support designed around you.</div>
        </section>

        <section className="industries-section" id="industries"><div className="section-wrap"><div className="section-heading light-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHO WE HELP</div><h2>Built around the way<br /><span>your business works.</span></h2></div><p>Every industry has its own moving parts. We bring practical support that fits the day-to-day realities of your business.</p></div><div className="industry-grid">{industries.map(([name, desc], i) => <a href="#contact" className="industry-card" key={name}><span className="industry-index">0{i+1}</span><h3>{name}</h3><p>{desc}</p><span className="industry-link">Explore support <ArrowUpRight size={16} /></span></a>)}</div><p className="industry-disclaimer">Industry examples describe the types of operational support we offer. They do not imply regulatory licensing, government endorsement or legal compliance representation in regulated sectors.</p></div></section>

        <section className="section section-wrap about-section" id="about">
          <div className="about-story-visual">
            <div className="about-photo-main" role="img" aria-label="Small business team collaborating around a table" />
            <div className="about-photo-detail" role="img" aria-label="Creative workspace with planning materials" />
            <div className="about-stamp"><span>3X</span><small>BUSINESS<br/>GROWTH.<br/>SIMPLIFIED.</small></div>
            <div className="about-visual-caption"><span>01 / OUR APPROACH</span><b>Good work happens<br/>when the pieces connect.</b></div>
            <div className="about-side-note">THOUGHTFUL SUPPORT · PRACTICAL DIGITAL</div>
          </div>
          <div className="about-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> A LITTLE ABOUT BIZ3X</div>
            <h2>Big-picture thinking.<br/><span>Hands-on support.</span></h2>
            <p className="about-lede">Sustainable growth is built through consistent work: reliable operations, thoughtful technology and customer experiences that keep getting better.</p>
            <p>Biz3X brings remote business support and digital solutions together as one connected partner. We help businesses organize the work behind the scenes, strengthen the customer journey and build practical foundations for what comes next.</p>
            <div className="about-belief"><span>OUR BELIEF</span><b>Make the complicated feel manageable—and make progress easier to sustain.</b></div>
            <div className="values-list">
              <div><ShieldCheck /><span><b>Reliable by design</b><small>Clear expectations, careful execution and follow-through.</small></span></div>
              <div><Globe2 /><span><b>Open by nature</b><small>Honest communication and straightforward scope.</small></span></div>
              <div><Layers /><span><b>Connected thinking</b><small>Business operations and digital work, moving together.</small></span></div>
            </div>
            <a className="text-link" href="#contact">Let's talk about your next step <ArrowUpRight size={17} /></a>
          </div>
        </section>

        <section className="process-section"><div className="section-wrap"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> HOW WE WORK</div><h2>Simple steps.<br /><span>Meaningful progress.</span></h2></div><p>A clear, collaborative process keeps the work focused and makes it easier to see what comes next.</p></div><div className="process-grid">{process.map(([num,title,desc]) => <article className="process-card" key={num}><span>{num}</span><div className="process-line" /><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>

        

        <section className="client-journey-section"><div className="section-wrap"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> A CLEAR WAY TO GET STARTED</div><h2>From first conversation<br/><span>to work underway.</span></h2></div><p>No confusing checkout or off-the-shelf package. We agree the scope and price with you before you make a commitment.</p></div><div className="client-journey-grid"><article><span>01</span><h3>Tell us what you need</h3><p>Choose a service or combine several. Share your goals, workload and preferred timeline.</p></article><article><span>02</span><h3>Review your proposal</h3><p>We assess the request and send a tailored proposal with deliverables, pricing and terms.</p></article><article><span>03</span><h3>Approve and pay securely</h3><p>Once you approve, Biz3X issues your invoice and a custom payment link. Payment is verified before onboarding.</p></article><article><span>04</span><h3>Onboarding and delivery</h3><p>We confirm access, responsibilities and the start plan, then deliver against the agreed scope.</p></article></div><p className="client-journey-note">For ongoing monthly services, we recommend an initial six-month engagement to support consistent delivery, optimisation and measurable progress. Your exact service duration and terms will be confirmed in the proposal and agreement. Project-based work follows its agreed terms.</p><a className="text-link" href="#contact">Discuss your requirements <ArrowUpRight size={17}/></a></div></section><section className="insights-banner"><div className="section-wrap insights-inner"><div><div className="eyebrow"><span className="eyebrow-line" /> THE BIZ3X JOURNAL</div><h2>Fresh thinking for<br /><span>your next big step.</span></h2><p>Practical articles on business operations, digital marketing, website technology, e-commerce and restaurant platform management.</p><a className="button button-primary" href="/insights">Explore Insights &amp; Blog <ArrowRight size={17}/></a></div><div className="insights-placeholder"><div className="insights-orb"><BookOpen size={32}/></div><span>INSIGHTS &amp; RESOURCES</span><small>Useful ideas. Clear next steps.</small><a href="/insights">Read the latest articles <ArrowUpRight size={15}/></a></div></div></section>

        <section className="contact-section" id="contact"><div className="section-wrap contact-layout"><div className="contact-copy"><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT STEP STARTS HERE</div><h2>Ready to grow<br /><span>your business?</span></h2><p>Tell us what takes up your time or makes daily work harder. We’ll listen, understand your business and explore practical ways Biz3X can support your operations and digital growth.</p><div className="contact-points"><div><Mail/><span><b>Tell us what you need</b><small>Share a little about your goals and priorities.</small></span></div><div><CalendarDays/><span><b>Let's find a way forward</b><small>We'll review your enquiry and discuss the next step.</small></span></div><div><MessageCircle/><span><b>A real conversation</b><small>Clear communication, from the first hello.</small></span></div></div><p className="contact-direct"><Mail size={16}/><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a><span>Website available 24/7 · Remote worldwide</span></p><a className="contact-book-card" href="/book"><CalendarDays size={22}/><span><b>Prefer to talk it through?</b><small>Book a free 30-minute video call at a time that suits you.</small></span><ArrowUpRight size={18}/></a></div><form className="contact-form" onSubmit={submitEnquiry} noValidate><div className="form-heading"><span>LET'S START A CONVERSATION</span><small>Tell us a little about your business.</small></div><label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={update("website")} /></label><div className="form-row"><label>Your name<input required value={form.name} onChange={update("name")} placeholder="Name" /></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name" /></label></div><div className="form-row"><label>Email address<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" /></label></div><label className="contact-phone-field">Phone number <span className="required-indicator">Required</span><div className="phone-input-group"><CountrySearchSelect value={form.phoneCountryCode} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Search country and calling code" placeholder="Search country or dial code…" /><input required type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number" /></div></label><label>What can we help with?<select value={form.service} onChange={update("service")}>
<option value="Not sure yet">Not sure yet — help me choose</option>
<optgroup label="Remote Business Support"><option>Invoice Processing & Accounts Administration</option><option>Bookkeeping & Reconciliation Support</option><option>Payroll Administration Support</option><option>Inventory & Product Management</option><option>Virtual Assistant & Back-Office Support</option><option>Customer Support & Helpdesk</option><option>Data Entry, Management & Reporting</option><option>Order Processing & Operations Support</option></optgroup>
<optgroup label="Digital Solutions"><option>Website Design & Development</option><option>E-Commerce Website Development</option><option>Custom Software & Web Applications</option><option>Website Maintenance & Support</option><option>Workflow Automation & Integrations</option><option>Digital Marketing & SEO</option><option>Social Media Management</option><option>Google Ads Management</option><option>Meta Ads Management</option><option>Email Marketing & Automation</option><option>Restaurant Menu Design & Digital Menu Management</option></optgroup>
<optgroup label="Platform & Marketplace Management"><option>Restaurant & Food Delivery Platform Management</option><option>DoorDash Management</option><option>Uber Eats Management</option><option>Grubhub Management</option><option>Online Marketplace Management</option><option>Amazon Seller Central Management</option><option>Walmart Marketplace Management</option><option>eBay Store Management</option><option>Shopify Store Management</option><option>WooCommerce Store Management</option><option>Grocery & On-Demand Platform Management</option><option>Reservations & Appointment Platform Management</option><option>Third-Party Delivery Menu & Listing Management</option></optgroup>
<optgroup label="Custom Business Solutions"><option>Custom Service Request</option><option>Multiple Services / Combined Requirements</option><option>Other / Not Listed</option></optgroup>
</select></label><label>Anything else we should know?<textarea rows="4" value={form.message} onChange={update("message")} placeholder="Tell us about your goals, challenges or project..." /></label><button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy ? "Sending enquiry…" : "Send enquiry"} <ArrowRight size={18}/></button>{submitError&&<p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}{submitted&&<p className="form-feedback" role="status">Thank you. Your enquiry has been received by Biz3X. Our team will review it and get back to you.</p>}<small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your enquiry.</small></form></div></section>
      
          </>
        )}
      </main>

      <footer className="footer"><div className="section-wrap"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><p>Business operations and digital solutions for businesses ready to work smarter and grow with confidence.</p></div><div className="footer-links"><div><b>Explore</b><a href="#services">Services</a><a href="#our-work">Our Work</a><a href="#custom-packages">Custom packages</a><a href="/insights">Insights &amp; Blog</a><a href="/about/">About Biz3X</a><a href="/faqs">FAQs</a></div><div><b>Get started</b><a href="#contact">Contact us</a><a href="#contact">Request a quote</a><a href="/book">Book a consultation</a></div><div><b>Information</b><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/unsubscribe">Unsubscribe</a>{(profile?.role === "owner" || profile?.role === "admin") && <a href="/insights/manage">Manage Insights</a>}<button className="footer-auth-link" type="button" onClick={() => setAuthMode("login")}>Log in <ArrowUpRight size={14} /></button></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Website available 24/7 · Remote worldwide <i>✳</i></span><a href="#home">Back to top ↑</a></div></div></footer>
      {authMode && <AuthModal mode={authMode} recoveryAuthorized={recoveryAuthorized} onClose={() => setAuthMode(null)} />}
    </div>
  );
}

export default App;
