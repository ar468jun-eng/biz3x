import React,{useEffect,useState} from "react";
import {supabase} from "../lib/supabase";
import {Plus,Save,Send,Eye,ArrowLeft,Trash2,Upload,Download,FileText,MessageCircle,Copy,Clock3,XCircle} from "lucide-react";
import CountrySearchSelect,{countryFromValue,countryLabel} from "./CountrySearchSelect.jsx";

const C=[
 ["Remote Business Support",["Invoice Processing & Accounts Administration","Bookkeeping & Reconciliation Support","Payroll Administration Support","Inventory & Product Management","Virtual Assistant & Back-Office Support","Customer Support & Helpdesk","Data Entry, Management & Reporting","Order Processing & Operations Support"]],
 ["Digital Solutions",["Website Design & Development","E-Commerce Website Development","Custom Software & Web Applications","Website Maintenance & Support","Workflow Automation & Integrations","Digital Marketing & SEO","Social Media Management","Google Ads Management","Meta Ads Management","Email Marketing & Automation","Restaurant Menu Design & Digital Menu Management"]],
 ["Platform & Marketplace Management",["Restaurant & Food Delivery Platform Management","DoorDash Management","Uber Eats Management","Grubhub Management","Online Marketplace Management","Amazon Seller Central Management","Walmart Marketplace Management","eBay Store Management","Shopify Store Management","WooCommerce Store Management","Grocery & On-Demand Platform Management","Reservations & Appointment Platform Management","Third-Party Delivery Menu & Listing Management"]],
 ["Custom Business Solutions",["Custom Service Request","Multiple Services / Combined Requirements","Other / Not Listed"]]
];
const S={draft:"Draft",submitted:"Request received",under_review:"Under review",clarification_required:"Clarification requested",quotation_preparation:"Preparing quotation",quotation_sent:"Quotation sent",accepted:"Accepted",rejected:"Rejected",cancelled:"Cancelled"};
const item=()=>({category:"",service_name:"",description:"",quantity:"1",unit:""});
const makeNumber=()=> "B3X-RFQ-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,6).toUpperCase();
const MAX_FILE=20*1024*1024;
// Resize and convert image attachments to WebP when this reduces their size.
// PDFs and office documents are preserved unchanged.
const compactImage=async file=>{
 if(!file.type.startsWith("image/")||file.type==="image/gif")return file;
 try{
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close?.();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",0.78));
  if(!blob||blob.size>=file.size)return file;
  return new File([blob],file.name.replace(/\.(jpe?g|png|webp)$/i,".webp"),{type:"image/webp",lastModified:file.lastModified});
 }catch{return file;}
};
const BUCKET="client-rfq-files";

