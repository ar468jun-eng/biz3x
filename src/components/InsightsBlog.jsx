import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, CheckCircle2, Clock3, FileText, Pencil, Plus, Search, Send, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import ConsultationSection from "./redesign/ConsultationSection.jsx";

const categories = ["All topics", "Business Operations", "Digital Marketing", "Website & Technology", "E-commerce", "Restaurant Operations", "Business Growth"];

function setPageMeta(title, description, path, schema = null) {
  document.title = title;
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "description";
    document.head.appendChild(meta);
  }
  meta.content = description || "Practical business operations and digital growth insights from Biz3X.";
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = window.location.origin + path;
  let structured = document.querySelector('script[data-biz3x-structured-data="true"]');
  if (schema) {
    if (!structured) {
      structured = document.createElement("script");
      structured.type = "application/ld+json";
      structured.dataset.biz3xStructuredData = "true";
      document.head.appendChild(structured);
    }
    structured.textContent = JSON.stringify(schema);
  } else if (structured) {
    structured.remove();
  }
}

function SiteHeader({ contactHref = "/#contact" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return <><div className="announcement"><span className="announcement-dot" /> Website available 24/7 · Remote worldwide <span className="announcement-arrow">↗</span></div><header className="header"><a className="brand" href="/" onClick={close} aria-label="Biz3X home"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><button className="mobile-menu" type="button" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen?"×":"☰"}</button><nav className={menuOpen?"nav nav-open":"nav"}><a href="/#services" onClick={close}>Services</a><a href="/insights" aria-current="page" onClick={close}>Insights &amp; Blog</a><a href="/about/" onClick={close}>About</a><a href={contactHref} onClick={close}>Contact</a><a className="nav-cta" href={contactHref} onClick={close}>Schedule a consultation <ArrowUpRight size={16}/></a></nav></header></>;
}

function SiteFooter({ contactHref = "/#contact" }) {
  return <footer className="footer"><div className="section-wrap"><div className="footer-main"><div className="footer-brand"><a className="brand" href="/"><span className="brand-mark"><span>B</span><i>3</i><b>X</b></span><span className="brand-copy"><strong>Biz3X</strong><small>BUSINESS GROWTH. SIMPLIFIED.</small></span></a><p>Business operations and digital solutions for companies ready to work smarter and grow with confidence.</p></div><div className="footer-links"><div><b>Explore</b><a href="/#services">Services</a><a href="/insights">Insights &amp; Blog</a><a href="/about/">About Biz3X</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a></div><div><b>Get in touch</b><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a><a href={contactHref}>Schedule a consultation</a><span>Website available 24/7 · Remote worldwide</span></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Biz3X. All rights reserved.</span><span>Business Operations. Digital Solutions. Growth.</span><a href="#">Back to top ↑</a></div></div></footer>;
}

function serviceHref(name) {
  const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return "/services/" + slug;
}

function dateLabel(value) {
  if (!value) return "Biz3X Insights";
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value));
}

function ArticleBody({ content }) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let list = [];
  const flush = () => {
    if (list.length) {
      blocks.push(<ul key={"list-" + blocks.length}>{list.map((item, i) => <li key={i}>{item}</li>)}</ul>);
      list = [];
    }
  };
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) { flush(); return; }
    if (line.startsWith("- ") || line.startsWith("* ")) { list.push(line.slice(2)); return; }
    flush();
    if (line.startsWith("### ")) blocks.push(<h3 key={index}>{line.slice(4)}</h3>);
    else if (line.startsWith("## ")) blocks.push(<h2 key={index}>{line.slice(3)}</h2>);
    else blocks.push(<p key={index}>{line}</p>);
  });
  flush();
  return <div className="b3x-article-body">{blocks}</div>;
}

