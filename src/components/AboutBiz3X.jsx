import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe2, Mail, Clock3, Layers3, ShieldCheck, Target, Workflow, Code2, Megaphone, Headphones, ClipboardList } from "lucide-react";
import ConsultationSection from "./redesign/ConsultationSection.jsx";

const pillars = [
  { icon: ClipboardList, title: "Business operations support", text: "Remote administrative and back-office assistance, invoice and document organization, product data, reporting and day-to-day workflows." },
  { icon: Megaphone, title: "Digital marketing & visibility", text: "SEO, local search, social media, content planning and paid campaign support shaped around agreed business goals." },
  { icon: Code2, title: "Websites & digital solutions", text: "Business websites, e-commerce experiences, web applications, dashboards, maintenance and practical workflow automation." },
  { icon: Headphones, title: "E-commerce & platform operations", text: "Product catalogue updates, order workflows and approved listing management across relevant online platforms." }
];

const steps = [
  ["01", "Understand", "We learn about your business, current processes, priorities and the support you are looking for."],
  ["02", "Define", "We agree the scope, deliverables, responsibilities, access requirements, timelines and quotation before work begins."],
  ["03", "Deliver", "We carry out the approved work, keep communication open and share progress against the agreed plan."],
  ["04", "Review", "We review outcomes and discuss practical next steps or changes to the scope when your needs evolve."]
];

