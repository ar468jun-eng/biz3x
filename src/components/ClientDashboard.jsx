import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, LogOut, ShieldCheck, Users, FileText, CreditCard, BarChart3, LayoutDashboard, Search, Plus, RefreshCw, CheckCircle2, Clock3, AlertCircle, X, UserCog, Mail } from "lucide-react";
import EmailCenter from "./EmailCenter";
import RFQCenter from "./RFQCenter";
import NotificationCenter from "./NotificationCenter";
import ServiceCycleCenter from "./ServiceCycleCenter";
import ServiceLifecycleDashboard from "./ServiceLifecycleDashboard";
import BusinessDirectory from "./BusinessDirectory";
import BillingProfileCenter from "./BillingProfileCenter";
import InvoiceGenerator from "./InvoiceGenerator";
import ClientSubscriptionSummary from "./ClientSubscriptionSummary";
import ClientInvoiceCenter from "./ClientInvoiceCenter";
import { ClipboardList, CalendarClock, ReceiptText } from "lucide-react";
import { supabase } from "../lib/supabase";
import "./dashboard.css";

const roleLabels={owner:"Owner / Super Admin",admin:"Administrator",sales:"Sales Team",client:"Client"};
const money=(amount,currency="USD")=>{
 const normalized=String(currency||"USD").trim().toUpperCase();
 const safeCurrency=/^[A-Z]{3}$/.test(normalized)?normalized:"USD";
 const numeric=Number(amount??0);
 const safeAmount=Number.isFinite(numeric)?numeric:0;
 try{return new Intl.NumberFormat("en-US",{style:"currency",currency:safeCurrency,maximumFractionDigits:2}).format(safeAmount);}
 catch{return safeCurrency+" "+safeAmount.toFixed(2);}
};
const date=(value)=>{
 if(!value)return "—";
 const parsed=new Date(String(value).length===10?String(value)+"T00:00:00":value);
 return Number.isNaN(parsed.getTime())?"—":parsed.toLocaleDateString();
};
const errorText=(e)=>e?.message||"Something went wrong. Please try again.";

