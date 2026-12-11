import React,{useCallback,useEffect,useState} from "react";
import {supabase} from "../lib/supabase";
import {CheckCircle2,RefreshCw,FileText,CalendarClock,Receipt,Send,Plus} from "lucide-react";

const money=(v,c="USD")=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(v||0));}catch{return c+" "+Number(v||0).toFixed(2);}};
const date=v=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString():"—";
const number=()=> "B3X-AGR-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,6).toUpperCase();

export default function ServiceCycleCenter({user,profile,isStaff=false}){
 const [agreements,setAgreements]=useState([]),[proposals,setProposals]=useState([]),[invoices,setInvoices]=useState([]),[payments,setPayments]=useState([]);
 const [form,setForm]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  setBusy(true);setError("");
  try{
   const [a,p,i,pm]=await Promise.all([
    supabase.from("service_agreements").select("*,client:profiles!service_agreements_client_id_fkey(full_name,business_name,email),proposal:proposals(title)").order("created_at",{ascending:false}),
    isStaff?supabase.from("proposals").select("*,client:profiles!proposals_client_id_fkey(full_name,business_name,email)").eq("status","accepted").order("created_at",{ascending:false}):Promise.resolve({data:[],error:null}),
    supabase.from("invoices").select("*").not("agreement_id","is",null).order("sequence_no",{ascending:true}),
    supabase.from("payments").select("*").order("created_at",{ascending:false})
   ]);
   for(const x of [a,p,i,pm])if(x.error)throw x.error;
   setAgreements(a.data||[]);setProposals(p.data||[]);setInvoices(i.data||[]);setPayments(pm.data||[]);
  }catch(e){setError(e.message||"Could not load service cycle records.");}
  finally{setBusy(false);}
 },[isStaff]);
 useEffect(()=>{load();},[load]);
 const createAgreement=async proposal=>{
  setForm({proposal_id:proposal.id,rfq_id:proposal.rfq_id||null,client_id:proposal.client_id,title:proposal.title,scope_of_work:proposal.description||"",currency:proposal.currency||"USD",monthly_amount:String(proposal.amount||""),duration_months:"3",payment_instructions:proposal.payment_instructions||"",payment_url:proposal.payment_url||"",client_email:proposal.client?.email||""});
 };
 const saveAgreement=async()=>{
  if(!form||!form.title.trim()||Number(form.monthly_amount)<=0){setError("Enter an agreement title and a monthly amount greater than zero.");return;}
  setBusy(true);setError("");setNotice("");
  const agreementNumber=number();
  const {client_email,...agreementValues}=form;
  const {error:e}=await supabase.from("service_agreements").insert({...agreementValues,agreement_number:agreementNumber,monthly_amount:Number(form.monthly_amount),duration_months:Number(form.duration_months),status:"sent",created_by:user.id});
  if(e)setError(e.message);else{
   setForm(null);
   const emailResult=await supabase.functions.invoke("biz3x-email",{body:{action:"send",to:form.client_email,subject:"Your Biz3X service agreement — "+agreementNumber,email_type:"service_agreement",idempotency_key:"agreement-"+agreementNumber,message:["Hello,","","Your Biz3X service agreement is ready for review.","","Agreement: "+agreementNumber,"Service: "+form.title,"Monthly amount: "+money(form.monthly_amount,form.currency),"Duration: "+form.duration_months+" months","","Scope of work:",form.scope_of_work||"As discussed in your quotation.","","Please sign in to your Biz3X client workspace to review and accept the agreement, choose your payment option and view the related invoice when issued.","","https://biz3x.pages.dev/#client-proposals","","Regards,","Biz3X Team"].join("\n")}});
   if(emailResult.error||emailResult.data?.error)setError("Agreement was saved, but email could not be sent: "+(emailResult.data?.error||emailResult.error.message)+". Check Email Centre SMTP settings and resend.");
   else setNotice("Service agreement created and emailed to "+form.client_email+".");
   await load();
  }
  setBusy(false);
 };
 const accept=async(a,choice)=>{
  setBusy(true);setError("");setNotice("");
  const {data,error:e}=await supabase.rpc("client_accept_service_agreement",{target_agreement_id:a.id,selected_payment_choice:choice});
  if(e)setError(e.message);else if(!data)setError("This agreement is no longer available for acceptance.");else{setNotice("Agreement accepted. Biz3X will issue the initial invoice.");await load();}
  setBusy(false);
 };
 const issueInvoice=async a=>{
  setBusy(true);setError("");setNotice("");
  const {data,error:e}=await supabase.rpc("create_agreement_initial_invoice",{target_agreement_id:a.id});
  if(e)setError(e.message);else{
   const invoiceResult=await supabase.from("invoices").select("*").eq("id",data).single();
   if(invoiceResult.error)setError("Invoice was generated but could not be loaded for email: "+invoiceResult.error.message);
   else{
    const inv=invoiceResult.data;
    const emailResult=await supabase.functions.invoke("biz3x-email",{body:{action:"send",to:a.client?.email,subject:"Biz3X invoice "+inv.invoice_number,email_type:"service_invoice",idempotency_key:"invoice-"+inv.id,message:["Hello,","","Your Biz3X invoice is ready.","","Invoice: "+inv.invoice_number,"Description: "+inv.description,"Amount due: "+money(inv.amount,inv.currency),"Issued: "+date(inv.issued_at),"Due: "+date(inv.due_at),"","Payment instructions:",inv.wise_payment_instructions||"Please sign in to your Biz3X client workspace for payment instructions.",inv.wise_payment_url?"Payment link: "+inv.wise_payment_url:"","","Please sign in to your Biz3X client workspace to view the invoice and submit your payment reference.","","https://biz3x.pages.dev/#client-invoices","","Regards,","Biz3X Team"].join("\n")}});
    if(emailResult.error||emailResult.data?.error)setError("Invoice was generated, but email could not be sent: "+(emailResult.data?.error||emailResult.error.message)+". Check Email Centre SMTP settings and resend.");
    else setNotice("Invoice "+inv.invoice_number+" generated and emailed to "+(a.client?.email||"the client")+".");
   }
   await load();
  }
  setBusy(false);
 };
 const submitPayment=async inv=>{
  const reference=window.prompt("Enter the payment reference / Wise transfer reference:");
  if(reference===null||!reference.trim())return;
  const amount=window.prompt("Enter the amount paid ("+inv.currency+"):",String(inv.amount));
  if(amount===null||!Number.isFinite(Number(amount))||Number(amount)<=0)return;
  setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.from("payments").insert({invoice_id:inv.id,client_id:user.id,amount:Number(amount),currency:inv.currency,payment_date:new Date().toISOString().slice(0,10),method:"wise",reference:reference.trim(),status:"submitted",submitted_at:new Date().toISOString()});
  if(e)setError(e.message);else{setNotice("Payment details submitted. Service activation and the next billing cycle wait for Biz3X verification.");await load();}
  setBusy(false);
 };
 const status=s=>"biz-status status-"+String(s||"draft").replaceAll("_","-");
 return <section className="biz-panel" style={{marginTop:20}}>
  <div className="biz-panel-heading"><div><h2>Service agreements & recurring billing</h2><p>Quotation → agreement → invoice → verified payment → active service → next billing period.</p></div><button className="biz-btn secondary" onClick={load} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>
  {error&&<div className="biz-alert error">{error}</div>}{notice&&<div className="biz-alert success"><CheckCircle2 size={16}/>{notice}</div>}
  {isStaff&&<><h3>Accepted quotations ready for agreement</h3>{proposals.map(p=><div className="biz-activity-row" key={p.id}><span className="biz-activity-type">Quotation</span><strong>{p.title}</strong><small>{p.client?.business_name||p.client?.full_name||"Client"} · {money(p.amount,p.currency)}</small><button className="biz-btn mini primary" onClick={()=>createAgreement(p)}>Create agreement</button></div>)}{!proposals.length&&<p className="biz-empty">Accepted quotations will appear here.</p>}</>}
  <h3 style={{marginTop:20}}>Agreements</h3>
  {agreements.map(a=><article key={a.id} className="biz-rfq-row" style={{marginBottom:10}}>
   <div><strong>{a.agreement_number}</strong><h3>{a.title}</h3><small>{isStaff?(a.client?.business_name||a.client?.full_name||"Client"):a.proposal?.title} · {a.duration_months} months · {money(a.monthly_amount,a.currency)}/month</small>{a.status==="active"&&<small>Service period: {date(a.start_date)} – {date(a.end_date)}</small>}</div>
   <span className={status(a.status)}>{a.status}</span>
   {!isStaff&&a.status==="sent"&&<div className="biz-team-controls"><select id={"pay-"+a.id} defaultValue="monthly"><option value="monthly">Monthly payments</option><option value="full_advance">Full advance</option></select><button className="biz-btn mini primary" disabled={busy} onClick={()=>accept(a,document.getElementById("pay-"+a.id)?.value||"monthly")}>Accept agreement</button></div>}
   {isStaff&&a.status==="accepted"&&<button className="biz-btn mini primary" disabled={busy} onClick={()=>issueInvoice(a)}>Issue initial invoice</button>}
  </article>)}
  {!agreements.length&&<p className="biz-empty">No service agreements yet.</p>}
  <h3 style={{marginTop:22}}>Agreement invoices & billing cycle</h3>
  {invoices.map(inv=>{const paid=payments.filter(p=>p.invoice_id===inv.id&&p.status==="verified").reduce((s,p)=>s+Number(p.amount||0),0);return <article key={inv.id} className="biz-rfq-row" style={{marginBottom:10}}><div><strong>{inv.invoice_number}</strong><h3>{inv.description}</h3><small>{inv.invoice_kind?.replaceAll("_"," ")} · Period {date(inv.billing_period_start)} – {date(inv.billing_period_end)} · Due {date(inv.due_at)}</small><small>Verified: {money(paid,inv.currency)} / {money(inv.amount,inv.currency)}</small></div><span className={status(inv.status)}>{inv.status?.replaceAll("_"," ")}</span>{!isStaff&&inv.status!=="paid"&&inv.status!=="void"&&<button className="biz-btn mini primary" disabled={busy} onClick={()=>submitPayment(inv)}>Submit payment</button>}</article>})}
  {!invoices.length&&<p className="biz-empty">Invoices linked to an agreement will appear here.</p>}
  <p className="biz-workspace-footnote">Payments are reviewed manually by Biz3X. Monthly agreements create the next period's invoice only after the previous invoice is fully verified. Full-advance agreements are invoiced once for the complete term.</p>
  {form&&<div className="biz-modal-backdrop"><section className="biz-module-modal"><h2>Create service agreement</h2><div className="biz-form-grid">
   <label className="biz-field">Agreement title<input value={form.title} onChange={e=>setForm(v=>({...v,title:e.target.value}))}/></label>
   <label className="biz-field">Monthly amount<input type="number" min="0.01" step="0.01" value={form.monthly_amount} onChange={e=>setForm(v=>({...v,monthly_amount:e.target.value}))}/></label>
   <label className="biz-field">Currency<select value={form.currency} onChange={e=>setForm(v=>({...v,currency:e.target.value}))}><option>USD</option><option>GBP</option><option>INR</option></select></label>
   <label className="biz-field">Agreement duration<select value={form.duration_months} onChange={e=>setForm(v=>({...v,duration_months:e.target.value}))}><option value="3">3 months</option><option value="6">6 months</option><option value="12">12 months</option></select></label>
   <label className="biz-field wide">Scope of work<textarea value={form.scope_of_work} onChange={e=>setForm(v=>({...v,scope_of_work:e.target.value}))}/></label>
   <label className="biz-field wide">Payment instructions<textarea value={form.payment_instructions} onChange={e=>setForm(v=>({...v,payment_instructions:e.target.value}))}/></label>
   <label className="biz-field wide">Payment URL<input value={form.payment_url} onChange={e=>setForm(v=>({...v,payment_url:e.target.value}))}/></label>
  </div><div className="biz-modal-actions"><button className="biz-btn secondary" onClick={()=>setForm(null)}>Cancel</button><button className="biz-btn primary" disabled={busy} onClick={saveAgreement}><Send size={14}/> Send agreement</button></div></section></div>}
 </section>;
}
