import React, { useEffect } from "react";
import { ArrowRight, ArrowUpRight, Check, ClipboardList, Boxes, ReceiptText, Tags, Instagram, ShoppingBag, Store, Clock3 } from "lucide-react";
import CountrySearchSelect from "./CountrySearchSelect.jsx";

const ink = "#20251f";
const muted = "#687066";
const lime = "#c8f169";
const purple = "#7159d9";

export default function LiquorStoreOperations({ form, update, onSubmit, submitBusy, submitError, submitted }) {
  useEffect(() => {
    document.title = "Liquor Store Back-Office & Social Media Support | Biz3X";
    const description = "Practical remote support for independent liquor stores: supplier invoice processing, purchase order entry, POS stock and price updates, promotions, Facebook and Instagram management.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = "https://biz3x.pages.dev/industries/liquor-stores";
  }, []);

  const jump = (service) => {
    update("service")({ target: { value: service } });
    update("requestType")({ target: { value: "consultation" } });
    document.getElementById("liquor-enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const services = [
    { title: "Invoice & purchase order processing", text: "Enter supplier invoices and purchase orders, organise records and help check that paperwork matches deliveries.", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=85", icon: ReceiptText },
    { title: "POS stock updates", text: "When new stock arrives, enter received quantities, update product records and keep POS stock levels up to date.", image: "https://images.unsplash.com/photo-1777791374294-79d22091942d?auto=format&fit=crop&w=900&q=85", icon: Boxes },
    { title: "Product price updates", text: "Update product prices and approved offers in your records and POS, based on the information you provide.", image: "https://images.unsplash.com/photo-1690248387895-2db2a8072ecc?auto=format&fit=crop&w=900&q=85", icon: Tags },
    { title: "Promotions & social media", text: "Prepare store promotions and manage your Facebook and Instagram content, including posts and simple promotional graphics.", image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=85", icon: Instagram },
    { title: "Online store listings", text: "Help maintain product details, prices and availability on DoorDash and Uber Eats where the service is available and permitted.", image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=900&q=85", icon: ShoppingBag },
    { title: "Everyday back-office help", text: "Keep product lists, supplier records and routine admin organised, and prepare simple updates for the store owner.", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85", icon: ClipboardList }
  ];

  const problems = [
    ["Supplier invoices pile up", "We enter and organise invoice details and purchase records."],
    ["New deliveries take time to enter", "We update received quantities and POS stock records."],
    ["Prices and offers change often", "We make approved price and promotion updates."],
    ["Social pages are left quiet", "We plan and publish agreed Facebook and Instagram content."],
    ["Online listings need attention", "We help maintain product details and availability on supported platforms."]
  ];

  return (
    <div className="site-shell" style={{background:"#f7f7f1",color:ink}}>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600;700&display=swap");
        .liq-page{font-family:"DM Sans",Arial,sans-serif}.liq-wrap{width:min(1220px,calc(100% - 48px));margin:auto}
        .liq-top{height:78px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e5dc}
        .liq-brand{display:flex;align-items:center;gap:12px;text-decoration:none;color:${ink};font-weight:800;font-size:22px}
        .liq-mark{display:grid;place-items:center;width:40px;height:40px;background:${ink};color:${lime};border-radius:50%;font-size:18px}
        .liq-top-cta{background:${lime};color:${ink};padding:13px 18px;text-decoration:none;font-size:12px;font-weight:800}
        .liq-hero{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.88fr);gap:54px;align-items:center;padding:82px 0 88px}
        .liq-kicker{font-size:10px;letter-spacing:.18em;font-weight:800;color:${purple};text-transform:uppercase}
        .liq-hero h1,.liq-heading h2,.liq-split h2,.liq-form-layout h2{font-family:"Playfair Display",Georgia,serif!important}
        .liq-hero h1{font-size:clamp(42px,4.4vw,62px)!important;line-height:1.08!important;letter-spacing:-.04em!important;font-weight:600!important;margin:20px 0!important;max-width:620px}
        .liq-hero h1 em{font-style:normal;color:${purple}}
        .liq-lede{font-size:17px;line-height:1.85;color:#555f53;max-width:590px}
        .liq-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
        .liq-btn{display:inline-flex;align-items:center;gap:10px;padding:16px 20px;text-decoration:none;border:0;cursor:pointer;font-family:inherit;font-size:12px;font-weight:800}
        .liq-btn.primary{background:${lime};color:${ink}}.liq-btn.secondary{border:1px solid #cfd4c8;color:${ink};background:transparent}
        .liq-hero-photo{min-height:530px;position:relative;background:linear-gradient(180deg,#101c3520 5%,#101c35b8 100%),url("https://images.unsplash.com/photo-1690248387895-2db2a8072ecc?auto=format&fit=crop&w=1600&q=90") center/cover}
        .liq-photo-note{position:absolute;bottom:20px;left:20px;right:20px;background:#f7f7f1;padding:18px 20px;font-size:12px;line-height:1.65}
        .liq-photo-note b{display:block;font-size:14px;margin-bottom:3px}
        .liq-band{background:${ink};color:#f7f7f1;padding:23px 0}.liq-band-inner{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;font-size:10px;letter-spacing:.13em;font-weight:800}
        .liq-band-inner span:before{content:"";display:inline-block;width:7px;height:7px;background:${lime};border-radius:50%;margin-right:10px}
        .liq-section{padding:82px 0}.liq-heading{max-width:740px;margin-bottom:38px}
        .liq-heading h2,.liq-split h2,.liq-form-layout h2{font-size:clamp(35px,4vw,52px);line-height:1.07;letter-spacing:-.05em;margin:14px 0}
        .liq-heading p,.liq-split p,.liq-form-layout p{color:#596256;line-height:1.85;font-size:15px;max-width:700px}
        .liq-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
        .liq-card{background:#fff;border:1px solid #e7e9e1;overflow:hidden}
        .liq-card img{width:100%;height:180px;object-fit:cover;display:block}
        .liq-card-copy{padding:22px 23px 25px}.liq-card-icon{width:38px;height:38px;display:grid;place-items:center;background:#edf2e3;color:${purple};margin-bottom:14px}
        .liq-card h3{font-size:17px;line-height:1.35;margin:0 0 9px}.liq-card p{font-size:13px;line-height:1.8;color:#596256;margin:0}
        .liq-split{display:grid;grid-template-columns:.85fr 1.15fr;gap:54px;align-items:start;background:#ecefe5;padding:52px}
        .liq-problems{display:grid;gap:17px}.liq-problem{display:flex;gap:13px;border-bottom:1px solid #d4d9cd;padding-bottom:16px}
        .liq-problem svg{flex:0 0 auto;color:${purple};margin-top:2px}.liq-problem b{display:block;font-size:14px;margin-bottom:4px}.liq-problem small{font-size:13px;line-height:1.7;color:#596256}
        .liq-note{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:38px}.liq-note img{width:100%;height:290px;object-fit:cover}.liq-note div{background:${ink};color:#f7f7f1;padding:30px;display:flex;flex-direction:column;justify-content:center}
        .liq-note h3{font-family:"Playfair Display",Georgia,serif;font-size:30px;line-height:1.15;margin:12px 0}.liq-note p{color:#d0d5cc;font-size:14px;line-height:1.8}
        .liq-why{background:${ink};color:#f7f7f1}.liq-why .liq-heading p{color:#c2c8bc}.liq-why-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}.liq-why-grid h3{font-size:17px;margin:12px 0 8px}.liq-why-grid p{font-size:13px;line-height:1.8;color:#d0d5cc}
        .liq-form-section{background:#ecefe5;padding:78px 0}.liq-form-layout{display:grid;grid-template-columns:.8fr 1.2fr;gap:48px;align-items:start}
        .liq-form-layout h2{font-size:clamp(35px,4vw,50px)}.liq-form{background:#fff;padding:28px;border:1px solid #dfe3d8;display:grid;gap:14px}
        .liq-form label{display:grid;gap:7px;font-size:12px;font-weight:800;color:#424a40}
        .liq-form input,.liq-form select,.liq-form textarea{width:100%;box-sizing:border-box;border:1px solid #dfe2d8;background:#fff;padding:13px;font-family:inherit;font-size:14px;color:${ink};min-width:0;border-radius:2px}
        .liq-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.liq-form button{background:${ink};color:#fff;border:0;padding:16px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}
        .liq-form button:disabled{opacity:.6;cursor:wait}.liq-foot{padding:24px 0;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font-size:11px;color:${muted}}
        @media(max-width:820px){.liq-hero,.liq-split,.liq-form-layout{grid-template-columns:1fr}.liq-hero{padding:54px 0}.liq-hero-photo{min-height:360px}.liq-grid,.liq-why-grid{grid-template-columns:1fr 1fr}.liq-split{padding:30px}.liq-section{padding:62px 0}}
        @media(max-width:540px){.liq-wrap{width:calc(100% - 36px)}.liq-top{height:68px}.liq-top-cta{padding:11px 12px}.liq-grid,.liq-why-grid,.liq-note{grid-template-columns:1fr}.liq-form{padding:20px}.liq-row{grid-template-columns:1fr}.liq-hero h1{font-size:42px!important}}
      `}</style>
      <div className="liq-page">
        <header className="liq-top liq-wrap">
          <a className="liq-brand" href="/"><span className="liq-mark">B3X</span> Biz3X</a>
          <a className="liq-top-cta" href="#liquor-enquiry">LET'S TALK <ArrowUpRight size={14}/></a>
        </header>
        <main>
          <section className="liq-hero liq-wrap">
            <div>
              <div className="liq-kicker">LIQUOR STORE SUPPORT · USA</div>
              <h1>Less time on store admin.<br/>More time to <em>run your store.</em></h1>
              <p className="liq-lede">Supplier invoices, new deliveries, POS stock updates, changing prices and social media all take time. Biz3X helps independent liquor stores keep this everyday work organised with reliable remote back-office and digital support.</p>
              <div className="liq-actions">
                <button className="liq-btn primary" onClick={() => jump("Liquor Store Back-Office & Digital Support")}>Book a free consultation <ArrowRight size={16}/></button>
                <a className="liq-btn secondary" href="#liq-services">See how we help <ArrowUpRight size={16}/></a>
              </div>
            </div>
            <div className="liq-hero-photo" role="img" aria-label="A curated liquor store display featuring whiskey and rum bottles">
              <div className="liq-photo-note"><b>Your remote support team.</b> Practical help with the work that keeps your store running day to day.</div>
            </div>
          </section>
          <div className="liq-band"><div className="liq-wrap liq-band-inner"><span>INDEPENDENT LIQUOR STORES</span><span>REMOTE BACK-OFFICE SUPPORT</span><span>POS & PRODUCT UPDATES</span><span>USA MARKET</span></div></div>
          <section className="liq-section liq-wrap" id="liq-services">
            <div className="liq-heading"><div className="liq-kicker">WHAT WE CAN TAKE OFF YOUR PLATE</div><h2>Everyday store work, taken care of.</h2><p>We support the routine tasks that can build up during a busy week, using your approved processes and authorised system access.</p></div>
            <div className="liq-grid">{services.map((item) => { const Icon = item.icon; return <article className="liq-card" key={item.title}><img src={item.image} alt="" loading="lazy"/><div className="liq-card-copy"><div className="liq-card-icon"><Icon size={19}/></div><h3>{item.title}</h3><p>{item.text}</p></div></article>; })}</div>
            <div className="liq-note"><img src="https://images.unsplash.com/photo-1777791374294-79d22091942d?auto=format&fit=crop&w=1200&q=85" alt="Liquor store shelves displaying whiskey and rum bottles" loading="lazy"/><div><div className="liq-kicker" style={{color:"#c8f169"}}>POS STOCK UPDATES</div><h3>New delivery arrives? Keep your POS records current.</h3><p>We can enter received quantities, update product stock and make approved price changes in your POS, using the access and tools your store provides.</p></div></div>
          </section>
          <section className="liq-section" style={{background:"#fff"}}>
            <div className="liq-wrap liq-split">
              <div><div className="liq-kicker">THE EVERYDAY CHALLENGES</div><h2>Small tasks add up.</h2><p>When invoices, deliveries, price changes and social posts all compete for attention, important updates can get pushed back. Biz3X helps keep the routine work moving.</p></div>
              <div className="liq-problems">{problems.map(([problem,solution])=><div className="liq-problem" key={problem}><Check size={18}/><div><b>{problem}</b><small>{solution}</small></div></div>)}</div>
            </div>
          </section>
          <section className="liq-section liq-why">
            <div className="liq-wrap"><div className="liq-heading"><div className="liq-kicker" style={{color:"#c8f169"}}>WHY BIZ3X</div><h2>Support that fits the way your store works.</h2><p>We work with your team and follow the process you approve. You stay in control of store decisions while we help with the agreed day-to-day tasks.</p></div>
              <div className="liq-why-grid"><div><Clock3 size={22}/><h3>More time back</h3><p>Hand over repeat admin tasks so you and your staff can focus on customers and the store.</p></div><div><Store size={22}/><h3>Your systems, your process</h3><p>We work with the POS and tools you already use, where access and functionality allow.</p></div><div><Check size={22}/><h3>Clear approval</h3><p>Prices, promotions and other changes are made using instructions and approvals from your team.</p></div></div>
            </div>
          </section>
          <section className="liq-form-section" id="liquor-enquiry">
            <div className="liq-wrap liq-form-layout">
              <div><div className="liq-kicker">LET'S TALK ABOUT YOUR STORE</div><h2>What would make your week easier?</h2><p>Tell us about your store and the tasks you would like help with. We will review your enquiry and get back to you.</p><p><b>Biz3X</b><br/>Remote support for US businesses<br/><a href="mailto:biz3xofficial@gmail.com" style={{color:purple}}>biz3xofficial@gmail.com</a></p></div>
              <form className="liq-form" onSubmit={onSubmit} noValidate>
                <div className="liq-row"><label>Your name *<input required value={form.name} onChange={update("name")} placeholder="Full name"/></label><label>Store name<input value={form.business} onChange={update("business")} placeholder="Liquor store name"/></label></div>
                <div className="liq-row"><label>Email address *<input required type="email" value={form.email} onChange={update("email")} placeholder="you@store.com"/></label><label>Phone number *<div style={{display:"flex",gap:7}}><CountrySearchSelect value={form.phoneCountryCode || "US"} onChange={code=>update("phoneCountryCode")({target:{value:code}})} label="Country calling code" placeholder="Code"/><input required type="tel" inputMode="tel" value={form.phone} onChange={update("phone")} placeholder="Phone"/></div></label></div>
                <label>What would you like help with? *<select value={form.service} onChange={update("service")}><option>Liquor Store Back-Office & Digital Support</option><option>Invoice & Purchase Order Processing</option><option>POS Stock & Price Updates</option><option>Promotions & Social Media Management</option><option>DoorDash & Uber Eats Listing Support</option><option>Multiple Services / Combined Requirements</option></select></label>
                <label>Tell us what your store needs *<textarea required rows="4" value={form.projectDetails || ""} onChange={update("projectDetails")} placeholder="For example: supplier invoices, entering new deliveries in POS, price updates, Facebook and Instagram posts..."/></label>
                <label>Anything else? (optional)<textarea rows="3" value={form.message || ""} onChange={update("message")} placeholder="Your POS system, current process or other details..."/></label>
                <button type="submit" disabled={submitBusy}>{submitBusy ? "Sending enquiry…" : "Send enquiry"} <ArrowRight size={16}/></button>
                {submitError && <p role="alert" style={{color:"#a33232",fontSize:12}}>{submitError}</p>}
                {submitted && <p role="status" style={{color:"#28734a",fontSize:13}}>Thank you. Your enquiry has been received. Our team will be in touch.</p>}
                <small style={{fontSize:10,color:"#72796d",lineHeight:1.6}}>By submitting, you agree Biz3X may use these details to respond to your enquiry. Please do not include passwords or payment information.</small>
              </form>
            </div>
          </section>
        </main>
        <footer className="liq-wrap liq-foot"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Business Operations. Digital Solutions. Growth.</span><a href="/" style={{color:ink}}>Back to Biz3X</a></footer>
      </div>
    </div>
  );
}