export function InsightsHome({ contactForm }) {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All topics");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setPageMeta("Insights & Blog | Biz3X", "Practical insights on business operations, digital marketing, technology, e-commerce and restaurant platform management.", "/insights");
    let active = true;
    const load = async () => {
      if (!supabase) { setError("The insights library is temporarily unavailable."); setLoading(false); return; }
      const { data, error: queryError } = await supabase.from("blog_posts").select("id,title,slug,excerpt,category,cover_image_url,author_name,published_at,seo_description").eq("status", "published").order("published_at", { ascending: false });
      if (!active) return;
      if (queryError) setError("We couldn't load the latest articles. Please try again shortly.");
      else setPosts(data || []);
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => posts.filter(post => {
    const categoryMatch = category === "All topics" || post.category === category;
    const searchMatch = !search.trim() || [post.title, post.excerpt, post.category].join(" ").toLowerCase().includes(search.trim().toLowerCase());
    return categoryMatch && searchMatch;
  }), [posts, category, search]);

  return <div className="site-shell b3x-insights-shell"><SiteHeader contactHref="#contact"/><main>
    <section className="b3x-insights-hero"><div className="section-wrap"><div className="eyebrow"><span className="eyebrow-line"/> THE BIZ3X JOURNAL</div><h1>Ideas for the way<br/><span>business moves.</span></h1><p>Clear, practical perspectives on running better operations, building a stronger digital presence and creating room to grow.</p><div className="b3x-insights-hero-meta"><span><BookOpen size={15}/> Business insight, without the noise</span><span><Clock3 size={15}/> Useful reads for busy teams</span></div></div></section>
    <section className="section-wrap b3x-insights-content"><div className="b3x-insights-toolbar"><div><span className="eyebrow"><span className="eyebrow-line"/> EXPLORE THE LATEST</span><h2>Insights &amp; articles</h2></div><label className="b3x-insights-search"><Search size={17}/><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search articles…" aria-label="Search articles"/></label></div>
      <div className="b3x-insights-filters">{categories.map(item=><button type="button" key={item} aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
      {loading ? <div className="b3x-insights-empty">Loading the latest insights…</div> : error ? <div className="b3x-insights-empty" role="alert">{error}</div> : filtered.length ? <div className="b3x-insights-grid">{filtered.map((post,index)=><article className={"b3x-insights-card"+(index===0?" b3x-insights-featured":"")} key={post.id}><a className="b3x-insights-card-image" href={"/insights/"+post.slug}>{post.cover_image_url ? <img src={post.cover_image_url} alt="" loading="lazy" decoding="async"/> : <div className="b3x-insights-image-fallback"><BookOpen size={30}/></div>}<span>{post.category}</span></a><div className="b3x-insights-card-copy"><div className="b3x-insights-date"><CalendarDays size={13}/> {dateLabel(post.published_at)}</div><h3><a href={"/insights/"+post.slug}>{post.title}</a></h3><p>{post.excerpt}</p><a className="b3x-insights-read" href={"/insights/"+post.slug}>Read article <ArrowUpRight size={16}/></a></div></article>)}</div> : <div className="b3x-insights-empty">No articles match that search. Try another topic or search term.</div>}
    </section>
    <section className="b3x-insights-cta"><div className="section-wrap"><div><span className="eyebrow">TURN IDEAS INTO ACTION</span><h2>Let's make your next move<br/><span>your best one.</span></h2><p>Tell us what your business is working towards. We'll help you explore a practical way forward.</p></div><a className="button button-primary" href="/#contact">Talk to Biz3X <ArrowRight size={18}/></a></div></section>
  <ConsultationSection form={contactForm} /></main><SiteFooter contactHref="#contact"/></div>;
}

export function InsightsArticle({ slug, contactForm }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) { setError("This article is temporarily unavailable."); setLoading(false); return; }
      const { data, error: queryError } = await supabase.from("blog_posts").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
      if (!active) return;
      if (queryError || !data) setError("We couldn't find that article. It may have been moved or unpublished.");
      else {
        setPost(data);
        const canonicalUrl = window.location.origin + "/insights/" + data.slug;
        setPageMeta(data.seo_title || (data.title + " | Biz3X"), data.seo_description || data.excerpt, "/insights/"+data.slug, {
          "@context":"https://schema.org",
          "@type":"Article",
          headline:data.title,
          description:data.seo_description || data.excerpt,
          image:data.cover_image_url || undefined,
          datePublished:data.published_at,
          dateModified:data.updated_at,
          author:{"@type":"Organization","name":data.author_name || "Biz3X Editorial"},
          publisher:{"@type":"Organization","name":"Biz3X","url":"https://biz3x.pages.dev/"},
          mainEntityOfPage:{"@type":"WebPage","@id":canonicalUrl}
        });
      }
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [slug]);
  return <div className="site-shell b3x-insights-shell"><SiteHeader contactHref="#contact"/><main>
    {loading ? <div className="b3x-insights-empty">Loading article…</div> : error ? <section className="section-wrap b3x-insights-empty"><h1>Article unavailable</h1><p>{error}</p><a className="text-link" href="/insights"><ArrowLeft size={16}/> Back to Insights</a></section> : post && <>
      <section className="b3x-article-hero"><div className="section-wrap"><a className="b3x-article-back" href="/insights"><ArrowLeft size={15}/> All insights</a><div className="eyebrow">{post.category.toUpperCase()} <span>·</span> BIZ3X JOURNAL</div><h1>{post.title}</h1><p className="b3x-article-deck">{post.excerpt}</p><div className="b3x-article-meta"><span><CalendarDays size={14}/> {dateLabel(post.published_at)}</span><span>By {post.author_name || "Biz3X Editorial"}</span></div></div></section>
      {post.cover_image_url && <div className="b3x-article-cover"><img src={post.cover_image_url} alt={post.title} loading="eager" fetchPriority="high" decoding="async"/></div>}
      <section className="section-wrap b3x-article-layout"><article><ArticleBody content={post.content}/><div className="b3x-article-repurpose"><span className="eyebrow">NEED HELP PUTTING THIS INTO PRACTICE?</span><h2>Let's talk about your business.</h2><p>Biz3X can help turn the right priorities into a clear, practical scope of work.</p><a className="button button-primary" href="/#contact">Discuss your requirements <ArrowRight size={17}/></a></div></article><aside className="b3x-article-aside"><div><span>RELATED SERVICES</span>{(post.related_services || []).map(item=><a key={item} href={serviceHref(item)}>{item} <ArrowUpRight size={14}/></a>)}<hr/><b>Have a question?</b><p>Contact Biz3X and tell us what you are working on.</p><a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a></div></aside></section>
    </>}
  <ConsultationSection form={contactForm} /></main><SiteFooter contactHref="#contact"/></div>;
}