export default function RFQCenter({user,profile,isStaff=false,openRfqId=null,startNew=false,onNewHandled,onOpenRfqHandled}){
 const [list,L]=useState([]),[unreadByRfq,UBR]=useState({}),[rfq,R]=useState(null),[lines,Q]=useState([item()]),[attachments,A]=useState([]),[pendingFiles,PF]=useState([]),[err,E]=useState(""),[msg,M]=useState(""),[busy,B]=useState(false),[filter,F]=useState("all"),[preview,P]=useState(false);
 const [contactCountry,CC]=useState(""),[contactPhone,CP]=useState(""),[messages,MSG]=useState([]),[history,HIST]=useState([]),[reply,REPLY]=useState("");
 const [quoteOpen,QUOTE]=useState(false),[quoteTitle,QT]=useState(""),[quoteDescription,QD]=useState(""),[quoteCurrency,QC]=useState("USD"),[quoteValid,QV]=useState(""),[quoteLines,QL]=useState([]),[quoteBusy,QB]=useState(false);
 const [linkedProposal,LP]=useState(null),[quoteDuration,QDuration]=useState(3),[quotePayment,QP]=useState(""),[quotePaymentUrl,QPU]=useState("");
 const [piForm,PI]=useState(null),[piBusy,PIBusy]=useState(false),[rfqInvoices,RFI]=useState([]);
 const load=async()=>{
  B(true);E("");
  const {data,error}=await supabase.from("client_rfqs").select("*,client:profiles!client_rfqs_client_id_fkey(full_name,business_name,email,business_id)").order("created_at",{ascending:false});
  if(error)E(error.message);else L(data||[]);
  const notices=await supabase.from("rfq_notifications").select("rfq_id").eq("recipient_id",user.id).is("read_at",null);
  if(notices.error)E(notices.error.message);else UBR((notices.data||[]).reduce((counts,row)=>({...counts,[row.rfq_id]:(counts[row.rfq_id]||0)+1}),{}));
  B(false);
 };
 useEffect(()=>{load();},[]);
 useEffect(()=>{
  if(!user?.id)return undefined;
  const refreshUnread=async()=>{
   const {data,error}=await supabase.from("rfq_notifications").select("rfq_id").eq("recipient_id",user.id).is("read_at",null);
   if(!error)UBR((data||[]).reduce((counts,row)=>({...counts,[row.rfq_id]:(counts[row.rfq_id]||0)+1}),{}));
  };
  const channel=supabase.channel("rfq-unread-list-"+user.id)
   .on("postgres_changes",{event:"*",schema:"public",table:"rfq_notifications",filter:"recipient_id=eq."+user.id},refreshUnread)
   .subscribe();
  return()=>{supabase.removeChannel(channel);};
 },[user.id]);
 const loadAttachments=async id=>{
  const {data,error}=await supabase.from("client_rfq_attachments").select("*").eq("rfq_id",id).order("created_at");
  if(error)E(error.message);else A(data||[]);
 };
 const newRFQ=()=>{CC("");CP(profile.phone||"");R({rfq_number:makeNumber(),project_name:"",project_description:"",delivery_location:"",expected_delivery_date:"",additional_requirements:"",requested_duration_months:6,status:"draft"});Q([item()]);A([]);PF([]);P(false);E("");M("");};
 useEffect(()=>{if(startNew&&!isStaff){newRFQ();onNewHandled?.();}},[startNew,isStaff]);
 const open=async x=>{
  R(x);
  const invoiceRows=await supabase.from("invoices").select("*,payments(id,status,reference,proof_path,proof_file_name,amount,created_at)").eq("rfq_id",x.id).order("created_at",{ascending:false});if(invoiceRows.error)E(invoiceRows.error.message);else RFI(invoiceRows.data||[]);
  const readResult=await supabase.from("rfq_notifications").update({read_at:new Date().toISOString()}).eq("rfq_id",x.id).eq("recipient_id",user.id).is("read_at",null);
  if(readResult.error)E(readResult.error.message);else UBR(current=>{const next={...current};delete next[x.id];return next;});CC(x.contact_country||"");CP(x.contact_phone||profile.phone||"");P(false);PF([]);
  const {data,error}=await supabase.from("client_rfq_items").select("*").eq("rfq_id",x.id).order("sort_order");
  if(error)E(error.message);
  Q(data?.length?data.map(a=>({...a,quantity:String(a.quantity)})):[item()]);
  await loadAttachments(x.id);
  const [thread,timeline,proposalResult]=await Promise.all([supabase.from("client_rfq_messages").select("*").eq("rfq_id",x.id).order("created_at"),supabase.from("client_rfq_status_history").select("*").eq("rfq_id",x.id).order("created_at"),supabase.from("proposals").select("*,items:proposal_items(*)").eq("rfq_id",x.id).order("created_at",{ascending:false}).limit(1).maybeSingle()]);
  if(proposalResult.error)E(proposalResult.error.message);else LP(proposalResult.data||null);
  if(thread.error)E(thread.error.message);else MSG(thread.data||[]);
  if(timeline.error)E(timeline.error.message);else HIST(timeline.data||[]);
 };
 useEffect(()=>{if(!openRfqId||!list.length)return;const target=list.find(row=>row.id===openRfqId);if(target){open(target);onOpenRfqHandled?.();}},[openRfqId,list]);
 const refreshMessages=async(id=rfq?.id)=>{
  if(!id)return;
  const {data,error}=await supabase.from("client_rfq_messages").select("*").eq("rfq_id",id).order("created_at");
  if(error){E("Unable to load the conversation: "+error.message);return;}
  MSG(data||[]);
 };
 useEffect(()=>{
  if(!rfq?.id||rfq.status==="draft")return;
  const channel=supabase.channel("rfq-thread-"+rfq.id)
   .on("postgres_changes",{event:"INSERT",schema:"public",table:"client_rfq_messages",filter:"rfq_id=eq."+rfq.id},payload=>{
    MSG(current=>current.some(m=>m.id===payload.new.id)?current:[...current,payload.new].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)));
   }).subscribe();
  return ()=>{supabase.removeChannel(channel);};
 },[rfq?.id,rfq?.status]);
 const change=(i,k,v)=>Q(a=>a.map((x,n)=>n===i?{...x,[k]:v,...(k==="category"?{service_name:""}:{})}:x));
 const duplicate=async x=>{const {data,error}=await supabase.from("client_rfq_items").select("*").eq("rfq_id",x.id).order("sort_order");if(error){E(error.message);return;}CC(x.contact_country||"");CP(x.contact_phone||profile.phone||"");R({...x,id:undefined,rfq_number:makeNumber(),status:"draft",requested_duration_months:x.requested_duration_months||6,submitted_at:null,created_at:null,project_name:(x.project_name||"Request")+" (Copy)"});Q(data?.length?data.map(({id,rfq_id,created_at,...v})=>({...v,quantity:String(v.quantity)})):[item()]);A([]);PF([]);MSG([]);HIST([]);P(false);M("A copy has been created as a new draft. Review it before submitting.");};
 const withdraw=async()=>{if(!window.confirm("Withdraw this request? Biz3X may already be reviewing it."))return;B(true);const {data,error}=await supabase.rpc("withdraw_client_rfq",{target_rfq_id:rfq.id});if(error)E(error.message);else if(!data)E("This request can no longer be withdrawn.");else{M("Your request has been withdrawn.");R(null);await load();}B(false);};
 const sendReply=async()=>{const text=reply.trim();if(!text)return;B(true);const role=isStaff?(["owner","admin","sales"].includes(profile.role)?profile.role:"admin"):"client";const {data,error}=await supabase.from("client_rfq_messages").insert({rfq_id:rfq.id,sender_id:user.id,sender_role:role,message:text}).select().single();if(error)E(error.message);else{MSG(a=>[...a,data]);REPLY("");const notice=await supabase.functions.invoke("send-rfq-update",{body:{action:"message",message_id:data.id}});if(notice.error||notice.data?.error)M("Message posted. Email notification could not be sent.");else M("Message posted and notification email sent.");}B(false);};
 const chooseFiles=e=>{
  const files=Array.from(e.target.files||[]);
  const allowed=files.filter(f=>f.size<=MAX_FILE);
  if(allowed.length!==files.length)E("Each attachment must be 20 MB or smaller.");
  PF(a=>[...a,...allowed]);
  e.target.value="";
 };
 const uploadFiles=async id=>{
  for(const original of pendingFiles){
   const file=await compactImage(original);
   if(file.size>MAX_FILE)throw new Error("File "+original.name+" exceeds the 20 MB limit after optimization.");
   const path=user.id+"/"+id+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
   const up=await supabase.storage.from(BUCKET).upload(path,file,{upsert:false,contentType:file.type||"application/octet-stream"});
   if(up.error)throw up.error;
   const meta=await supabase.from("client_rfq_attachments").insert({rfq_id:id,file_name:original.name,storage_path:path,mime_type:file.type||null,file_size:file.size,uploaded_by:user.id});
   if(meta.error)throw meta.error;
  }
  PF([]);
  await loadAttachments(id);
 };
 const save=async submit=>{
  if(![3,6,12].includes(Number(rfq.requested_duration_months))||!contactCountry||!/^[0-9 ()-]{7,20}$/.test(contactPhone.trim())||contactPhone.replace(/\D/g,"").length<7||contactPhone.replace(/\D/g,"").length>15||!rfq.project_name?.trim()||!lines.length||lines.some(x=>!x.category||!x.service_name||!x.description?.trim()||Number(x.quantity)<=0)){
   E("Choose a 3, 6 or 12 month term, select your country, enter a valid phone number, add a request title and complete every service item.");return;
  }
  B(true);E("");M("");
  try{
   let id=rfq.id;
   if(!id){
    const {data,error}=await supabase.from("client_rfqs").insert({rfq_number:rfq.rfq_number,client_id:user.id,project_name:rfq.project_name.trim(),project_description:rfq.project_description||null,delivery_location:rfq.delivery_location||null,expected_delivery_date:rfq.expected_delivery_date||null,additional_requirements:rfq.additional_requirements||null,requested_duration_months:Number(rfq.requested_duration_months||6),contact_country:contactCountry,contact_phone:contactPhone.trim(),status:"draft"}).select().single();
    if(error)throw error;id=data.id;R(data);
   }else{
    const {error}=await supabase.from("client_rfqs").update({project_name:rfq.project_name.trim(),project_description:rfq.project_description||null,delivery_location:rfq.delivery_location||null,expected_delivery_date:rfq.expected_delivery_date||null,additional_requirements:rfq.additional_requirements||null,requested_duration_months:Number(rfq.requested_duration_months||6),contact_country:contactCountry,contact_phone:contactPhone.trim()}).eq("id",id);
    if(error)throw error;
   }
   const del=await supabase.from("client_rfq_items").delete().eq("rfq_id",id);
   if(del.error)throw del.error;
   const ins=await supabase.from("client_rfq_items").insert(lines.map((x,i)=>({rfq_id:id,category:x.category,service_name:x.service_name,description:x.description,quantity:Number(x.quantity||1),unit:x.unit||null,sort_order:i})));
   if(ins.error)throw ins.error;
   await uploadFiles(id);
   if(submit){
    const z=await supabase.from("client_rfqs").update({status:"submitted",submitted_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id);
    if(z.error)throw z.error;
    const pdfResult=await supabase.functions.invoke("generate-rfq-pdf",{body:{rfq_id:id}});
    const emailResult=await supabase.functions.invoke("send-rfq-confirmation",{body:{rfq_id:id}});
    if(emailResult.error||emailResult.data?.error){
     const detail=emailResult.data?.error||emailResult.error.message||"Email delivery could not be confirmed.";
     M("Your RFQ "+rfq.rfq_number+" was submitted successfully. "+(pdfResult.error||pdfResult.data?.error?"PDF storage needs attention. ":"")+"Confirmation email could not be sent. "+detail);
    }else{
     M("Sent for review to Biz3X team. "+(pdfResult.error||pdfResult.data?.error?"PDF could not be stored automatically. ":"PDF saved securely in your Biz3X account. ")+"Reference "+rfq.rfq_number+" has been emailed to "+(emailResult.data?.recipient||profile.email||user.email)+". You can track it in your RFQ Centre.");
    }
    R(null);
   }else M("Draft saved. You can return and edit it before submission.");
   await load();
  }catch(e){E(e.message||"Unable to save RFQ. Please try again.");}
  B(false);
 };
 const download=async a=>{
  const {data,error}=await supabase.storage.from(BUCKET).createSignedUrl(a.storage_path,60);
  if(error){E(error.message);return;}
  window.open(data.signedUrl,"_blank","noopener,noreferrer");
 };
 if(!rfq)return <section className="biz-rfq-center">
  <div className="biz-rfq-head"><div><p className="biz-workspace-eyebrow">{isStaff?"CUSTOMER REQUEST MANAGEMENT":"SERVICE REQUEST CENTRE"}</p><h2>{isStaff?"Service Requests & RFQs":"RFQs & Service Requests"}</h2><p>{isStaff?"Review the request, issue a proforma invoice and start service after payment verification.":"Create separate RFQs for different projects. Combine services from any Biz3X category in one request."}</p></div>{!isStaff&&<button className="biz-btn primary" onClick={newRFQ}><Plus size={15}/> Create New RFQ</button>}</div>
  {err&&<div className="biz-alert error">{err}</div>}{msg&&<div className="biz-alert success">{msg}</div>}
  <div className="biz-rfq-toolbar"><span>{list.filter(x=>filter==="all"||x.status===filter).length} of {list.length} RFQs</span><select value={filter} onChange={e=>F(e.target.value)}><option value="all">All statuses</option>{Object.entries(S).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select><button className="biz-btn secondary" onClick={load} disabled={busy}>Refresh</button></div>
  <div className="biz-table-wrap biz-rfq-table-wrap"><table className="biz-data-table"><thead><tr><th>RFQ reference</th><th>Project / request</th><th>{isStaff?"Client":"Submitted"}</th><th>Status</th><th>Actions</th></tr></thead><tbody>
  {list.filter(x=>filter==="all"||x.status===filter).map(x=><tr key={x.id}>
   <td><strong>{x.rfq_number}</strong><small>{x.client?.business_id||"Business ID pending"}</small><small>{x.submitted_at?new Date(x.submitted_at).toLocaleDateString():new Date(x.created_at).toLocaleDateString()}</small>{unreadByRfq[x.id]>0&&<span className="biz-rfq-unread">New · {unreadByRfq[x.id]} unread</span>}</td>
   <td><strong>{x.project_name||"Untitled request"}</strong><small>{x.project_description||x.additional_requirements||"Service requirements submitted to Biz3X"}</small><small>Requested term: {x.requested_duration_months||"Not specified"} months</small></td>
   <td>{isStaff?<><strong>{x.client?.business_id||"—"}</strong><small>{x.client?.business_name||x.client?.full_name||x.client?.email||"Client"}</small></>:new Date(x.created_at).toLocaleDateString()}</td>
   <td><span className="biz-status">{S[x.status]||x.status}</span></td>
   <td><div className="biz-rfq-table-actions"><button className="biz-btn secondary mini" onClick={()=>open(x)}><Eye size={14}/> View</button>{!isStaff&&<button className="biz-btn secondary mini" onClick={()=>duplicate(x)}><Copy size={13}/> Duplicate</button>}{!isStaff&&x.status!=="draft"&&["submitted","under_review","clarification_required"].includes(x.status)&&<button className="biz-btn secondary mini" onClick={async()=>{const {data,error}=await supabase.rpc("withdraw_client_rfq",{target_rfq_id:x.id});if(error)E(error.message);else if(!data)E("This request can no longer be withdrawn.");else{M("Request withdrawn.");load();}}}><XCircle size={13}/> Withdraw</button>}{isStaff&&<select aria-label="Update RFQ status" value={x.status} onChange={async e=>{const {error}=await supabase.from("client_rfqs").update({status:e.target.value,updated_at:new Date().toISOString()}).eq("id",x.id);if(error)E(error.message);else{const notice=await supabase.functions.invoke("send-rfq-update",{body:{action:"status",rfq_id:x.id}});if(notice.error||notice.data?.error)M("Status updated. Email notification could not be sent: "+(notice.data?.error||notice.error?.message));else M("Status updated and customer notified by email.");load();}}}>{Object.entries(S).filter(([k])=>k!=="draft").map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>}</div></td>
  </tr>)}
  {!list.filter(x=>filter==="all"||x.status===filter).length&&<tr><td colSpan="5"><div className="biz-empty">{busy?"Loading requests…":"No RFQs match this status filter."}</div></td></tr>}
  </tbody></table></div>
 </section>;
 const downloadPDF=async()=>{
  let stored=attachments.find(a=>a.file_name===(rfq.rfq_number+".pdf"));
  if(!stored&&rfq.status!=="draft"&&rfq.status!=="cancelled"){
   B(true);
   const generated=await supabase.functions.invoke("generate-rfq-pdf",{body:{rfq_id:rfq.id}});
   if(generated.error||generated.data?.error){E(generated.data?.error||generated.error?.message||"Could not create the PDF.");B(false);return;}
   const {data,error}=await supabase.from("client_rfq_attachments").select("*").eq("rfq_id",rfq.id).eq("file_name",rfq.rfq_number+".pdf").maybeSingle();
   if(error)E(error.message);else if(data){stored=data;A(a=>[...a.filter(v=>v.id!==data.id),data]);}
   B(false);
  }
  if(stored){await download(stored);return;}
  const previous=document.title;document.title=(rfq.rfq_number||"Biz3X-RFQ")+".pdf";window.print();window.setTimeout(()=>{document.title=previous;},1000);
 };
 const locked=isStaff||rfq.status!=="draft";
 const startQuotation=()=>{
  QL(lines.map(x=>({...x,quantity:Number(x.quantity)||1,unit_price:"0"})));
  QT(rfq.project_name||"Biz3X service proposal");
  QD([rfq.project_description,rfq.additional_requirements].filter(Boolean).join("\\n\\n"));
  QC("USD");QV("");QDuration(Number(rfq.requested_duration_months)||6);QP("");QPU("");QUOTE(true);E("");M("");
 };
 const openProforma=()=>{PI({description:rfq.project_name+" — "+lines.map(x=>x.service_name).filter(Boolean).join(", "),amount:"",currency:"USD",due_at:"",service_mode:"recurring",service_duration_months:Number(rfq.requested_duration_months)||6,payment_instructions:"Please include RFQ reference "+rfq.rfq_number+" in your payment reference. Upload your payment proof in your Biz3X client workspace."});E("");M("");};
 const createProforma=async()=>{if(!piForm?.description?.trim()||!(Number(piForm.amount)>0)){E("Enter an invoice description and amount greater than zero.");return;}if(piForm.service_mode==="recurring"&&![3,6,12].includes(Number(piForm.service_duration_months))){E("Choose 3, 6 or 12 months.");return;}PIBusy(true);E("");M("");try{const invoiceNumber="B3X-PI-"+new Date().toISOString().slice(0,10).replaceAll("-","")+"-"+crypto.randomUUID().slice(0,6).toUpperCase();const {data:created,error}=await supabase.from("invoices").insert({client_id:rfq.client_id,rfq_id:rfq.id,invoice_number:invoiceNumber,description:piForm.description.trim()+" | RFQ: "+rfq.rfq_number+" | Business ID: "+(rfq.client?.business_id||"—"),amount:Number(piForm.amount),currency:piForm.currency,status:"sent",issued_at:new Date().toISOString().slice(0,10),due_at:piForm.due_at||null,created_by:user.id,payment_method:"wise",wise_payment_instructions:(piForm.payment_instructions||"").trim()||"Use "+rfq.rfq_number+" as the payment reference.",invoice_kind:"initial",service_mode:piForm.service_mode,service_duration_months:piForm.service_mode==="recurring"?Number(piForm.service_duration_months):null}).select("*").single();if(error)throw error;const email=await supabase.functions.invoke("biz3x-email",{body:{action:"send_document",document_type:"invoice",document_id:created.id}});if(email.error||email.data?.error)throw new Error("Proforma invoice saved as "+invoiceNumber+", but email failed: "+(email.data?.error||email.error.message));await supabase.from("client_rfqs").update({status:"quotation_sent",updated_at:new Date().toISOString()}).eq("id",rfq.id);M("Proforma invoice "+invoiceNumber+" sent. Customer must use RFQ "+rfq.rfq_number+" as payment reference. Service remains pending until payment is verified and admin starts it.");PI(null);await open({...rfq,status:"quotation_sent"});await load();}catch(e){E(e.message||"Could not create proforma invoice.");}PIBusy(false);};
 const updateQuoteLine=(i,key,value)=>QL(a=>a.map((x,n)=>n===i?{...x,[key]:value}:x));
 const createQuotation=async()=>{
  if(!quoteTitle.trim()||!quoteLines.length||quoteLines.some(x=>!x.service_name||Number(x.quantity)<=0||Number(x.unit_price)<0||x.unit_price==="")){E("Complete the proposal title and check every service quantity and unit price.");return;}
  QB(true);E("");M("");
  try{
   const total=quoteLines.reduce((sum,x)=>sum+(Number(x.quantity)*Number(x.unit_price)),0);
   const {data:proposal,error:proposalError}=await supabase.from("proposals").insert({
    client_id:rfq.client_id,rfq_id:rfq.id,title:quoteTitle.trim(),
    description:quoteDescription.trim()||null,amount:total,currency:quoteCurrency,
    status:"draft",valid_until:quoteValid||null,created_by:user.id,duration_months:quoteDuration,
    payment_instructions:quotePayment.trim()||null,payment_url:quotePaymentUrl.trim()||null
   }).select().single();
   if(proposalError)throw proposalError;
   const {error:itemError}=await supabase.from("proposal_items").insert(quoteLines.map((x,i)=>({
    proposal_id:proposal.id,source_rfq_item_id:x.id||null,category:x.category||null,
    service_name:x.service_name,description:x.description||null,quantity:Number(x.quantity),
    unit:x.unit||null,unit_price:Number(x.unit_price),sort_order:i
   })));
   if(itemError)throw itemError;
   const {error:statusError}=await supabase.from("client_rfqs").update({status:"quotation_preparation",updated_at:new Date().toISOString()}).eq("id",rfq.id);
   if(statusError)throw statusError;
   const notice=await supabase.functions.invoke("send-rfq-update",{body:{action:"status",rfq_id:rfq.id}});
   M("Draft quotation created and linked to "+rfq.rfq_number+". Total: "+new Intl.NumberFormat("en-US",{style:"currency",currency:quoteCurrency}).format(total)+". "+(notice.error||notice.data?.error?"Customer email notification could not be sent.":"Customer notified of the status update."));
   QUOTE(false);await open({...rfq,status:"quotation_preparation"});await load();
  }catch(e){E(e.message||"Unable to create quotation.");}
  QB(false);
 };
 const set=(k,v)=>R(x=>({...x,[k]:v}));
 return <section className="biz-rfq-center">
  <button className="biz-rfq-back" onClick={()=>{R(null);load();}}><ArrowLeft size={15}/> All RFQs</button>
  <div className="biz-rfq-detail-toolbar">{isStaff&&<button className="biz-btn primary" onClick={openProforma}><FileText size={15}/> Create proforma invoice</button>}<button className="biz-btn secondary" onClick={downloadPDF}><Download size={15}/> Download as PDF</button></div>
  <div className="biz-rfq-paper">
   <header className="biz-rfq-brand"><div><b>Biz<span>3X</span></b><small>BUSINESS GROWTH. SIMPLIFIED.</small></div><div><strong>SERVICE REQUEST</strong><small>REQUEST FOR QUOTATION (RFQ)</small></div></header>
   <div className="biz-rfq-meta"><b>RFQ ID: {rfq.rfq_number}</b><span>Business ID: {rfq.client?.business_id||"—"}</span><span>{S[rfq.status]}</span><span>{new Date(rfq.created_at||Date.now()).toLocaleDateString()}</span><span>Requested term: {rfq.requested_duration_months||"Not specified"} months</span></div>
   {isStaff&&rfqInvoices.length>0&&<section className="biz-rfq-tracking"><h3>Proforma invoices & payment review</h3>{rfqInvoices.map(inv=><article className="biz-activity-row" key={inv.id}><span className="biz-activity-type">{inv.invoice_number}</span><div><strong>{inv.description}</strong><small>RFQ ID: {rfq.rfq_number} · Business ID: {rfq.client?.business_id||"—"}</small><small>{inv.currency} {Number(inv.amount).toFixed(2)} · {inv.status}</small>{(inv.payments||[]).map(pm=><div className="biz-rfq-payment-review" key={pm.id}><small>Payment {pm.status} · Reference: {pm.reference||"—"} · {pm.proof_file_name||"No proof file"}</small>{pm.proof_path&&<button className="biz-btn mini secondary" onClick={async()=>{const {data,error}=await supabase.storage.from("payment-proofs").createSignedUrl(pm.proof_path,300);if(error)E(error.message);else window.open(data.signedUrl,"_blank","noopener,noreferrer");}}>View proof</button>}{pm.status==="submitted"&&<><button className="biz-btn mini primary" disabled={piBusy} onClick={async()=>{PIBusy(true);const {error}=await supabase.from("payments").update({status:"verified",verified_by:user.id,verified_at:new Date().toISOString()}).eq("id",pm.id);if(error)E(error.message);else{M("Payment verified. Invoice status has been recalculated.");await open(rfq);await load();}PIBusy(false);}}>Verify payment</button><button className="biz-btn mini danger" disabled={piBusy} onClick={async()=>{const reason=window.prompt("Reason for rejecting this payment proof:");if(!reason?.trim())return;PIBusy(true);const {error}=await supabase.from("payments").update({status:"rejected",verified_by:user.id,verified_at:new Date().toISOString(),rejection_reason:reason.trim()}).eq("id",pm.id);if(error)E(error.message);else{M("Payment proof rejected.");await open(rfq);await load();}PIBusy(false);}}>Reject</button></>}</div>)}</div>{inv.status==="paid"&&rfq.service_status!=="active"&&<button className="biz-btn primary mini" disabled={piBusy} onClick={async()=>{PIBusy(true);const {data,error}=await supabase.rpc("start_rfq_service",{target_invoice_id:inv.id});if(error)E(error.message);else{M("Service started. Business and RFQ references remain linked.");await open({...rfq,service_status:"active",service_started_at:new Date().toISOString()});await load();}PIBusy(false);}}>Start service</button>}</article>)}</section>}<h3>01 · Customer information</h3><div className="biz-rfq-grid"><label>Business ID<input readOnly value={rfq.client?.business_id||profile.business_id||"—"}/></label><label>Business<input readOnly value={rfq.client?.business_name||profile.business_name||"—"}/></label><label>Contact<input readOnly value={rfq.client?.full_name||profile.full_name||user.email}/></label><label>Email<input readOnly value={profile.email||user.email}/></label><label>Country<CountrySearchSelect value={contactCountry} onChange={CC} label="Search country and calling code" placeholder="Search country or dial code…" /></label><label>Phone number<input disabled={locked} type="tel" autoComplete="tel-national" inputMode="tel" value={contactPhone} onChange={e=>CP(e.target.value)} placeholder={(countryFromValue(contactCountry)?.callingCode||"")+" Enter phone number"} /></label></div>
   <h3>02 · Project information</h3><div className="biz-rfq-grid"><label className="wide">Project / request name<input disabled={locked} value={rfq.project_name||""} onChange={e=>set("project_name",e.target.value)} placeholder="e.g. Restaurant digital operations"/></label><label className="wide">Project description<textarea disabled={locked} value={rfq.project_description||""} onChange={e=>set("project_description",e.target.value)} placeholder="Tell us about your business and the overall objective."/></label><label>Delivery location<input disabled={locked} value={rfq.delivery_location||""} onChange={e=>set("delivery_location",e.target.value)} placeholder="City, country or online"/></label><label>Expected start / delivery date<input disabled={locked} type="date" value={rfq.expected_delivery_date||""} onChange={e=>set("expected_delivery_date",e.target.value)}/></label><label>Subscription duration<select disabled={locked} value={rfq.requested_duration_months??""} onChange={e=>set("requested_duration_months",Number(e.target.value))}><option value="" disabled>Not specified — select a term</option><option value={3}>3 months</option><option value={6}>6 months · Recommended</option><option value={12}>12 months</option></select><small>Choose the intended service commitment. Biz3X will use this when preparing your quotation.</small></label></div>
   <h3>03 · Requested services</h3><p className="biz-rfq-note">Combine services from different categories in this one RFQ. Add as many service items as your project needs.</p>
   {lines.map((x,i)=><div className="biz-rfq-item" key={i}><div className="biz-rfq-item-head"><b>Service item {i+1}</b>{!locked&&lines.length>1&&<button type="button" className="biz-rfq-remove" onClick={()=>Q(a=>a.filter((_,n)=>n!==i))}><Trash2 size={14}/> Remove</button>}</div><div className="biz-rfq-grid"><label>Category<select disabled={locked} value={x.category} onChange={e=>change(i,"category",e.target.value)}><option value="">Choose category</option>{C.map(c=><option key={c[0]} value={c[0]}>{c[0]}</option>)}</select></label><label>Service<select disabled={locked||!x.category} value={x.service_name} onChange={e=>change(i,"service_name",e.target.value)}><option value="">Choose service</option>{(C.find(c=>c[0]===x.category)?.[1]||[]).map(s=><option key={s} value={s}>{s}</option>)}</select></label><label className="wide">Scope / requirements<textarea disabled={locked} value={x.description||""} onChange={e=>change(i,"description",e.target.value)} placeholder="Describe what you need, platforms involved, deliverables, number of locations, frequency, etc."/></label><label>Quantity<input disabled={locked} type="number" min="0.01" step="0.01" value={x.quantity} onChange={e=>change(i,"quantity",e.target.value)}/></label><label>Unit<input disabled={locked} value={x.unit||""} onChange={e=>change(i,"unit",e.target.value)} placeholder="e.g. locations, months, websites"/></label></div></div>)}
   {!locked&&<button type="button" className="biz-btn secondary" onClick={()=>Q(a=>[...a,item()])}><Plus size={14}/> Add another service</button>}
   <h3>04 · Additional requirements</h3><textarea className="biz-rfq-additional" disabled={locked} value={rfq.additional_requirements||""} onChange={e=>set("additional_requirements",e.target.value)} placeholder="Other instructions, preferred communication method, deadlines, existing tools or anything else we should know…"/>
   <h3>05 · Supporting documents</h3>{!locked&&<label className="biz-rfq-upload"><Upload size={18}/><span><b>Attach supporting files</b><small>PDF, Word, Excel, JPG, PNG, WEBP or TXT · Maximum 20 MB per file</small></span><input type="file" multiple onChange={chooseFiles} accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp,.txt"/></label>}
   {pendingFiles.map((f,i)=><div className="biz-rfq-file" key={i}><FileText size={15}/>{f.name}<button type="button" onClick={()=>PF(a=>a.filter((_,n)=>n!==i))}>Remove</button></div>)}
   {attachments.map(a=><div className="biz-rfq-file" key={a.id}><FileText size={15}/>{a.file_name}<button type="button" onClick={()=>download(a)}><Download size={13}/> Download</button></div>)}
   <div className="biz-rfq-commercial-note"><b>Commercial terms</b><br/>Pricing, discounts, taxes, quotation validity and payment terms are defined exclusively by Biz3X and will be shared in a separate quotation. This request does not constitute a quotation or a service agreement.</div>
  </div>
  {err&&<div className="biz-alert error">{err}</div>}{msg&&<div className="biz-alert success">{msg}</div>}
  {!locked&&<div className="biz-rfq-actions"><button className="biz-btn secondary" disabled={busy} onClick={()=>save(false)}><Save size={15}/> Save draft</button><button className="biz-btn secondary" disabled={busy} onClick={()=>P(true)}><Eye size={15}/> Preview</button><button className="biz-btn primary" disabled={busy} onClick={()=>save(true)}><Send size={15}/> Send for review to Biz3X team</button></div>}
  {isStaff&&piForm&&<div className="biz-rfq-preview-backdrop"><section className="biz-rfq-preview" style={{maxWidth:760,width:"min(760px,94vw)",maxHeight:"90vh",overflowY:"auto"}}><button className="biz-rfq-preview-close" onClick={()=>PI(null)}>Close</button><p className="biz-workspace-eyebrow">PROFORMA INVOICE · {rfq.rfq_number}</p><h2>Issue payment request</h2><p>Client: <b>{rfq.client?.business_name||rfq.client?.full_name}</b> · Business ID: <b>{rfq.client?.business_id||"—"}</b></p><div className="biz-rfq-grid"><label className="wide">Description<input value={piForm.description} onChange={e=>PI(v=>({...v,description:e.target.value}))}/></label><label>Amount<input type="number" min="0.01" step="0.01" value={piForm.amount} onChange={e=>PI(v=>({...v,amount:e.target.value}))}/></label><label>Currency<select value={piForm.currency} onChange={e=>PI(v=>({...v,currency:e.target.value}))}><option>USD</option><option>GBP</option><option>INR</option></select></label><label>Due date<input type="date" value={piForm.due_at} onChange={e=>PI(v=>({...v,due_at:e.target.value}))}/></label><label>Service type<select value={piForm.service_mode} onChange={e=>PI(v=>({...v,service_mode:e.target.value}))}><option value="one_time">One-time project</option><option value="recurring">Recurring service</option></select></label>{piForm.service_mode==="recurring"&&<label>Duration<select value={piForm.service_duration_months} onChange={e=>PI(v=>({...v,service_duration_months:Number(e.target.value)}))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option></select></label>}<label className="wide">Payment instructions<textarea value={piForm.payment_instructions} onChange={e=>PI(v=>({...v,payment_instructions:e.target.value}))}/></label></div><div className="biz-rfq-commercial-note"><b>Required payment reference: {rfq.rfq_number}</b><br/>Both RFQ ID and Business ID are attached to this invoice. The customer uploads proof against this invoice. Admin starts service after verification.</div><div className="biz-rfq-actions"><button className="biz-btn secondary" onClick={()=>PI(null)}>Cancel</button><button className="biz-btn primary" disabled={piBusy} onClick={createProforma}>{piBusy?"Creating & sending…":"Create & email proforma invoice"}</button></div></section></div>}{isStaff&&quoteOpen&&<div className="biz-rfq-preview-backdrop"><section className="biz-rfq-preview" style={{maxWidth:900,width:"min(900px,94vw)",maxHeight:"90vh",overflowY:"auto"}}><button className="biz-rfq-preview-close" onClick={()=>QUOTE(false)}>Close</button><p className="biz-workspace-eyebrow">QUOTATION BUILDER · {rfq.rfq_number}</p><h2>Create client quotation</h2><p>Customer service selections have been copied from this RFQ. Add your commercial pricing before saving the draft.</p><div className="biz-rfq-grid"><label className="wide">Proposal title<input value={quoteTitle} onChange={e=>QT(e.target.value)}/></label><label>Currency<select value={quoteCurrency} onChange={e=>QC(e.target.value)}><option>USD</option><option>GBP</option><option>INR</option></select></label><label>Valid until<input type="date" value={quoteValid} onChange={e=>QV(e.target.value)}/></label><label>Service duration<select value={quoteDuration} onChange={e=>QDuration(Number(e.target.value))}><option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option></select></label><label className="wide">Payment instructions<textarea value={quotePayment} onChange={e=>QP(e.target.value)} placeholder="Payment terms, bank/Wise details and reference instructions"/></label><label className="wide">Payment link (optional)<input type="url" value={quotePaymentUrl} onChange={e=>QPU(e.target.value)} placeholder="https://…"/></label><label className="wide">Proposal summary / commercial scope<textarea value={quoteDescription} onChange={e=>QD(e.target.value)}/></label></div>{quoteLines.map((x,i)=><div className="biz-rfq-item" key={i}><b>{i+1}. {x.service_name}</b><p>{x.category} · {x.description}</p><div className="biz-rfq-grid"><label>Quantity<input type="number" min="0.01" step="0.01" value={x.quantity} onChange={e=>updateQuoteLine(i,"quantity",e.target.value)}/></label><label>Unit<input value={x.unit||""} onChange={e=>updateQuoteLine(i,"unit",e.target.value)}/></label><label>Unit price ({quoteCurrency})<input type="number" min="0" step="0.01" value={x.unit_price} onChange={e=>updateQuoteLine(i,"unit_price",e.target.value)}/></label><label>Line total<strong>{new Intl.NumberFormat("en-US",{style:"currency",currency:quoteCurrency}).format((Number(x.quantity)||0)*(Number(x.unit_price)||0))}</strong></label></div></div>)}<div className="biz-rfq-commercial-note"><b>Quotation total: {new Intl.NumberFormat("en-US",{style:"currency",currency:quoteCurrency}).format(quoteLines.reduce((sum,x)=>sum+(Number(x.quantity)||0)*(Number(x.unit_price)||0),0))}</b><br/>Duration: {quoteDuration} months. This creates a draft proposal linked to the RFQ. Send it from Proposals & agreements when ready.</div><div className="biz-rfq-actions"><button className="biz-btn secondary" onClick={()=>QUOTE(false)}>Cancel</button><button className="biz-btn primary" disabled={quoteBusy} onClick={createQuotation}>{quoteBusy?"Creating…":"Save draft quotation"}</button></div></section></div>}
  {linkedProposal&&!isStaff&&["sent","accepted"].includes(linkedProposal.status)&&<section className="biz-rfq-tracking biz-rfq-quotation"><div className="biz-rfq-track-head"><div><p className="biz-workspace-eyebrow">BIZ3X QUOTATION</p><h3>{linkedProposal.title}</h3><p>Quotation linked to {rfq.rfq_number}</p></div><span className="biz-status">{linkedProposal.status}</span></div><div className="biz-rfq-grid"><label>Quotation total<strong>{new Intl.NumberFormat("en-US",{style:"currency",currency:linkedProposal.currency||"USD"}).format(Number(linkedProposal.amount||0))}</strong></label><label>Service duration<strong>{linkedProposal.duration_months||"—"} months</strong></label><label>Valid until<strong>{linkedProposal.valid_until?new Date(linkedProposal.valid_until+"T00:00:00").toLocaleDateString():"—"}</strong></label></div>{linkedProposal.description&&<p>{linkedProposal.description}</p>}{linkedProposal.items?.length>0&&<ul className="biz-proposal-items">{linkedProposal.items.map(i=><li key={i.id}>{i.service_name} — {i.quantity} {i.unit||"unit"} × {new Intl.NumberFormat("en-US",{style:"currency",currency:linkedProposal.currency||"USD"}).format(Number(i.unit_price||0))}</li>)}</ul>}{linkedProposal.payment_instructions&&<div className="biz-rfq-commercial-note"><b>Payment instructions</b><p>{linkedProposal.payment_instructions}</p></div>}{linkedProposal.payment_url&&<a className="biz-btn primary" href={linkedProposal.payment_url} target="_blank" rel="noreferrer">Proceed to payment</a>}{linkedProposal.status==="sent"&&<p>Open Proposals & agreements in your workspace to accept this quotation. After acceptance, Biz3X will arrange the payment and invoice steps.</p>}</section>}
  {locked&&<div className="biz-rfq-tracking"><div className="biz-rfq-track-head"><div><p className="biz-workspace-eyebrow">REQUEST TRACKING</p><h3>Progress & updates</h3></div><span className="biz-status">{S[rfq.status]||rfq.status}</span></div><div className="biz-rfq-timeline">{history.map(h=><div className="biz-rfq-timeline-item" key={h.id}><i/><div><b>{S[h.new_status]||h.new_status}</b><small>{new Date(h.created_at).toLocaleString()}</small></div></div>)}</div><div className="biz-rfq-conversation"><div className="biz-rfq-conversation-head"><h3><MessageCircle size={16}/> Conversation with Biz3X</h3><button type="button" className="biz-btn secondary mini" onClick={()=>refreshMessages(rfq.id)}>Refresh conversation</button></div>{messages.length===0&&<p className="biz-empty">No messages yet. If you have a question, send it to the Biz3X team here.</p>}{messages.map(m=><article className={m.sender_id===user.id?"biz-rfq-message mine":"biz-rfq-message"} key={m.id}><b>{m.sender_role==="client"?"You":"Biz3X team"}</b><p>{m.message}</p><small>{new Date(m.created_at).toLocaleString()}</small></article>)}<div className="biz-rfq-reply"><textarea value={reply} onChange={e=>REPLY(e.target.value)} placeholder={isStaff?"Write a clarification or update for the customer…":"Reply to the Biz3X team…"} maxLength={10000}/><button className="biz-btn primary" disabled={busy||!reply.trim()} onClick={sendReply}><Send size={14}/> Send message</button></div></div></div>}
  {!isStaff&&rfq.status==="draft"&&<div className="biz-rfq-admin-actions"><p>This is a draft. You can edit it, save it for later, or cancel it.</p><button className="biz-btn secondary" onClick={async()=>{const {data,error}=await supabase.rpc("withdraw_client_rfq",{target_rfq_id:rfq.id});if(error)E(error.message);else if(!data)E("Draft could not be cancelled.");else{R(null);load();}}}><XCircle size={14}/> Cancel draft</button></div>}
  {locked&&rfq.status==="submitted"&&!isStaff&&<div className="biz-rfq-admin-actions"><p>Didn’t receive your confirmation email?</p><button className="biz-btn secondary" onClick={async()=>{B(true);const r=await supabase.functions.invoke("send-rfq-confirmation",{body:{rfq_id:rfq.id}});if(r.error||r.data?.error)E(r.data?.error||r.error.message);else M("Confirmation email sent to "+r.data.recipient+".");B(false);}} disabled={busy}><Send size={14}/> Resend confirmation email</button></div>}
  {locked&&<div className="biz-rfq-admin-actions"><p><b>Request status:</b> {S[rfq.status]||rfq.status}</p>{rfq.service_status==="active"&&<p><b>Service started:</b> {new Date(rfq.service_started_at).toLocaleString()} {rfq.service_end_date?"· Ends "+new Date(rfq.service_end_date+"T00:00:00").toLocaleDateString():""}</p>}{rfq.submitted_at&&<p>Submitted {new Date(rfq.submitted_at).toLocaleString()}</p>}<p>Biz3X will contact you if additional information is required or when your quotation is ready.</p></div>}
  {preview&&<div className="biz-rfq-preview-backdrop"><div className="biz-rfq-preview"><button className="biz-rfq-preview-close" onClick={()=>P(false)}>Close preview</button><h2>RFQ document preview</h2><p><b>{rfq.project_name||"Untitled request"}</b> · {rfq.rfq_number}</p><p>Customer: {profile.business_name||profile.full_name||user.email}<br/>Country: {countryLabel(contactCountry)||"—"} · Phone: {contactPhone||"—"}</p><p><b>Requested subscription term:</b> {rfq.requested_duration_months?rfq.requested_duration_months+" months":"Not specified — select a term before submitting"}</p>{lines.map((x,i)=><div key={i}><b>{i+1}. {x.service_name||"Service not selected"}</b><p>{x.category} · Qty {x.quantity} {x.unit}</p><p>{x.description}</p></div>)}<p>{rfq.additional_requirements}</p><div className="biz-rfq-commercial-note">Pricing and payment terms will be provided by Biz3X separately.</div><button className="biz-btn primary" onClick={downloadPDF}><Download size={14}/> Download as PDF</button></div></div>}
 </section>;
}