export default function ClientDashboard({profile,user,onSignOut,initialTab="overview"}){
 const [tab,setTab]=useState(initialTab);
 const [billingGate,setBillingGate]=useState("loading");
 const [openRfqId,setOpenRfqId]=useState(null);
 const [startNewRfq,setStartNewRfq]=useState(false);
 const openNotificationRfq=(rfqId)=>{setOpenRfqId(rfqId||null);setTab("rfqs");};
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [search,setSearch]=useState("");
 const [data,setData]=useState({enquiries:[],profiles:[],proposals:[],invoices:[],payments:[]});
 const [rfqSummary,setRfqSummary]=useState({total:0,open:0,quoted:0});
 const [form,setForm]=useState(null);
 const [clientPaymentForms,setClientPaymentForms]=useState({});
 const [clientTermsAccepted,setClientTermsAccepted]=useState({});
 const [selectedEnquiry,setSelectedEnquiry]=useState(null);
 const [enquiryNotes,setEnquiryNotes]=useState("");
 const [followUpAt,setFollowUpAt]=useState("");
 const [teamInvite,setTeamInvite]=useState({full_name:"Biz3X Official",email:"biz3xofficial@gmail.com",role:"owner"});
 const role=profile.role||"client";
 const isStaff=["owner","admin","sales"].includes(role);
 const isOwner=role==="owner";
 const name=profile.full_name||user?.user_metadata?.full_name||user?.email?.split("@")[0]||"there";
 const tabs=[
  {id:"overview",label:"Business overview",icon:LayoutDashboard},
  {id:"enquiries",label:"Enquiries & clients",icon:Users},
  {id:"businesses",label:"Business directory",icon:Users},
  {id:"team",label:"Team & access",icon:UserCog},
  {id:"rfqs",label:"Service Requests & RFQs",icon:ClipboardList},
  {id:"invoice-generator",label:"Invoice Generator",icon:ReceiptText},
  {id:"proposals",label:"Proposals & agreements",icon:FileText},
  {id:"billing",label:"Invoices & payments",icon:CreditCard},
  {id:"billing-details",label:"Billing details",icon:FileText},
  {id:"lifecycle",label:"Service lifecycle",icon:CalendarClock},
  {id:"email",label:"Email Centre",icon:Mail}
 ];
 const load=useCallback(async()=>{
  if(!supabase)return;
  setBusy(true);setError("");
  try{
   // Client accounts query only their own workspace records. Supabase RLS remains
   // the enforcement boundary; the client UI never requests staff directories or leads.
   if(role==="client"){
    const requests=[
     supabase.from("proposals").select("*,items:proposal_items(*)").order("created_at",{ascending:false}).limit(100),
     supabase.from("invoices").select("*").order("created_at",{ascending:false}).limit(100),
     supabase.from("payments").select("*,invoice:invoices(invoice_number)").order("created_at",{ascending:false}).limit(100)
    ];
    const results=await Promise.all(requests);
    const failure=results.find(x=>x.error);
    if(failure)throw failure.error;
    setData({enquiries:[],profiles:[],proposals:results[0].data||[],invoices:results[1].data||[],payments:results[2].data||[]});
   }else{
    const requests=[
     supabase.from("enquiries").select("*").order("created_at",{ascending:false}).limit(200),
     supabase.from("profiles").select("id,business_id,email,full_name,business_name,phone,role,account_status,created_at").order("created_at",{ascending:false}).limit(300),
     supabase.from("proposals").select("*,items:proposal_items(*),client:profiles!proposals_client_id_fkey(full_name,business_name,email)").order("created_at",{ascending:false}).limit(200),
     supabase.from("invoices").select("*,client:profiles!invoices_client_id_fkey(full_name,business_name,business_id),rfq:client_rfqs(rfq_number)").order("created_at",{ascending:false}).limit(200),
     supabase.from("payments").select("*,invoice:invoices(invoice_number,rfq_number),client:profiles!payments_client_id_fkey(full_name,business_name,business_id)").order("created_at",{ascending:false}).limit(200)
    ];
    const results=await Promise.all(requests);
    const failure=results.find(x=>x.error);
    if(failure)throw failure.error;
    setData({enquiries:results[0].data||[],profiles:results[1].data||[],proposals:results[2].data||[],invoices:results[3].data||[],payments:results[4].data||[]});
   }
  }catch(e){setError(errorText(e));}
  finally{setBusy(false);}
 },[role]);
 useEffect(()=>{load();},[load,tab]);
 useEffect(()=>{
  if(role!=="client"){setBillingGate("complete");return;}
  let active=true;
  (async()=>{
   setBillingGate("loading");
   const {data:bill,error:billError}=await supabase.from("client_billing_profiles").select("legal_business_name,address_line1,city,state_region,postal_code,country").eq("client_id",user.id).maybeSingle();
   if(!active)return;
   if(billError){setBillingGate("error");return;}
   const complete=!!bill&&["legal_business_name","address_line1","city","state_region","postal_code","country"].every(k=>String(bill[k]||"").trim());
   setBillingGate(complete?"complete":"required");
  })();
  return()=>{active=false;};
 },[role,user?.id]);
 useEffect(()=>{if(role!=="client")return;let active=true;(async()=>{const {data,error}=await supabase.from("client_rfqs").select("status");if(!error&&active){const rows=data||[];setRfqSummary({total:rows.length,open:rows.filter(x=>["draft","submitted","under_review","clarification_required","quotation_preparation"].includes(x.status)).length,quoted:rows.filter(x=>x.status==="quotation_sent").length});}})();return()=>{active=false;};},[role,tab]);
 const clients=useMemo(()=>data.profiles.filter(p=>p.role==="client"),[data.profiles]);
 const visible=(rows,fields)=>rows.filter(row=>fields.some(f=>String(row[f]??"").toLowerCase().includes(search.toLowerCase())));
 const stats=[
  ["Open enquiries",data.enquiries.filter(x=>!["converted","closed"].includes(x.status)).length],
  ["Active clients",clients.filter(x=>x.account_status==="active").length],
  ["Open proposals",data.proposals.filter(x=>["draft","sent"].includes(x.status)).length],
  ["Outstanding invoices",data.invoices.filter(x=>!["paid","void"].includes(x.status)).length]
 ];
 const updateEnquiry=async(id,patch)=>{
  setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.from("enquiries").update({...patch,updated_at:new Date().toISOString()}).eq("id",id);
  if(e)setError(errorText(e));else{setNotice("Enquiry updated.");await load();}
  setBusy(false);
 };
 const openEnquiry=(item)=>{setSelectedEnquiry(item);setEnquiryNotes(item.admin_notes||"");setFollowUpAt(item.follow_up_at?new Date(item.follow_up_at).toISOString().slice(0,16):"");};
 const saveEnquiryAdmin=async()=>{
  if(!selectedEnquiry)return;
  setBusy(true);setError("");setNotice("");
  const patch={admin_notes:enquiryNotes.trim()||null,follow_up_at:followUpAt?new Date(followUpAt).toISOString():null,updated_at:new Date().toISOString()};
  const {error:e}=await supabase.from("enquiries").update(patch).eq("id",selectedEnquiry.id);
  if(e)setError(errorText(e));else{setNotice("Enquiry notes and follow-up schedule saved.");setSelectedEnquiry(null);await load();}
  setBusy(false);
 };
 const saveRecord=async()=>{
  if(!form)return;
  setBusy(true);setError("");setNotice("");
  try{
   const {kind,...values}=form;
   let table=kind;
   values.client_id=values.client_id||null;
   if(kind==="proposal"||kind==="invoice") values.created_by=user.id;
   if(kind==="invoice"&&!values.invoice_number)values.invoice_number="B3X-"+Date.now().toString().slice(-8);
   const {data:created,error:e}=await supabase.from(table==="proposal"?"proposals":table==="invoice"?"invoices":table).insert(values).select("*").single();
   if(e)throw e;
   setForm(null);
   if(kind==="invoice"&&values.status==="sent"){
    const recipient=clients.find(x=>x.id===values.client_id);
    const emailResult=await supabase.functions.invoke("biz3x-email",{body:{action:"send",to:recipient?.email,subject:"Biz3X invoice "+created.invoice_number,email_type:"service_invoice",idempotency_key:"invoice-"+created.id,message:["Hello,","","Your Biz3X invoice is ready.","","Invoice: "+created.invoice_number,"Description: "+created.description,"Amount due: "+money(created.amount,created.currency),"Due date: "+date(created.due_at),"","Please sign in to your Biz3X client workspace to view the invoice and payment instructions.","","https://biz3x.pages.dev/#client-invoices","","Regards,","Biz3X Team"].join("\n")}});
    if(emailResult.error||emailResult.data?.error)setError("Invoice created, but email could not be sent: "+(emailResult.data?.error||emailResult.error.message)+". Check Email Centre SMTP settings.");
    else setNotice("Invoice created and emailed to "+(recipient?.email||"the client")+".");
   }else setNotice("Record created successfully.");
   await load();
  }catch(e){setError(errorText(e));}
  finally{setBusy(false);}
 };
 const submitInvoicePayment=async(inv)=>{
  const details=clientPaymentForms[inv.id]||{},file=details.file,reference=(details.reference||"").trim(),amount=Number(details.amount||inv.amount);
  if(!clientTermsAccepted[inv.id]){setError("Please accept the invoice Terms & Conditions.");return;}
  if(!reference){setError("Enter your payment transaction reference.");return;}
  if(inv.rfq_number&&!reference.toUpperCase().includes(inv.rfq_number.toUpperCase())){setError("For this RFQ invoice, include "+inv.rfq_number+" in the payment reference.");return;}
  if(!file){setError("Attach your payment proof (PDF or image).");return;}
  if(file.size>10*1024*1024){setError("Payment proof must be 10 MB or smaller.");return;}
  if(!Number.isFinite(amount)||amount<=0){setError("Enter a valid payment amount.");return;}
  setBusy(true);setError("");setNotice("");
  const proofPath=user.id+"/"+inv.id+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  try{
   const {error:uploadError}=await supabase.storage.from("payment-proofs").upload(proofPath,file,{upsert:false,contentType:file.type||"application/octet-stream"});
   if(uploadError)throw uploadError;
   const {error:acceptError}=await supabase.rpc("accept_invoice_terms",{target_invoice_id:inv.id});
   if(acceptError)throw acceptError;
   const {error:insertError}=await supabase.from("payments").insert({invoice_id:inv.id,client_id:user.id,amount,currency:inv.currency,payment_date:new Date().toISOString().slice(0,10),method:"wise",reference,proof_path:proofPath,proof_file_name:file.name,proof_mime_type:file.type||"application/octet-stream",status:"submitted",submitted_at:new Date().toISOString()});
   if(insertError)throw insertError;
   setNotice("Payment confirmation and proof submitted. Biz3X will verify the payment manually.");
   setClientPaymentForms(v=>({...v,[inv.id]:{}}));setClientTermsAccepted(v=>({...v,[inv.id]:false}));
   await load();
  }catch(e){await supabase.storage.from("payment-proofs").remove([proofPath]);setError(errorText(e));}
  setBusy(false);
 };
 const inviteTeamMember=async()=>{
  setBusy(true);setError("");setNotice("");
  try{
   const {data:result,error:e}=await supabase.functions.invoke("invite-team-member",{body:teamInvite});
   if(e)throw e;
   if(result?.error)throw new Error(result.error);
   setNotice(`Invitation email sent to ${result.email}. The account will appear as invited until they accept.`);
   setTeamInvite({full_name:"Biz3X Official",email:"biz3xofficial@gmail.com",role:"owner"});
   await load();
  }catch(e){setError(errorText(e));}
  finally{setBusy(false);}
 };
 const updateTeam=async(member,nextRole,nextStatus)=>{
  setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.rpc("owner_update_team_member",{target_user_id:member.id,new_role:nextRole,new_status:nextStatus});
  if(e)setError(errorText(e));else{setNotice("Team access updated and recorded in the audit log.");await load();}
  setBusy(false);
 };
 const updateRecord=async(table,id,patch)=>{setBusy(true);setError("");setNotice("");const {error:e}=await supabase.from(table).update({...patch,updated_at:new Date().toISOString()}).eq("id",id);if(e)setError(errorText(e));else{setNotice("Record updated.");await load();}setBusy(false);};
 const openPaymentProof=async(payment)=>{
  if(!payment.proof_path)return;
  const {data,error:e}=await supabase.storage.from("payment-proofs").createSignedUrl(payment.proof_path,300);
  if(e){setError(errorText(e));return;}
  if(data?.signedUrl)window.open(data.signedUrl,"_blank","noopener,noreferrer");
 };
 const verifyPayment=async(payment,status)=>{
  setBusy(true);setError("");setNotice("");
  const patch={status,verified_by:user.id,verified_at:new Date().toISOString()};
  const before=await supabase.from("invoices").select("id,agreement_id,sequence_no").eq("id",payment.invoice_id).maybeSingle();
  const {error:e}=await supabase.from("payments").update(patch).eq("id",payment.id);
  if(e)setError(errorText(e));else{
   let emailNotice="";
   if(status==="verified"&&before.data?.agreement_id){
    const next=await supabase.from("invoices").select("*").eq("agreement_id",before.data.agreement_id).gt("sequence_no",before.data.sequence_no||0).eq("status","sent").order("sequence_no",{ascending:true}).limit(1).maybeSingle();
    if(next.data){
     const client=clients.find(x=>x.id===next.data.client_id);
     const emailResult=await supabase.functions.invoke("biz3x-email",{body:{action:"send",to:client?.email,subject:"Your next Biz3X billing invoice — "+next.data.invoice_number,email_type:"service_invoice",idempotency_key:"invoice-"+next.data.id,message:["Hello,","","Your next monthly Biz3X service invoice is ready.","","Invoice: "+next.data.invoice_number,"Description: "+next.data.description,"Amount due: "+money(next.data.amount,next.data.currency),"Billing period: "+date(next.data.billing_period_start)+" – "+date(next.data.billing_period_end),"Due date: "+date(next.data.due_at),"","Please sign in to your Biz3X client workspace to view the invoice and payment instructions.","","https://biz3x.pages.dev/#client-invoices","","Regards,","Biz3X Team"].join("\n")}});
     emailNotice=emailResult.error||emailResult.data?.error?" The next invoice was created, but its email could not be sent; check Email Centre SMTP settings.":" The next monthly invoice was emailed to "+(client?.email||"the client")+".";
    }
   }
   setNotice("Payment review saved."+emailNotice);await load();
  }
  setBusy(false);
 };
 const pageTitle=tabs.find(t=>t.id===tab)?.label||"Business overview";
 const statusClass=s=>"biz-status status-"+String(s||"new").replaceAll("_","-");
 const field=(label,key,props={})=><label className="biz-field">{label}{props.type==="textarea"?<textarea required={props.required} value={form?.[key]??""} onChange={e=>setForm(v=>({...v,[key]:e.target.value}))} placeholder={props.placeholder||""}/>:props.type==="select"?<select value={form?.[key]??props.options?.[0]?.[0]??""} onChange={e=>setForm(v=>({...v,[key]:e.target.value}))}>{props.options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:<input required={props.required} type={props.type||"text"} min={props.min} step={props.step} value={form?.[key]??""} onChange={e=>setForm(v=>({...v,[key]:e.target.value}))} placeholder={props.placeholder||""}/>}</label>;
 const renderForm=()=>{
  if(!form)return null;
  return <div className="biz-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setForm(null)}><section className="biz-module-modal"><button className="biz-modal-close" onClick={()=>setForm(null)}><X size={18}/></button><h2>{form.kind==="proposal"?"New proposal":form.kind==="invoice"?"Create invoice":"New payment record"}</h2><div className="biz-form-grid">
   {field("Client","client_id",{type:"select",options:clients.map(c=>[c.id,c.business_name||c.full_name||c.id])})}
   {form.kind==="proposal"&&<>{field("Proposal title","title",{required:true})}{field("Description","description",{type:"textarea"})}{field("Amount","amount",{type:"number",min:"0",step:"0.01",required:true})}{field("Currency","currency",{type:"select",options:[["USD","USD"],["GBP","GBP"],["INR","INR"]]})}{field("Valid until","valid_until",{type:"date"})}</>}
   {form.kind==="invoice"&&<>{field("Invoice number","invoice_number",{placeholder:"Auto-generated if blank"})}{field("Description","description",{required:true})}{field("Amount","amount",{type:"number",min:"0.01",step:"0.01",required:true})}{field("Currency","currency",{type:"select",options:[["USD","USD"],["GBP","GBP"],["INR","INR"]]})}{field("Due date","due_at",{type:"date"})}{field("Status","status",{type:"select",options:[["draft","Draft"],["sent","Sent"]]})}</>}
   {form.kind==="payments"&&<><label className="biz-field">Invoice<select value={form.invoice_id||""} onChange={e=>{const invoice=data.invoices.find(i=>i.id===e.target.value);setForm(v=>({...v,invoice_id:e.target.value,client_id:invoice?.client_id||"",currency:invoice?.currency||v.currency}));}}>{data.invoices.map(i=><option key={i.id} value={i.id}>{i.invoice_number+" · "+money(i.amount,i.currency)}</option>)}</select></label>{field("Amount","amount",{type:"number",min:"0.01",step:"0.01",required:true})}{field("Currency","currency",{type:"select",options:[["USD","USD"],["GBP","GBP"],["INR","INR"]]})}{field("Payment date","payment_date",{type:"date"})}{field("Method","method")}{field("Reference","reference")}</>}
  </div><div className="biz-modal-actions"><button className="biz-btn secondary" onClick={()=>setForm(null)}>Cancel</button><button className="biz-btn primary" disabled={busy||!form.client_id} onClick={saveRecord}>{busy?"Saving…":"Save record"}</button></div></section></div>;
 };
 if(!isStaff&&billingGate==="loading") return <main className="biz-workspace biz-client-workspace"><section className="biz-panel" style={{maxWidth:760,margin:"12vh auto",padding:32,textAlign:"center"}}><RefreshCw size={22}/><h2>Preparing your client workspace</h2><p>Checking your billing profile…</p></section></main>;
 if(!isStaff&&billingGate==="error") return <main className="biz-workspace biz-client-workspace"><section className="biz-panel" style={{maxWidth:760,margin:"12vh auto",padding:32}}><h2>We couldn't load your billing profile</h2><p>Please check your connection and try again. Your workspace remains locked until this check succeeds.</p><button className="biz-btn primary" onClick={()=>window.location.reload()}>Try again</button></section></main>;
 if(!isStaff&&billingGate==="required") return <main className="biz-workspace biz-client-workspace"><header className="biz-workspace-header"><a className="biz-workspace-brand" href="/"><span>Biz</span><b>3X</b><small>BUSINESS GROWTH. SIMPLIFIED.</small></a><div className="biz-workspace-actions"><button type="button" onClick={async()=>await onSignOut?.()}><LogOut size={16}/> Sign out</button></div></header><section style={{maxWidth:1040,margin:"34px auto",padding:"0 18px"}}><div className="biz-panel" style={{padding:26,marginBottom:18}}><p className="biz-workspace-eyebrow">ONE-TIME ACCOUNT SETUP</p><h1 style={{margin:"8px 0"}}>Complete your billing details</h1><p style={{color:"#718178",lineHeight:1.65}}>Before you access your Biz3X workspace or submit a service request, please provide your legal business name and billing address. These details will be used on your invoices. You can update them later; issued invoices keep their original billing snapshot.</p><div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",fontSize:12,color:"#52645a"}}><span>✓ Secure client profile</span><span>·</span><span>✓ Required for invoicing</span><span>·</span><span>✓ Usually takes a few minutes</span></div></div><BillingProfileCenter user={user} profile={profile} onSaved={()=>{setBillingGate("complete");setTab("overview");window.history.replaceState({},document.title,window.location.pathname+window.location.search);}}/></section></main>;
 if(!isStaff) {
  const outstanding=data.invoices.filter(x=>!["paid","void"].includes(x.status));
  const totalDue=outstanding.reduce((sum,x)=>sum+Number(x.amount||0),0);
  return <main className="biz-workspace biz-client-workspace">
   <header className="biz-workspace-header"><a className="biz-workspace-brand" href="/" onClick={(event)=>{event.preventDefault();window.location.assign(window.location.origin+"/");}}><span>Biz</span><b>3X</b><small>BUSINESS GROWTH. SIMPLIFIED.</small></a><div className="biz-workspace-actions"><NotificationCenter user={user} onOpenRfq={openNotificationRfq}/><a href="/" onClick={(event)=>{event.preventDefault();window.location.assign(window.location.origin+"/");}}>Visit website <ArrowUpRight size={15}/></a><button type="button" onClick={async(event)=>{event.preventDefault();event.stopPropagation();await onSignOut?.();}}><LogOut size={16}/> Sign out</button></div></header>
   <div className="biz-client-shell">
    <aside className="biz-client-sidebar"><div className="biz-client-avatar">{name.slice(0,1).toUpperCase()}</div><p className="biz-workspace-eyebrow">CLIENT WORKSPACE</p><h2>{name}</h2><span>{profile.business_name||"Your business account"}</span><div className="biz-client-nav"><button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}><LayoutDashboard size={17}/> Overview</button><button className={tab==="rfqs"?"active":""} onClick={()=>{setStartNewRfq(false);setTab("rfqs");}}><FileText size={17}/> My RFQs</button><button className="biz-client-create-rfq" onClick={()=>{setStartNewRfq(true);setTab("rfqs");}}><Plus size={17}/> Create RFQ</button><button className={tab==="billing-details"?"active":""} onClick={()=>setTab("billing-details")}><CreditCard size={17}/> Billing details</button><button onClick={()=>{setTab("overview");setTimeout(()=>document.getElementById("client-proposals")?.scrollIntoView({behavior:"smooth",block:"start"}),50);}}><FileText size={17}/> Proposals & agreements</button><button onClick={()=>{setTab("overview");setTimeout(()=>document.getElementById("client-invoices")?.scrollIntoView({behavior:"smooth",block:"start"}),50);}}><CreditCard size={17}/> Invoices & payments</button></div><div className="biz-client-help"><strong>Need assistance?</strong><p>Our team is here to help with your services and account.</p><a href="mailto:biz3xofficial@gmail.com">Contact Biz3X support</a></div></aside>
    <section className="biz-client-content">
     {tab==="billing-details"?<BillingProfileCenter user={user} profile={profile}/>:tab==="rfqs"?<RFQCenter user={user} profile={profile} openRfqId={openRfqId} startNew={startNewRfq} onNewHandled={()=>setStartNewRfq(false)} onOpenRfqHandled={()=>setOpenRfqId(null)}/>:<>
     <div className="biz-client-heading"><div><p className="biz-workspace-eyebrow">YOUR BUSINESS. YOUR WORKSPACE.</p><h1>Welcome back, {name.split(" ")[0]}.</h1><p>View your proposals, agreements and billing information in one place.</p></div><button className="biz-btn secondary" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh</button></div>
     {error&&<div className="biz-alert error"><AlertCircle size={17}/>{error}</div>}
     <ClientSubscriptionSummary user={user}/>
     <section className="biz-panel biz-client-rfq-overview" role="button" tabIndex={0} aria-label="Open RFQ Centre" onClick={()=>{setError("");setStartNewRfq(false);setTab("rfqs");window.scrollTo({top:0,behavior:"smooth"});}} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setError("");setStartNewRfq(false);setTab("rfqs");window.scrollTo({top:0,behavior:"smooth"});}}}><div className="biz-panel-heading"><div><h2>RFQs & Service Requests</h2><p>Start a service request, combine services across Biz3X categories and track every request here.</p></div><button type="button" className="biz-btn primary" onClick={event=>{event.stopPropagation();setError("");setStartNewRfq(true);setTab("rfqs");window.scrollTo({top:0,behavior:"smooth"});}}><Plus size={14}/> Create RFQ</button></div><div className="biz-rfq-overview-metrics"><div><strong>{rfqSummary.total}</strong><span>Total RFQs</span></div><div><strong>{rfqSummary.open}</strong><span>In progress</span></div><div><strong>{rfqSummary.quoted}</strong><span>Quotations received</span></div></div></section>
     <div className="biz-client-stats"><article><span>Proposals</span><strong>{data.proposals.length}</strong></article><article><span>Active proposals</span><strong>{data.proposals.filter(x=>["sent","draft"].includes(x.status)).length}</strong></article><article><span>Outstanding invoices</span><strong>{outstanding.length}</strong></article><article><span>Amount due</span><strong>{money(totalDue,"USD")}</strong></article></div>
     <section className="biz-panel" id="client-proposals"><div className="biz-panel-heading"><div><h2>Proposals & agreements</h2><p>Review the scope, pricing and validity of quotations shared with your business.</p></div></div><div className="biz-table-wrap"><table><thead><tr><th>Proposal</th><th>Description & services</th><th>Amount</th><th>Valid until</th><th>Status / action</th></tr></thead><tbody>{data.proposals.map(p=><tr key={p.id}><td><strong>{p.title||"Proposal"}</strong>{p.rfq_id&&<small>Linked to RFQ</small>}</td><td>{p.description||"—"}{p.payment_instructions&&<small>Payment: {p.payment_instructions}</small>}{p.payment_url&&<a href={p.payment_url} target="_blank" rel="noreferrer">Payment link</a>}{p.items?.length>0&&<ul className="biz-proposal-items">{p.items.map(i=><li key={i.id}>{i.service_name} · {i.quantity} {i.unit||"unit"} × {money(i.unit_price,p.currency)}</li>)}</ul>}</td><td>{money(p.amount,p.currency)}</td><td>{date(p.valid_until)}{p.duration_months&&<small>{p.duration_months} months</small>}</td><td><span className={statusClass(p.status)}>{p.status}</span>{p.status==="sent"&&<div className="biz-proposal-actions"><button className="biz-btn primary mini" disabled={busy} onClick={async()=>{if(!window.confirm("Accept this quotation?"))return;setBusy(true);const {data:ok,error:e}=await supabase.rpc("respond_to_proposal",{target_proposal_id:p.id,decision:"accepted"});if(e)setError(errorText(e));else if(!ok)setError("This quotation is no longer available for acceptance.");else setNotice("Quotation accepted. Biz3X will contact you about the next steps.");await load();setBusy(false);}}>Accept</button><button className="biz-btn secondary mini" disabled={busy} onClick={async()=>{if(!window.confirm("Reject this quotation?"))return;setBusy(true);const {data:ok,error:e}=await supabase.rpc("respond_to_proposal",{target_proposal_id:p.id,decision:"rejected"});if(e)setError(errorText(e));else if(!ok)setError("This quotation is no longer available for a response.");else setNotice("Quotation declined.");await load();setBusy(false);}}>Decline</button></div>}</td></tr>)}</tbody></table>{!data.proposals.length&&<p className="biz-empty">No proposals have been shared with you yet. Your Biz3X team will add them here.</p>}</div></section>
     <ServiceCycleCenter user={user} profile={profile}/>
     <section className="biz-panel" id="client-invoices"><div className="biz-panel-heading"><div><h2>Invoices & payments</h2><p>Track invoice status and payment records for your account.</p></div></div><div className="biz-table-wrap"><table><thead><tr><th>Invoice</th><th>Description</th><th>Amount</th><th>Due date</th><th>Status</th></tr></thead><tbody>{data.invoices.map(i=><tr key={i.id}><td><strong>{i.invoice_number||"Invoice"}</strong>{i.rfq_number&&<small>RFQ: {i.rfq_number}</small>}{i.business_id&&<small>Business: {i.business_id}</small>}</td><td>{i.description||"—"}</td><td>{money(i.amount,i.currency)}</td><td>{date(i.due_at)}</td><td><span className={statusClass(i.status)}>{String(i.status||"").replaceAll("_"," ")}</span>{role==="client"&&!i.agreement_id&&!["paid","void"].includes(i.status)&&<details className="biz-payment-submit"><summary>Submit manual payment</summary>{i.wise_payment_instructions&&<p>{i.wise_payment_instructions}</p>}<label className="biz-field">Transaction reference<input value={clientPaymentForms[i.id]?.reference??(i.rfq_number||"")} placeholder={i.rfq_number||"Bank / Wise transaction ID"} onChange={e=>setClientPaymentForms(v=>({...v,[i.id]:{...v[i.id],reference:e.target.value}}))}/></label><label className="biz-field">Amount paid ({i.currency})<input type="number" min="0.01" step="0.01" value={clientPaymentForms[i.id]?.amount??String(i.amount)} onChange={e=>setClientPaymentForms(v=>({...v,[i.id]:{...v[i.id],amount:e.target.value}}))}/></label><label className="biz-field">Payment proof (PDF or image)<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.gif,application/pdf,image/jpeg,image/png,image/webp,image/heic,image/gif" onChange={e=>setClientPaymentForms(v=>({...v,[i.id]:{...v[i.id],file:e.target.files?.[0]||null}}))}/><small>Maximum 10 MB.</small></label><div className="biz-invoice-terms"><strong>Terms & Conditions</strong><p style={{whiteSpace:"pre-line"}}>{i.terms_text||"1. Services will be delivered according to the scope stated in this invoice.\\n2. Payment is made manually using the payment instructions provided by Biz3X.\\n3. Services commence only after payment is verified by Biz3X.\\n4. Service duration starts from the confirmed activation date.\\n5. Additional work outside the agreed scope may incur charges, subject to approval.\\n6. The client will provide required information and access.\\n7. Cancellation and refunds are handled under applicable agreed terms and law.\\n8. Renewal requires mutual agreement.\\n9. Changes to scope, price or duration require approval by both parties."}</p><label><input type="checkbox" checked={!!clientTermsAccepted[i.id]} onChange={e=>setClientTermsAccepted(v=>({...v,[i.id]:e.target.checked}))}/> I have read and agree to the Terms & Conditions included in this invoice.</label></div><button className="biz-btn primary mini" disabled={busy||!clientTermsAccepted[i.id]||!clientPaymentForms[i.id]?.file} onClick={()=>submitInvoicePayment(i)}>Submit payment confirmation</button></details>}</td></tr>)}</tbody></table>{!data.invoices.length&&<p className="biz-empty">There are no invoices on your account yet.</p>}</div><h3 className="biz-client-payment-title">Payment history</h3><div className="biz-table-wrap"><table><thead><tr><th>Invoice</th><th>Amount</th><th>Date</th><th>Reference</th><th>Status</th></tr></thead><tbody>{data.payments.map(p=><tr key={p.id}><td>{p.invoice?.invoice_number||"—"}{p.rfq_number&&<small>RFQ: {p.rfq_number}</small>}{p.business_id&&<small>Business: {p.business_id}</small>}</td><td>{money(p.amount,p.currency)}</td><td>{date(p.payment_date)}</td><td>{p.reference||p.method||"—"}</td><td><span className={statusClass(p.status)}>{p.status}</span></td></tr>)}</tbody></table>{!data.payments.length&&<p className="biz-empty">No payment records yet.</p>}</div></section>
     <p className="biz-workspace-footnote">Your workspace displays records associated with your client account. Contact support if something looks incorrect.</p>
     </>}
    </section>
   </div><footer className="biz-workspace-footer">© {new Date().getFullYear()} Biz3X · Client workspace · <a href="mailto:biz3xofficial@gmail.com">Support</a></footer>
  </main>;
 }
 return <main className="biz-workspace">
  <header className="biz-workspace-header"><a className="biz-workspace-brand" href="/" onClick={(event)=>{event.preventDefault();window.location.assign(window.location.origin+"/");}}><span>Biz</span><b>3X</b><small>BUSINESS GROWTH. SIMPLIFIED.</small></a><div className="biz-workspace-actions"><a href="/" onClick={(event)=>{event.preventDefault();window.location.assign(window.location.origin+"/");}}>Visit website <ArrowUpRight size={15}/></a><button type="button" onClick={async(event)=>{event.preventDefault();event.stopPropagation();await onSignOut?.();}}><LogOut size={16}/> Sign out</button></div></header>
  <div className="biz-app-layout">
   <aside className="biz-sidebar"><div className="biz-sidebar-label">WORKSPACE</div>{tabs.filter(t=>isStaff||["overview","enquiries","proposals","billing"].includes(t.id)).map(t=><button key={t.id} className={tab===t.id?"active":""} onClick={()=>{setTab(t.id);setSearch("");setError("");}}><t.icon size={17}/>{t.label}</button>)}<div className="biz-sidebar-profile"><div className="biz-account-avatar">{name.slice(0,1).toUpperCase()}</div><div><strong>{name}</strong><span>{roleLabels[role]}</span></div></div></aside>
   <section className="biz-main-panel">
    <div className="biz-page-top"><div><p className="biz-workspace-eyebrow">BIZ3X MANAGEMENT CONSOLE</p><h1>{pageTitle}</h1><p>Welcome back, {name}. Manage your business from one place.</p></div><div className="biz-page-top-actions"><NotificationCenter user={user} onOpenRfq={openNotificationRfq}/><button className="biz-btn secondary" onClick={load} disabled={busy}><RefreshCw size={15}/> Refresh</button></div></div>
    {error&&<div className="biz-alert error"><AlertCircle size={17}/>{error}</div>}{notice&&<div className="biz-alert success"><CheckCircle2 size={17}/>{notice}</div>}
    {busy&&<div className="biz-loading-line"/>}
    {tab==="businesses"&&isStaff&&<BusinessDirectory clients={clients} user={user} onRefresh={load} onNotice={setNotice} onError={setError}/>}
    {tab==="billing-details"&&isStaff&&<BillingProfileCenter user={user} profile={profile} clients={clients} isStaff isOwner={isOwner}/>}
    {tab==="email"&&isStaff&&<EmailCenter user={user} profile={profile}/> }
    {tab==="lifecycle"&&isStaff&&<ServiceLifecycleDashboard user={user}/>}
    {tab==="rfqs"&&isStaff&&<RFQCenter user={user} profile={profile} isStaff openRfqId={openRfqId} onOpenRfqHandled={()=>setOpenRfqId(null)}/>}
    {tab==="invoice-generator"&&isStaff&&<InvoiceGenerator clients={clients} user={user} onNotice={setNotice} onError={setError}/>}
    {tab==="overview"&&<><div className="biz-stat-grid">{stats.map(([label,value])=><article className="biz-stat-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><div className="biz-panel"><div className="biz-panel-heading"><div><h2>Recent activity</h2><p>Latest enquiries, proposals and invoices.</p></div></div><div className="biz-activity-list">{[...data.enquiries.map(x=>({...x,_type:"Enquiry",_label:x.contact_name,_date:x.created_at})),...data.proposals.map(x=>({...x,_type:"Proposal",_label:x.title,_date:x.created_at})),...data.invoices.map(x=>({...x,_type:"Invoice",_label:x.invoice_number,_date:x.created_at}))].sort((a,b)=>new Date(b._date)-new Date(a._date)).slice(0,8).map(x=><div className="biz-activity-row" key={x._type+x.id}><span className="biz-activity-type">{x._type}</span><strong>{x._label}</strong><small>{new Date(x._date).toLocaleDateString()}</small><span className={statusClass(x.status)}>{x.status}</span></div>)}{!data.enquiries.length&&!data.proposals.length&&!data.invoices.length&&<p className="biz-empty">No business activity yet. New enquiries and records will appear here.</p>}</div></div></>}
    {tab==="enquiries"&&<><div className="biz-toolbar"><div className="biz-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search enquiries or clients"/></div><span>{data.enquiries.length} enquiries · {clients.length} clients</span></div><div className="biz-panel"><h2>Enquiries</h2><div className="biz-table-wrap"><table><thead><tr><th>Contact</th><th>Phone</th><th>Business</th><th>Interested in</th><th>Received</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible(data.enquiries,["contact_name","business_name","email","message"]).map(x=><tr key={x.id}><td><strong>{x.contact_name||"—"}</strong><a className="biz-contact-link" href={`mailto:${x.email}?subject=${encodeURIComponent("Following up on your Biz3X enquiry")}`}>{x.email||"—"}</a></td><td>{x.phone?<a className="biz-contact-link" href={`tel:${x.phone.replace(/[^+\d]/g,"")}`}>{x.phone}</a>:"Not provided"}</td><td>{x.business_name||"—"}</td><td>{(x.interested_services||[]).join(", ")||"—"}</td><td>{new Date(x.created_at).toLocaleDateString()}</td><td>{isStaff?<select className="biz-inline-select" value={x.status} onChange={e=>updateEnquiry(x.id,{status:e.target.value})}>{[["new","New"],["contacted","Contacted"],["follow_up","Follow-up"],["in_progress","In progress"],["converted","Converted"],["not_interested","Not interested"],["closed","Closed"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:<span className={statusClass(x.status)}>{x.status}</span>}</td><td><div className="biz-enquiry-actions"><button className="biz-btn mini secondary" onClick={()=>openEnquiry(x)}>Details</button><a className="biz-btn mini secondary" href={`mailto:${x.email}?subject=${encodeURIComponent("Following up on your Biz3X enquiry")}`}>Email</a>{x.phone&&<a className="biz-btn mini secondary" href={`tel:${x.phone.replace(/[^+\d]/g,"")}`}>Call</a>}</div></td></tr>)}</tbody></table>{!data.enquiries.length&&<p className="biz-empty">No enquiries have been received yet.</p>}</div></div><div className="biz-panel"><h2>Client directory</h2><div className="biz-table-wrap"><table><thead><tr><th>Client</th><th>Business</th><th>Phone</th><th>Account</th><th>Joined</th></tr></thead><tbody>{visible(clients,["full_name","business_name","phone"]).map(c=><tr key={c.id}><td>{c.full_name||"—"}</td><td>{c.business_name||"—"}</td><td>{c.phone||"—"}</td><td><span className={statusClass(c.account_status)}>{c.account_status}</span></td><td>{date(c.created_at?.slice(0,10))}</td></tr>)}</tbody></table>{!clients.length&&<p className="biz-empty">No client accounts yet.</p>}</div></div></>}
    {tab==="team"&&<><div className="biz-toolbar"><div className="biz-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search team members"/></div><span>{data.profiles.filter(p=>p.role!=="client").length} team accounts</span></div><div className="biz-panel"><div className="biz-panel-heading"><div><h2>Team & access</h2><p>Invite colleagues, manage team roles and control account access. Only the Owner can invite another Owner.</p></div></div>{(isOwner||role==="admin")&&<div className="biz-team-invite"><h3>Invite a team member</h3><p>Send a secure account invitation by email. New members set their own password.</p><div className="biz-team-invite-grid"><label className="biz-field">Full name<input value={teamInvite.full_name} onChange={e=>setTeamInvite(v=>({...v,full_name:e.target.value}))} placeholder="Team member name"/></label><label className="biz-field">Work email<input type="email" value={teamInvite.email} onChange={e=>setTeamInvite(v=>({...v,email:e.target.value}))} placeholder="name@company.com"/></label><label className="biz-field">Role<select value={teamInvite.role} onChange={e=>setTeamInvite(v=>({...v,role:e.target.value}))}><option value="sales">Sales Team</option><option value="admin">Administrator</option>{isOwner&&<option value="owner">Owner</option>}</select></label><button className="biz-btn primary" disabled={busy||!teamInvite.full_name.trim()||!teamInvite.email.trim()} onClick={inviteTeamMember}><Plus size={16}/> Send invitation</button></div></div>}<div className="biz-table-wrap"><table><thead><tr><th>Team member</th><th>Role</th><th>Status</th><th>Access controls</th></tr></thead><tbody>{visible(data.profiles.filter(p=>p.role!=="client"),["full_name","role","account_status"]).map(m=><tr key={m.id}><td><strong>{m.full_name||"Team member"}</strong><small>{m.email||m.id}</small></td><td>{roleLabels[m.role]||m.role}</td><td><span className={statusClass(m.account_status)}>{m.account_status}</span></td><td>{isOwner&&m.id!==user.id?<div className="biz-team-controls"><select value={m.role} onChange={e=>updateTeam(m,e.target.value,m.account_status)}>{["owner","admin","sales","client"].map(r=><option key={r} value={r}>{roleLabels[r]}</option>)}</select><select value={m.account_status} onChange={e=>updateTeam(m,m.role,e.target.value)}>{["active","suspended","invited"].map(s=><option key={s}>{s}</option>)}</select></div>:<span className="biz-muted">{m.id===user.id?"Current account": "View only"}</span>}</td></tr>)}</tbody></table></div>{!isOwner&&<p className="biz-empty">Only an Owner / Super Admin can change team roles or account status. Administrators can invite new team members.</p>}</div></>}
    {tab==="proposals"&&<><div className="biz-toolbar"><div className="biz-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search proposals"/></div>{isStaff&&<button className="biz-btn primary" onClick={()=>setForm({kind:"proposal",client_id:clients[0]?.id||"",currency:"USD",status:"draft"})}><Plus size={16}/> New proposal</button>}</div><div className="biz-panel"><h2>Proposals & agreements</h2><div className="biz-table-wrap"><table><thead><tr><th>Proposal</th><th>Client</th><th>Value</th><th>Valid until</th><th>Status</th></tr></thead><tbody>{visible(data.proposals,["title","description","status"]).map(p=><tr key={p.id}><td><strong>{p.title}</strong><small>{p.description||"—"}</small></td><td>{p.client?.business_name||p.client?.full_name||"—"}</td><td>{money(p.amount,p.currency)}</td><td>{date(p.valid_until)}</td><td>{isStaff?<><select className="biz-inline-select" value={p.status} onChange={e=>updateRecord("proposals",p.id,{status:e.target.value})}>{["draft","sent","accepted","rejected","expired"].map(s=><option key={s} value={s}>{s}</option>)}</select>{p.status==="draft"&&<button className="biz-btn primary mini" disabled={busy} onClick={async()=>{setBusy(true);const {error:e}=await supabase.from("proposals").update({status:"sent",updated_at:new Date().toISOString()}).eq("id",p.id);if(e)setError(errorText(e));else{if(p.rfq_id){const u=await supabase.from("client_rfqs").update({status:"quotation_sent",updated_at:new Date().toISOString()}).eq("id",p.rfq_id);if(u.error)setError(errorText(u.error));else await supabase.functions.invoke("send-rfq-update",{body:{action:"status",rfq_id:p.rfq_id}});}setNotice("Quotation sent to the client workspace.");}await load();setBusy(false);}}>Send to client</button>}{p.items?.length>0&&<details><summary>View quotation items</summary><ul>{p.items.map(i=><li key={i.id}>{i.service_name} · {i.quantity} {i.unit||"unit"} × {money(i.unit_price,p.currency)}</li>)}</ul></details>}</>:<span className={statusClass(p.status)}>{p.status}</span>}</td></tr>)}</tbody></table>{!data.proposals.length&&<p className="biz-empty">No proposals yet. Create the first proposal when a client is ready.</p>}</div></div><ServiceCycleCenter user={user} profile={profile} isStaff/></>}
    {tab==="billing"&&(isStaff?ff&&<><div className="biz-toolbar"><div className="biz-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search invoices or payments"/></div>{isStaff&&<div className="biz-toolbar-actions"><button className="biz-btn secondary" onClick={()=>setForm({kind:"payments",invoice_id:data.invoices[0]?.id||"",client_id:data.invoices[0]?.client_id||"",currency:data.invoices[0]?.currency||"USD",payment_date:new Date().toISOString().slice(0,10)})}><Plus size={15}/> Add payment</button><button className="biz-btn primary" onClick={()=>setForm({kind:"invoice",client_id:clients[0]?.id||"",currency:"USD",status:"draft"})}><Plus size={15}/> Create invoice</button></div>}</div><div className="biz-panel"><h2>Invoices</h2><div className="biz-table-wrap"><table><thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Issued / Due</th><th>Status</th></tr></thead><tbody>{visible(data.invoices,["invoice_number","description","status"]).map(i=><tr key={i.id}><td><strong>{i.invoice_number}</strong><small>{i.description}</small></td><td>{i.client?.business_name||i.client?.full_name||"—"}</td><td>{money(i.amount,i.currency)}</td><td>{date(i.issued_at)} / {date(i.due_at)}</td><td>{isStaff?<select className="biz-inline-select" value={i.status} onChange={e=>updateRecord("invoices",i.id,{status:e.target.value})}>{["draft","sent","partially_paid","paid","overdue","void"].map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select>:<span className={statusClass(i.status)}>{i.status}</span>}</td></tr>)}</tbody></table>{!data.invoices.length&&<p className="biz-empty">No invoices have been created.</p>}</div></div><div className="biz-panel"><h2>Payments</h2><div className="biz-table-wrap"><table><thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Date / Reference</th><th>Review</th></tr></thead><tbody>{visible(data.payments,["reference","method","status"]).map(p=><tr key={p.id}><td>{p.invoice?.invoice_number||"—"}{p.rfq_number&&<small>RFQ: {p.rfq_number}</small>}</td><td>{p.business_id||p.client?.business_id||"—"}<small>{p.client?.business_name||p.client?.full_name||"—"}</small></td><td>{money(p.amount,p.currency)}</td><td>{date(p.payment_date)}<small>{p.reference||p.method||"—"}</small>{p.proof_path&&<button className="biz-btn mini secondary" onClick={()=>openPaymentProof(p)}>View proof {p.proof_file_name?"· "+p.proof_file_name:""}</button>}</td><td>{isStaff&&p.status==="submitted"?<div className="biz-team-controls"><button className="biz-btn mini primary" onClick={()=>verifyPayment(p,"verified")}>Verify</button><button className="biz-btn mini danger" onClick={()=>verifyPayment(p,"rejected")}>Reject</button></div>:<span className={statusClass(p.status)}>{p.status}</span>}</td></tr>)}</tbody></table>{!data.payments.length&&<p className="biz-empty">No payment records yet.</p>}</div></div></> :<ClientInvoiceCenter user={user} invoices={data.invoices} payments={data.payments} onRefresh={load}/>)}
    <p className="biz-workspace-footnote">Access is enforced by Supabase Row Level Security. Financial records are administrative records; payment verification does not process card or bank transactions.</p>
   </section>
  </div>
  <footer className="biz-workspace-footer">© {new Date().getFullYear()} Biz3X · Secure account workspace · <a href="mailto:biz3xofficial@gmail.com">Support</a></footer>
  {selectedEnquiry&&<div className="biz-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelectedEnquiry(null)}><section className="biz-module-modal biz-enquiry-modal"><button className="biz-modal-close" onClick={()=>setSelectedEnquiry(null)}><X size={18}/></button><p className="biz-workspace-eyebrow">WEBSITE LEAD DETAILS</p><h2>{selectedEnquiry.contact_name||"Enquiry"}</h2><div className="biz-enquiry-detail-grid"><div><small>Email</small><a href={`mailto:${selectedEnquiry.email}`}>{selectedEnquiry.email||"Not provided"}</a></div><div><small>Phone</small>{selectedEnquiry.phone?<a href={`tel:${selectedEnquiry.phone.replace(/[^+\d]/g,"")}`}>{selectedEnquiry.phone}</a>:"Not provided"}</div><div><small>Business</small><strong>{selectedEnquiry.business_name||"Not provided"}</strong></div><div><small>Interested service</small><strong>{(selectedEnquiry.interested_services||[]).join(", ")||"Not provided"}</strong></div><div><small>Request type</small><strong>{(selectedEnquiry.request_type||"general").replaceAll("_"," ")}</strong></div><div><small>Expected start</small><strong>{date(selectedEnquiry.expected_start_date)}</strong></div><div><small>Target / consultation date</small><strong>{date(selectedEnquiry.consultation_or_target_date)}</strong></div><div><small>Estimated budget</small><strong>{selectedEnquiry.estimated_budget||"Not provided"}</strong></div><div className="wide"><small>Customer message / requirements</small><p>{selectedEnquiry.message||"No message provided."}</p></div><div className="wide"><small>Source</small>{selectedEnquiry.source_url?<a href={selectedEnquiry.source_url} target="_blank" rel="noreferrer">{selectedEnquiry.source_url}</a>:"Not recorded"}</div></div><div className="biz-form-grid"><label className="biz-field">Internal notes<textarea value={enquiryNotes} onChange={e=>setEnquiryNotes(e.target.value)} placeholder="Record call notes, requirements, quotation progress or next steps…"/></label><label className="biz-field">Schedule follow-up<input type="datetime-local" value={followUpAt} onChange={e=>setFollowUpAt(e.target.value)}/></label></div><div className="biz-modal-actions"><button className="biz-btn secondary" onClick={()=>setSelectedEnquiry(null)}>Close</button><button className="biz-btn primary" disabled={busy} onClick={saveEnquiryAdmin}>{busy?"Saving…":"Save notes & follow-up"}</button></div></section></div>}
  {renderForm()}
 </main>;
}
