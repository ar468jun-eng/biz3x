import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { Activity, ArrowUpRight, Building2, CalendarDays, CheckCircle2, ChevronRight, Download, FileText, Filter, Globe2, Mail, MapPin, MessageSquare, Paperclip, Phone, Plus, RefreshCw, Search, ShieldCheck, Target, Upload, Users, X } from "lucide-react";
import "./outreach-crm.css";

const hostLabel = value => { try { return new URL(value).hostname; } catch { return value || "Invalid URL"; } };\nconst fmtDate = v => v ? new Date(v).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const fmtDateTime = v => v ? new Date(v).toLocaleString() : "—";
const safe = v => v || "Not publicly listed";
const statusLabel = v => String(v||"not_emailed").replaceAll("_"," ");
const emptyProfile = {business_type:"",cuisine:[],service_style:[],operating_status:"",ownership_status:"",street_address:"",county:"",postal_code:"",neighborhood:"",menu_url:"",ordering_url:"",reservation_url:"",contact_page_url:"",booking_url:"",catering_url:"",delivery_platforms:[],opening_hours:{},social_profiles:{},listing_profiles:{},reputation:{},website_status:"uncertain",website_audit:{},activity_signals:[],opportunity_assessment:{},qualification:{},source_records:[],verification_status:"partially_verified",research_summary:""};

