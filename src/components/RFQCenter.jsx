import React,{useEffect,useState} from "react";
import {supabase} from "../lib/supabase";
import {Plus,Save,Send,Eye,ArrowLeft,Trash2,Upload,Download,FileText,MessageCircle,Copy,Clock3,XCircle} from "lucide-react";
import {countries} from "../data/countries.js";

const C=[
 ["Remote Business Support",["Invoice Processing & Accounts Administration","Bookkeeping & Reconciliation Support","Payroll Administration Support","Inventory & Product Management","Virtual Assistant & Back-Office Support","Customer Support & Helpdesk","Data Entry, Management & Reporting","Order Processing & Operations Support"]],
 ["Digital Solutions",["Website Design & Development","E-Commerce Website Development","Custom Software & Web Applications","Website Maintenance & Support","Workflow Automation & Integrations","Digital Marketing & SEO","Social Media Management","Google Ads Management","Meta Ads Management","Email Marketing & Automation","Restaurant Menu Design & Digital Menu Management"]],
 ["Platform & Marketplace Management",["Restaurant & Food Delivery Platform Management","DoorDash Management","Uber Eats Management","Grubhub Management","Online Marketplace Management","Amazon Seller Central Management","Walmart Marketplace Management","eBay Store Management","Shopify Store Management","WooCommerce Store Management","Grocery & On-Demand Platform Management","Reservations & Appointment Platform Management","Third-Party Delivery Menu & Listing Management"]],
 ["Custom Business Solutions",["Custom Service Request","Multiple Services / Combined Requirements","Other / Not Listed"]]
];
const S={draft:"Draft",submitted:"Sent for review to Biz3X team",under_review:"Under review",clarification_required:"Clarification required",quotation_preparation:"Quotation preparation",quotation_sent:"Quotation sent",accepted:"Accepted",rejected:"Rejected",cancelled:"Cancelled"};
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
const COUNTRIES=countries;
const BUCKET="client-rfq-files";

