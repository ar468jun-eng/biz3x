import React,{useEffect,useMemo,useState} from "react";
import {FilePlus2,Eye,Printer,Send,Save,RefreshCw,Building2,UserRound,CalendarDays,ReceiptText} from "lucide-react";
import {supabase} from "../lib/supabase";

const TERMS=[
 "The minimum subscription duration is 3 consecutive months. Longer subscription terms are available.",
 "The customer may choose a 3-month, 6-month or 12-month subscription term.",
 "For monthly billing, payment of 100% of the applicable monthly fee is due on or before the 1st day of each service month and must be received before that month's service begins.",
 "Customers may choose a 3-month, 6-month or 12-month commitment. The 12-month option receives a 15% discount only when the full 12-month amount is paid in advance.",
 "Service activation or continuation is subject to payment confirmation. Any agreed scope, deliverables and service dates should be documented in the accepted proposal or service agreement."
];
const WISE="BENEFICIARY: Arjun Kumar Rudrapally\nACCOUNT TYPE: Checking\nUS TRANSFERS (ACH / WIRE): Routing number: 101019628 | Account number: 212122057113\nINTERNATIONAL TRANSFERS: SWIFT / BIC: TRWIUS35XXX\nBANK & ADDRESS: Wise US Inc, 108 W 13th St, Wilmington, DE 19801, United States";
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
const dateLabel=v=>v?new Date(v+"T00:00:00").toLocaleDateString("en-US"):"—";
const money=(v,c="USD")=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(v||0));}catch{return c+" "+Number(v||0).toFixed(2);}};
const addMonths=(value,months)=>{const [y,m,day]=value.split("-").map(Number);const d=new Date(y,m-1+months,1);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last)-1);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
const defaultForm={client_id:"",rfq_id:"",service_name:"",scope:"",monthly_rate:"",currency:"USD",months:"3",payment_option:"monthly",invoice_date:today(),due_date:"",service_start:today(),payment_url:"",notes:""};
const fieldClass="biz-field";

