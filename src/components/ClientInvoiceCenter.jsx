import React,{useMemo,useState} from "react";
import {supabase} from "../lib/supabase";
import {FileText,Download,Upload,RefreshCw,CheckCircle2,Clock3,AlertCircle,Eye} from "lucide-react";

const money=(v,c="USD")=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(v||0));}catch{return c+" "+Number(v||0).toFixed(2);}};
const date=v=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString():"—";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=s=>String(s||"sent").replaceAll("_"," ");

export default function ClientInvoiceCenter({user,invoices=[],payments=[],onRefresh=()=>{}}){
 const [selected,setSelected]=useState(null),[forms,setForms]=useState({}),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const paymentTotals=useMemo(()=>{const out={};for(const p of payments||[]){if(p.status==="verified")out[p.invoice_id]=(out[p.invoice_id]||0)+Number(p.amount||0);}return out;},[payments]);
 const statusFor=inv=>{const paid=paymentTotals[inv.id]||0;if(paid>=Number(inv.amount||0))return "paid";if(paid>0)return "partially_paid";if((payments||[]).some(p=>p.invoice_id===inv.id&&p.status==="submitted"))return "payment_submitted";return inv.status||"sent";};
 const openPrint=inv=>{
  const content=`<!doctype html><html><head><meta charset="utf-8"><title>${esc(inv.invoice_number)}</title><style>body{font:14px Arial,sans-serif;color:#20332d;margin:42px}header{display:flex;justify-content:space-between;border-bottom:3px solid #b5d66a;padding-bottom:18px}h1{font-size:26px;margin:0}h2{font-size:17px;margin-top:30px}small{color:#68766f}.grid{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin:28px 0}.panel{background:#f5f7f3;padding:16px;border-radius:8px}.total{font-size:24px;font-weight:bold;text-align:right;margin-top:28px}.meta{display:flex;gap:30px;margin:24px 0}.terms{white-space:pre-wrap;line-height:1.5;font-size:12px}button{padding:10px 18px;background:#183b34;color:white;border:0;border-radius:6px}@media print{button{display:none}body{margin:18mm}}</style></head><body><header><div><h1>Biz<span style="color:#8eaf45">3X</span></h1><small>BUSINESS GROWTH. SIMPLIFIED.</small></div><div style="text-align:right"><h1>PROFORMA INVOICE</h1><b>${esc(inv.invoice_number)}</b></div></header><div class="meta"><span>Invoice date: <b>${esc(date(inv.issued_at||inv.created_at))}</b></span><span>Due date: <b>${esc(date(inv.due_at))}</b></span></div><div class="grid"><div class="panel"><b>Bill to</b><p>${esc(inv.bill_to_legal_name||inv.business_name||"Client")}<br>${esc(inv.bill_to_address_line1||"")}<br>${esc(inv.bill_to_address_line2||"")}<br>${esc([inv.bill_to_city,inv.bill_to_state_region,inv.bill_to_postal_code,inv.bill_to_country].filter(Boolean).join(", "))}</p></div><div class="panel"><b>Invoice details</b><p>RFQ: ${esc(inv.rfq_number||"—")}<br>Currency: ${esc(inv.currency||"USD")}<br>Service term: ${esc(inv.service_duration_months||inv.subscription_months||"—")} months</p></div></div><h2>Service / description</h2><p>${esc(inv.description||inv.service_name||"Biz3X services")}</p><div class="total">Total due: ${esc(money(inv.amount,inv.currency))}</div><h2>Payment instructions</h2><div class="terms">${esc(inv.wise_payment_instructions||"Please contact Biz3X for payment instructions.")}</div><h2>Terms & conditions</h2><div class="terms">${esc(inv.terms_text||"Service activation is subject to payment verification by Biz3X. The subscription period starts from the recorded activation date.")}</div><p style="margin-top:36px;color:#68766f">This is a proforma invoice issued by Biz3X. Please quote invoice number ${esc(inv.invoice_number)} with your payment.</p><button onclick="window.print()">Print / Save as PDF</button></body></html>`;
  const win=window.open("","_blank","width=900,height=1000");if(!win){setError("Allow pop-ups to view or save your invoice.");return;}win.document.write(content);win.document.close();
 };
 const submit=async inv=>{
  const f=forms[inv.id]||{},file=f.file,reference=(f.reference||"").trim(),amount=Number(f.amount||0),paid=paymentTotals[inv.id]||0,remaining=Math.max(0,Number(inv.amount||0)-paid);
  if(!reference){setError("Enter your payment reference.");return;}
  const requiredRefs=[inv.invoice_number,inv.rfq_number].filter(Boolean).map(v=>String(v).toUpperCase());
  if(!requiredRefs.some(v=>reference.toUpperCase().includes(v))){setError("Your payment reference must include either Invoice Number "+(inv.invoice_number||"")+(inv.rfq_number?" or RFQ ID "+inv.rfq_number:"")+". Add your bank / Wise transaction ID as well.");return;}
  if(!f.payment_date){setError("Select the payment date.");return;}
  if(!Number.isFinite(amount)||amount<=0||amount>remaining+0.0001){setError("Enter a valid amount no greater than the outstanding invoice balance.");return;}
  if(!file){setError("Upload your payment receipt.");return;}
  if(file.size>10*1024*1024){setError("Payment receipt must be 10 MB or smaller.");return;}
  setBusy(true);setError("");setNotice("");
  const path=user.id+"/"+inv.id+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  try{
   const accepted=await supabase.rpc("accept_invoice_terms",{target_invoice_id:inv.id});
   if(accepted.error)throw accepted.error;
   if(!accepted.data)throw new Error("This invoice is not available for payment submission.");
   const uploaded=await supabase.storage.from("payment-proofs").upload(path,file,{upsert:false,contentType:file.type||"application/octet-stream"});
   if(uploaded.error)throw uploaded.error;
   const inserted=await supabase.from("payments").insert({invoice_id:inv.id,client_id:user.id,amount,currency:inv.currency||"USD",payment_date:f.payment_date,method:"wise",reference,proof_path:path,proof_file_name:file.name,proof_mime_type:file.type||"application/octet-stream",status:"submitted",submitted_at:new Date().toISOString()});
   if(inserted.error)throw inserted.error;
   setForms(v=>({...v,[inv.id]:{}}));setNotice("Payment receipt submitted for "+inv.invoice_number+". Biz3X will verify it against this invoice.");await onRefresh();
  }catch(e){await supabase.storage.from("payment-proofs").remove([path]);setError(e.message||"Payment proof could not be submitted.");}
  finally{setBusy(false);}
 };
 return <section className="biz-client-invoices">
  <div className="biz-panel-heading"><div><h2>Proforma invoices & payments</h2><p>View your invoice, download a copy and submit payment proof against that invoice.</p></div><button className="biz-btn secondary mini" onClick={onRefresh} disabled={busy}><RefreshCw size={14}/> Refresh</button></div>
  {error&&<div className="biz-alert error"><AlertCircle size={15}/>{error}</div>}{notice&&<div className="biz-alert success"><CheckCircle2 size={15}/>{notice}</div>}
  {!invoices.length&&<div className="biz-panel"><p className="biz-empty">No proforma invoices have been issued yet. Once Biz3X reviews your RFQ, your invoice will appear here.</p></div>}
  {(invoices||[]).map(inv=>{const paid=paymentTotals[inv.id]||0,remaining=Math.max(0,Number(inv.amount||0)-paid),status=statusFor(inv),history=(payments||[]).filter(p=>p.invoice_id===inv.id),f=forms[inv.id]||{};return <article className="biz-panel" key={inv.id} style={{marginTop:14}}>
   <div className="biz-panel-heading"><div><p className="biz-workspace-eyebrow">PROFORMA INVOICE</p><h2>{inv.invoice_number}</h2><p>{inv.description||"Biz3X service request"}{inv.rfq_number?" · RFQ "+inv.rfq_number:""}</p></div><span className={"biz-status status-"+status}>{label(status)}</span></div>
   <div className="biz-stat-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))"}}><article className="biz-stat-card"><span>Invoice amount</span><strong>{money(inv.amount,inv.currency)}</strong></article><article className="biz-stat-card"><span>Verified payments</span><strong>{money(paid,inv.currency)}</strong></article><article className="biz-stat-card"><span>Outstanding</span><strong>{money(remaining,inv.currency)}</strong></article><article className="biz-stat-card"><span>Due date</span><strong style={{fontSize:16}}>{date(inv.due_at)}</strong></article></div>
   <div className="biz-enquiry-actions" style={{marginTop:14}}><button className="biz-btn secondary" onClick={()=>openPrint(inv)}><Eye size={14}/> View invoice</button><button className="biz-btn secondary" onClick={()=>openPrint(inv)}><Download size={14}/> Print / Download PDF</button></div>
   <div style={{marginTop:18,borderTop:"1px solid #edf0ed",paddingTop:16}}><h3>Submit payment proof</h3><p className="biz-muted">Invoice number is linked automatically. Your payment reference must include either <b>{inv.invoice_number}</b>{inv.rfq_number?<> or <b>{inv.rfq_number}</b></>:""}. You can add your bank / Wise transaction ID after it.</p>
    {remaining<=0?<p className="biz-alert success">This invoice has been fully paid and verified.</p>:<div className="biz-form-grid">
     <label className="biz-field">Invoice number<input value={inv.invoice_number} readOnly/></label>
     <label className="biz-field">Payment reference *<input value={f.reference||""} onChange={e=>setForms(v=>({...v,[inv.id]:{...v[inv.id],reference:e.target.value}}))} placeholder={inv.rfq_number?inv.invoice_number+" or "+inv.rfq_number+" + transaction ID":inv.invoice_number+" + transaction ID"}/><small>Must contain the Invoice Number or RFQ ID.</small></label>
     <label className="biz-field">Amount paid ({inv.currency||"USD"})<input type="number" min="0.01" max={remaining} step="0.01" value={f.amount??String(remaining)} onChange={e=>setForms(v=>({...v,[inv.id]:{...v[inv.id],amount:e.target.value}}))}/></label>
     <label className="biz-field">Payment date<input type="date" value={f.payment_date||new Date().toISOString().slice(0,10)} onChange={e=>setForms(v=>({...v,[inv.id]:{...v[inv.id],payment_date:e.target.value}}))}/></label>
     <label className="biz-field wide">Payment receipt (PDF, JPG or PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" onChange={e=>setForms(v=>({...v,[inv.id]:{...v[inv.id],file:e.target.files?.[0]||null}}))}/><small>Maximum 10 MB.</small></label>
     <div className="biz-field wide"><button className="biz-btn primary" disabled={busy||!f.file||!f.reference?.trim()} onClick={()=>submit(inv)}><Upload size={14}/> {busy?"Submitting…":"Submit payment receipt"}</button></div>
    </div>}
   </div>
   {history.length>0&&<div style={{marginTop:18,borderTop:"1px solid #edf0ed",paddingTop:14}}><h3>Payment history</h3>{history.map(p=><div className="biz-activity-row" key={p.id}><span className="biz-activity-type">{label(p.status)}</span><strong>{money(p.amount,p.currency)}</strong><small>{date(p.payment_date)} · {p.reference||"No reference"}</small></div>)}</div>}
  </article>;})}
  <p className="biz-workspace-footnote">Payment proof is linked to the selected invoice in Biz3X. Uploading proof does not activate a subscription; activation happens only after Biz3X verifies payment.</p>
 </section>;
}
