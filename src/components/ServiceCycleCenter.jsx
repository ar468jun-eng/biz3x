import React,{useCallback,useEffect,useRef,useState} from "react";
import {supabase} from "../lib/supabase";
import {CheckCircle2,RefreshCw,FileText,CalendarClock,Receipt,Send,Plus} from "lucide-react";

const money=(v,c="USD")=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(v||0));}catch{return c+" "+Number(v||0).toFixed(2);}};
const date=v=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString():"—";
const number=()=> "B3X-AGR-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,6).toUpperCase();

export default function ServiceCycleCenter({user,profile,isStaff=false}){
 const [agreements,setAgreements]=useState([]),[proposals,setProposals]=useState([]),[invoices,setInvoices]=useState([]),[payments,setPayments]=useState([]);
 const [form,setForm]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [paymentForms,setPaymentForms]=useState({}),[termsAccepted,setTermsAccepted]=useState({});
 const standardTerms="1. Services will be delivered according to the scope stated in this invoice.\\n2. Payment is made manually using the payment instructions provided by Biz3X.\\n3. Services commence only after payment is verified by Biz3X.\\n4. Service duration starts from the confirmed activation date.\\n5. Work outside the agreed scope may incur additional charges, subject to approval.\\n6. The client will provide required information, materials and access in a timely manner.\\n7. Cancellation and refund requests are handled under the agreed service terms and applicable law.\\n8. Renewal requires mutual agreement.\\n9. Changes to scope, price or duration must be approved by both parties.";
 const dispatching=useRef(new Set());
 const sendDocument=useCallback(async(kind,id)=>{
  const key=kind+":"+id;if(dispatching.current.has(key))return false;dispatching.current.add(key);
  try{const {data,error:e}=await supabase.functions.invoke("biz3x-email",{body:{action:"send_document",document_type:kind,document_id:id}});if(e)throw e;if(data?.error)throw new Error(data.error);setNotice((kind==="agreement"?"Agreement":"Invoice")+" emailed to "+data.recipient+" with PDF attachment and secure link.");setError("");return true;}
  catch(e){setError((kind==="agreement"?"Agreement":"Invoice")+" saved, but email delivery failed: "+(e.message||"SMTP error")+". Check Email Centre and retry.");return false;}
  finally{dispatching.current.delete(key);}
 },[]);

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
 useEffect(()=>{if(!isStaff)return;for(const inv of invoices){if(!inv.email_sent_at&&!["draft","void"].includes(inv.status))sendDocument("invoice",inv.id);}},[invoices,isStaff,sendDocument]);
 useEffect(()=>{if(!isStaff)return;for(const a of agreements){if(!a.email_sent_at&&["sent","accepted","active"].includes(a.status))sendDocument("agreement",a.id);}},[agreements,isStaff,sendDocument]);
 const createAgreement=async proposal=>{
  setForm({proposal_id:proposal.id,rfq_id:proposal.rfq_id||null,client_id:proposal.client_id,title:proposal.title,scope_of_work:proposal.description||"",currency:proposal.currency||"USD",monthly_amount:String(proposal.amount||""),duration_months:"3",payment_instructions:proposal.payment_instructions||"",payment_url:proposal.payment_url||"",client_email:proposal.client?.email||""});
 };
 const saveAgreement=async()=>{
  if(!form||!form.title.trim()||Number(form.monthly_amount)<=0){setError("Enter an agreement title and a monthly amount greater than zero.");return;}
  setBusy(true);setError("");setNotice("");
  const agreementNumber=number();
  const {client_email,...agreementValues}=form;
  const {data:created,error:e}=await supabase.from("service_agreements").insert({...agreementValues,agreement_number:agreementNumber,monthly_amount:Number(form.monthly_amount),duration_months:Number(form.duration_months),status:"sent",created_by:user.id}).select("id").single();
  if(e)setError(e.message);else{setForm(null);const sent=await sendDocument("agreement",created.id);if(sent)setNotice("Service agreement "+agreementNumber+" emailed to the client and owner with PDF attachment and secure link.");await load();}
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
  if(e)setError(e.message);else{const sent=await sendDocument("invoice",data);if(sent)setNotice("Invoice emailed to the client and owner with PDF attachment and secure link.");await load();}
  setBusy(false);
 };
 const submitPayment=async inv=>{
  const details=paymentForms[inv.id]||{};
  const reference=(details.reference||"").trim();
  const amount=Number(details.amount||inv.amount);
  const file=details.file;
  if(!termsAccepted[inv.id]){setError("Please accept the invoice Terms & Conditions before submitting payment.");return;}
  if(!reference){setError("Enter your payment transaction reference.");return;}\n  if(inv.rfq_number&&!reference.toUpperCase().includes(inv.rfq_number.toUpperCase())){setError("Include RFQ reference "+inv.rfq_number+" in your payment reference.");return;}
  if(!Number.isFinite(amount)||amount<=0){setError("Enter a valid payment amount.");return;}
  if(!file){setError("Please attach payment proof (PDF, JPG, PNG or another image).");return;}
  if(file.size>10*1024*1024){setError("Payment proof must be 10 MB or smaller.");return;}
  setBusy(true);setError("");setNotice("");
  try{
   const {data:acceptance,error:acceptError}=await supabase.rpc("accept_invoice_terms",{target_invoice_id:inv.id});
   if(acceptError)throw acceptError;
   if(!acceptance)throw new Error("This invoice is no longer available for acceptance.");
   const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
   const proofPath=user.id+"/"+inv.id+"/"+Date.now()+"-"+safeName;
   const {error:uploadError}=await supabase.storage.from("payment-proofs").upload(proofPath,file,{upsert:false,contentType:file.type||"application/octet-stream"});
   if(uploadError)throw uploadError;
   const {error:insertError}=await supabase.from("payments").insert({invoice_id:inv.id,client_id:user.id,amount,currency:inv.currency,payment_date:new Date().toISOString().slice(0,10),method:"wise",reference,proof_path:proofPath,proof_file_name:file.name,proof_mime_type:file.type||"application/octet-stream",status:"submitted",submitted_at:new Date().toISOString()});
   if(insertError){await supabase.storage.from("payment-proofs").remove([proofPath]);throw insertError;}
   setNotice("Payment confirmation and proof uploaded. Biz3X will review the payment before activating or continuing your service.");
   setPaymentForms(v=>({...v,[inv.id]:{}}));setTermsAccepted(v=>({...v,[inv.id]:false}));
   await load();
  }catch(e){setError(e.message||"Could not submit payment confirmation.");}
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
   <span className={status(a.status)}>{a.status}</span><small>{a.email_sent_at?"Email sent to client + owner":a.email_last_error?"Email failed: "+a.email_last_error:"Email pending"}</small>{isStaff&&a.email_last_error&&<button className="biz-btn mini secondary" disabled={busy} onClick={()=>sendDocument("agreement",a.id)}>Retry email</button>}
   {!isStaff&&a.status==="sent"&&<div className="biz-team-controls"><select id={"pay-"+a.id} defaultValue="monthly"><option value="monthly">Monthly payments</option><option value="full_advance">Full advance</option></select><button className="biz-btn mini primary" disabled={busy} onClick={()=>accept(a,document.getElementById("pay-"+a.id)?.value||"monthly")}>Accept agreement</button></div>}
   {isStaff&&a.status==="accepted"&&<button className="biz-btn mini primary" disabled={busy} onClick={()=>issueInvoice(a)}>Issue initial invoice</button>}
  </article>)}
  {!agreements.length&&<p className="biz-empty">No service agreements yet.</p>}
  <h3 style={{marginTop:22}}>Agreement invoices & billing cycle</h3>
  {invoices.map(inv=>{const paid=payments.filter(p=>p.invoice_id===inv.id&&p.status==="verified").reduce((s,p)=>s+Number(p.amount||0),0);return <article key={inv.id} className="biz-rfq-row" style={{marginBottom:10}}><div><strong>{inv.invoice_number}</strong>{inv.rfq_number&&<small>RFQ: {inv.rfq_number} · Business: {inv.business_id||"—"}</small>}<h3>{inv.description}</h3><small>{inv.invoice_kind?.replaceAll("_"," ")} · Period {date(inv.billing_period_start)} – {date(inv.billing_period_end)} · Due {date(inv.due_at)}</small><small>Verified: {money(paid,inv.currency)} / {money(inv.amount,inv.currency)}</small></div><span className={status(inv.status)}>{inv.status?.replaceAll("_"," ")}</span><small>{inv.email_sent_at?"Email sent to client + owner":inv.email_last_error?"Email failed: "+inv.email_last_error:"Email pending"}</small>{isStaff&&inv.email_last_error&&<button className="biz-btn mini secondary" disabled={busy} onClick={()=>sendDocument("invoice",inv.id)}>Retry email</button>}{!isStaff&&inv.status!=="paid"&&inv.status!=="void"&&<div className="biz-payment-submit">
    <details><summary>Submit manual payment</summary>
     <p className="biz-muted">Make your transfer using the payment instructions above, then provide the transaction reference and proof.</p>
     {inv.wise_payment_instructions&&<p><strong>Payment instructions:</strong> {inv.wise_payment_instructions}</p>}
     <label className="biz-field">Transaction reference<input value={paymentForms[inv.id]?.reference??(inv.rfq_number||"")} placeholder={inv.rfq_number||"Bank / Wise transaction ID"} onChange={e=>setPaymentForms(v=>({...v,[inv.id]:{...v[inv.id],reference:e.target.value}}))} placeholder="Bank / Wise transaction ID"/></label>
     <label className="biz-field">Amount paid ({inv.currency})<input type="number" min="0.01" step="0.01" value={paymentForms[inv.id]?.amount??String(inv.amount)} onChange={e=>setPaymentForms(v=>({...v,[inv.id]:{...v[inv.id],amount:e.target.value}}))}/></label>
     <label className="biz-field">Payment proof (PDF, JPG, PNG or image)<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.gif,application/pdf,image/*" onChange={e=>setPaymentForms(v=>({...v,[inv.id]:{...v[inv.id],file:e.target.files?.[0]||null}}))}/><small>Maximum file size: 10 MB.</small></label>
     <div className="biz-invoice-terms"><strong>Terms & Conditions</strong><p style={{whiteSpace:"pre-line"}}>{(inv.terms_text||standardTerms)}</p><label><input type="checkbox" checked={!!termsAccepted[inv.id]} onChange={e=>setTermsAccepted(v=>({...v,[inv.id]:e.target.checked}))}/> I have read and agree to the Terms & Conditions included in this invoice.</label></div>
     <button className="biz-btn mini primary" disabled={busy||!termsAccepted[inv.id]||!paymentForms[inv.id]?.file} onClick={()=>submitPayment(inv)}>Submit payment confirmation</button>
    </details>
   </div>}</article>})}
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
