import React, { useEffect } from "react";
import { ArrowRight, ArrowUpRight, Check, ClipboardList, Clock3, Utensils, Store, Smartphone, MessageSquareText, BarChart3, ShieldCheck, CalendarDays, Mail } from "lucide-react";
import CountrySearchSelect from "./CountrySearchSelect.jsx";

const ink = "#20251f";
const muted = "#687066";
const lime = "#c8f169";
const purple = "#7159d9";

export default function RestaurantOperations({ form, update, onSubmit, submitBusy, submitError, submitted }) {
  useEffect(() => {
    document.title = "Restaurant Digital Operations Support | Biz3X";
    const description = "Practical digital operations support for independent restaurants: delivery menu maintenance, online ordering coordination, website updates and customer enquiry administration.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = "https://biz3x.pages.dev/industries/restaurants";
  }, []);

  const jump = (type) => {
    update("service")({ target: { value: "Restaurant & Food Delivery Platform Management" } });
    update("requestType")({ target: { value: type } });
    document.getElementById("restaurant-enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tasks = [
    ["Delivery menu care", "Coordinate approved menu, price, modifier, availability and photo updates across the platforms you use.", Smartphone],
    ["Online ordering coordination", "Keep ordering links and key customer-facing details organized, and help route routine platform administration.", ClipboardList],
    ["Website & local presence", "Maintain approved hours, menus, service details, catering information and other important website content.", Store],
    ["Customer enquiry support", "Organize catering, private-event and general enquiries with clear records and timely follow-up workflows.", MessageSquareText],
    ["Promotions & content support", "Prepare and maintain approved digital promotions and social content that reflect your current offers.", Utensils],
    ["Simple operations reporting", "Bring together agreed activity and update records so your team has a clearer view of routine digital work.", BarChart3]
  ];

  return (
    <div className="site-shell" style={{background:"#f7f7f1",color:ink}}>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600;700&display=swap");
        .rest-page{font-family:"DM Sans",Arial,sans-serif}.rest-wrap{width:min(1220px,calc(100% - 48px));margin:auto}
        .rest-top{height:78px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e5dc}
        .rest-brand{display:flex;align-items:center;gap:12px;text-decoration:none;color:${ink};font-weight:800;font-size:22px}
        .rest-mark{display:grid;place-items:center;width:40px;height:40px;background:${ink};color:${lime};border-radius:50%;font-size:18px}
        .rest-top a:last-child{background:${lime};color:${ink};padding:13px 18px;text-decoration:none;font-size:12px;font-weight:800}
        .rest-hero{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.88fr);gap:54px;align-items:center;padding:86px 0 92px}.rest-hero>div:first-child{min-width:0;position:relative;z-index:2}.rest-photo{min-width:0;z-index:1}
        .rest-kicker{font-size:10px;letter-spacing:.18em;font-weight:800;color:${purple};text-transform:uppercase}
        .rest-hero h1{font-family:"Playfair Display",Georgia,serif!important;font-size:clamp(42px,4.2vw,58px)!important;line-height:1.12!important;letter-spacing:-.035em!important;font-weight:600!important;margin:22px 0!important;max-width:590px!important;overflow-wrap:normal;position:relative;z-index:2}.rest-heading h2,.rest-split h2,.rest-form-layout h2,.rest-visual-strip h3{font-family:"Playfair Display",Georgia,serif!important}
        .rest-hero h1 em{font-style:normal;color:${purple}}
        .rest-lede{font-size:17px;line-height:1.85;color:#555f53;max-width:570px}
        .rest-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
        .rest-btn{display:inline-flex;align-items:center;gap:10px;padding:17px 21px;text-decoration:none;border:0;cursor:pointer;font-family:inherit;font-size:12px;font-weight:700}
        .rest-btn.primary{background:${lime};color:${ink}}.rest-btn.secondary{border:1px solid #cfd4c8;color:${ink};background:transparent}
        .rest-photo{min-height:590px;position:relative;background:linear-gradient(180deg,#20251f00,#20251f45),url("https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=90") center/cover}.rest-photo:after{content:"";position:absolute;right:-22px;top:34px;width:170px;height:210px;background:url("https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=90") center/cover;border:8px solid #f7f7f1;box-shadow:0 16px 40px #0002}.rest-photo:before{content:"";position:absolute;left:-26px;bottom:92px;width:150px;height:170px;background:url("https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=600&q=90") center/cover;border:8px solid #f7f7f1;z-index:1;box-shadow:0 16px 40px #0002}
        .rest-photo-note{position:absolute;bottom:20px;left:20px;right:20px;background:#f7f7f1;padding:18px 20px;font-size:12px;line-height:1.6}
        .rest-photo-note b{display:block;font-size:14px;margin-bottom:3px}
        .rest-band{background:${ink};color:#f7f7f1;padding:24px 0}
        .rest-band-inner{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;font-size:10px;letter-spacing:.13em;font-weight:800}
        .rest-band-inner span:before{content:"";display:inline-block;width:7px;height:7px;background:${lime};border-radius:50%;margin-right:10px}
        .rest-section{padding:88px 0}.rest-heading{max-width:720px;margin-bottom:42px}
        .rest-heading h2{font-family:"Playfair Display",Georgia,serif;font-size:clamp(36px,4vw,54px);line-height:1.05;letter-spacing:-.055em;margin:15px 0}
        .rest-heading p{color:#596256;line-height:1.85;font-size:16px;max-width:680px}
        .rest-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
        .rest-card{background:#fff;border:1px solid #e7e9e1;padding:0 0 24px;min-height:310px;overflow:hidden}.rest-card img{width:100%;height:168px;object-fit:cover;display:block;margin-bottom:22px}.rest-card-copy{padding:0 24px}
        .rest-card-icon{width:38px;height:38px;display:grid;place-items:center;background:#edf2e3;color:${purple};margin-bottom:14px}
        .rest-card h3{font-size:18px;line-height:1.3;margin:0 0 9px;letter-spacing:-.025em}.rest-card p{font-size:14px;line-height:1.75;color:#596256;margin:0}
        .rest-split{display:grid;grid-template-columns:.9fr 1.1fr;gap:60px;align-items:start;background:#ecefe5;padding:56px}
        .rest-split h2{font-family:"Playfair Display",Georgia,serif;font-size:clamp(36px,4vw,52px);line-height:1.05;letter-spacing:-.055em;margin:15px 0}
        .rest-split p{color:${muted};line-height:1.8}
        .rest-list{display:grid;gap:18px}.rest-list-item{display:flex;gap:14px;align-items:flex-start}.rest-list-item svg{color:${purple};flex:0 0 auto;margin-top:3px}
        .rest-list-item b{display:block;font-size:14px;margin-bottom:4px}.rest-list-item small{font-size:13px;line-height:1.75;color:#596256}
        .rest-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.rest-steps-photo{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:30px}.rest-steps-photo figure{margin:0;background:#fff}.rest-steps-photo img{width:100%;height:210px;object-fit:cover;display:block}.rest-steps-photo figcaption{padding:14px 16px;font-size:12px;color:#596256;line-height:1.6}.rest-steps-photo b{display:block;color:#20251f;font-size:14px;margin-bottom:3px}.rest-visual-strip{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:46px}.rest-visual-strip img{width:100%;height:330px;object-fit:cover;display:block}.rest-visual-strip div{background:#20251f;color:#f7f7f1;padding:34px;display:flex;flex-direction:column;justify-content:center}.rest-visual-strip h3{font-family:"Playfair Display",Georgia,serif;font-size:30px;line-height:1.1;letter-spacing:-.04em;margin:12px 0}.rest-visual-strip p{color:#d0d5cc;line-height:1.8;font-size:14px}.rest-step{border-top:1px solid #cfd4c8;padding-top:20px}
        .rest-step strong{font-size:11px;color:${purple};letter-spacing:.12em}.rest-step h3{font-size:20px;margin:13px 0 8px}.rest-step p{font-size:14px;color:#596256;line-height:1.8}
        .rest-why{background:#20251f;color:#f7f7f1}.rest-why .rest-heading p{color:#c2c8bc}
        .rest-why-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}.rest-why-grid h3{font-size:17px;margin:12px 0 8px}.rest-why-grid p{font-size:14px;line-height:1.8;color:#d0d5cc}
        .rest-enquiry{background:#ecefe5;padding:80px 0}.rest-form-layout{display:grid;grid-template-columns:.8fr 1.2fr;gap:50px;align-items:start}
        .rest-form-layout h2{font-family:"Playfair Display",Georgia,serif;font-size:clamp(36px,4vw,52px);line-height:1.05;letter-spacing:-.055em;margin:15px 0}
        .rest-form-layout p{color:#596256;line-height:1.85;font-size:15px}
        .rest-form{background:#fff;padding:30px;border:1px solid #dfe3d8;display:grid;gap:15px}
        .rest-form label{display:grid;gap:8px;font-size:12px;font-weight:800;color:#424a40}
        .rest-form input,.rest-form select,.rest-form textarea{width:100%;box-sizing:border-box;border:1px solid #dfe2d8;background:#fff;padding:14px;font-family:inherit;font-size:14px;color:${ink};min-width:0;border-radius:2px}
        .rest-form .rest-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .rest-form button{background:${ink};color:#fff;border:0;padding:17px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}
        .rest-foot{padding:26px 0;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:11px;color:${muted}}
        .rest-gallery{display:grid;grid-template-columns:1.2fr .8fr .8fr;gap:14px;margin-top:38px}.rest-gallery figure{margin:0;position:relative;min-height:230px;overflow:hidden}.rest-gallery img{width:100%;height:100%;min-height:230px;object-fit:cover;display:block}.rest-gallery figcaption{position:absolute;bottom:0;left:0;right:0;padding:30px 16px 15px;color:white;font-size:12px;font-weight:700;background:linear-gradient(transparent,#0009)}.rest-image-break{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center;margin-top:45px}.rest-image-break img{width:100%;height:300px;object-fit:cover}.rest-image-break p{color:#596256;font-size:15px;line-height:1.85}.rest-image-break h3{font-size:27px;line-height:1.15;letter-spacing:-.04em;margin:8px 0 12px}.rest-card img{height:180px}@media(max-width:800px){.rest-steps-photo{grid-template-columns:1fr 1fr}.rest-visual-strip{grid-template-columns:1fr}.rest-gallery{grid-template-columns:1fr 1fr}.rest-gallery figure:first-child{grid-column:span 2}.rest-image-break{grid-template-columns:1fr}.rest-hero,.rest-split,.rest-form-layout{grid-template-columns:1fr}.rest-hero{padding:55px 0}.rest-photo{min-height:340px}.rest-grid,.rest-steps,.rest-why-grid{grid-template-columns:1fr 1fr}.rest-split{padding:30px}.rest-section{padding:65px 0}}
        @media(max-width:520px){.rest-steps-photo{grid-template-columns:1fr}.rest-photo:after,.rest-photo:before{display:none}.rest-visual-strip img{height:240px}.rest-gallery{grid-template-columns:1fr}.rest-gallery figure:first-child{grid-column:auto}.rest-gallery figure{min-height:210px}.rest-grid,.rest-steps,.rest-why-grid{grid-template-columns:1fr}.rest-wrap{width:calc(100% - 36px)}.rest-top{height:68px}.rest-top a:last-child{padding:11px 12px}.rest-form{padding:20px}.rest-form .rest-row{grid-template-columns:1fr}}
      `}</style>
      <div className="rest-page">
        <header className="rest-top rest-wrap">
          <a className="rest-brand" href="/"><span className="rest-mark">B3X</span> Biz3X</a>
          <a href="#restaurant-enquiry">LET'S TALK <ArrowUpRight size={14}/></a>
        </header>
        <main>
          <section className="rest-hero rest-wrap">
            <div>
              <div className="rest-kicker">RESTAURANT DIGITAL OPERATIONS · USA</div>
              <h1>More time for the <em>restaurant.</em><br/>Less time managing the digital details.</h1>
              <p className="rest-lede">Your guests experience your restaurant online before they walk through the door. Biz3X helps independent restaurants keep menus, ordering touchpoints, website details and customer enquiries organized—so your team can stay focused on service.</p>
              <div className="rest-actions">
                <button className="rest-btn primary" onClick={() => jump("consultation")}>Book a free consultation <ArrowRight size={16}/></button>
                <a className="rest-btn secondary" href="#what-we-manage">Explore our support <ArrowUpRight size={16}/></a>
              </div>
            </div>
            <div className="rest-photo" role="img" aria-label="Restaurant dining room">
              <div className="rest-photo-note"><b>One connected support partner.</b> Practical help with the everyday digital work around your restaurant.</div>
            </div>
          </section>
          <div className="rest-band"><div className="rest-wrap rest-band-inner"><span>INDEPENDENT RESTAURANTS</span><span>REMOTE-FIRST SUPPORT</span><span>TAILORED MONTHLY SCOPE</span><span>USA MARKET</span></div></div>
          <section className="rest-section rest-wrap" id="what-we-manage">
            <div className="rest-heading"><div className="rest-kicker">WHERE WE CAN HELP</div><h2>The digital work behind a well-run restaurant.</h2><p>Restaurant operations stretch beyond the dining room. Online menus, ordering channels, local information and customer messages all need attention. We provide practical support around the systems and processes your team already uses.</p></div>
            <div className="rest-grid">
              {[
                ["Delivery menu care","Coordinate approved menu, price, modifier, availability and photo updates across the platforms you use.",Smartphone,"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85","Fresh menu presentation"],
                ["Online ordering coordination","Keep ordering links and key customer-facing details organized, and help route routine platform administration.",ClipboardList,"https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85","Online ordering experience"],
                ["Website & local presence","Maintain approved hours, menus, service details, catering information and other important website content.",Store,"https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=85","Restaurant atmosphere"],
                ["Customer enquiry support","Organize catering, private-event and general enquiries with clear records and timely follow-up workflows.",MessageSquareText,"https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=85","Private dining and events"],
                ["Promotions & content support","Prepare and maintain approved digital promotions and social content that reflect your current offers.",Utensils,"https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=85","Food content and promotions"],
                ["Simple operations reporting","Bring together agreed activity and update records so your team has a clearer view of routine digital work.",BarChart3,"https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85","Team coordination"]
              ].map(([title,desc,Icon,src,alt])=><article className="rest-card" key={title}><img src={src} alt={alt} loading="lazy"/><div className="rest-card-copy"><div className="rest-card-icon"><Icon size={19}/></div><h3>{title}</h3><p>{desc}</p></div></article>)}
            </div>
            <div className="rest-visual-strip"><img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=90" alt="Restaurant manager reviewing online orders on a tablet" loading="lazy"/><div><div className="rest-kicker" style={{color:"#c8f169"}}>THE DETAILS MATTER</div><h3>Keep the online experience as thoughtful as the in-person one.</h3><p>From accurate menus to clear ordering information, we help maintain the digital details guests rely on before they visit or place an order.</p></div></div><div className="rest-gallery" aria-label="Restaurant operations in action">
              <figure><img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85" alt="Restaurant team serving guests" loading="lazy"/><figcaption>Guest experience comes first</figcaption></figure>
              <figure><img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=900&q=85" alt="Chef preparing a dish" loading="lazy"/><figcaption>Keep the kitchen moving</figcaption></figure>
              <figure><img src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=85" alt="Welcoming restaurant interior" loading="lazy"/><figcaption>Make every touchpoint count</figcaption></figure>
            </div>
          </section>
          <section className="rest-section rest-wrap">
            <div className="rest-split">
              <div><div className="rest-kicker">WHY BIZ3X</div><h2>A practical extension of your team.</h2><p>We are built to support the recurring work that can pull owners and managers away from the guest experience. Start with a clearly defined scope, keep communication direct and adjust support as your needs change.</p><button className="rest-btn primary" onClick={() => jump("quote")}>Discuss your requirements <ArrowRight size={16}/></button></div>
              <div className="rest-list">
                {[
                  ["One point of coordination","Bring website, menu, platform and routine admin tasks into one agreed support relationship."],
                  ["Work around your process","We learn your current tools, approval steps, menu structure and operating preferences before taking on tasks."],
                  ["Human review and approval","Your team retains control over prices, menu changes, promotions, customer policies and final business decisions."],
                  ["Clear scope before we start","We agree responsibilities, access, turnaround expectations and reporting before work begins."]
                ].map(([title,desc])=><div className="rest-list-item" key={title}><Check size={18}/><span><b>{title}</b><small>{desc}</small></span></div>)}
              </div>
            </div>
          </section>
          <section className="rest-section rest-wrap">
            <div className="rest-heading"><div className="rest-kicker">HOW WE WORK</div><h2>Clear from the first conversation.</h2><p>No one-size-fits-all package. We begin with the work you actually need help with.</p></div>
            <div className="rest-steps">
              <article className="rest-step"><strong>01 / DISCOVER</strong><h3>Understand your operation</h3><p>We discuss your restaurant, platforms, current workload, access requirements and priorities.</p></article>
              <article className="rest-step"><strong>02 / DEFINE</strong><h3>Agree the scope</h3><p>You receive a clear proposal covering deliverables, responsibilities, cadence and pricing before you commit.</p></article>
              <article className="rest-step"><strong>03 / SUPPORT</strong><h3>Work as one team</h3><p>We carry out the agreed tasks, keep you informed and review what should improve over time.</p></article>
            </div>
          </section>
          <section className="rest-section rest-why">
            <div className="rest-wrap">
              <div className="rest-heading"><div className="rest-kicker" style={{color:"#c8f169"}}>BUILT AROUND YOUR BUSINESS</div><h2>Why independent restaurants choose a support partner.</h2><p>Keep your team in control while getting help with the recurring digital tasks that compete for their attention.</p></div>
              <div className="rest-why-grid">
                <article><ShieldCheck size={22} color="#c8f169"/><h3>Careful, approved updates</h3><p>We work from your instructions and approval process. We do not independently change pricing, policies or offers.</p></article>
                <article><Clock3 size={22} color="#c8f169"/><h3>More room for service</h3><p>Delegate suitable routine administration so owners and managers can spend more time on guests and teams.</p></article>
                <article><CalendarDays size={22} color="#c8f169"/><h3>Ongoing, flexible support</h3><p>Agree a recurring scope that fits your workload, with priorities and communication reviewed together.</p></article>
              </div>
            </div>
          </section>
          <section className="rest-enquiry" id="restaurant-enquiry">
            <div className="rest-wrap rest-form-layout">
              <div><div className="rest-kicker">LET'S TALK RESTAURANT OPERATIONS</div><h2>Tell us what would make your week easier.</h2><p>Share a little about your restaurant and the support you are considering. We will review your requirements and follow up to arrange a conversation or prepare a tailored quotation.</p><p><b>Biz3X</b><br/>Remote-first · Available 24/7<br/><a href="mailto:biz3xofficial@gmail.com" style={{color:purple}}>biz3xofficial@gmail.com</a></p></div>
              <form className="rest-form" onSubmit={onSubmit} noValidate>
                <div className="rest-row"><label>Your name *<input required value={form.name} onChange={update("name")} placeholder="Full name"/></label><label>Restaurant name<input value={form.business} onChange={update("business")} placeholder="Business name"/></label></div>
                <div className="rest-row"><label>Email address *<input required type="email" value={form.email} onChange={update("email")} placeholder="you@restaurant.com"/></label><label>Phone number *<div style={{display:"flex",gap:8}}><CountrySearchSelect value={form.phoneCountryCode || "US"} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Country calling code" placeholder="Country code"/><input required type="tel" inputMode="tel" value={form.phone} onChange={update("phone")} placeholder="Phone number"/></div></label></div>
                <label>What would you like help with? *<select value={form.service} onChange={update("service")}><option>Restaurant & Food Delivery Platform Management</option><option>Website Maintenance & Support</option><option>Social Media Management</option><option>Customer Support & Helpdesk</option><option>Multiple Services / Combined Requirements</option></select></label>
                <label>Tell us about your restaurant and current needs *<textarea required rows="5" value={form.projectDetails || ""} onChange={update("projectDetails")} placeholder="For example: menu updates, delivery listings, website changes, catering enquiries, routine admin..."/></label>
                <label>Anything else we should know?<textarea rows="3" value={form.message || ""} onChange={update("message")} placeholder="Current platforms, timing or priorities (optional)"/></label>
                <button type="submit" disabled={submitBusy}>{submitBusy ? "Submitting…" : "Send enquiry"} <ArrowRight size={16}/></button>
                {submitError && <p role="alert" style={{color:"#a33232",fontSize:12}}>{submitError}</p>}
                {submitted && <p role="status" style={{color:"#28734a",fontSize:13}}>Thank you. Your enquiry has been received. Our team will be in touch.</p>}
                <small style={{fontSize:10,color:"#72796d",lineHeight:1.6}}>By submitting, you agree Biz3X may use these details to respond to your enquiry. Do not include passwords or payment information.</small>
              </form>
            </div>
          </section>
        </main>
        <footer className="rest-wrap rest-foot"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Business Operations. Digital Solutions. Growth.</span><a href="/" style={{color:ink}}>Back to Biz3X</a></footer>
      </div>
    </div>
  );
}