export default function RFQCenter({user,profile,isStaff=false}){
 const [list,L]=useState([]),[rfq,R]=useState(null),[lines,Q]=useState([item()]),[attachments,A]=useState([]),[pendingFiles,PF]=useState([]),[err,E]=useState(""),[msg,M]=useState(""),[busy,B]=useState(false),[filter,F]=useState("all"),[preview,P]=useState(false);
 const [contactCountry,CC]=useState(""),[contactPhone,CP]=useState(""),[messages,MSG]=useState([]),[history,HIST]=useState([]),[reply,REPLY]=useState("");
 const load=async()=>{
  B(true);E("");
  const {data,error}=await supabase.from("client_rfqs").select("*,client:profiles!client_rfqs_client_id_fkey(full_name,business_name,email)").order("created_at",{ascending:false});
  if(error)E(error.message);else L(data||[]);
  B(false);
 };
 useEffect(()=>{load();},[]);
 const loadAttachments=async id=>{
  const {data,error}=await supabase.from("client_rfq_attachments").select("*").eq("rfq_id",id).order("created_at");
  if(error)E(error.message);else A(data||[]);
 };
 const newRFQ=()=>{CC("");CP(profile.phone||"");R({rfq_number:makeNumber(),project_name:"",project_description:"",delivery_location:"",expected_delivery_date:"",additional_requirements:"",status:"draft"});Q([item()]);A([]);PF([]);P(false);E("");M("");};
 const open=async x=>{
  R(x);CC(x.contact_country||"");CP(x.contact_phone||profile.phone||"");P(false);PF([]);
  const {data,error}=await supabase.from("client_rfq_items").select("*").eq("rfq_id",x.id).order("sort_order");
  if(error)E(error.message);
  Q(data?.length?data.map(a=>({...a,quantity:String(a.quantity)})):[item()]);
  await loadAttachments(x.id);\n  const [thread,timeline]=await Promise.all([supabase.from("client_rfq_messages").select("*").eq("rfq_id",x.id).order("created_at"),supabase.from("client_rfq_status_history").select("*").eq("rfq_id",x.id).order("created_at")]);\n  if(thread.error)E(thread.error.message);else MSG(thread.data||[]);\n  if(timeline.error)E(timeline.error.message);else HIST(timeline.data||[]);
 };
 const change=(i,k,v)=>Q(a=>a.map((x,n)=>n===i?{...x,[k]:v,...(k==="category"?{service_name:""}:{})}:x));\n const duplicate=async x=>{const {data,error}=await supabase.from("client_rfq_items").select("*").eq("rfq_id",x.id).order("sort_order");if(error){E(error.message);return;}CC(x.contact_country||"");CP(x.contact_phone||profile.phone||"");R({...x,id:undefined,rfq_number:makeNumber(),status:"draft",submitted_at:null,created_at:null,project_name:(x.project_name||"Request")+" (Copy)"});Q(data?.length?data.map(({id,rfq_id,created_at,...v})=>({...v,quantity:String(v.quantity)})):[item()]);A([]);PF([]);MSG([]);HIST([]);P(false);M("A copy has been created as a new draft. Review it before submitting.");};\n const withdraw=async()=>{if(!window.confirm("Withdraw this request? Biz3X may already be reviewing it."))return;B(true);const {data,error}=await supabase.rpc("withdraw_client_rfq",{target_rfq_id:rfq.id});if(error)E(error.message);else if(!data)E("This request can no longer be withdrawn.");else{M("Your request has been withdrawn.");R(null);await load();}B(false);};\n const sendReply=async()=>{const text=reply.trim();if(!text)return;B(true);const role=profile.role|| (isStaff?"admin":"client");const {data,error}=await supabase.from("client_rfq_messages").insert({rfq_id:rfq.id,sender_id:user.id,sender_role:role,message:text}).select().single();if(error)E(error.message);else{MSG(a=>[...a,data]);REPLY("");const notice=await supabase.functions.invoke("send-rfq-update",{body:{action:"message",message_id:data.id}});if(notice.error||notice.data?.error)M("Message posted. Email notification could not be sent.");else M("Message posted and notification email sent.");}B(false);};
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
  if(!contactCountry||!/^[0-9 ()-]{7,20}$/.test(contactPhone.trim())||contactPhone.replace(/\\D/g,"").length<7||contactPhone.replace(/\\D/g,"").length>15||!rfq.project_name?.trim()\n  {locked&&rfq.status==="submitted"&&!isStaff&&<div className="biz-rfq-admin-actions"><p>Didn’t receive your confirmation email?</p><button className="biz-btn secondary" onClick={async()=>{B(true);const r=await supabase.functions.invoke("send-rfq-confirmation",{body:{rfq_id:rfq.id}});if(r.error||r.data?.error)E(r.data?.error||r.error.message);else M("Confirmation email sent to "+r.data.recipient+".");B(false);}} disabled={busy}><Send size={14}/> Resend confirmation email</button></div>}\n  {locked&&<div className="biz-rfq-admin-actions"><p><b>Request status:</b> {S[rfq.status]||rfq.status}</p>{rfq.submitted_at&&<p>Submitted {new Date(rfq.submitted_at).toLocaleString()}</p>}<p>Biz3X will contact you if additional information is required or when your quotation is ready.</p></div>}
  {preview&&<div className="biz-rfq-preview-backdrop"><div className="biz-rfq-preview"><button className="biz-rfq-preview-close" onClick={()=>P(false)}>Close preview</button><h2>RFQ document preview</h2><p><b>{rfq.project_name||"Untitled request"}</b> · {rfq.rfq_number}</p><p>Customer: {profile.business_name||profile.full_name||user.email}<br/>Country: {contactCountry||"—"} · Phone: {contactPhone||"—"}</p>{lines.map((x,i)=><div key={i}><b>{i+1}. {x.service_name||"Service not selected"}</b><p>{x.category} · Qty {x.quantity} {x.unit}</p><p>{x.description}</p></div>)}<p>{rfq.additional_requirements}</p><div className="biz-rfq-commercial-note">Pricing and payment terms will be provided by Biz3X separately.</div><button className="biz-btn primary" onClick={downloadPDF}><Download size={14}/> Download as PDF</button></div></div>}
 </section>;
}
