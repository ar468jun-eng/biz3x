import React, { useEffect, useState } from "react";
import AuthModal from "./components/AuthModal.jsx";
import ClientDashboard from "./components/ClientDashboard.jsx";
import WorkspaceErrorBoundary from "./components/WorkspaceErrorBoundary.jsx";
import ServiceDetail from "./components/ServiceDetail.jsx";
import CaseStudiesPage from "./components/CaseStudiesPage.jsx";
import RestaurantDeliveryCaseStudy from "./components/RestaurantDeliveryCaseStudy.jsx";
import { supabase } from "./lib/supabase";
import { buildEnquiryPayload, validateEnquiry } from "./lib/validation.js";
import CountrySearchSelect,{countryFromValue} from "./components/CountrySearchSelect.jsx";
import {
  ArrowRight, ArrowUpRight, Menu, X, Check, Sparkles, Globe2,
  Code2, Megaphone, ShoppingBag, ClipboardList, BarChart3, Store,
  Boxes, Headphones, Search, Zap, ShieldCheck, Target, Layers,
  ChevronDown, Mail, MessageCircle, CalendarDays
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeServiceSlug, setActiveServiceSlug] = useState(() => window.location.pathname.match(/^\/services\/([^/]+)/)?.[1] || "");
  const [faqOpen, setFaqOpen] = useState(0);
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
      const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const { error } = await supabase.from("enquiries").insert(
        buildEnquiryPayload({ ...form, message: requestMessage() }, currentSession?.user?.id ?? null)
      );
      if (error) throw error;

      // Keep Supabase as the system of record and send a separate email notification.
      // FormSubmit requires a one-time recipient activation after the first real submission.
      let notificationError = "";
      try {
        const emailResponse = await fetch("https://formsubmit.co/ajax/biz3xofficial@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            _replyto: form.email,
            _subject: `New Biz3X website enquiry — ${form.name}`,
            _template: "table",
            business: form.business || "Not provided",
            phone: `${countryFromValue(form.phoneCountryCode)?.callingCode || form.phoneCountryCode} ${form.phone}`,
            country_calling_code: countryFromValue(form.phoneCountryCode)?.callingCode || form.phoneCountryCode,
            requested_service: form.service,
            message: requestMessage() || "No additional message provided",
            request_type: form.requestType || "general",
            expected_start_date: form.startDate || "Not provided",
            consultation_or_target_date: form.consultationDate || "Not provided",
            estimated_budget: form.budget || "Not provided",
            source: "https://biz3x.pages.dev/#contact"
          })
        });
        const emailResult = await emailResponse.json();
        if (String(emailResult?.success) !== "true") {
          throw new Error(emailResult?.message || "Email notification was not accepted.");
        }
      } catch (emailError) {
        console.error("Biz3X enquiry email notification failed:", emailError);
        notificationError = " Your enquiry is saved, but the email notification could not be sent. Please also email biz3xofficial@gmail.com.";
      }

      setSubmitted(true);
      if (notificationError) setSubmitError(notificationError);
      setForm({ name: "", business: "", email: "", phone: "", phoneCountryCode: "US", service: "Not sure yet", message: "", projectDetails: "", requestType: "general", startDate: "", consultationDate: "", budget: "", website: "" });
    } catch (error) {
      console.error("Biz3X enquiry submission failed:", error);
      setSubmitError("We couldn't submit your enquiry. Please try again or email biz3xofficial@gmail.com.");
    } finally {
      setSubmitBusy(false);
    }
  };

  const faqs = [
    ["What does Biz3X help with?", "We bring remote business support and digital solutions together—from administration and reporting to websites, marketing and e-commerce operations."],
    ["How does pricing work?", "We learn about your goals and requirements first, then prepare a tailored proposal and quotation. We do not publish one-size-fits-all prices."],
    ["Can I choose only the services I need?", "Yes. We shape the scope around your business priorities and the support you actually need."],
    ["When does a service begin?", "Work begins after the agreed scope is confirmed and the payment has been received and verified."],
    ["Can I work with Biz3X from outside India?", "Yes. We are based in India and work with small businesses in the USA, UK and other locations worldwide."]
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

  if (window.location.pathname === "/case-studies/restaurant-delivery-menu-management") return <RestaurantDeliveryCaseStudy />;
  if (window.location.pathname === "/case-studies") return <CaseStudiesPage />;

  if (activeService) {
    return <ServiceDetail service={activeService} services={services} onSelectService={navigateToService} onBack={returnToServices} form={form} update={update} onSubmit={submitEnquiry} submitBusy={submitBusy} submitError={submitError} submitted={submitted} />;
  }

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
          {[["Services", "/#services"], ["Our Work", "/#our-work"], ["Custom Packages", "/#custom-packages"], ["Case Studies", "/case-studies"], ["About", "/#about"], ["Insights", "/#insights"], ["Contact", "/#contact"]].map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}
          <div className="nav-auth-actions"><button className="nav-cta nav-login" type="button" onClick={() => { closeMenu(); setAuthMode("login"); }}>Log in <ArrowUpRight size={16} /></button><button className="nav-cta nav-register" type="button" onClick={() => { closeMenu(); setAuthMode("register"); }}>Create account <ArrowUpRight size={16} /></button></div><a className="nav-cta" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={16} /></a>
        </nav>
      </header>

      {profileError && <div role="alert" style={{maxWidth:1000,margin:"12px auto",padding:"14px 18px",border:"1px solid #e7a5a5",borderRadius:12,color:"#8b1e1e",background:"#fff5f5"}}><strong>Sign-in could not be completed.</strong> {profileError} Please click Log in and try again.</div>}
      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR PARTNER IN PROGRESS</div>
            <h1>Think bigger.<br /><span>Grow faster.</span><br />Work smarter.</h1>
            <p className="hero-lede">We help small businesses build momentum with practical digital solutions and dependable business support—all working together, under one roof.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">Start a conversation <ArrowRight size={18} /></a>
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

        <section className="trust-strip"><div className="section-wrap trust-inner"><span>ONE PARTNER FOR THE WORK THAT MOVES YOU FORWARD</span><div><b>Strategy</b><i /> <b>Execution</b><i /> <b>Consistency</b><i /> <b>Growth</b></div></div></section>

        <section className="section section-wrap" id="services">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHAT WE BRING TO THE TABLE</div><h2>Good businesses need<br /><span>good systems.</span></h2></div><p>From the work behind the scenes to the experience customers see, we connect the pieces that help your business run better.</p></div>
          <div className="service-category"><div className="category-heading"><span className="category-icon"><Layers /></span><div><small>01 / THE FOUNDATION</small><h3>Remote Business Support</h3></div><p>More order behind the scenes.<br />More time for what matters.</p></div>
            <div className="service-grid">{services.slice(0,4).map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <div className="service-category digital-category"><div className="category-heading"><span className="category-icon cyan-icon"><Sparkles /></span><div><small>02 / THE NEXT STEP</small><h3>Digital Solutions</h3></div><p>Stronger online experiences.<br />Smarter ways to scale.</p></div>
            <div className="service-grid digital-services-grid">{services.slice(4).map((s) => <a className="service-card service-card-link" key={s.number} href={`/services/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${s.title} service details`}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div>{s.number === "08" && <img className="service-card-image" src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=82" alt="Online marketplace and digital store management" loading="lazy" decoding="async" />}<h4>{s.title}</h4><p>{s.text}</p><span className="service-card-action">Explore this service <ArrowUpRight size={16} /></span></a>)}</div>
          </div>
          <p className="service-note">Our support is tailored to your goals, priorities and agreed scope. Accounting administration is limited to structured record entry and organization; it is not licensed public accounting, statutory auditing, legal advice or tax advisory work.</p>
        </section>

        <section className="portfolio-section section section-wrap" id="our-work">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> SELECTED PROJECTS & CLIENT WORK</div><h2>Our work.<br /><span>Real businesses. Practical solutions.</span></h2></div>
            <p>We bring operational support and digital expertise together to help businesses move forward. Here are a few examples of our work and ongoing client support.</p>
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
              <div className="portfolio-image-wrap"><img src="/images/portfolio/megs-wine-spirits.webp" alt="Meg's Wine & Spirits storefront in Knoxville, Tennessee" loading="lazy" decoding="async" /><span className="portfolio-image-label">KNOXVILLE, TENNESSEE, USA</span></div>
              <div className="portfolio-card-copy"><span className="portfolio-number">03 / BACK-OFFICE & SOCIAL MEDIA MANAGEMENT</span><h3>Meg's Wine &amp; Spirits</h3><p>Biz3X provides remote back-office support and social media management for this retail business in Knoxville, Tennessee.</p><div className="portfolio-tags"><span>Back-office support</span><span>Social media management</span></div></div>
            </article>
          </div>
          <p className="portfolio-note">Project descriptions reflect the work and support provided by Biz3X. Client website links are intentionally not displayed.</p>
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
            <p className="about-lede">Growing a business takes more than one thing done well. It takes the right people, practical systems and consistent attention to the details.</p>
            <p>Biz3X brings remote business support and digital solutions together, giving small businesses one connected place to get help with the work happening behind the scenes and the experiences customers see.</p>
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

        <section className="section section-wrap faq-section" id="insights"><div className="faq-intro"><div className="eyebrow"><span className="eyebrow-line" /> GOOD TO KNOW</div><h2>A few things<br /><span>you might be wondering.</span></h2><p>Have a question we haven't covered? We're happy to talk it through.</p><a className="text-link" href="#contact">Ask us anything <ArrowUpRight size={17} /></a></div><div className="faq-list">{faqs.map(([q,a],i)=><div className={faqOpen===i?"faq-item faq-active":"faq-item"} key={q}><button onClick={()=>setFaqOpen(faqOpen===i?-1:i)}><span>{q}</span><ChevronDown size={19}/></button>{faqOpen===i&&<p>{a}</p>}</div>)}</div></section>

        <section className="insights-banner"><div className="section-wrap insights-inner"><div><div className="eyebrow"><span className="eyebrow-line" /> IDEAS THAT MOVE BUSINESS FORWARD</div><h2>Fresh thinking for<br /><span>your next big step.</span></h2><p>Practical perspectives on business operations, digital marketing, e-commerce and sustainable growth.</p></div><div className="insights-placeholder"><div className="insights-orb"><Search size={32}/></div><span>INSIGHTS & RESOURCES</span><small>Useful ideas. Clear next steps.</small><a href="#contact">Get in touch for updates <ArrowUpRight size={15}/></a></div></div></section>

        <section className="contact-section" id="contact"><div className="section-wrap contact-layout"><div className="contact-copy"><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT STEP STARTS HERE</div><h2>Ready to grow<br /><span>your business?</span></h2><p>Let's simplify your operations, strengthen your digital presence and help your business move forward.</p><div className="contact-points"><div><Mail/><span><b>Tell us what you need</b><small>Share a little about your goals and priorities.</small></span></div><div><CalendarDays/><span><b>Let's find a way forward</b><small>We'll review your enquiry and discuss the next step.</small></span></div><div><MessageCircle/><span><b>A real conversation</b><small>Clear communication, from the first hello.</small></span></div></div></div><form className="contact-form" onSubmit={submitEnquiry} noValidate><div className="form-heading"><span>LET'S START A CONVERSATION</span><small>Tell us a little about your business.</small></div><label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={update("website")} /></label><div className="form-row"><label>Your name<input required value={form.name} onChange={update("name")} placeholder="Name" /></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name" /></label></div><div className="form-row"><label>Email address<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" /></label></div><label className="contact-phone-field">Phone number <span className="required-indicator">Required</span><div className="phone-input-group"><CountrySearchSelect value={form.phoneCountryCode} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Search country and calling code" placeholder="Search country or dial code…" /><input required type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={update("phone")} placeholder="Phone number" /></div></label><label>What can we help with?<select value={form.service} onChange={update("service")}>
<option value="Not sure yet">Not sure yet — help me choose</option>
<optgroup label="Remote Business Support"><option>Invoice Processing & Accounts Administration</option><option>Bookkeeping & Reconciliation Support</option><option>Payroll Administration Support</option><option>Inventory & Product Management</option><option>Virtual Assistant & Back-Office Support</option><option>Customer Support & Helpdesk</option><option>Data Entry, Management & Reporting</option><option>Order Processing & Operations Support</option></optgroup>
<optgroup label="Digital Solutions"><option>Website Design & Development</option><option>E-Commerce Website Development</option><option>Custom Software & Web Applications</option><option>Website Maintenance & Support</option><option>Workflow Automation & Integrations</option><option>Digital Marketing & SEO</option><option>Social Media Management</option><option>Google Ads Management</option><option>Meta Ads Management</option><option>Email Marketing & Automation</option><option>Restaurant Menu Design & Digital Menu Management</option></optgroup>
<optgroup label="Platform & Marketplace Management"><option>Restaurant & Food Delivery Platform Management</option><option>DoorDash Management</option><option>Uber Eats Management</option><option>Grubhub Management</option><option>Online Marketplace Management</option><option>Amazon Seller Central Management</option><option>Walmart Marketplace Management</option><option>eBay Store Management</option><option>Shopify Store Management</option><option>WooCommerce Store Management</option><option>Grocery & On-Demand Platform Management</option><option>Reservations & Appointment Platform Management</option><option>Third-Party Delivery Menu & Listing Management</option></optgroup>
<optgroup label="Custom Business Solutions"><option>Custom Service Request</option><option>Multiple Services / Combined Requirements</option><option>Other / Not Listed</option></optgroup>
</select></label><label>Anything else we should know?<textarea rows="4" value={form.message} onChange={update("message")} placeholder="Tell us about your goals, challenges or project..." /></label><button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy ? "Sending enquiry…" : "Send enquiry"} <ArrowRight size={18}/></button>{submitError&&<p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}{submitted&&<p className="form-feedback" role="status">Thank you. Your enquiry has been received by Biz3X. Our team will review it and get back to you.</p>}<small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your enquiry.</small></form></div></section>
      </main>

      <footer className="footer"><div className="section-wrap"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><p>Practical business support and digital solutions for small businesses ready to move forward.</p></div><div className="footer-links"><div><b>Explore</b><a href="#services">Services</a><a href="#our-work">Our Work</a><a href="#custom-packages">Custom packages</a><a href="/case-studies">Case Studies</a><a href="#about">About Biz3X</a><a href="#insights">Insights</a></div><div><b>Get started</b><a href="#contact">Contact us</a><a href="#contact">Request a quote</a><a href="#contact">Book a consultation</a></div><div><b>Information</b><a href="#terms">Terms of service</a><a href="#privacy">Privacy policy</a><button className="footer-auth-link" type="button" onClick={() => setAuthMode("login")}>Log in <ArrowUpRight size={14} /></button></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Made for businesses moving forward <i>✳</i></span><a href="#home">Back to top ↑</a></div></div></footer>
      {authMode && <AuthModal mode={authMode} recoveryAuthorized={recoveryAuthorized} onClose={() => setAuthMode(null)} />}
    </div>
  );
}

export default App;