export default function InvoiceGenerator({clients=[],user,onCreated,onNotice,onError}){
 const [form,setForm]=useState({...defaultForm,client_id:clients[0]?.id||""});
 const [rfqs,setRfqs]=useState([]);
 const [company,setCompany]=useState(null);
 const [billing,setBilling]=useState(null);
 const [selectedClient,setSelectedClient]=useState(null);
 const [records,setRecords]=useState([]);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [preview,setPreview]=useState(false);
 const [activeInvoice,setActiveInvoice]=useState(null);
 const [localError,setLocalError]=useState("");
 const [localNotice,setLocalNotice]=useState("");
 const set=(key,value)=>setForm(v=>({...v,[key]:value}));
 const months=Number(form.months)||6,rate=Number(form.monthly_rate)||0;
 const discountPercent=months===12&&form.payment_option==="full_advance"?15:0;
 const discountAmount=discountPercent?rate*months*discountPercent/100:0;
 const commitmentTotal=rate*months-discountAmount;
 const invoiceAmount=form.payment_option==="full_advance"?commitmentTotal:rate;
 const periodEnd=form.service_start?addMonths(form.service_start,months):"";
 const selectedRfq=rfqs.find(r=>r.id===form.rfq_id);
 const invoiceNo=activeInvoice?.invoice_number||"B3X-SUB-DRAFT";
 const showError=e=>{const m=e?.message||String(e||"Something went wrong.");setLocalError(m);onError?.(m);};
 const showNotice=m=>{setLocalNotice(m);onNotice?.(m);};
 const load=async()=>{
  setLoading(true);setLocalError("");
  try{
   const [r,c]=await Promise.all([
    supabase.from("client_rfqs").select("id,rfq_number,client_id,project_name,project_description,business_id,status").order("created_at",{ascending:false}).limit(250),
    supabase.from("biz3x_business_details").select("*").eq("id",true).maybeSingle()
   ]);
   if(r.error)throw r.error;if(c.error)throw c.error;
   setRfqs(r.data||[]);setCompany(c.data||null);
   const inv=await supabase.from("invoices").select("id,invoice_number,client_id,description,amount,currency,status,issued_at,due_at,rfq_number,created_at").order("created_at",{ascending:false}).limit(100);
   if(inv.error)throw inv.error;setRecords(inv.data||[]);
  }catch(e){showError(e);}finally{setLoading(false);}
 };
 useEffect(()=>{load();},[]);
 useEffect(()=>{if(!form.client_id&&clients.length)set("client_id",clients[0].id);},[clients,form.client_id]);
 useEffect(()=>{
  const client=clients.find(x=>x.id===form.client_id)||null;setSelectedClient(client);
  if(!form.client_id){setBilling(null);return;}
  let active=true;
  (async()=>{const {data,error}=await supabase.from("client_billing_profiles").select("*").eq("client_id",form.client_id).maybeSingle();if(!active)return;if(error){showError(error);return;}setBilling(data||null);})();
  return()=>{active=false;};
 },[form.client_id,clients]);
 useEffect(()=>{
  if(selectedRfq){set("client_id",selectedRfq.client_id);set("service_name",selectedRfq.project_name||"");set("scope",selectedRfq.project_description||"");}
 },[form.rfq_id]);
 const sellerReady=!!(company?.legal_name&&company?.address_line1&&company?.city&&company?.country);
 const buyerReady=!!(billing?.legal_business_name&&billing?.address_line1&&billing?.city&&billing?.country);
 const snapshot={
  from:company||{},to:billing||{},client:selectedClient||{},invoice_number:activeInvoice?.invoice_number||invoiceNo,
  issued_at:form.invoice_date,due_at:form.due_date,billing_period_start:form.service_start,billing_period_end:periodEnd,
  service_name:form.service_name,description:form.scope||form.service_name,monthly_rate:rate,subscription_months:months,
  subscription_discount_percent:discountPercent,subscription_discount_amount:discountAmount,payment_option:form.payment_option,
  amount:invoiceAmount,currency:form.currency,commitment_total:commitmentTotal,rfq_number:selectedRfq?.rfq_number||"",
  service_period_start:form.service_start,service_period_end:periodEnd,payment_url:form.payment_url
 };
 const validate=()=>{
  if(!form.client_id)throw new Error("Select a client.");
  if(!form.service_name.trim())throw new Error("Enter the service name.");
  if(!rate||rate<=0)throw new Error("Enter a valid monthly service rate.");
  if(form.service_mode!=="one_time"&&months<3)throw new Error("The minimum subscription duration is 3 months.");
  if(!form.due_date)throw new Error("Select an invoice due date.");
  if(!form.service_start)throw new Error("Select the service start date.");
  if(!sellerReady)throw new Error("Complete Biz3X Bill From details in Billing details before issuing invoices.");
  if(!buyerReady)throw new Error("The selected client must complete their legal/business name and full billing address before an invoice can be issued.");
 };
 const reset=()=>{setForm({...defaultForm,client_id:clients[0]?.id||""});setActiveInvoice(null);setPreview(false);setLocalError("");setLocalNotice("");};
 const saveInvoice=async(issue=false)=>{
  if(saving)return;
  setLocalError("");setLocalNotice("");
  try{validate();}catch(e){showError(e);return;}
  if(activeInvoice&&activeInvoice.status!=="draft"){showError(new Error("Issued invoices are locked. Start a new invoice to make changes."));return;}
  setSaving(true);
  try{
   const number=activeInvoice?.invoice_number||("B3X-SUB-"+form.invoice_date.replaceAll("-","")+"-"+crypto.randomUUID().slice(0,6).toUpperCase());
   const payload={
    client_id:form.client_id,created_by:user?.id||null,invoice_number:number,
    description:form.service_name+(form.scope?" — "+form.scope:""),
    service_name:form.service_name,amount:invoiceAmount,currency:form.currency,status:"draft",
    issued_at:form.invoice_date,due_at:form.due_date,rfq_id:form.rfq_id||null,
    rfq_number:selectedRfq?.rfq_number||null,business_id:selectedRfq?.business_id||selectedClient?.business_id||null,
    invoice_kind:form.payment_option==="full_advance"?"full_advance":"monthly",
    service_mode:"recurring",service_duration_months:months,monthly_rate:rate,
    subscription_months:months,subscription_discount_percent:discountPercent,
    subscription_discount_amount:discountAmount,payment_option:form.payment_option,
    billing_basis:"Recurring monthly subscription",service_period_start:form.service_start,
    service_period_end:periodEnd,billing_period_start:form.service_start,billing_period_end:periodEnd,
    payment_method:"wise",wise_payment_url:form.payment_url||null,wise_payment_instructions:WISE,
    bill_from_snapshot:company||null,bill_to_legal_name:billing?.legal_business_name||null,
    bill_to_attention_to:billing?.attention_to||null,bill_to_email:billing?.billing_email||null,
    bill_to_phone:billing?.billing_phone||null,bill_to_address_line1:billing?.address_line1||null,
    bill_to_address_line2:billing?.address_line2||null,bill_to_city:billing?.city||null,
    bill_to_state_region:billing?.state_region||null,bill_to_postal_code:billing?.postal_code||null,
    bill_to_country:billing?.country||null,bill_to_tax_registration_number:billing?.tax_registration_number||null,
    terms_text:TERMS.map((t,i)=>(i+1)+". "+t).join("\n"),updated_at:new Date().toISOString()
   };
   let inv=activeInvoice;
   if(!inv){
    const {data,error}=await supabase.from("invoices").insert(payload).select("*").single();
    if(error)throw error;inv=data;setActiveInvoice(data);
   }else{
    const {data,error}=await supabase.from("invoices").update(payload).eq("id",inv.id).eq("status","draft").select("*").single();
    if(error)throw error;inv=data;setActiveInvoice(data);
   }
   if(issue){
    const {data,error}=await supabase.from("invoices").update({status:"sent",updated_at:new Date().toISOString()}).eq("id",inv.id).eq("status","draft").select("*").single();
    if(error)throw error;inv=data;setActiveInvoice(data);
    const {data:mail,error:mailError}=await supabase.functions.invoke("biz3x-email",{body:{action:"send_document",document_type:"invoice",document_id:inv.id}});
    if(mailError||mail?.error)showNotice("Invoice "+inv.invoice_number+" issued and saved. Email delivery failed: "+(mail?.error||mailError.message)+". You can still print or save the invoice PDF.");
    else showNotice("Invoice "+inv.invoice_number+" issued and emailed to the client.");
   }else showNotice("Invoice "+inv.invoice_number+" saved as draft.");
   await load();
   setPreview(true);
   window.setTimeout(()=>downloadInvoicePdf(inv),500);
  }catch(e){showError(e);}
  finally{setSaving(false);}
 };
 const safeFilePart=value=>String(value||"").normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,80)||"Client";
 const invoiceFileName=(inv=activeInvoice)=>{
  const client=clients.find(c=>c.id===inv?.client_id)||selectedClient;
  const clientName=client?.business_name||client?.full_name||billing?.legal_business_name||"Client";
  const reference=inv?.rfq_number||selectedRfq?.rfq_number||inv?.invoice_number||invoiceNo;
  return safeFilePart(clientName)+"_"+safeFilePart(reference)+".pdf";
 };
 const downloadInvoicePdf=async(inv=activeInvoice)=>{
  const element=document.querySelector(".biz-invoice-preview-shell .biz-sub-invoice-paper");
  if(!element){showError(new Error("Open the invoice preview before downloading the PDF."));return;}
  try{
   const d=previewDoc||{};
   const from=d.from||{},to=d.to||{};
   const rows=[
    "Biz3X | BUSINESS OPERATIONS. DIGITAL SOLUTIONS. GROWTH.",
    "INVOICE",
    "Invoice number: "+(inv?.invoice_number||d.invoice_number||invoiceNo),
    "RFQ reference: "+(inv?.rfq_number||d.rfq_number||"Not linked"),
    "Invoice date: "+(d.issued_at||"")+"    Due date: "+(d.due_at||""),
    "",
    "BILL FROM",
    from.legal_name||from.display_name||"Biz3X",
    from.address_line1||"",[from.city,from.state_region,from.postal_code,from.country].filter(Boolean).join(", "),
    from.email||"biz3xofficial@gmail.com",
    "",
    "BILL TO",
    to.legal_business_name||selectedClient?.business_name||selectedClient?.full_name||"Client",
    to.attention_to?"Attn: "+to.attention_to:"",
    to.address_line1||"",[to.city,to.state_region,to.postal_code,to.country].filter(Boolean).join(", "),
    to.billing_email||selectedClient?.email||"",to.billing_phone||"",
    "",
    "SERVICE & BILLING",
    d.service_name||d.description||"",
    d.description||"",
    "Billing basis: "+(d.payment_option==="full_advance"?"Full advance payment":"Monthly payments"),
    "Monthly rate: "+money(d.monthly_rate,d.currency),
    "Subscription term: "+(d.subscription_months||3)+" months",
    "Discount: "+(d.subscription_discount_percent||0)+"% ("+money(d.subscription_discount_amount,d.currency)+")",
    "Amount due: "+money(d.amount,d.currency),
    "Service period: "+(d.service_period_start||d.billing_period_start||"")+" to "+(d.service_period_end||d.billing_period_end||""),
    "",
    "PAYMENT — WISE",
    d.payment_url||"Payment link to be provided by Biz3X",
    d.payment_instructions||"100% advance payment. Service activation follows payment verification.",
    "",
    "TERMS",
    "Minimum subscription: 3 consecutive months. Payment is 100% in advance.",
    "15% discount applies only to 12-month subscriptions paid fully in advance.",
    "Work outside agreed scope requires approval. Changes to scope or price require mutual approval.",
    "",
    "Thank you for choosing Biz3X."
   ].filter(v=>v!==null&&v!==undefined);
   const wrap=(value,max=92)=>{const words=String(value).replace(/[^\\x20-\\x7E]/g," ").split(/\\s+/);const out=[];let line="";for(const word of words){if(!word)continue;if((line+" "+word).trim().length>max){out.push(line);line=word;}else line=(line+" "+word).trim();}if(line)out.push(line);return out;};
   const pdfLines=rows.flatMap(v=>wrap(v));
   const esc=v=>String(v).replace(/\\\\/g,"\\\\\\\\").replace(/\\(/g,"\\\\(").replace(/\\)/g,"\\\\)");
   const textOps="BT /F1 9 Tf 48 794 Td 13 TL "+pdfLines.slice(0,55).map((v,i)=>(i?"T* ":"")+"("+esc(v)+") Tj").join(" ")+" ET";
   const stream=textOps;
   const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length "+stream.length+" >>\\nstream\\n"+stream+"\\nendstream"
   ];
   let pdf="%PDF-1.4\\n",offsets=[0];
   objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\\n"+obj+"\\nendobj\\n";});
   const xref=pdf.length;pdf+="xref\\n0 "+(objects.length+1)+"\\n0000000000 65535 f \\n";
   for(let i=1;i<offsets.length;i++)pdf+=String(offsets[i]).padStart(10,"0")+" 00000 n \\n";
   pdf+="trailer\\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\\nstartxref\\n"+xref+"\\n%%EOF";
   const blob=new Blob([pdf],{type:"application/pdf"}),url=URL.createObjectURL(blob),link=document.createElement("a");
   link.href=url;link.download=invoiceFileName(inv);document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
   showNotice("Invoice PDF downloaded: "+invoiceFileName(inv));
  }catch(e){showError(e);}
 };
 const printInvoice=()=>{setPreview(true);setTimeout(()=>window.print(),80);};
 const previewDoc=activeInvoice?{
  ...snapshot,invoice_number:activeInvoice.invoice_number,amount:activeInvoice.amount,description:activeInvoice.description,
  issued_at:activeInvoice.issued_at,due_at:activeInvoice.due_at,rfq_number:activeInvoice.rfq_number,
  monthly_rate:activeInvoice.monthly_rate??rate,subscription_months:activeInvoice.subscription_months??months,
  subscription_discount_percent:activeInvoice.subscription_discount_percent??discountPercent,
  subscription_discount_amount:activeInvoice.subscription_discount_amount??discountAmount,
  payment_option:activeInvoice.payment_option??form.payment_option,
  from:activeInvoice.bill_from_snapshot||company||{},to:{
   legal_business_name:activeInvoice.bill_to_legal_name||billing?.legal_business_name,
   attention_to:activeInvoice.bill_to_attention_to||billing?.attention_to,
   billing_email:activeInvoice.bill_to_email||billing?.billing_email,
   billing_phone:activeInvoice.bill_to_phone||billing?.billing_phone,
   address_line1:activeInvoice.bill_to_address_line1||billing?.address_line1,
   address_line2:activeInvoice.bill_to_address_line2||billing?.address_line2,
   city:activeInvoice.bill_to_city||billing?.city,state_region:activeInvoice.bill_to_state_region||billing?.state_region,
   postal_code:activeInvoice.bill_to_postal_code||billing?.postal_code,country:activeInvoice.bill_to_country||billing?.country,
   tax_registration_number:activeInvoice.bill_to_tax_registration_number||billing?.tax_registration_number
  }
 }:snapshot;
 const printMarkup=<div className="biz-sub-invoice-paper">
  <div className="biz-sub-invoice-header"><div><div className="biz-sub-brand"><b>Biz<span>3X</span></b></div><strong>DIGITAL SOLUTIONS & BUSINESS SERVICES</strong><small>{previewDoc.from.city||"Hyderabad"}, {previewDoc.from.state_region||"Telangana"}, {previewDoc.from.country||"India"}</small><small>{previewDoc.from.email||"biz3xofficial@gmail.com"} | {previewDoc.from.website||"biz3x.pages.dev"}</small></div><div className="biz-sub-invoice-title"><h1>SUBSCRIPTION<br/>INVOICE</h1><small>Invoice No: {previewDoc.invoice_number}</small><small>Currency: {previewDoc.currency}</small><small>Monthly service rate: {money(previewDoc.monthly_rate,previewDoc.currency)}</small></div></div>
  <div className="biz-sub-rule"/>
  <div className="biz-sub-parties"><section><b>SERVICE PROVIDER</b><strong>{previewDoc.from.legal_name||previewDoc.from.display_name||"Biz3X"}</strong><span>{previewDoc.from.address_line1}</span>{previewDoc.from.address_line2&&<span>{previewDoc.from.address_line2}</span>}<span>{[previewDoc.from.city,previewDoc.from.state_region,previewDoc.from.postal_code].filter(Boolean).join(", ")}</span><span>{previewDoc.from.country}</span><span>{previewDoc.from.email}</span><span>{previewDoc.from.phone}</span><span>{previewDoc.from.website}</span>{previewDoc.from.tax_registration_number&&<span>Tax ID: {previewDoc.from.tax_registration_number}</span>}</section><section><b>CLIENT</b><strong>{previewDoc.to.legal_business_name||selectedClient?.business_name||selectedClient?.full_name}</strong>{previewDoc.to.attention_to&&<span>Attn: {previewDoc.to.attention_to}</span>}<span>{previewDoc.to.address_line1}</span>{previewDoc.to.address_line2&&<span>{previewDoc.to.address_line2}</span>}<span>{[previewDoc.to.city,previewDoc.to.state_region,previewDoc.to.postal_code].filter(Boolean).join(", ")}</span><span>{previewDoc.to.country}</span><span>{previewDoc.to.billing_email}</span><span>{previewDoc.to.billing_phone}</span>{previewDoc.to.tax_registration_number&&<span>Tax ID: {previewDoc.to.tax_registration_number}</span>}</section></div>
  <div className="biz-sub-meta"><span><b>Invoice date:</b> {dateLabel(previewDoc.issued_at)}</span><span><b>Due date:</b> {dateLabel(previewDoc.due_at)}</span><span><b>Service period:</b> {dateLabel(previewDoc.service_period_start||previewDoc.billing_period_start)} – {dateLabel(previewDoc.service_period_end||previewDoc.billing_period_end)}</span>{previewDoc.rfq_number&&<span><b>RFQ reference:</b> {previewDoc.rfq_number}</span>}</div>
  <h2>SERVICE & BILLING BASIS</h2><table className="biz-sub-service-table"><thead><tr><th>Service</th><th>Billing basis</th><th>Minimum term</th></tr></thead><tbody><tr><td>{previewDoc.service_name||previewDoc.description}</td><td>Recurring monthly subscription</td><td>3 consecutive months (minimum)</td></tr></tbody></table>
  <h2>SUBSCRIPTION DURATION & PRICING</h2><table className="biz-sub-pricing"><thead><tr><th>CUSTOMER OPTION</th><th>CALCULATION</th><th>TOTAL PRICE</th></tr></thead><tbody>{[6,12].map(n=><tr key={n} className={Number(previewDoc.subscription_months)===n?"selected":""}><td>{n===12?"12 months – prepaid":n+" months – standard"}</td><td>{n===12?"Monthly rate × 12, less 15%":"Monthly rate × "+n}</td><td>{money(Number(previewDoc.monthly_rate||0)*n-(n===12&&Number(previewDoc.subscription_months)===12&&previewDoc.payment_option==="full_advance"?Number(previewDoc.monthly_rate||0)*1.8:0),previewDoc.currency)}{n===Number(previewDoc.subscription_months)&&<small>Selected option</small>}</td></tr>)}</tbody></table>
  <p className="biz-sub-note">Agreed monthly service rate: {money(previewDoc.monthly_rate,previewDoc.currency)}. {previewDoc.payment_option==="full_advance"?"Full advance payment selected.":"Monthly payment selected; the current invoice covers one service month."} {previewDoc.subscription_discount_percent? "A 15% annual discount is applied only to the 12-month prepaid total.": "The 15% annual discount applies only when the full 12-month amount is paid in advance."}</p>
  <div className="biz-sub-total"><div><span>Payment option</span><b>{previewDoc.payment_option==="full_advance"?"Full advance":"Monthly payments"}</b></div><div><span>Selected commitment</span><b>{previewDoc.subscription_months} months</b></div><div><span>Commitment value</span><b>{money(previewDoc.commitment_total??(Number(previewDoc.monthly_rate||0)*Number(previewDoc.subscription_months||6)),previewDoc.currency)}</b></div><div className="grand"><span>{previewDoc.payment_option==="full_advance"?"TOTAL DUE":"CURRENT MONTHLY AMOUNT DUE"}</span><b>{money(previewDoc.amount,previewDoc.currency)}</b></div></div>
  <h2>PAYMENT & SERVICE TERMS</h2><ol className="biz-sub-terms">{TERMS.map(t=><li key={t}>{t}</li>)}</ol>
  <h2>PAYMENT DETAILS – WISE</h2><table className="biz-sub-wise"><tbody><tr><th>BENEFICIARY</th><td>Arjun Kumar Rudrapally</td></tr><tr><th>ACCOUNT TYPE</th><td>Checking</td></tr><tr><th>US TRANSFERS (ACH / WIRE)</th><td><b>Routing number:</b> 101019628<br/><b>Account number:</b> 212122057113</td></tr><tr><th>INTERNATIONAL TRANSFERS</th><td><b>SWIFT / BIC:</b> TRWIUS35XXX</td></tr><tr><th>BANK & ADDRESS</th><td><b>Wise US Inc</b><br/>108 W 13th St, Wilmington, DE 19801, United States</td></tr></tbody></table>
  <div className="biz-sub-footer"><strong>Thank you for choosing Biz3X.<br/>We appreciate your business.</strong><span><b>Important:</b> Minimum subscription duration is 3 consecutive months; longer terms are available. The final invoice reflects the agreed monthly rate, selected term, service period, invoice date and due date.</span></div>
  <div className="biz-sub-page-foot">Biz3X | Subscription Invoice · {previewDoc.invoice_number}</div>
 </div>;
 return <div className="biz-invoice-generator">
  <div className="biz-invoice-intro"><div><p className="biz-workspace-eyebrow">ADMIN BILLING TOOL</p><h2><ReceiptText size={22}/> Subscription invoice generator</h2><p>Create a branded Biz3X subscription invoice using the approved Subscription Invoice Template. Link an RFQ, choose the commitment and payment option, preview, save and issue.</p></div><button className="biz-btn secondary" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
  {localError&&<div className="biz-alert error">{localError}</div>}{localNotice&&<div className="biz-alert success">{localNotice}</div>}
  <div className="biz-invoice-layout"><section className="biz-panel biz-invoice-form">
   <div className="biz-panel-heading"><div><h3>Invoice details</h3><p>Fields marked required must be completed before issuing.</p></div></div>
   <div className="biz-form-grid">
    <label className={fieldClass}>Client <select value={form.client_id} onChange={e=>set("client_id",e.target.value)}><option value="">Select client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.business_name||c.full_name||c.email}</option>)}</select></label>
    <label className={fieldClass}>Link to RFQ (optional) <select value={form.rfq_id} onChange={e=>set("rfq_id",e.target.value)}><option value="">No RFQ linked</option>{rfqs.filter(r=>!form.client_id||r.client_id===form.client_id).map(r=><option key={r.id} value={r.id}>{r.rfq_number} · {r.project_name||"Service request"}</option>)}</select></label>
    <label className={fieldClass}>Service name * <input value={form.service_name} onChange={e=>set("service_name",e.target.value)} placeholder="e.g. Website Design & Development"/></label>
    <label className={fieldClass}>Currency <select value={form.currency} onChange={e=>set("currency",e.target.value)}>{["USD","GBP","INR"].map(x=><option key={x}>{x}</option>)}</select></label>
    <label className={fieldClass+" wide"}>Scope / description <textarea value={form.scope} onChange={e=>set("scope",e.target.value)} placeholder="Describe agreed services, deliverables and scope"/></label>
    <label className={fieldClass}>Agreed monthly service rate * <input type="number" min="0.01" step="0.01" value={form.monthly_rate} onChange={e=>set("monthly_rate",e.target.value)} placeholder="0.00"/></label>
    <label className={fieldClass}>Subscription term * <select value={form.months} onChange={e=>set("months",e.target.value)}><option value="3">3 consecutive months · Minimum</option><option value="6">6 consecutive months</option><option value="12">12 consecutive months</option></select></label>
    <label className={fieldClass}>Payment option * <select value={form.payment_option} onChange={e=>set("payment_option",e.target.value)}><option value="monthly">Monthly payments</option><option value="full_advance">Full advance payment</option></select></label>
    <label className={fieldClass}>Invoice date * <input type="date" value={form.invoice_date} onChange={e=>set("invoice_date",e.target.value)}/></label>
    <label className={fieldClass}>Due date * <input type="date" value={form.due_date} onChange={e=>set("due_date",e.target.value)}/></label>
    <label className={fieldClass}>Service start date * <input type="date" value={form.service_start} onChange={e=>set("service_start",e.target.value)}/></label>
    <label className={fieldClass}>Wise payment link (optional) <input type="url" value={form.payment_url} onChange={e=>set("payment_url",e.target.value)} placeholder="https://wise.com/pay/..."/></label>
   </div>
   <div className="biz-invoice-calculation"><div><span>Commitment value</span><strong>{money(commitmentTotal,form.currency)}</strong></div><div><span>Discount</span><strong>{money(discountAmount,form.currency)} ({discountPercent}%)</strong></div><div><span>Invoice amount due</span><strong>{money(invoiceAmount,form.currency)}</strong></div><small>{form.payment_option==="full_advance"?"Full commitment is invoiced upfront.":"One monthly instalment is invoiced now; the customer remains committed to the selected minimum term."}</small></div>
   <div className="biz-invoice-actions"><button className="biz-btn secondary" onClick={reset}>New invoice</button><button className="biz-btn secondary" onClick={()=>setPreview(true)}><Eye size={15}/> Preview</button><button className="biz-btn secondary" disabled={saving||(activeInvoice&&activeInvoice.status!=="draft")} onClick={()=>saveInvoice(false)}><Save size={15}/> Save draft</button><button className="biz-btn primary" disabled={saving||(activeInvoice&&activeInvoice.status!=="draft")} onClick={()=>saveInvoice(true)}><Send size={15}/>{saving?"Processing…":activeInvoice?.status==="sent"?"Invoice issued":"Issue & email invoice"}</button></div>
   {!sellerReady&&<p className="biz-invoice-warning">Complete Biz3X Bill From details in Billing details before issuing.</p>}
   {selectedClient&&!buyerReady&&<p className="biz-invoice-warning">This client must complete their legal business name and billing address in their Billing details page.</p>}
  </section>
  <aside className="biz-invoice-side"><section className="biz-panel"><h3><Building2 size={16}/> Bill From</h3><strong>{company?.legal_name||"Biz3X business details incomplete"}</strong><p>{[company?.address_line1,company?.address_line2,company?.city,company?.state_region,company?.postal_code,company?.country].filter(Boolean).join(", ")||"Enter the registered address in Billing details."}</p><small>{company?.email||"Business email not set"}</small></section><section className="biz-panel"><h3><UserRound size={16}/> Bill To</h3><strong>{billing?.legal_business_name||selectedClient?.business_name||selectedClient?.full_name||"Select a client"}</strong><p>{[billing?.address_line1,billing?.address_line2,billing?.city,billing?.state_region,billing?.postal_code,billing?.country].filter(Boolean).join(", ")||"Client billing address not entered."}</p><small>{billing?.billing_email||selectedClient?.email||""}</small></section><section className="biz-panel"><h3><CalendarDays size={16}/> Invoice pricing</h3><div className="biz-invoice-option"><b>3 months</b><span>{money(rate*3,form.currency)}</span></div><div className="biz-invoice-option"><b>6 months</b><span>{money(rate*6,form.currency)}</span></div><div className="biz-invoice-option"><b>12 months – prepaid</b><span>{money(rate*10.2,form.currency)}</span></div><small>12-month discount is available only when paid fully in advance.</small></section></aside></div>
  <section className="biz-panel biz-invoice-records"><div className="biz-panel-heading"><div><h3>Recently created invoices</h3><p>Draft and issued invoices created in Biz3X.</p></div></div><div className="biz-table-wrap"><table><thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Due date</th><th>Status</th></tr></thead><tbody>{records.map(r=><tr key={r.id}><td><strong>{r.invoice_number}</strong><small>{r.rfq_number||r.description}</small></td><td>{clients.find(c=>c.id===r.client_id)?.business_name||clients.find(c=>c.id===r.client_id)?.full_name||"Client"}</td><td>{money(r.amount,r.currency)}</td><td>{dateLabel(r.due_at)}</td><td><span className={"biz-status status-"+r.status}>{r.status}</span></td></tr>)}</tbody></table>{!records.length&&<p className="biz-empty">No invoices created yet.</p>}</div></section>
  {preview&&<div className="biz-invoice-preview-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setPreview(false)}><div className="biz-invoice-preview-shell"><div className="biz-invoice-preview-toolbar"><strong>Invoice preview</strong><div><button className="biz-btn primary" onClick={()=>downloadInvoicePdf(activeInvoice)}><FilePlus2 size={15}/> Download PDF</button><button className="biz-btn secondary" onClick={()=>window.print()}><Printer size={15}/> Print</button><button className="biz-btn secondary" onClick={()=>setPreview(false)}>Close</button></div></div>{printMarkup}</div></div>}
  <div className="biz-invoice-print-host">{printMarkup}</div>
 </div>;
}
