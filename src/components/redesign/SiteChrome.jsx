import React, { useState } from "react";
import { Menu, X, Linkedin } from "lucide-react";
import { socialIconPaths, socialIconColors } from "./socialIcons.js";
import SiteEffects from "./SiteEffects.jsx";

// One header and one footer for every public page, so the whole site looks like one company.
// contactHref points "Schedule a consultation" at the form on the current page.
export function SiteHeader({ currentPath = "/", contactHref = "#contact", onLogin }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const links = [
    ["Services", "/#services", false],
    ["Website offers", "https://web.biz3xglobal.com/", false],
    ["Pricing", "/pricing", currentPath === "/pricing"],
    ["How we work", "/#how", false],
    ["Insights", "/insights", currentPath.startsWith("/insights")],
    ["About", "/about/", currentPath === "/about"],
  ];
  return (
    <header className={open ? "rd-head rd-open" : "rd-head"}>
      <div className="rd-wrap">
        <a href="/" onClick={close} aria-label="Biz3X home" className="rd-logo"><img src="/biz3x-logo-600.png" alt="Biz3X" width="138" height="48" /></a>
        <div className="rd-right">
          <nav className="rd-links" id="rd-links" aria-label="Main">
            {links.map(([label, href, current]) => <a key={label} className="rd-ul" href={href} onClick={close} aria-current={current ? "page" : undefined}>{label}</a>)}
            {onLogin && <button className="rd-login rd-ul" type="button" onClick={() => { close(); onLogin(); }}>Log in</button>}
            <a className="rd-btn" href={contactHref} onClick={close}>Book a free consultation</a>
          </nav>
          <a className="rd-btn rd-cta" href={contactHref} onClick={close}>Book a free consultation</a>
          <button className="rd-menu" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="rd-links">{open ? <X size={18} /> : <Menu size={18} />}Menu</button>
        </div>
      </div>
    </header>
  );
}

// Official Biz3X social profiles (also listed as sameAs in index.html's Organization data).
export const socialProfiles = [
  ["LinkedIn", "https://www.linkedin.com/company/biz3x/"],
  ["X", "https://x.com/Biz3Xofficial"],
  ["Instagram", "https://www.instagram.com/biz3xofficial/"],
  ["Facebook", "https://www.facebook.com/biz3xofficial/"],
  ["Threads", "https://www.threads.com/@biz3xofficial"],
  ["Pinterest", "https://in.pinterest.com/biz3xofficial/"],
  ["Reddit", "https://www.reddit.com/user/biz3xofficial/"],
];

export function SiteFooter({ contactHref = "/#contact", onLogin, showAdmin = false, hideDisclaimer = false }) {
  return (
    <footer className="rd-foot"><div className="rd-wrap">
      <div className="rd-foot-main">
        <div className="rd-foot-brand"><span className="rd-logo-badge"><img src="/biz3x-logo-600.png" alt="Biz3X" width="138" height="48" /></span><strong>SIMPLIFY. STRENGTHEN. SCALE.</strong><p>Your business operations and digital growth partner, working remotely with small businesses in the US and UK.</p></div>
        <div className="rd-foot-links">
          <div><b>Explore</b><a href="/#services">Services</a><a href="/pricing">Pricing</a><a href="/web-development">Website design</a><a href="/web-design-2027">Web design trends 2027</a><a href="/services/virtual-assistant-back-office-support">Virtual assistant services</a><a href="https://web.biz3xglobal.com/">Website offers &amp; demos</a><a href="/#our-work">Our work</a><a href="/insights">Insights &amp; Blog</a><a href="/about/">About Biz3X</a><a href="/faqs">FAQs</a></div>
          <div><b>Get started</b><a href={contactHref}>Book a free consultation</a><a href={contactHref}>Request a quote</a><a href="/get-started">Create account</a>{onLogin && <button type="button" onClick={onLogin}>Log in</button>}</div>
          <div><b>Information</b><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/refund-policy">Refund policy</a><a href="/unsubscribe">Unsubscribe</a>{showAdmin && <a href="/insights/manage">Manage Insights</a>}</div>
        </div>
      </div>
      <nav className="rd-foot-social" aria-label="Biz3X on social media"><b>Follow Biz3X</b>{socialProfiles.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer me" aria-label={`Biz3X on ${name}`} title={name}><i className="rd-soc-ic" style={{ color: socialIconColors[name] }}>{socialIconPaths[name] ? <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={socialIconPaths[name]} /></svg> : <Linkedin size={16} strokeWidth={2.4} aria-hidden="true" />}</i><span>{name}</span></a>)}</nav>
      <div className="rd-foot-bottom"><span>© 2027 Biz3X. All rights reserved.</span>{!hideDisclaimer && <span>Accounting administration is limited to structured record entry and organisation. It is not licensed accounting, auditing, legal or tax advice.</span>}</div>
    </div></footer>
  );
}

// Wraps any page in the shared header and footer.
export default function SiteChrome({ children, currentPath, contactHref, onLogin, showAdmin }) {
  return (
    <div className="site-shell rd-shell">
      <SiteEffects path={currentPath} />
      <SiteHeader currentPath={currentPath} contactHref={contactHref} onLogin={onLogin} />
      {children}
      <SiteFooter contactHref={contactHref?.startsWith("#") ? contactHref : "/#contact"} onLogin={onLogin} showAdmin={showAdmin} />
    </div>
  );
}
