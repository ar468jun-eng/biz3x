import React from "react";
import { ArrowRight, Bot, ChartNoAxesCombined, Search, ShieldCheck, Sparkles, Target, Workflow } from "lucide-react";

const offers = [
  { icon: Search, title: "AI visibility audits", text: "Test how your brand appears across selected AI answer engines for the questions your customers are asking." },
  { icon: Target, title: "Prompt & competitor tracking", text: "Build a relevant prompt set, monitor brand and competitor mentions, and identify gaps in the answers." },
  { icon: ChartNoAxesCombined, title: "GEO & content optimisation", text: "Improve page structure, useful content, internal links and entity clarity to make your information easier to understand." },
  { icon: ShieldCheck, title: "Schema & trust foundations", text: "Review structured data, business details, authorship and source consistency; implement valid schema where appropriate." },
  { icon: Workflow, title: "AI integrations & automation", text: "Connect approved data sources and build reporting or workflow automations using available APIs and integrations." },
  { icon: Bot, title: "Ongoing AI search intelligence", text: "Receive periodic visibility checks, competitor observations and prioritised recommendations." },
];

const engines = ["ChatGPT", "Google AI experiences", "Gemini", "Claude", "Perplexity"];

export default function AIDiscoveryPage({ contactForm }) {
  return (
    <main className="rd">
      <section className="rd-hero">
        <div className="rd-wrap">
          <p className="rd-lab">BIZ3X AI DISCOVERY · AI SEARCH VISIBILITY & GEO</p>
          <h1><span className="rd-ln"><span>Your customers are asking AI.</span></span><span className="rd-ln"><span className="rd-teal">Is your business being discovered?</span></span></h1>
          <div className="rd-hero-row">
            <p className="rd-hero-copy rd-panel">Understand how your business appears across AI-powered search and answer experiences. Biz3X helps you assess brand visibility, compare competitors and improve the quality, structure and discoverability of your online information.</p>
            <div className="rd-ctas"><a className="rd-btn" href="#ai-discovery-enquiry">Get an AI visibility audit <ArrowRight size={18}/></a><a className="rd-ul rd-light" href="#ai-services">Explore the service</a></div>
          </div>
          <p className="rd-fine" style={{marginTop:24}}>A specialist service by Biz3X · Be visible. Be discovered.</p>
        </div>
      </section>
      <section className="rd-strip"><div className="rd-wrap">{engines.map((name)=><span key={name}>{name}</span>)}</div></section>
      <section className="rd-sec" id="ai-services"><div className="rd-wrap">
        <div className="rd-headcard"><h2>AI discovery is becoming part of the customer journey.</h2><p className="rd-lede">People increasingly use AI tools to research businesses, compare options and find answers. We help you understand what these systems can find about your business and where your online presence can be strengthened.</p></div>
        <div className="rd-needs">{offers.map(({icon:Icon,title,text})=><article className="rd-need" key={title}><Icon size={24}/><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <section className="rd-sec rd-soft"><div className="rd-wrap">
        <div className="rd-headcard"><h2>From visibility checks to practical improvements.</h2><p className="rd-lede">We start with an audit, agree the scope and prioritise work based on what the evidence shows.</p></div>
        <div className="rd-steps">
          <div className="rd-step"><span>01</span><h3>Measure</h3><p>Define relevant customer prompts and review brand mentions, citations and competitor presence across selected AI platforms.</p></div>
          <div className="rd-step"><span>02</span><h3>Diagnose</h3><p>Review website content, technical accessibility, structured data and consistency of important business information.</p></div>
          <div className="rd-step"><span>03</span><h3>Improve & review</h3><p>Deliver prioritised recommendations or approved implementation, then repeat checks to observe changes over time.</p></div>
        </div>
      </div></section>
      <section className="rd-sec"><div className="rd-wrap">
        <div className="rd-headcard"><h2>Built on evidence, not ranking promises.</h2><p className="rd-lede">AI responses can vary by platform, location, prompt and time. We report the prompts and methods used, distinguish observed results from recommendations, and never guarantee that an AI platform will mention or recommend a business.</p></div>
      </div></section>
      <section className="rd-sec rd-dark" id="ai-discovery-enquiry"><div className="rd-wrap">
        <div className="rd-headcard"><h2>Find out how AI sees your business.</h2><p className="rd-lede">Tell us your website, business category and the markets you serve. We will review your requirements and respond with a suitable audit scope.</p></div>
        {contactForm}
      </div></section>
    </main>
  );
}
