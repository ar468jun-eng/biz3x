import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ShieldCheck, ClipboardList, Sparkles, Globe2, FileText, CreditCard, MessageCircle, Menu, X } from "lucide-react";
import AuthModal from "./AuthModal.jsx";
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
          <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="fv-login" onClick={startLogin}>Log in</button>
          <button className="fv-nav-cta" onClick={startRegistration}>Create account <ArrowUpRight size={16}/></button>
        </nav>
        <button className="fv-menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      <section className="fv-hero">
        <div className="fv-hero-copy">
          <div className="fv-eyebrow"><span/> A CLEARER WAY TO WORK WITH BIZ3X</div>
          <h1>Good business support starts with <em>one simple step.</em></h1>
          <p className="fv-lede">Create your Biz3X account to start a conversation, share what your business needs and keep your service journey organised in one place.</p>
          <div className="fv-actions">
            <button className="fv-primary" onClick={startRegistration}>Create your account <ArrowRight size={18}/></button>
            <a className="fv-secondary" href="/#services">Explore our services <ArrowUpRight size={16}/></a>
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
