import React, { useEffect, useState } from "react";
import AuthModal from "./components/AuthModal.jsx";
import ClientDashboard from "./components/ClientDashboard.jsx";
import { supabase } from "./lib/supabase";
import { buildEnquiryPayload, validateEnquiry } from "./lib/validation.js";
import {
  ArrowRight, ArrowUpRight, Menu, X, Check, Sparkles, Globe2,
  Code2, Megaphone, ShoppingBag, ClipboardList, BarChart3,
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
  const [faqOpen, setFaqOpen] = useState(0);
  const [form, setForm] = useState({ name: "", business: "", email: "", phone: "", service: "Not sure yet", message: "", website: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [authMode, setAuthMode] = useState(null);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return undefined; }
    let active = true;

    const removeAuthParams = () => {
      const url = new URL(window.location.href);
      const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
      ["access_token", "refresh_token", "expires_in", "expires_at", "token_type", "provider_token", "provider_refresh_token", "error", "error_description", "code", "flow"].forEach((key) => {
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
      if (event === "PASSWORD_RECOVERY") setAuthMode("recovery");
      if (event === "SIGNED_OUT") {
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
        let sessionResult;

        // Support existing Supabase implicit-flow links as well as PKCE callbacks.
        if (accessToken && refreshToken) {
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
        if (url.searchParams.get("flow") === "recovery") setAuthMode("recovery");
        setSession(sessionResult?.data?.session ?? null);
      } catch (error) {
        if (!active) return;
        console.error("Biz3X authentication callback failed:", error);
        setProfileError(error?.message || "We couldn't complete sign-in. Please try again.");
        setSession(null);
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
  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setProfileError("We couldn't sign you out. Please try again.");
    else { setSession(null); setProfile(null); setAuthMode(null); }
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
        buildEnquiryPayload(form, currentSession?.user?.id ?? null)
      );
      if (error) throw error;
      setSubmitted(true);
      setForm({ name: "", business: "", email: "", phone: "", service: "Not sure yet", message: "", website: "" });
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

  if (session) {
    return (
      <>
        {profileLoading && <div className="biz-dashboard-loading"><div className="biz-dashboard-spinner" /><p>Loading your Biz3X workspace…</p></div>}
        {!profileLoading && profile && profile.account_status === "active" && <ClientDashboard profile={profile} user={session.user} onSignOut={signOut} />}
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
          {[["Services", "#services"], ["Industries", "#industries"], ["Our Work", "#work"], ["About", "#about"], ["Insights", "#insights"], ["Contact", "#contact"]].map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}
          <button className="nav-cta" type="button" onClick={() => { closeMenu(); setAuthMode("login"); }}>Client login <ArrowUpRight size={16} /></button><a className="nav-cta" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={16} /></a>
        </nav>
      </header>

      {profileError && <div role="alert" style={{maxWidth:1000,margin:"12px auto",padding:"14px 18px",border:"1px solid #e7a5a5",borderRadius:12,color:"#8b1e1e",background:"#fff5f5"}}><strong>Sign-in could not be completed.</strong> {profileError} Please click Client login and try again.</div>}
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
            <div className="service-grid">{services.slice(0,4).map((s) => <article className="service-card" key={s.number}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><a href="#contact" aria-label={`Ask about ${s.title}`}>Discuss this service <ArrowUpRight size={16} /></a></article>)}</div>
          </div>
          <div className="service-category digital-category"><div className="category-heading"><span className="category-icon cyan-icon"><Sparkles /></span><div><small>02 / THE NEXT STEP</small><h3>Digital Solutions</h3></div><p>Stronger online experiences.<br />Smarter ways to scale.</p></div>
            <div className="service-grid three-grid">{services.slice(4).map((s) => <article className="service-card" key={s.number}><div className="service-card-top"><span>{s.number}</span><s.icon size={22} strokeWidth={1.6} /></div><h4>{s.title}</h4><p>{s.text}</p><a href="#contact" aria-label={`Ask about ${s.title}`}>Discuss this service <ArrowUpRight size={16} /></a></article>)}</div>
          </div>
          <p className="service-note">Our support is tailored to your goals, priorities and agreed scope. Accounting administration is limited to structured record entry and organization; it is not licensed public accounting, statutory auditing, legal advice or tax advisory work.</p>
        </section>

        <section className="industries-section" id="industries"><div className="section-wrap"><div className="section-heading light-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> WHO WE HELP</div><h2>Built around the way<br /><span>your business works.</span></h2></div><p>Every industry has its own moving parts. We bring practical support that fits the day-to-day realities of your business.</p></div><div className="industry-grid">{industries.map(([name, desc], i) => <a href="#contact" className="industry-card" key={name}><span className="industry-index">0{i+1}</span><h3>{name}</h3><p>{desc}</p><span className="industry-link">Explore support <ArrowUpRight size={16} /></span></a>)}</div><p className="industry-disclaimer">Industry examples describe the types of operational support we offer. They do not imply regulatory licensing, government endorsement or legal compliance representation in regulated sectors.</p></div></section>

        <section className="section section-wrap work-section" id="work">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> SELECTED PROJECTS & SOLUTIONS</div><h2>Ideas turned into<br /><span>real-world experiences.</span></h2></div>
            <p>From business websites to purpose-built applications, we bring practical ideas to life with thoughtful design and dependable execution.</p>
          </div>
          <div className="work-grid">
            <article className="work-card work-vasati">
              <div className="work-art"><div className="work-browser"><span /><span /><span /><div className="work-art-title">VASATI<br/><b>GROUP</b></div><small>Spaces shaped around you</small></div><span className="work-art-tag">WEBSITE EXPERIENCE</span></div>
              <div className="work-card-copy"><div className="work-meta"><span>WEBSITE DEVELOPMENT</span><span>01 / 03</span></div><h3>Vasati Group</h3><p>Website developed and operated by Biz3X, bringing the group's digital presence together in a clear, considered experience.</p><div className="work-foot"><span>Development · Website operations</span><a href="https://www.vasatigroup.in/" target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={16}/></a></div></div>
            </article>
            <article className="work-card work-wages">
              <div className="work-art"><div className="wages-window"><div className="wages-sidebar"><i/><i/><i/><i/></div><div className="wages-content"><small>BUSINESS OVERVIEW</small><b>Business & Wages</b><div className="wages-stats"><i/><i/><i/></div><div className="wages-chart"/></div></div><span className="work-art-tag">BUSINESS APPLICATION</span></div>
              <div className="work-card-copy"><div className="work-meta"><span>APPLICATION DESIGN</span><span>02 / 03</span></div><h3>Business & Wages</h3><p>A business management application designed by Biz3X, with a focus on bringing workforce and business workflows into one digital experience.</p><div className="work-foot"><span>Product design · Application experience</span><a href="https://business-wages.ai.studio/#/landing" target="_blank" rel="noreferrer">Explore application <ArrowUpRight size={16}/></a></div></div>
            </article>
            <article className="work-card work-retail">
              <div className="work-art"><div className="retail-panel"><div className="retail-mark">M</div><b>RETAIL<br/>OPERATIONS</b><small>PRODUCTS · PEOPLE · PERFORMANCE</small></div><span className="work-art-tag">INDUSTRY SOLUTION</span></div>
              <div className="work-card-copy"><div className="work-meta"><span>RETAIL OPERATIONS</span><span>03 / 03</span></div><h3>Meg’s Wine & Spirits</h3><p>A retail-sector solutions showcase exploring how digital presence, product administration and back-office support can work together.</p><div className="work-foot"><span>Industry concept · Retail support</span><a href="#contact">Discuss a similar solution <ArrowUpRight size={16}/></a></div></div>
            </article>
          </div>
          <p className="work-note">Project descriptions reflect the scope identified for each example. The Meg’s Wine & Spirits panel is an industry solutions showcase, not a claim of a completed client engagement.</p>
        </section>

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

        <section className="contact-section" id="contact"><div className="section-wrap contact-layout"><div className="contact-copy"><div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT STEP STARTS HERE</div><h2>Ready to grow<br /><span>your business?</span></h2><p>Let's simplify your operations, strengthen your digital presence and help your business move forward.</p><div className="contact-points"><div><Mail/><span><b>Tell us what you need</b><small>Share a little about your goals and priorities.</small></span></div><div><CalendarDays/><span><b>Let's find a way forward</b><small>We'll review your enquiry and discuss the next step.</small></span></div><div><MessageCircle/><span><b>A real conversation</b><small>Clear communication, from the first hello.</small></span></div></div></div><form className="contact-form" onSubmit={submitEnquiry} noValidate><div className="form-heading"><span>LET'S START A CONVERSATION</span><small>Tell us a little about your business.</small></div><label aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={update("website")} /></label><div className="form-row"><label>Your name<input required value={form.name} onChange={update("name")} placeholder="Name" /></label><label>Business name<input value={form.business} onChange={update("business")} placeholder="Business name" /></label></div><div className="form-row"><label>Email address<input required type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" /></label><label>Phone number<input value={form.phone} onChange={update("phone")} placeholder="Include country code" /></label></div><label>What can we help with?<select value={form.service} onChange={update("service")}><option>Not sure yet</option><option>Remote Business Support</option><option>Invoice Processing & Accounts Administration</option><option>Inventory & Product Management</option><option>Virtual Assistant & Back-Office Support</option><option>Data Management & Reporting</option><option>Website & Software Solutions</option><option>Digital Marketing & SEO</option><option>E-Commerce & Order Processing Support</option></select></label><label>Anything else we should know?<textarea rows="4" value={form.message} onChange={update("message")} placeholder="Tell us about your goals, challenges or project..." /></label><button className="button button-primary form-submit" type="submit" disabled={submitBusy}>{submitBusy ? "Sending enquiry…" : "Send enquiry"} <ArrowRight size={18}/></button>{submitError&&<p className="form-feedback form-feedback-error" role="alert">{submitError}</p>}{submitted&&<p className="form-feedback" role="status">Thank you. Your enquiry has been received by Biz3X. Our team will review it and get back to you.</p>}<small className="form-privacy">By submitting, you agree that Biz3X may use these details to respond to your enquiry.</small></form></div></section>
      </main>

      <footer className="footer"><div className="section-wrap"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><p>Practical business support and digital solutions for small businesses ready to move forward.</p></div><div className="footer-links"><div><b>Explore</b><a href="#services">Services</a><a href="#industries">Industries</a><a href="#about">About Biz3X</a><a href="#insights">Insights</a></div><div><b>Get started</b><a href="#contact">Contact us</a><a href="#contact">Request a quote</a><a href="#contact">Book a consultation</a></div><div><b>Information</b><a href="#terms">Terms of service</a><a href="#privacy">Privacy policy</a><button className="footer-auth-link" type="button" onClick={() => setAuthMode("login")}>Client login <ArrowUpRight size={14} /></button></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Made for businesses moving forward <i>✳</i></span><a href="#home">Back to top ↑</a></div></div></footer>
      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} />}
      <a className="whatsapp-float" href="https://wa.me/918977944703?text=Hello%20Biz3X%20Team%2C%20I%27m%20interested%20in%20your%20services.%20I%27d%20like%20to%20know%20more." target="_blank" rel="noreferrer" aria-label="Chat with Biz3X on WhatsApp"><MessageCircle size={23}/></a>
    </div>
  );
}

export default App;