export default function AboutBiz3X({ contactForm }) {
  return (
    <div className="about-page">
      <style>{`
        .about-page{--ap-ink:#20251f;--ap-muted:#687066;--ap-paper:#f7f7f1;--ap-accent:#c8f169;--ap-violet:#7159d9;background:var(--ap-paper);color:var(--ap-ink);min-height:100vh;font-family:inherit}
        .about-page *{box-sizing:border-box}.about-wrap{width:min(1200px,calc(100% - 48px));margin:auto}
        .about-topbar{height:78px;border-bottom:1px solid #e2e5db;display:flex;align-items:center;justify-content:space-between}
        .about-brand{display:flex;align-items:center;gap:11px;font-weight:800;font-size:21px;letter-spacing:-.04em}.about-brand-mark{display:grid;place-items:center;width:39px;height:39px;border-radius:50%;background:var(--ap-ink);color:white;font-weight:800}.about-brand-mark span{color:var(--ap-accent)}
        .about-top-links{display:flex;gap:25px;align-items:center;font-size:12px;font-weight:700}.about-top-links a:hover{color:var(--ap-violet)}
        .about-back{display:inline-flex;align-items:center;gap:8px;color:#5d6658}
        .about-contact-pill{padding:12px 17px;background:var(--ap-accent);color:var(--ap-ink)}
        .about-hero{padding:100px 0 90px;display:grid;grid-template-columns:1.2fr .8fr;gap:60px;align-items:center}
        .about-kicker{font-size:10px;letter-spacing:.19em;font-weight:800;color:#6e7769;display:flex;align-items:center;gap:10px}.about-kicker:before{content:"";width:25px;height:2px;background:var(--ap-violet)}
        .about-hero h1{font-size:clamp(48px,6.7vw,82px);line-height:.99;letter-spacing:-.075em;font-weight:650;margin:25px 0}.about-hero h1 span{color:var(--ap-violet)}
        .about-hero-copy{max-width:660px;color:var(--ap-muted);font-size:16px;line-height:1.9}
        .about-hero-actions{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:28px}
        .about-btn{display:inline-flex;align-items:center;gap:11px;padding:16px 20px;background:var(--ap-accent);font-size:12px;font-weight:800}
        .about-btn.secondary{background:transparent;border:1px solid #bfc5b8}
        .about-hero-art{min-height:370px;background:#e9eddf;position:relative;display:flex;align-items:flex-end;padding:28px;overflow:hidden}
        .about-hero-art:before{content:"3X";position:absolute;right:-12px;top:-60px;font-size:240px;line-height:1;font-weight:850;letter-spacing:-.12em;color:#d9dfce}
        .about-art-card{position:relative;background:var(--ap-ink);color:white;padding:25px;max-width:280px;box-shadow:14px 14px 0 var(--ap-accent)}
        .about-art-card small{color:var(--ap-accent);font-size:9px;letter-spacing:.16em;font-weight:800}.about-art-card strong{display:block;font-size:26px;line-height:1.15;margin:12px 0}.about-art-card p{color:#c8d0c1;font-size:12px;line-height:1.7;margin:0}
        .about-facts{background:var(--ap-ink);color:white;padding:25px 0}.about-facts-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.about-fact{display:flex;align-items:center;gap:14px;padding:8px 15px;border-right:1px solid #ffffff25}.about-fact:last-child{border:0}.about-fact svg{color:var(--ap-accent);width:22px;height:22px;flex:none}.about-fact b,.about-fact small{display:block}.about-fact b{font-size:13px}.about-fact small{font-size:11px;color:#c1c8bb;margin-top:4px}
        .about-section{padding:95px 0}.about-section-heading{max-width:730px;margin-bottom:42px}.about-section-heading h2{font-size:clamp(35px,4.6vw,55px);line-height:1.06;letter-spacing:-.06em;margin:17px 0}.about-section-heading h2 span{color:var(--ap-violet)}.about-section-heading p{color:var(--ap-muted);font-size:14px;line-height:1.85}
        .about-pillar-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.about-pillar{padding:27px;background:#fff;border:1px solid #e5e8de;min-height:190px}.about-pillar-icon{width:42px;height:42px;display:grid;place-items:center;background:#eff1e8;color:var(--ap-violet);margin-bottom:20px}.about-pillar h3{font-size:19px;letter-spacing:-.03em;margin:0 0 9px}.about-pillar p{font-size:13px;line-height:1.8;color:var(--ap-muted);margin:0}
        .about-approach{background:#e9eddf;padding:90px 0}.about-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin-top:38px}.about-step{padding:23px;background:#f7f7f1;min-height:190px}.about-step>span{font-size:11px;font-weight:800;color:var(--ap-violet)}.about-step h3{font-size:19px;margin:28px 0 9px}.about-step p{font-size:12px;line-height:1.8;color:var(--ap-muted);margin:0}
        .about-values{display:grid;grid-template-columns:1fr 1fr;gap:55px;align-items:start}.about-values h2{font-size:clamp(34px,4.2vw,50px);letter-spacing:-.06em;line-height:1.08;margin:16px 0}.about-values h2 span{color:var(--ap-violet)}.about-values>div>p{color:var(--ap-muted);font-size:14px;line-height:1.9}
        .about-value-list{display:grid;gap:17px}.about-value{display:flex;gap:14px;padding-bottom:17px;border-bottom:1px solid #dfe2d8}.about-value svg{color:var(--ap-violet);flex:none;width:22px}.about-value b{font-size:14px}.about-value p{margin:5px 0 0;color:var(--ap-muted);font-size:12px;line-height:1.7}
        .about-cta{background:var(--ap-ink);color:white;padding:55px;display:flex;justify-content:space-between;align-items:center;gap:30px}.about-cta h2{font-size:clamp(30px,4vw,46px);letter-spacing:-.06em;line-height:1.08;margin:12px 0}.about-cta p{color:#c1c8bb;font-size:13px;line-height:1.7;max-width:580px;margin:0}.about-cta .about-kicker{color:#c8d0c1}.about-cta .about-btn{white-space:nowrap;flex:none}
        .about-footer{padding:28px 0;color:#6c7467;font-size:11px}.about-footer-inner{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}.about-footer a{text-decoration:underline;text-underline-offset:3px}
        @media(max-width:760px){.about-wrap{width:calc(100% - 38px)}.about-topbar{height:70px}.about-top-links a:not(.about-contact-pill){display:none}.about-hero{grid-template-columns:1fr;padding:65px 0;gap:35px}.about-hero-art{min-height:270px}.about-hero h1{font-size:clamp(47px,13vw,68px)}.about-facts-grid{grid-template-columns:1fr;gap:10px}.about-fact{border-right:0;border-bottom:1px solid #ffffff25;padding:10px 0}.about-fact:last-child{border:0}.about-section{padding:65px 0}.about-pillar-grid,.about-values{grid-template-columns:1fr;gap:15px}.about-steps{grid-template-columns:1fr 1fr}.about-step{min-height:170px;padding:18px}.about-step h3{margin-top:20px}.about-cta{padding:30px 23px;align-items:flex-start;flex-direction:column}.about-cta .about-btn{white-space:normal}}
        @media(max-width:430px){.about-steps{grid-template-columns:1fr}.about-hero-actions{align-items:stretch;flex-direction:column}.about-btn{justify-content:center}}
      `}</style>

      <header className="about-wrap about-topbar">
        <a className="about-brand" href="/" aria-label="Biz3X home"><span className="about-brand-mark">B<span>3</span>X</span>Biz3X</a>
        <nav className="about-top-links" aria-label="About page navigation">
          <a href="/#services">Services</a><a href="/#our-work">Our Work</a><a href="/faqs">FAQs</a>
          <a className="about-contact-pill" href="#contact">Schedule a consultation <ArrowUpRight size={14}/></a>
        </nav>
      </header>

      <main>
        <section className="about-wrap about-hero">
          <div>
            <div className="about-kicker">GET TO KNOW BIZ3X</div>
            <h1>Your business.<br/><span>Our support.</span><br/>Shared growth.</h1>
            <p className="about-hero-copy">Your Business Operations &amp; Digital Growth Partner. We understand that running a business involves much more than marketing. Behind every customer interaction are daily responsibilities, repetitive processes and operational challenges. Biz3X brings business support, digital expertise and technology together to help simplify time-consuming work, ease everyday pressure and support the way your business operates.</p>
            <div className="about-hero-actions"><a className="about-btn" href="mailto:biz3xofficial@gmail.com">Talk to Biz3X <ArrowRight size={16}/></a><a className="about-btn secondary" href="/#services">Explore our services <ArrowUpRight size={15}/></a></div>
          </div>
          <div className="about-hero-art"><div className="about-art-card"><small>OUR PURPOSE</small><strong>Simplify. Strengthen. Scale.</strong><p>More than digital services. A partner who understands business.</p></div></div>
        </section>

        <section className="about-facts">
          <div className="about-wrap about-facts-grid">
            <div className="about-fact"><Globe2/><span><b>Service location</b><small>Remote services · Worldwide</small></span></div>
            <div className="about-fact"><Clock3/><span><b>Online availability</b><small>Open 24 hours · 7 days a week</small></span></div>
            <div className="about-fact"><Mail/><span><b>Email</b><small>biz3xofficial@gmail.com</small></span></div>
          </div>
        </section>

        <section className="about-wrap about-section">
          <div className="about-section-heading"><div className="about-kicker">OUR PHILOSOPHY</div><h2>More than digital services. <span>We understand business.</span></h2><p>We believe business owners should not have to carry every responsibility alone. We listen to how your business works, understand its real-life hurdles and identify where practical support, smarter processes and digital solutions can reduce time-consuming work and unnecessary stress. We work alongside you as a dependable partner—not as a replacement for your team or your decisions.</p></div>
          <div className="about-pillar-grid">{pillars.map(({icon:Icon,title,text})=><article className="about-pillar" key={title}><div className="about-pillar-icon"><Icon size={20}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
        </section>

        <section className="about-approach">
          <div className="about-wrap">
            <div className="about-section-heading"><div className="about-kicker">HOW WE WORK</div><h2>A clear process. <span>From first conversation to delivery.</span></h2><p>We aim to make the working relationship straightforward, with expectations agreed before a project or recurring service starts.</p></div>
            <div className="about-steps">{steps.map(([number,title,text])=><article className="about-step" key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
          </div>
        </section>

        <section className="about-wrap about-section about-values">
          <div><div className="about-kicker">WHAT CLIENTS CAN EXPECT</div><h2>Practical work.<br/><span>Clear commitments.</span></h2><p>Every engagement is defined around the client's requirements. We don't promise overnight transformations or guaranteed search rankings. We focus on agreed work, responsible execution and honest communication.</p></div>
          <div className="about-value-list">
            <div className="about-value"><ShieldCheck/><div><b>Responsible access</b><p>We use client accounts and business information only with the access and permissions authorised for the agreed work.</p></div></div>
            <div className="about-value"><Target/><div><b>Defined scope</b><p>Services, deliverables, responsibilities, timelines and third-party costs are clarified before work begins.</p></div></div>
            <div className="about-value"><Layers3/><div><b>Connected thinking</b><p>Operational processes and digital customer experiences are considered together where it helps the business.</p></div></div>
            <div className="about-value"><Workflow/><div><b>Collaborative delivery</b><p>Client approvals remain in place for important business decisions, account changes and campaign spending.</p></div></div>
          </div>
        </section>

        <section className="about-wrap about-cta">
          <div><div className="about-kicker">LET'S START A CONVERSATION</div><h2>Tell us what your business needs.</h2><p>Write to us with your goals or challenges. We'll review your enquiry and discuss whether our services are a suitable fit.</p></div>
          <a className="about-btn" href="#contact">Schedule a consultation <ArrowUpRight size={16}/></a>
        </section>
      </main>
      <ConsultationSection form={contactForm} />

      <footer className="about-wrap about-footer"><div className="about-footer-inner"><span>© {new Date().getFullYear()} Biz3X. Business Growth. Simplified.</span><span>Remote services · Worldwide · Online enquiries 24/7</span><a href="/">Back to homepage</a></div></footer>
    </div>
  );
}
