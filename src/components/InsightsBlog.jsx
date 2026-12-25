import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, CheckCircle2, Clock3, FileText, Pencil, Plus, Search, Send, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { SITE, byPath, pageUrl } from "../seo/routes.js";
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
  const route = byPath(path);
  canonical.href = route ? pageUrl(route) : SITE + path;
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

function SiteHeader() {
  return null; // shared header comes from SiteChrome in App.jsx
}

function SiteFooter() {
  return null; // shared footer comes from SiteChrome in App.jsx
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
        const canonicalUrl = SITE + "/insights/" + data.slug;
        setPageMeta(data.seo_title || (data.title + " | Biz3X"), data.seo_description || data.excerpt, "/insights/"+data.slug, {
          "@context":"https://schema.org",
          "@type":"Article",
          headline:data.title,
          description:data.seo_description || data.excerpt,
          image:data.cover_image_url || undefined,
          datePublished:data.published_at,
          dateModified:data.updated_at,
          author:{"@type":"Organization","name":data.author_name || "Biz3X Editorial"},
          publisher:{"@type":"Organization","name":"Biz3X","url":SITE + "/"},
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


const LEGAL_COPY = {
  privacy: {
    title: "Privacy policy",
    eyebrow: "YOUR INFORMATION",
    path: "/privacy",
    meta: "How Biz3X collects, uses, shares and protects information submitted through its website, enquiry forms, live chat and client workspace.",
  },
  terms: {
    title: "Terms of service",
    eyebrow: "WORKING TOGETHER",
    path: "/terms",
    meta: "Terms governing enquiries, proposals, subscriptions, payments and services provided by Biz3X.",
  },
  refund: {
    title: "Refund policy",
    eyebrow: "PAYMENTS",
    path: "/refund-policy",
    meta: "Biz3X has a strict no-refund policy. All fees paid for services are non-refundable. Read how payments, cancellations and ad spend work.",
  },
};

export function LegalPage({ type = "terms" }) {
  const copy = LEGAL_COPY[type] || LEGAL_COPY.terms;
  const { title } = copy;
  useEffect(() => {
    setPageMeta(title + " | Biz3X", copy.meta, copy.path);
  }, [title, copy.meta, copy.path]);
  const mail = <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a>;
  return <div className="site-shell"><SiteHeader/><main className="section-wrap b3x-legal-page"><a className="b3x-article-back" href="/"> <ArrowLeft size={15}/> Back to Biz3X</a><span className="eyebrow">BIZ3X · {copy.eyebrow}</span><h1>{title}</h1><p className="b3x-legal-updated">Effective date: 15 December 2026</p>
    {type === "privacy" && <>
      <p>This policy explains what information Biz3X collects when you use this website, contact us or work with us, what we do with it and the choices you have. If you do not agree with it, please do not use the website or submit your information.</p>
      <h2>1. Information we collect</h2><p>When you contact Biz3X, request a quotation, register for a client account or use our client workspace, we may collect information you choose to provide, such as your name, business name, email address, phone number, country, service requirements, messages, account details and billing details. We also keep records of invoices, proposals and payment confirmations related to your engagement.</p>
      <p>We do not ask for sensitive personal information. Please do not send passwords, card numbers, banking details, one-time passwords, government ID numbers or health information through website forms, live chat or email.</p>
      <h2>2. How we use information</h2><p>We use information to respond to enquiries, prepare proposals, create and administer client accounts, deliver the agreed services, issue invoices, confirm payments, provide support, keep business records, improve our website and meet legal obligations. We may contact you about your enquiry or active engagement. Marketing emails include an unsubscribe option.</p>
      <h2>3. Service providers and sharing</h2><p>Biz3X uses third-party technology providers to operate its website and workflows, including Supabase for authentication and database services, FormSubmit for enquiry email notifications and Tawk.to for live chat. These providers process information on our behalf under their own terms and privacy policies. When you follow a payment link, the payment provider's own terms and privacy policy also apply. We do not sell your personal information. We may disclose information where required by law or to protect our rights, or with your consent.</p>
      <h2>4. Payments and financial information</h2><p>Biz3X uses manually issued payment links and payment instructions. Payment processing is handled by the payment provider. Biz3X records relevant invoice and payment confirmation details for administration only.</p>
      <h2>5. Access to your accounts</h2><p>For some services you may give us access to your business accounts, such as a Google Business Profile, social media page or advertising account. We use only the access and permissions agreed for the work, and you keep ownership of your accounts.</p>
      <h2>6. Cookies and similar technologies</h2><p>The website and the tools it uses, such as live chat and sign-in, may use cookies or local storage to work properly, remember your session and understand how the site is used. You can control cookies through your browser settings, although some features may not work without them.</p>
      <h2>7. Retention and security</h2><p>We limit access to information to people who need it for authorised business purposes and use the access controls provided by our systems. No online transmission or storage method can be guaranteed completely secure. We keep information for as long as reasonably necessary for enquiries, service delivery, account administration, legal and record-keeping obligations and dispute resolution.</p>
      <h2>8. International use</h2><p>Biz3X works remotely with businesses in different countries, and our service providers may process information in countries other than your own. By using the website you understand that your information may be handled in those locations.</p>
      <h2>9. Your rights</h2><p>Depending on where you live, you may have rights to access, correct, delete or receive a copy of your personal information, to object to or restrict certain uses, and to withdraw consent. To make a request, email us. We may need to verify your identity first, and we may keep information that we are required to retain by law or for legitimate record-keeping.</p>
      <h2>10. Children</h2><p>The website and services are intended for business owners and are not directed at children. We do not knowingly collect personal information from anyone under 18.</p>
      <h2>11. Changes to this policy</h2><p>We may update this policy from time to time. The effective date above shows when it was last changed. Continued use of the website after an update means you accept the updated policy.</p>
      <h2>12. Contact</h2><p>For privacy questions or requests, email {mail}.</p>
    </>}
    {type === "terms" && <>
      <p>These terms apply to your use of the Biz3X website and to services provided by Biz3X. By using the website, submitting an enquiry, paying an invoice or using our services, you agree to these terms and to our <a href="/refund-policy">Refund policy</a> and <a href="/privacy">Privacy policy</a>. If you do not agree, please do not use the website or services.</p>
      <h2>1. Enquiries and proposals</h2><p>Submitting an enquiry or request for quotation does not create a service contract. Biz3X will review the requirements and, where appropriate, issue a proposal describing the scope, deliverables, fees, schedule, assumptions and applicable terms. Work begins only after the proposal or service agreement is accepted and the agreed start conditions are met.</p>
      <h2>2. Scope and responsibilities</h2><p>Services are delivered according to the written scope accepted by both parties. The client is responsible for providing accurate information, timely approvals, lawful instructions and authorised access to relevant systems. Delays in providing information or approvals may delay delivery. Any additional work, third-party subscriptions, advertising budgets, platform charges, hosting, domains or other external costs are excluded unless expressly included in the proposal.</p>
      <h2>3. Subscription term</h2><p>Recurring monthly service subscriptions have a minimum initial commitment of three (3) months unless the accepted proposal or service agreement expressly states otherwise. The proposal or agreement will specify the selected duration, billing frequency, payment dates, renewal or continuation arrangements and any cancellation terms. A request to stop service does not remove payment obligations already due under an accepted agreement.</p>
      <h2>4. Fees and manual payment process</h2><p>Pricing and currency are stated in the proposal and invoice. Biz3X may send a custom payment link or payment instructions after the proposal is accepted and the invoice is issued. Payments are recorded as pending until Biz3X completes its required verification. Service activation is subject to the payment and onboarding conditions in the agreement. Never send card details, passwords or one-time passwords to Biz3X. Late or unpaid invoices may lead to work being paused or the agreement being ended.</p>
      <h2>5. No refunds</h2><p>All fees paid to Biz3X are non-refundable. This includes monthly fees, one-time project fees, setup fees, add-ons and any unused part of a billing period. Please read the full <a href="/refund-policy">Refund policy</a> before you pay.</p>
      <h2>6. Advertising spend and third-party costs</h2><p>Advertising budgets and third-party platform charges are paid by the client directly to the platform or vendor. Biz3X does not collect, hold or mark up advertising spend, and platform charges are outside Biz3X's fees.</p>
      <h2>7. Client accounts and access</h2><p>Clients must keep account credentials confidential and notify Biz3X promptly of suspected unauthorised access. Clients retain ownership of their third-party business accounts and remain responsible for platform terms, account eligibility, permissions and final business decisions. Biz3X will use only the access and permissions agreed for the work.</p>
      <h2>8. Content, materials and ownership</h2><p>The client keeps ownership of its own business materials, brand assets, accounts and data. The client confirms that it has the right to give Biz3X any materials, images, text or access it provides. Ownership and use of finished deliverables are as described in the accepted proposal or agreement.</p>
      <h2>9. Confidentiality</h2><p>Biz3X will treat non-public business information shared by the client for the work as confidential and will use it only to deliver the agreed services, except where disclosure is required by law.</p>
      <h2>10. Service limitations</h2><p>Biz3X does not guarantee search rankings, advertising performance, sales, leads, marketplace approvals or third-party platform availability. Outcomes depend on factors outside Biz3X's control. Unless expressly included in a written scope, Biz3X does not provide legal, tax, statutory accounting, audit, regulated financial or licensing advice.</p>
      <h2>11. Limitation of liability</h2><p>To the extent permitted by law, Biz3X is not liable for indirect, incidental or consequential losses, including lost profits, lost revenue or lost business. To the extent permitted by law, Biz3X's total liability for any claim relating to a service is limited to the fees paid for that service.</p>
      <h2>12. Pausing or ending services</h2><p>Biz3X may pause or end services if fees are unpaid, if the client breaches these terms or the agreement, or if continuing would breach a law or a platform's rules. Ending a service does not entitle the client to a refund and does not cancel amounts already due.</p>
      <h2>13. Changes to scope and to these terms</h2><p>Changes to the scope, timing, deliverables or fees must be agreed in writing. We may update these terms from time to time. The effective date above shows when they were last changed, and continued use of the website or services means you accept the updated terms.</p>
      <h2>14. Contact</h2><p>Questions about these terms can be sent to {mail}.</p>
    </>}
    {type === "refund" && <>
      <div className="b3x-legal-callout"><b>Strict no-refund policy.</b> All fees paid to Biz3X are final and non-refundable. By paying an invoice, you confirm that you have read and agree to this policy.</div>
      <h2>1. What this policy covers</h2><p>This policy applies to every fee paid to Biz3X for services, including digital marketing, SEO, social media, website design and development, back-office support and any other service described in a Biz3X proposal, invoice or pricing page.</p>
      <h2>2. No refunds</h2><p>Biz3X does not offer refunds. Fees are not refundable once paid, for any reason, including:</p>
      <ul><li>monthly subscription fees and any part of a billing period that has been paid for but not used;</li><li>one-time, project, setup and onboarding fees, whether work has started or not;</li><li>add-ons such as Ads Management;</li><li>cancelling or stopping a service early, including during a minimum commitment period;</li><li>change of mind, change in business circumstances, or not using the service;</li><li>dissatisfaction with style, taste or preferences once the work has been delivered as agreed;</li><li>results or outcomes that differ from your expectations. Biz3X does not guarantee rankings, leads, sales or ad performance.</li></ul>
      <h2>3. Why we work this way</h2><p>When you pay, Biz3X reserves time, people and tools for your work, often before any result can be seen. For that reason, payments are final once made. We recommend using the free consultation and the written proposal to confirm the scope, deliverables and fees before you pay.</p>
      <h2>4. Advertising spend and third-party costs</h2><p>Advertising budgets and third-party charges, such as Google or Meta ad spend, domains or hosting, are paid directly to the platforms or vendors and not to Biz3X. Biz3X does not hold these funds and cannot refund them. Any refund or credit for them is subject to the rules of that platform or vendor.</p>
      <h2>5. Cancelling a subscription</h2><p>You can ask to stop a recurring subscription according to the cancellation terms in your accepted proposal or agreement, including any minimum initial commitment. Cancelling stops future billing from the effective date. It does not refund amounts already paid or cancel amounts already due.</p>
      <h2>6. Payment disputes and chargebacks</h2><p>If you have a concern about a payment or a service, please contact us first so we can look into it. Opening a payment dispute or chargeback for a service that was delivered as agreed is a breach of this policy. We may pause or end services and share records of the agreement, delivery and communications with the payment provider.</p>
      <h2>7. Your legal rights</h2><p>Nothing in this policy limits any rights you may have under laws that cannot be waived or excluded where you live.</p>
      <h2>8. Contact</h2><p>For questions about this policy or a payment, email {mail}. Please include your business name and the invoice number.</p>
    </>}
    <p className="b3x-legal-note">{type === "refund" ? "This policy forms part of Biz3X's Terms of service. The accepted proposal or service agreement may contain more specific terms for your engagement." : "These website terms and policies provide general information. The signed or accepted proposal and service agreement govern the specific engagement if they contain more specific terms."}</p>
    <p className="b3x-legal-links"><a href="/terms">Terms of service</a> · <a href="/privacy">Privacy policy</a> · <a href="/refund-policy">Refund policy</a></p>
  </main><SiteFooter/></div>;
}