export function InsightsAdmin() {
  const [access, setAccess] = useState("checking");
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const blank = { title:"", slug:"", excerpt:"", content:"", category:"Business Operations", cover_image_url:"", author_name:"Biz3X Editorial", seo_title:"", seo_description:"", status:"draft", related_services:[] };
  const [form, setForm] = useState(blank);
  const [serviceText, setServiceText] = useState("");

  const load = async () => {
    const { data, error } = await supabase.from("blog_posts").select("*").order("updated_at", { ascending:false });
    if (error) setNotice("Unable to load posts. Check your admin access and connection.");
    else setPosts(data || []);
  };
  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!supabase) { setAccess("denied"); return; }
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) { if (active) setAccess("denied"); return; }
      const { data: profile } = await supabase.from("profiles").select("role,account_status").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (!profile || !["owner","admin"].includes(profile.role) || profile.account_status !== "active") { setAccess("denied"); return; }
      setAccess("allowed");
      await load();
    };
    verify();
    return () => { active = false; };
  }, []);

  const update = (key,value) => setForm(old=>({...old,[key]:value}));
  const startNew = () => { setEditing(null); setForm(blank); setServiceText(""); setNotice(""); };
  const startEdit = post => { setEditing(post.id); setForm({...post,related_services:post.related_services||[]}); setServiceText((post.related_services||[]).join(", ")); setNotice(""); };
  const save = async event => {
    event.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.excerpt.trim() || !form.content.trim()) { setNotice("Please complete the title, URL slug, summary and article content."); return; }
    setBusy(true); setNotice("");
    const { data: { user } } = await supabase.auth.getUser();
    const payload = {...form, related_services:serviceText.split(",").map(x=>x.trim()).filter(Boolean), updated_at:new Date().toISOString(), created_by:user.id, published_at:form.status==="published" ? (editing ? (posts.find(p=>p.id===editing)?.published_at || new Date().toISOString()) : new Date().toISOString()) : null};
    const result = editing ? await supabase.from("blog_posts").update(payload).eq("id",editing) : await supabase.from("blog_posts").insert(payload);
    if (result.error) setNotice(result.error.message);
    else { setNotice(form.status==="published" ? "Article saved and published." : "Draft saved."); setEditing(null); setForm(blank); setServiceText(""); await load(); }
    setBusy(false);
  };
  const remove = async post => {
    if (!window.confirm("Delete this article permanently?")) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id",post.id);
    if (error) setNotice(error.message); else { setNotice("Article deleted."); await load(); }
  };

  if (access === "checking") return <div className="site-shell"><SiteHeader/><div className="b3x-insights-empty">Checking publishing permissions…</div><SiteFooter/></div>;
  if (access !== "allowed") return <div className="site-shell"><SiteHeader/><section className="section-wrap b3x-insights-empty"><h1>Publishing access required</h1><p>Sign in with an active Biz3X owner or admin account to manage Insights articles.</p><a className="button button-primary" href="/">Return to Biz3X</a></section><SiteFooter/></div>;

  return <div className="site-shell"><SiteHeader/><main className="section-wrap b3x-blog-admin"><div className="b3x-admin-heading"><div><span className="eyebrow">BIZ3X CONTENT STUDIO</span><h1>Insights manager</h1><p>Create, edit and publish articles for the public Insights &amp; Blog page.</p></div><button className="button button-primary" type="button" onClick={startNew}><Plus size={17}/> New article</button></div>
    {notice && <p className="b3x-admin-notice" role="status">{notice}</p>}
    <div className="b3x-admin-layout"><section className="b3x-admin-list"><h2>Articles <span>{posts.length}</span></h2>{posts.map(post=><article key={post.id} className="b3x-admin-post"><div><span className={"b3x-admin-status "+post.status}>{post.status}</span><h3>{post.title}</h3><small>{post.category} · Updated {dateLabel(post.updated_at)}</small></div><div><button type="button" onClick={()=>startEdit(post)} aria-label={"Edit "+post.title}><Pencil size={16}/></button><button type="button" onClick={()=>remove(post)} aria-label={"Delete "+post.title}><Trash2 size={16}/></button></div></article>)}{!posts.length && <p>No articles yet. Create your first post.</p>}</section>
      <form className="b3x-admin-editor" onSubmit={save}><div className="b3x-admin-editor-title"><h2>{editing?"Edit article":"New article"}</h2>{editing&&<button type="button" onClick={startNew}>Cancel edit</button>}</div>
        <label>Article title<input value={form.title} onChange={e=>{update("title",e.target.value);if(!editing)update("slug",e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""));}} required maxLength={180}/></label>
        <label>URL slug<input value={form.slug} onChange={e=>update("slug",e.target.value)} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*"/></label>
        <label>Short summary<textarea value={form.excerpt} onChange={e=>update("excerpt",e.target.value)} required maxLength={320} rows={3}/></label>
        <div className="b3x-admin-two"><label>Category<select value={form.category} onChange={e=>update("category",e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Author<input value={form.author_name} onChange={e=>update("author_name",e.target.value)}/></label></div>
        <label>Featured image URL<input type="url" value={form.cover_image_url||""} onChange={e=>update("cover_image_url",e.target.value)} placeholder="https://…"/></label>
        <label>Article content<textarea value={form.content} onChange={e=>update("content",e.target.value)} rows={16} placeholder={"## Section heading\nWrite paragraphs on separate lines.\n\n- Use bullet points where useful."} required/></label>
        <label>Related services <input value={serviceText} onChange={e=>setServiceText(e.target.value)} placeholder="Service A, Service B"/></label>
        <label>SEO title<input value={form.seo_title||""} onChange={e=>update("seo_title",e.target.value)} maxLength={180}/></label>
        <label>SEO description<textarea value={form.seo_description||""} onChange={e=>update("seo_description",e.target.value)} rows={2} maxLength={320}/></label>
        <label>Publication status<select value={form.status} onChange={e=>update("status",e.target.value)}><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
        <button className="button button-primary" type="submit" disabled={busy}>{busy?"Saving…":form.status==="published"?"Save & publish":"Save draft"} <Send size={16}/></button>
      </form>
    </div>
  </main><SiteFooter/></div>;
}


export function LegalPage({ type = "terms" }) {
  const isPrivacy = type === "privacy";
  const title = isPrivacy ? "Privacy policy" : "Terms of service";
  useEffect(() => {
    setPageMeta(title + " | Biz3X", isPrivacy ? "How Biz3X collects, uses and protects information submitted through its website and client workspace." : "Terms governing enquiries, proposals, subscriptions and services provided by Biz3X.", isPrivacy ? "/privacy" : "/terms");
  }, [title, isPrivacy]);
  return <div className="site-shell"><SiteHeader/><main className="section-wrap b3x-legal-page"><a className="b3x-article-back" href="/"> <ArrowLeft size={15}/> Back to Biz3X</a><span className="eyebrow">BIZ3X · {isPrivacy ? "YOUR INFORMATION" : "WORKING TOGETHER"}</span><h1>{title}</h1><p className="b3x-legal-updated">Effective date: 11 December 2026</p>
    {isPrivacy ? <>
      <h2>1. Information we collect</h2><p>When you contact Biz3X, request a quotation, register for a client account or use our client workspace, we may collect information such as your name, business name, email address, phone number, service requirements, messages, account details and billing information you choose to provide.</p>
      <h2>2. How we use information</h2><p>We use submitted information to respond to enquiries, prepare proposals, create and administer client accounts, deliver agreed services, issue invoices, confirm payments, provide support and maintain business records.</p>
      <h2>3. Service providers</h2><p>Biz3X uses third-party technology providers to operate its website and workflows, including Supabase for authentication and database services, FormSubmit for enquiry email notifications and Tawk.to for live chat. When you follow a payment link, the payment provider's own terms and privacy policy also apply.</p>
      <h2>4. Payments and financial information</h2><p>Biz3X uses manually issued payment links and payment instructions. Do not submit card numbers, banking passwords, one-time passwords or other payment credentials through website forms, chat or email. Payment processing is handled by the payment provider. Biz3X records relevant invoice and payment confirmation details for administration.</p>
      <h2>5. Access, retention and security</h2><p>We limit access to information to people who need it for authorized business purposes and use access controls provided by our systems. No online transmission or storage method can be guaranteed completely secure. We retain information for as long as reasonably necessary for enquiries, service delivery, account administration, legal obligations and dispute resolution.</p>
      <h2>6. Your requests</h2><p>You may contact us to request access to, correction of or deletion of personal information, subject to applicable record-keeping obligations and other lawful requirements. We may need to verify your identity before acting on a request.</p>
      <h2>7. Contact</h2><p>For privacy questions or requests, email <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a>.</p>
    </> : <>
      <h2>1. Enquiries and proposals</h2><p>Submitting an enquiry or request for quotation does not create a service contract. Biz3X will review the requirements and, where appropriate, issue a proposal describing the scope, deliverables, fees, schedule, assumptions and applicable terms. Work begins only after the required proposal or service agreement is accepted and the agreed start conditions are met.</p>
      <h2>2. Scope and responsibilities</h2><p>Services are delivered according to the written scope accepted by both parties. The client is responsible for providing accurate information, timely approvals, lawful instructions and authorized access to relevant systems. Any additional work, third-party subscriptions, advertising budgets, platform charges, hosting or other external costs are excluded unless expressly included in the proposal.</p>
      <h2>3. Subscription term</h2><p>Recurring monthly service subscriptions have a minimum initial commitment of three (3) months unless the accepted proposal or service agreement expressly states otherwise. The proposal or agreement will specify the selected duration, billing frequency, payment dates, renewal or continuation arrangements and any cancellation terms. A request to stop service does not remove payment obligations already due under an accepted agreement.</p>
      <h2>4. Fees and manual payment process</h2><p>Pricing and currency are stated in the proposal and invoice. Biz3X may send a custom payment link or payment instructions after the proposal is accepted and the invoice is issued. Payments are recorded as pending until Biz3X completes its required verification. Service activation is subject to the payment and onboarding conditions in the agreement. Never send card details, passwords or one-time passwords to Biz3X.</p>
      <h2>5. Client accounts and access</h2><p>Clients must keep account credentials confidential and notify Biz3X promptly of suspected unauthorized access. Clients retain ownership of their third-party business accounts and remain responsible for platform terms, account eligibility, permissions and final business decisions. Biz3X will use only the access and permissions agreed for the work.</p>
      <h2>6. Service limitations</h2><p>Biz3X does not guarantee search rankings, advertising performance, sales, leads, marketplace approvals or third-party platform availability. Outcomes depend on factors outside Biz3X's control. Unless expressly included in a written scope, Biz3X does not provide legal, tax, statutory accounting, audit, regulated financial or licensing advice.</p>
      <h2>7. Changes and communication</h2><p>Changes to the scope, timing, deliverables or fees must be agreed in writing. The parties will use the contact details and communication channels recorded in the proposal or client workspace for routine coordination.</p>
      <h2>8. Contact</h2><p>Questions about these terms can be sent to <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a>.</p>
    </>}
    <p className="b3x-legal-note">These website terms and policy provide general information. The signed or accepted proposal and service agreement govern the specific engagement if they contain more specific terms.</p>
  </main><SiteFooter/></div>;
}
