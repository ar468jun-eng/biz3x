import React,{useCallback,useEffect,useMemo,useState} from "react";
import {supabase} from "../lib/supabase";
import {RefreshCw,CalendarClock,Clock3,AlertTriangle,CheckCircle2,CalendarDays,TrendingUp,Save,Check,Search} from "lucide-react";

const money=(v,c="USD")=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c,maximumFractionDigits:2}).format(Number(v||0));}catch{return c+" "+Number(v||0).toFixed(2);}};
const isoToday=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);};
const date=v=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString():"Not set";
const dayDiff=(value)=>{if(!value)return null;const a=new Date(isoToday()+"T00:00:00"),b=new Date(String(value).slice(0,10)+"T00:00:00");return Math.round((b-a)/86400000);};
const statusLabel=(a)=>{if(a.status==="completed")return "Completed";if(a.status==="cancelled")return "Cancelled";if(a.status==="draft"||a.status==="sent")return "Awaiting acceptance";if(a.status==="accepted")return "Awaiting payment";if(a.status==="active"&&a.end_date&&dayDiff(a.end_date)<0)return "Ended · closeout needed";if(a.status==="active"&&a.end_date&&dayDiff(a.end_date)<=30)return "Ending soon";if(a.status==="active")return "Active";return a.status||"Unknown";};
const statusTone=(a)=>{const s=statusLabel(a);return s==="Active"?"active":s==="Ending soon"?"warning":s.startsWith("Ended")?"danger":s==="Awaiting payment"?"pending":"neutral";};

