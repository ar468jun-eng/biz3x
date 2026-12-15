import React, { useEffect } from "react";
import { ArrowRight, Mail } from "lucide-react";
import ServicesFan from "./ServicesFan.jsx";
import useReveal from "./useReveal.js";

const areas = [
  ["Back-office support", "Invoices, product data, inbox, vendor follow-ups and reports, handled carefully so you get your evenings back."],
  ["Digital marketing", "Social media, Google Business Profile and local search, so nearby customers can find you and choose you."],
  ["Websites & software", "Websites built around how your business works, from a one-page site to an online store."],
  ["E-commerce & platforms", "Your products, menus and listings kept accurate across online stores, marketplaces and delivery apps."],
];

const steps = [
  ["Step one", "Tell us what you need", "Share your goals, workload and timeline on a free call. We learn how your business runs and where your time goes."],
  ["Step two", "Get a clear proposal", "Deliverables, pricing and terms in writing. Approve it and pay securely through a custom payment link."],
  ["Step three", "We get to work", "Onboarding, delivery against the agreed scope, and regular check-ins as your needs change."],
];

const industries = [
  ["Restaurants & cafés", "/industries/restaurants"],
  ["Liquor & wine stores", "/industries/liquor-stores"],
  ["Convenience stores", null],
  ["Grocery", null],
  ["Salons", null],
];

const work = [
  ["Knoxville, Tennessee", "Meg's Wine & Spirits", "Remote back-office support and social media management for a retail store."],
  ["Website development", "Vasati Group", "A business website designed, built and run by Biz3X."],
  ["Product design", "Business & Wages", "A digital product for business and workforce management."],
];

const values = [
  ["Reliable by design", "Clear scope and prices agreed before any work starts."],
  ["Open by nature", "Honest updates, and we tell you when something isn't a fit."],
  ["Connected thinking", "Your operations and your online presence handled together."],
];

export default function RedesignHome({ contactForm }) {
  useReveal();

  // Links such as /#services arrive before React has drawn the page: scroll once it has.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || id === "contact") return undefined;
    const frame = window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="rd">
      <section className="rd-hero" id="home">
        <div className="rd-wrap">
          <p className="rd-lab">Business operations &amp; digital growth partner</p>
          <h1>
            <span className="rd-ln"><span>More than an agency.</span></span>
            <span className="rd-ln"><span className="rd-teal">A partner in your business growth.</span></span>
          </h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-rv">
              We take time to understand your business, your challenges and your goals, then give you the right support to move forward: website design and development, digital marketing, online store management and back-office support, under one roof.
              <b>You focus on running your business. We'll help you manage, strengthen and grow it.</b>
            </p>
            <div className="rd-ctas rd-rv">
              <a className="rd-btn" href="#contact">Schedule a consultation <ArrowRight size={18} /></a>
              <a className="rd-ul rd-light" href="#services">See what we do</a>
            </div>
          </div>
        </div>
      </section>
      <div className="rd-strip"><div className="rd-wrap"><span>Remote support for small businesses in the US &amp; UK</span><span>Websites</span><span>Marketing</span><span>Online stores</span><span>Back office</span></div></div>

      <section className="rd-sec" id="services">
        <div className="rd-wrap">
          <h2 className="rd-rv">Beyond marketing. Real support for real business needs.</h2>
          <p className="rd-lede rd-rv">Most agencies stop at marketing. We look at the whole picture: the work behind the scenes, how customers find you, the website they land on and the online stores and platforms you sell through. Pick the support you need today and add more as your business grows.</p>
          <ServicesFan />
          <div className="rd-areas">
            {areas.map(([title, text]) => <div className="rd-rv" key={title}><h4>{title}</h4><p>{text}</p></div>)}
          </div>
          <p className="rd-fine">Accounting administration is limited to structured record entry and organisation. It is not licensed public accounting, statutory auditing, legal advice or tax advisory work.</p>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="how">
        <div className="rd-wrap">
          <h2 className="rd-rv">We understand your business. We help you move it forward.</h2>
          <p className="rd-lede rd-rv">Every engagement starts with listening. We agree the scope and price with you before any work begins.</p>
          <div className="rd-steps">
            {steps.map(([n, title, text]) => <div className="rd-step rd-rv rd-lift" key={title}><span>{n}</span><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-dark" id="bundle">
        <div className="rd-wrap">
          <h2 className="rd-rv">One partner for your business operations, digital presence and growth.</h2>
          <p className="rd-lede rd-rv">Choose a monthly package, or tell us what you need and we'll build a custom plan. We work with independent businesses such as:</p>
          <div className="rd-chips rd-rv">
            {industries.map(([name, href]) => href ? <a key={name} href={href}>{name}</a> : <span key={name}>{name}</span>)}
          </div>
          <a className="rd-btn rd-rv" href="#contact">Get a custom plan</a>
        </div>
      </section>

      <section className="rd-sec" id="our-work">
        <div className="rd-wrap">
          <h2 className="rd-rv">Real businesses. Practical help.</h2>
          <div className="rd-works">
            {work.map(([tag, name, text]) => <div className="rd-wk rd-rv rd-lift" key={name}><small>{tag}</small><h3>{name}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-soft" id="about">
        <div className="rd-wrap rd-ab">
          <div>
            <h2 className="rd-rv">Practical help from people who listen first.</h2>
            <p className="rd-lede rd-rv">Running a small business means wearing every hat. Biz3X works remotely with small businesses in the US and the UK to take some of that weight off: your website, your marketing, your online stores and listings, and the admin behind the scenes. One partner who knows your business, instead of several providers who each see one piece of it.</p>
            <p className="rd-rv" style={{ marginTop: 22 }}><a className="rd-ul rd-tealtx" href="/about/">Read more about Biz3X →</a></p>
          </div>
          <div className="rd-vals">
            {values.map(([title, text]) => <div className="rd-rv" key={title}><b>{title}</b><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="rd-sec rd-contact" id="contact">
        <div className="rd-wrap rd-ct">
          <div>
            <h2 className="rd-rv">Tell us what takes up your time.</h2>
            <p className="rd-lede rd-rv">We'll listen, learn how your business works and suggest a practical next step. The first consultation is free.</p>
            <p className="rd-rv rd-mail"><Mail size={18} /> <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a></p>
            <p className="rd-rv rd-muted">Remote, working with businesses in the US and UK.</p>
          </div>
          <div className="rd-formwrap rd-rv">{contactForm}</div>
        </div>
      </section>
    </div>
  );
}