export default function OutreachCRM({user}) {
 const [tab,setTab]=useState("pipeline"),[prospects,setProspects]=useState([]),[profiles,setProfiles]=useState({}),[reports,setReports]=useState([]),[files,setFiles]=useState([]),[campaigns,setCampaigns]=useState([]),[activities,setActivities]=useState([]);
 const [selected,setSelected]=useState(null),[search,setSearch]=useState(""),[status,setStatus]=useState("all"),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [showNew,setShowNew]=useState(false),[newLead,setNewLead]=useState({business_name:"",email:"",phone:"",city:"",state_region:"",country:"United States",website_url:"",contact_source_url:"",observation:""});
 const [note,setNote]=useState(""),[upload,setUpload]=useState(null),[fileCategory,setFileCategory]=useState("research");
 const load=useCallback(async()=>{
  if(!supabase)return;
  setLoading(true);setError("");
  try{
   const [p,pr,r,f,c]=await Promise.all([
    supabase.from("outreach_prospects").select("*").order("created_at",{ascending:false}).limit(2000),
    supabase.from("outreach_prospect_profiles").select("*"),
    supabase.from("outreach_daily_reports").select("*").order("report_date",{ascending:false}).limit(180),
    supabase.from("outreach_files").select("*").order("created_at",{ascending:false}).limit(500),
    supabase.from("outreach_campaigns").select("*").order("created_at",{ascending:false}).limit(100)
   ]);
   for(const x of [p,pr,r,f,c])if(x.error)throw x.error;
   setProspects(p.data||[]);setProfiles(Object.fromEntries((pr.data||[]).map(x=>[x.prospect_id,x])));
   setReports(r.data||[]);setFiles(f.data||[]);setCampaigns(c.data||[]);
  }catch(e){setError(e.message||"Unable to load outreach records. Check staff permissions and connection.");}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{load();},[load]);
 const stats=useMemo(()=>({
  total:prospects.length,ready:prospects.filter(x=>x.email&&!["unsubscribed","not_interested"].includes(x.status)&&x.email_delivery_status==="not_sent").length,
  sent:prospects.filter(x=>["sent","replied","converted"].includes(x.status)).length,
  replied:prospects.filter(x=>x.status==="replied").length,
  noWebsite:prospects.filter(x=>profiles[x.id]?.website_status==="no_website_found").length,
  verified:prospects.filter(x=>profiles[x.id]?.verification_status==="verified").length
 }),[prospects,profiles]);
 const filtered=useMemo(()=>prospects.filter(p=>{
  const q=search.trim().toLowerCase();const match=!q||[p.business_name,p.email,p.phone,p.city,p.state_region,p.country,p.website_url,p.observation,p.notes].join(" ").toLowerCase().includes(q);
  return match&&(status==="all"||p.status===status);
 }),[prospects,search,status]);
 const selectLead=async lead=>{
  setSelected(lead);setNote("");
  const {data,error:e}=await supabase.from("outreach_activities").select("*").eq("prospect_id",lead.id).order("occurred_at",{ascending:false}).limit(50);
  if(!e)setActivities(data||[]);
 };
 const saveNew=async e=>{
  e.preventDefault();setBusy(true);setError("");setNotice("");
  const payload={...newLead,business_name:newLead.business_name.trim(),email:newLead.email.trim(),normalized_email:newLead.email.trim().toLowerCase()||null};
  if(!payload.business_name){setError("Business name is required.");setBusy(false);return;}
  if(!payload.email){delete payload.email;delete payload.normalized_email;}
  const {data,error:e2}=await supabase.from("outreach_prospects").insert(payload).select("*").single();
  if(e2)setError(e2.message);else{await supabase.from("outreach_activities").insert({prospect_id:data.id,activity_type:"research",subject:"Lead added to CRM",body:"Manually added from the Biz3X Outreach CRM.",created_by:user.id});setNotice("Prospect added.");setShowNew(false);setNewLead({business_name:"",email:"",phone:"",city:"",state_region:"",country:"United States",website_url:"",contact_source_url:"",observation:""});await load();}
  setBusy(false);
 };
 const updateLead=async(patch,profilePatch)=>{
  if(!selected)return;setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.from("outreach_prospects").update({...patch,updated_at:new Date().toISOString()}).eq("id",selected.id);
  if(e){setError(e.message);setBusy(false);return;}
  if(profilePatch){const {prospect_id:ignoredProspectId,...cleanProfile}=profilePatch;const {error:pe}=await supabase.from("outreach_prospect_profiles").upsert({prospect_id:selected.id,...cleanProfile,updated_at:new Date().toISOString()});if(pe){setError(pe.message);setBusy(false);return;}}
  setNotice("Prospect profile saved.");await load();const fresh={...selected,...patch};setSelected(fresh);setBusy(false);
 };
 const addNote=async()=>{
  if(!selected||!note.trim())return;setBusy(true);
  const {error:e}=await supabase.from("outreach_activities").insert({prospect_id:selected.id,activity_type:"note",subject:"CRM note",body:note.trim(),created_by:user.id});
  if(e)setError(e.message);else{setNote("");const {data}=await supabase.from("outreach_activities").select("*").eq("prospect_id",selected.id).order("occurred_at",{ascending:false}).limit(50);setActivities(data||[]);setNotice("Note added to activity timeline.");}
  setBusy(false);
 };
 const addCampaign=async()=>{
  const name=window.prompt("Campaign name");if(!name?.trim())return;
  const {error:e}=await supabase.from("outreach_campaigns").insert({name:name.trim(),industry:"Restaurants",target_market:"United States",hourly_email_limit:4,created_by:user.id});
  if(e)setError(e.message);else{setNotice("Campaign created.");await load();}
 };
 const uploadFile=async()=>{
  if(!upload)return;setBusy(true);setError("");
  const path=(selected?.id||"general")+"/"+Date.now()+"-"+upload.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const {error:e}=await supabase.storage.from("outreach-files").upload(path,upload,{upsert:false,contentType:upload.type||"application/octet-stream"});
  if(e){setError(e.message);setBusy(false);return;}
  const {error:ie}=await supabase.from("outreach_files").insert({prospect_id:selected?.id||null,file_name:upload.name,storage_path:path,mime_type:upload.type||null,file_size:upload.size,category:fileCategory,uploaded_by:user.id});
  if(ie){await supabase.storage.from("outreach-files").remove([path]);setError(ie.message);}else{setNotice("File uploaded to the private CRM library.");setUpload(null);await load();}
  setBusy(false);
 };
 const openFile=async file=>{
  const {data,error:e}=await supabase.storage.from("outreach-files").createSignedUrl(file.storage_path,300);
  if(e){setError(e.message);return;}if(data?.signedUrl)window.open(data.signedUrl,"_blank","noopener,noreferrer");
 };
 const exportCsv=()=>{
  const headers=["Business","Email","Phone","City","State","Country","Website","Status","Delivery status","Created"];
  const rows=filtered.map(p=>[p.business_name,p.email,p.phone,p.city,p.state_region,p.country,p.website_url,p.status,p.email_delivery_status,p.created_at]);
  const csv=[headers,...rows].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="biz3x-outreach-prospects.csv";a.click();URL.revokeObjectURL(url);
 };
 const profile=selected?profiles[selected.id]||emptyProfile:emptyProfile;
 const updateProfileField=(key,value)=>setProfiles(v=>({...v,[selected.id]:{...(v[selected.id]||emptyProfile),[key]:value}}));
 const saveProfile=()=>{const p=profiles[selected.id]||emptyProfile;updateLead({},{...p,prospect_id:undefined});};
 return <div className="oc-crm">
  <div className="oc-hero"><div><div className="oc-kicker"><span/> BIZ3X GROWTH INTELLIGENCE</div><h2>Outreach <em>CRM</em></h2><p>One command centre for prospect research, qualification, engagement history and campaign assets.</p></div><div className="oc-hero-actions"><button className="oc-btn ghost" onClick={load}><RefreshCw size={15}/> Refresh</button><button className="oc-btn light" onClick={()=>setShowNew(true)}><Plus size={16}/> Add prospect</button></div></div>
  <div className="oc-stats">
   {[["Total prospects",stats.total,Building2],["Email-ready",stats.ready,Mail],["Contacted",stats.sent,Target],["Replies",stats.replied,MessageSquare],["No website found",stats.noWebsite,Globe2],["Verified profiles",stats.verified,ShieldCheck]].map(([label,value,Icon])=><article key={label}><span><Icon size={16}/>{label}</span><strong>{value.toLocaleString()}</strong></article>)}
  </div>
  <div className="oc-tabs">{[["pipeline","Pipeline"],["campaigns","Campaigns"],["reports","Reports"],["files","File library"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}{id==="files"&&<small>{files.length}</small>}</button>)}</div>
  {error&&<div className="oc-alert error">{error}</div>}{notice&&<div className="oc-alert success">{notice}</div>}
  {loading?<div className="oc-empty"><RefreshCw className="oc-spin"/> Loading your outreach workspace…</div>:tab==="pipeline"?<>
   <div className="oc-toolbar"><label className="oc-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search business, email, city, website…"/></label><label className="oc-filter"><Filter size={15}/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{["not_emailed","sent","replied","bounced","deferred","unsubscribed","skipped","converted","not_interested"].map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><button className="oc-btn outline" onClick={exportCsv}><Download size={15}/> Export CSV</button></div>
   <div className="oc-table-wrap"><table className="oc-table"><thead><tr><th>Business</th><th>Location</th><th>Contact</th><th>Website</th><th>Verification</th><th>Outreach</th><th>Added</th><th/></tr></thead><tbody>{filtered.map(p=><tr key={p.id} onClick={()=>selectLead(p)}><td><strong>{p.business_name}</strong><small>{profiles[p.id]?.business_type||"Restaurant prospect"}</small></td><td>{[p.city,p.state_region].filter(Boolean).join(", ")||"Location not verified"}<small>{p.country}</small></td><td>{p.email||"No public email"}<small>{p.phone||"No public phone"}</small></td><td>{p.website_url?<a href={p.website_url} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>{hostLabel(p.website_url)}</a>:<span className="oc-muted">Not found / unknown</span>}</td><td><span className={"oc-pill "+(profiles[p.id]?.verification_status||"partial")}>{statusLabel(profiles[p.id]?.verification_status||"partially_verified")}</span></td><td><span className={"oc-pill "+p.status}>{statusLabel(p.status)}</span><small>{statusLabel(p.email_delivery_status)}</small></td><td>{fmtDate(p.created_at)}</td><td><ChevronRight size={17}/></td></tr>)}</tbody></table>{!filtered.length&&<div className="oc-empty">No prospects match these filters.</div>}</div>
  </>:tab==="campaigns"?<div className="oc-card"><div className="oc-section-head"><div><h3>Campaign workspace</h3><p>Organise prospecting by market, industry and operating status.</p></div><button className="oc-btn primary" onClick={addCampaign}><Plus size={15}/> New campaign</button></div>{campaigns.length?campaigns.map(c=><article className="oc-campaign" key={c.id}><div><strong>{c.name}</strong><p>{c.industry} · {c.target_market}</p></div><span className={"oc-pill "+c.status}>{c.status}</span><small>Research target: {c.daily_research_target||"Open"} · Hourly email cap: {c.hourly_email_limit}</small></article>):<div className="oc-empty">No campaigns created yet. Your existing restaurant outreach automation remains separate and continues using its configured safeguards.</div>}</div>
  :tab==="reports"?<div className="oc-card"><div className="oc-section-head"><div><h3>Daily outreach reports</h3><p>Reports generated by the scheduled Biz3X reporting workflow.</p></div></div>{reports.map(r=><article className="oc-report" key={r.id}><div className="oc-report-date"><CalendarDays size={17}/><strong>{fmtDate(r.report_date)}</strong></div><div className="oc-report-metrics"><span>{r.total_prospects} total</span><span>{r.emailed_count} emailed</span><span>{r.not_emailed_count} not emailed</span><span>{r.replied_count} replies</span><span>{r.bounced_count} bounces</span></div><span className={"oc-pill "+r.email_status}>{r.email_status}</span><details><summary>View report</summary><h4>{r.report_subject}</h4><pre>{r.report_body||"No report body stored."}</pre></details></article>)}{!reports.length&&<div className="oc-empty">No daily reports have been recorded yet.</div>}</div>
  :<div className="oc-card"><div className="oc-section-head"><div><h3>Outreach file library</h3><p>Private campaign assets, research exports, templates and report attachments.</p></div><div className="oc-upload-control"><select value={fileCategory} onChange={e=>setFileCategory(e.target.value)}><option value="research">Research</option><option value="report">Report</option><option value="attachment">Attachment</option><option value="email_template">Email template</option><option value="export">Export</option><option value="other">Other</option></select><label className="oc-btn primary"><Upload size={15}/> Choose file<input type="file" onChange={e=>setUpload(e.target.files?.[0]||null)}/></label><button className="oc-btn primary" disabled={!upload||busy} onClick={uploadFile}>Upload</button></div></div>{upload&&<p className="oc-upload-selected">{upload.name} · {(upload.size/1024).toFixed(1)} KB</p>}<div className="oc-file-grid">{files.map(f=><article key={f.id}><FileText size={21}/><div><strong>{f.file_name}</strong><small>{f.category} · {fmtDateTime(f.created_at)} · {f.file_size?Math.round(f.file_size/1024)+" KB":"Size unknown"}</small></div><button className="oc-icon-btn" onClick={()=>openFile(f)} aria-label={"Open "+f.file_name}><Download size={16}/></button></article>)}</div>{!files.length&&<div className="oc-empty">No files yet. Upload your research files, campaign exports, approved templates or reports here.</div>}</div>}
  {selected&&<div className="oc-drawer-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><section className="oc-drawer"><header><div><span className="oc-kicker">PROSPECT INTELLIGENCE</span><h3>{selected.business_name}</h3><p>{[selected.city,selected.state_region,selected.country].filter(Boolean).join(", ")}</p></div><button className="oc-icon-btn" onClick={()=>setSelected(null)}><X size={20}/></button></header>
   <div className="oc-drawer-actions">{selected.email&&<a href={"mailto:"+selected.email}><Mail size={15}/> Email</a>}{selected.phone&&<a href={"tel:"+selected.phone}><Phone size={15}/> Call</a>}{selected.website_url&&<a href={selected.website_url} target="_blank" rel="noreferrer"><Globe2 size={15}/> Website</a>}</div>
   <div className="oc-detail-grid">
    <label>Business name<input value={selected.business_name||""} onChange={e=>setSelected(v=>({...v,business_name:e.target.value}))}/></label><label>Official email<input value={selected.email||""} onChange={e=>setSelected(v=>({...v,email:e.target.value}))}/></label><label>Public phone<input value={selected.phone||""} onChange={e=>setSelected(v=>({...v,phone:e.target.value}))}/></label><label>Website URL<input value={selected.website_url||""} onChange={e=>setSelected(v=>({...v,website_url:e.target.value}))}/></label><label>City<input value={selected.city||""} onChange={e=>setSelected(v=>({...v,city:e.target.value}))}/></label><label>State / Region<input value={selected.state_region||""} onChange={e=>setSelected(v=>({...v,state_region:e.target.value}))}/></label><label>ZIP / Postal code<input value={profile.postal_code||""} onChange={e=>updateProfileField("postal_code",e.target.value)}/></label><label>Street address<input value={profile.street_address||""} onChange={e=>updateProfileField("street_address",e.target.value)}/></label>
    <label>Business type<input value={profile.business_type||""} onChange={e=>updateProfileField("business_type",e.target.value)}/></label><label>Cuisine<input value={(profile.cuisine||[]).join(", ")} onChange={e=>updateProfileField("cuisine",e.target.value.split(",").map(x=>x.trim()).filter(Boolean))}/></label><label>Ownership status<input value={profile.ownership_status||""} onChange={e=>updateProfileField("ownership_status",e.target.value)}/></label><label>Operating status<input value={profile.operating_status||""} onChange={e=>updateProfileField("operating_status",e.target.value)}/></label>
    <label>Menu URL<input value={profile.menu_url||""} onChange={e=>updateProfileField("menu_url",e.target.value)}/></label><label>Online ordering URL<input value={profile.ordering_url||""} onChange={e=>updateProfileField("ordering_url",e.target.value)}/></label><label>Reservations URL<input value={profile.reservation_url||""} onChange={e=>updateProfileField("reservation_url",e.target.value)}/></label><label>Contact page URL<input value={profile.contact_page_url||""} onChange={e=>updateProfileField("contact_page_url",e.target.value)}/></label>
    <label>Website status<select value={profile.website_status||"uncertain"} onChange={e=>updateProfileField("website_status",e.target.value)}><option value="present">Website present</option><option value="no_website_found">No website found</option><option value="uncertain">Uncertain</option></select></label><label>Verification<select value={profile.verification_status||"partially_verified"} onChange={e=>updateProfileField("verification_status",e.target.value)}>{["verified","partially_verified","uncertain","conflicting","not_found"].map(x=><option key={x} value={x}>{statusLabel(x)}</option>)}</select></label>
    <label>Outreach status<select value={selected.status||"not_emailed"} onChange={e=>setSelected(v=>({...v,status:e.target.value}))}>{["not_emailed","sent","replied","bounced","deferred","unsubscribed","skipped","converted","not_interested"].map(x=><option key={x} value={x}>{statusLabel(x)}</option>)}</select></label><label>Delivery status<select value={selected.email_delivery_status||"not_sent"} onChange={e=>setSelected(v=>({...v,email_delivery_status:e.target.value}))}>{["not_sent","sent","delivered","deferred","bounced","failed","unknown"].map(x=><option key={x} value={x}>{statusLabel(x)}</option>)}</select></label>
    <label className="wide">Research observations<textarea value={selected.observation||""} onChange={e=>setSelected(v=>({...v,observation:e.target.value}))}/></label><label className="wide">CRM notes<textarea value={selected.notes||""} onChange={e=>setSelected(v=>({...v,notes:e.target.value}))}/></label><label className="wide">Research summary<textarea value={profile.research_summary||""} onChange={e=>updateProfileField("research_summary",e.target.value)}/></label>
   </div>
   <div className="oc-drawer-save"><button className="oc-btn primary" disabled={busy} onClick={()=>updateLead({business_name:selected.business_name,email:selected.email||null,phone:selected.phone||null,website_url:selected.website_url||null,city:selected.city||null,state_region:selected.state_region||null,status:selected.status,email_delivery_status:selected.email_delivery_status,observation:selected.observation||null,notes:selected.notes||null},{...profile,prospect_id:undefined})}>Save prospect profile</button></div>
   <div className="oc-card oc-activity"><div className="oc-section-head"><div><h4>Activity timeline</h4><p>Calls, notes, email events and research history.</p></div></div><div className="oc-note-add"><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Add an internal note…"/><button className="oc-btn primary" onClick={addNote} disabled={busy||!note.trim()}>Add note</button></div>{activities.map(a=><article key={a.id}><span className="oc-activity-dot"/><div><strong>{a.subject||statusLabel(a.activity_type)}</strong><p>{a.body||a.outcome||"Activity recorded."}</p><small>{fmtDateTime(a.occurred_at)} · {statusLabel(a.activity_type)}</small></div></article>)}{!activities.length&&<p className="oc-muted">No activity has been logged yet.</p>}</div>
   <div className="oc-card oc-activity"><div className="oc-section-head"><div><h4>Prospect files</h4><p>Files linked to this business.</p></div></div>{files.filter(f=>f.prospect_id===selected.id).map(f=><article key={f.id}><FileText size={18}/><div><strong>{f.file_name}</strong><small>{fmtDateTime(f.created_at)}</small></div><button className="oc-icon-btn" onClick={()=>openFile(f)}><Download size={16}/></button></article>)}<label className="oc-btn outline"><Paperclip size={15}/> Attach file<input type="file" onChange={e=>{setUpload(e.target.files?.[0]||null);setFileCategory("attachment");}}/></label>{upload&&<button className="oc-btn primary" disabled={busy} onClick={uploadFile}>Upload to this prospect</button>}</div>
  </section></div>}
  {showNew&&<div className="oc-drawer-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowNew(false)}><form className="oc-new-modal" onSubmit={saveNew}><button type="button" className="oc-icon-btn oc-close" onClick={()=>setShowNew(false)}><X size={19}/></button><span className="oc-kicker">NEW CRM RECORD</span><h3>Add a prospect</h3><div className="oc-detail-grid">{[["business_name","Business name"],["email","Official email"],["phone","Public phone"],["city","City"],["state_region","State / Region"],["country","Country"],["website_url","Website URL"],["contact_source_url","Source URL"]].map(([k,l])=><label key={k}>{l}<input value={newLead[k]} onChange={e=>setNewLead(v=>({...v,[k]:e.target.value}))}/></label>)}<label className="wide">Research observation<textarea value={newLead.observation} onChange={e=>setNewLead(v=>({...v,observation:e.target.value}))}/></label></div><button className="oc-btn primary" disabled={busy||!newLead.business_name.trim()}>{busy?"Saving…":"Create prospect"}</button></form></div>}
 </div>;
}