export default function ServiceLifecycleDashboard({user}){
 const [agreements,setAgreements]=useState([]),[invoices,setInvoices]=useState([]),[payments,setPayments]=useState([]);
 const [edits,setEdits]=useState({}),[search,setSearch]=useState(""),[filter,setFilter]=useState("all");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  setBusy(true);setError("");
  try{
   const [a,i,p]=await Promise.all([
    supabase.from("service_agreements").select("*,client:profiles!service_agreements_client_id_fkey(full_name,business_name,email,phone),proposal:proposals(title)").order("created_at",{ascending:false}).limit(500),
    supabase.from("invoices").select("id,agreement_id,invoice_number,amount,currency,status,due_at,invoice_kind,sequence_no,billing_period_start,billing_period_end").not("agreement_id","is",null).order("due_at",{ascending:true}).limit(1000),
    supabase.from("payments").select("id,invoice_id,amount,status,reference,verified_at,created_at").order("created_at",{ascending:false}).limit(1000)
   ]);
   for(const r of [a,i,p])if(r.error)throw r.error;
   setAgreements(a.data||[]);setInvoices(i.data||[]);setPayments(p.data||[]);
  }catch(e){setError(e.message||"Could not load service lifecycle.");}
  finally{setBusy(false);}
 },[]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{
  const channel=supabase.channel("biz3x-service-lifecycle-admin")
   .on("postgres_changes",{event:"*",schema:"public",table:"service_agreements"},load)
   .on("postgres_changes",{event:"*",schema:"public",table:"invoices"},load)
   .on("postgres_changes",{event:"*",schema:"public",table:"payments"},load)
   .subscribe();
  return()=>{supabase.removeChannel(channel);};
 },[load]);
 const rows=useMemo(()=>agreements.map(a=>{
  const related=invoices.filter(i=>i.agreement_id===a.id);
  const pending=related.filter(i=>!["paid","void"].includes(i.status)).sort((x,y)=>String(x.due_at||"").localeCompare(String(y.due_at||"")));
  const verified=related.reduce((sum,i)=>sum+payments.filter(p=>p.invoice_id===i.id&&p.status==="verified").reduce((n,p)=>n+Number(p.amount||0),0),0);
  const paidPeriods=related.filter(i=>i.status==="paid").length;
  const remaining=dayDiff(a.end_date);
  const totalDays=a.start_date&&a.end_date?Math.max(1,dayDiff(a.end_date)+Math.max(0,-dayDiff(a.start_date))):0;
  const elapsed=a.start_date?Math.max(0,dayDiff(isoToday())===null?0:-dayDiff(a.start_date)):0;
  const progress=a.status==="active"&&a.start_date&&a.end_date?Math.max(0,Math.min(100,Math.round((elapsed/Math.max(1,Math.abs(dayDiff(a.end_date))+elapsed))*100))):0;
  return {...a,related,pending,nextDue:pending[0]||null,verified,paidPeriods,remaining,progress};
 }),[agreements,invoices,payments]);
 const recurring=rows.filter(a=>!["completed","cancelled"].includes(a.status));
 const active=recurring.filter(a=>a.status==="active"&&(a.remaining===null||a.remaining>=0));
 const ending=active.filter(a=>a.remaining!==null&&a.remaining<=30);
 const ended=recurring.filter(a=>a.status==="active"&&a.remaining!==null&&a.remaining<0);
 const awaiting=recurring.filter(a=>["sent","accepted"].includes(a.status));
 const mrrByCurrency=active.filter(a=>a.payment_choice==="monthly").reduce((acc,a)=>{const c=a.currency||"USD";acc[c]=(acc[c]||0)+Number(a.monthly_amount||0);return acc;},{});
 const mrrLabel=Object.entries(mrrByCurrency).map(([c,v])=>money(v,c)).join(" · ")||"—";
 const filtered=rows.filter(a=>{
  const q=search.toLowerCase();
  const matches=!q||[a.title,a.agreement_number,a.client?.business_name,a.client?.full_name,a.client?.email].some(v=>String(v||"").toLowerCase().includes(q));
  const label=statusLabel(a);
  const state=filter==="all"||(filter==="active"&&a.status==="active"&&(a.remaining===null||a.remaining>=0))||(filter==="ending"&&label==="Ending soon")||(filter==="ended"&&label.startsWith("Ended"))||(filter==="awaiting"&&["sent","accepted"].includes(a.status))||(filter==="completed"&&["completed","cancelled"].includes(a.status));
  return matches&&state;
 }).sort((a,b)=>{
  const order=x=>x.status==="active"?(x.remaining??99999):x.status==="accepted"?-2:x.status==="sent"?-1:999999;
  return order(a)-order(b);
 });
 const saveDates=async(a)=>{
  const v=edits[a.id]||{start_date:a.start_date||"",end_date:a.end_date||""};
  if(v.start_date&&v.end_date&&v.end_date<v.start_date){setError("End date cannot be earlier than the service start date.");return;}
  setBusy(true);setError("");setNotice("");
  const patch={start_date:v.start_date||null,end_date:v.end_date||null,updated_at:new Date().toISOString()};
  if(a.status==="active"&&!a.activated_at&&v.start_date)patch.activated_at=new Date(v.start_date+"T00:00:00").toISOString();
  const {error:e}=await supabase.from("service_agreements").update(patch).eq("id",a.id);
  if(e)setError(e.message);else{setNotice("Service dates updated for "+a.agreement_number+".");setEdits(s=>({...s,[a.id]:undefined}));await load();}
  setBusy(false);
 };
 const markCompleted=async(a)=>{
  if(!window.confirm("Mark "+a.title+" as completed? This closes the active service record."))return;
  setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.from("service_agreements").update({status:"completed",updated_at:new Date().toISOString()}).eq("id",a.id);
  if(e)setError(e.message);else{setNotice(a.title+" marked completed.");await load();}
  setBusy(false);
 };
 const metrics=[
  {label:"Active services",value:active.length,detail:"Currently within service dates",icon:CheckCircle2,tone:"active"},
  {label:"Ending in 30 days",value:ending.length,detail:"Renewal attention required",icon:CalendarClock,tone:"warning"},
  {label:"Ended · closeout",value:ended.length,detail:"Active records past end date",icon:AlertTriangle,tone:"danger"},
  {label:"Awaiting activation",value:awaiting.length,detail:"Acceptance or payment pending",icon:Clock3,tone:"pending"}
 ];
 return <div className="biz-lifecycle">
  <div className="biz-panel biz-lifecycle-hero"><div><p className="biz-workspace-eyebrow">OPERATIONS CONTROL</p><h2>Service lifecycle monitor</h2><p>One live view of recurring services, activation dates, contract end dates, billing and renewal attention.</p></div><button className="biz-btn secondary" onClick={load} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>
  {error&&<div className="biz-alert error">{error}</div>}{notice&&<div className="biz-alert success"><CheckCircle2 size={16}/>{notice}</div>}
  <div className="biz-lifecycle-metrics">{metrics.map(m=><article className={"biz-stat-card tone-"+m.tone} key={m.label}><div><span>{m.label}</span><strong>{m.value}</strong><small>{m.detail}</small></div><m.icon size={21}/></article>)}</div>
  <div className="biz-lifecycle-summary"><div><span>Monthly recurring value</span><strong>{mrrLabel}</strong><small>Active monthly agreements only</small></div><div><span>Services tracked</span><strong>{rows.length}</strong><small>Recurring service agreements</small></div><div><span>Next invoice due</span><strong>{date(invoices.filter(i=>!["paid","void"].includes(i.status)&&i.due_at&&i.due_at>=isoToday()).sort((a,b)=>a.due_at.localeCompare(b.due_at))[0]?.due_at)}</strong><small>Across all tracked agreements</small></div></div>
  <section className="biz-panel">
   <div className="biz-panel-heading"><div><h2>Service portfolio</h2><p>Monitor start/end dates and act before a service expires.</p></div><span>{filtered.length} records</span></div>
   <div className="biz-lifecycle-toolbar"><label className="biz-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search client, service or agreement"/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All services</option><option value="active">Active</option><option value="ending">Ending soon</option><option value="ended">Ended · closeout</option><option value="awaiting">Awaiting activation</option><option value="completed">Completed / cancelled</option></select></div>
   <div className="biz-lifecycle-list">{filtered.map(a=>{
    const tone=statusTone(a),edit=edits[a.id]||{start_date:a.start_date||"",end_date:a.end_date||""};
    return <article className="biz-lifecycle-card" key={a.id}>
     <div className="biz-lifecycle-card-head"><div><span className="biz-lifecycle-ref">{a.agreement_number}</span><h3>{a.title}</h3><p>{a.client?.business_name||a.client?.full_name||"Client"} · {a.client?.email||"No email"}</p></div><span className={"biz-lifecycle-pill "+tone}>{statusLabel(a)}</span></div>
     <div className="biz-lifecycle-dates"><div><span>Service started</span><strong>{date(a.start_date)}</strong><small>{a.activated_at?"Activated "+new Date(a.activated_at).toLocaleDateString():"Not activated yet"}</small></div><div><span>Service ends</span><strong>{date(a.end_date)}</strong><small>{a.remaining===null?"End date pending":a.remaining<0?Math.abs(a.remaining)+" days past end":a.remaining===0?"Ends today":a.remaining+" days remaining"}</small></div><div><span>Contract</span><strong>{a.duration_months} months</strong><small>{a.payment_choice==="full_advance"?"Full advance":"Monthly billing"} · {money(a.monthly_amount,a.currency)}/mo</small></div><div><span>Billing</span><strong>{a.paidPeriods}/{a.duration_months} paid</strong><small>{a.nextDue?"Next payment due "+date(a.nextDue.due_at):"No pending invoice"}</small></div></div>
     {a.status==="active"&&a.start_date&&a.end_date&&<div className="biz-lifecycle-progress"><div><span>Term progress</span><strong>{a.progress}%</strong></div><div className="biz-lifecycle-progress-track"><i style={{width:a.progress+"%"}}/></div></div>}
     <div className="biz-lifecycle-actions">
      <details><summary><CalendarDays size={14}/> Manage service dates</summary><div className="biz-lifecycle-date-edit"><label>Start date<input type="date" value={edit.start_date} onChange={e=>setEdits(s=>({...s,[a.id]:{...edit,start_date:e.target.value}}))}/></label><label>End date<input type="date" value={edit.end_date} min={edit.start_date||undefined} onChange={e=>setEdits(s=>({...s,[a.id]:{...edit,end_date:e.target.value}}))}/></label><button className="biz-btn primary mini" disabled={busy} onClick={()=>saveDates(a)}><Save size={13}/> Save dates</button></div></details>
      {a.status==="active"&&<button className="biz-btn secondary mini" disabled={busy} onClick={()=>markCompleted(a)}><Check size={13}/> Mark completed</button>}
     </div>
    </article>;
   })}{!filtered.length&&<p className="biz-empty">No service agreements match this view.</p>}</div>
  </section>
  <p className="biz-workspace-footnote">Service dates are recorded on each agreement. A service becomes active only after Biz3X verifies the required payment. “Ending soon” is calculated from the contract end date; it does not automatically renew or stop a service.</p>
 </div>;
}
