import React,{useCallback,useEffect,useState} from "react";
import {supabase} from "../lib/supabase";
import {RefreshCw,CalendarClock,CheckCircle2,Clock3,AlertCircle} from "lucide-react";

const date=value=>value?new Date(String(value).slice(0,10)+"T00:00:00").toLocaleDateString():"Not set";
const daysUntil=value=>{if(!value)return null;const today=new Date();today.setHours(0,0,0,0);const end=new Date(String(value).slice(0,10)+"T00:00:00");return Math.ceil((end-today)/86400000);};
const statusFor=a=>{if(a.status==="active"){const left=daysUntil(a.end_date);if(left!==null&&left<0)return {label:"Expired · contact support",tone:"#a54848"};if(left!==null&&left<=30)return {label:"Active · renewal approaching",tone:"#98651c"};return {label:"Active",tone:"#18765b"};}if(a.status==="accepted")return {label:"Awaiting invoice / payment",tone:"#8a641f"};if(a.status==="sent")return {label:"Agreement awaiting acceptance",tone:"#526a9a"};if(a.status==="completed")return {label:"Completed",tone:"#68736d"};if(a.status==="cancelled")return {label:"Cancelled",tone:"#68736d"};return {label:String(a.status||"Pending").replaceAll("_"," "),tone:"#68736d"};};

export default function ClientSubscriptionSummary({user}){
 const [items,setItems]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const load=useCallback(async()=>{if(!user?.id)return;setBusy(true);setError("");const {data,error:e}=await supabase.from("service_agreements").select("id,agreement_number,title,status,duration_months,payment_choice,monthly_amount,currency,start_date,end_date,activated_at,created_at").eq("client_id",user.id).order("created_at",{ascending:false}).limit(50);if(e)setError("Subscription details are temporarily unavailable.");else setItems(data||[]);setBusy(false);},[user?.id]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{if(!user?.id)return;const channel=supabase.channel("client-subscriptions-"+user.id).on("postgres_changes",{event:"*",schema:"public",table:"service_agreements",filter:"client_id=eq."+user.id},load).subscribe();return()=>{supabase.removeChannel(channel);};},[user?.id,load]);
 const active=items.filter(a=>a.status==="active");
 return <section className="biz-panel" style={{marginBottom:18}}>
  <div className="biz-panel-heading"><div><h2>My subscription status</h2><p>Check activation, subscription term and days remaining.</p></div><button className="biz-btn secondary mini" onClick={load} disabled={busy}><RefreshCw size={13}/> Refresh</button></div>
  {error&&<p className="biz-muted"><AlertCircle size={14}/> {error}</p>}
  {!error&&!items.length&&!busy&&<p className="biz-empty">No subscription is active yet. Create an RFQ to get started; your subscription begins after Biz3X confirms payment and activates the service.</p>}
  {items.map(a=>{const status=statusFor(a),left=daysUntil(a.end_date),isActive=a.status==="active"&&left!==null&&left>=0;return <article key={a.id} style={{padding:"14px 0",borderTop:"1px solid #edf0ed",display:"grid",gap:9}}>
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}><div><strong style={{color:"#193b34"}}>{a.title||"Biz3X service subscription"}</strong><small style={{display:"block",color:"#829087",marginTop:4}}>{a.agreement_number||"Service agreement"} · {a.duration_months||"—"} month term</small></div><span style={{fontSize:11,fontWeight:800,color:status.tone,background:"#f5f7f4",padding:"7px 10px",borderRadius:30}}>{status.label}</span></div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10}}><div><small style={{color:"#849087"}}>START DATE</small><strong style={{display:"block",fontSize:13}}>{date(a.start_date)}</strong></div><div><small style={{color:"#849087"}}>END DATE</small><strong style={{display:"block",fontSize:13}}>{date(a.end_date)}</strong></div><div><small style={{color:"#849087"}}>DAYS REMAINING</small><strong style={{display:"block",fontSize:13}}>{a.status!=="active"?"—":left===null?"Awaiting end date":left<0?"Expired":left===0?"Ends today":left+" days"}</strong></div><div><small style={{color:"#849087"}}>BILLING</small><strong style={{display:"block",fontSize:13}}>{a.payment_choice==="full_advance"?"Full advance":"Monthly"} · {a.currency||"USD"} {Number(a.monthly_amount||0).toLocaleString()}</strong></div></div>
   {isActive&&<div style={{height:6,background:"#edf1ed",borderRadius:8,overflow:"hidden"}}><div style={{height:"100%",width:Math.max(0,Math.min(100,((a.duration_months*30-left)/(a.duration_months*30))*100))+"%",background:"#78a34c",borderRadius:8}}/></div>}
  </article>;})}
  <p className="biz-workspace-footnote" style={{marginBottom:0}}>A subscription becomes active only after Biz3X verifies payment. Remaining days are calculated from the recorded service end date; renewals are confirmed by Biz3X.</p>
 </section>;
}
