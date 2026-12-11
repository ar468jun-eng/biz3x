import React, { useEffect, useState } from "react";
import { Save, Building2, MapPin, UserRound, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";
import CountrySearchSelect from "./CountrySearchSelect";

const blank = { legal_business_name:"", attention_to:"", billing_email:"", billing_phone:"", address_line1:"", address_line2:"", city:"", state_region:"", postal_code:"", country:"", tax_registration_number:"" };
const companyBlank = { legal_name:"", display_name:"Biz3X", address_line1:"", address_line2:"", city:"", state_region:"", postal_code:"", country:"", email:"", phone:"", website:"", tax_registration_number:"", company_registration_number:"" };
const errorText = e => e?.message || "Unable to save billing details. Please try again.";
const fields = [
 ["legal_business_name","Legal / registered business name","text",true],
 ["attention_to","Attention to / contact person","text",false],
 ["billing_email","Billing email","email",false],
 ["billing_phone","Billing phone","tel",false],
 ["address_line1","Billing address line 1","text",true],
 ["address_line2","Billing address line 2","text",false],
 ["city","City","text",true],
 ["state_region","State / Province / Region","text",true],
 ["postal_code","Postal / ZIP code","text",true],
 ["country","Country","country",true],
 ["tax_registration_number","Tax registration number (if applicable)","text",false]
];
const companyFields = [
 ["legal_name","Legal business name","text",true],["display_name","Display name","text",true],
 ["address_line1","Business address line 1","text",true],["address_line2","Business address line 2","text",false],
 ["city","City","text",true],["state_region","State / Province / Region","text",true],
 ["postal_code","Postal / ZIP code","text",true],["country","Country","text",true],
 ["email","Business email","email",true],["phone","Business phone","tel",false],
 ["website","Website","url",false],["tax_registration_number","Tax registration number","text",false],
 ["company_registration_number","Company registration number","text",false]
];

export default function BillingProfileCenter({ user, profile, clients = [], isStaff = false, isOwner = false, onSaved }) {
 const [selectedClient,setSelectedClient]=useState(isStaff ? (clients[0]?.id||"") : user?.id||"");
 const [billing,setBilling]=useState(blank);
 const [company,setCompany]=useState(companyBlank);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 useEffect(()=>{ if(!isStaff) setSelectedClient(user?.id||""); },[isStaff,user?.id]);
 useEffect(()=>{
  let active=true;
  (async()=>{
   setLoading(true);setError("");
   try{
    const tasks=[supabase.from("client_billing_profiles").select("*").eq("client_id",selectedClient).maybeSingle()];
    if(isStaff) tasks.push(supabase.from("biz3x_business_details").select("*").eq("id",true).maybeSingle());
    const results=await Promise.all(tasks);
    const failed=results.find(x=>x.error); if(failed) throw failed.error;
    if(!active)return;
    setBilling({...blank,...(results[0].data||{})});
    if(isStaff) setCompany({...companyBlank,...(results[1].data||{})});
   }catch(e){if(active)setError(errorText(e));}
   finally{if(active)setLoading(false);}
  })();
  return()=>{active=false;};
 },[selectedClient,isStaff]);
 const change=(setter,key,value)=>setter(v=>({...v,[key]:value}));
 const saveClient=async()=>{
  if(!selectedClient)return;
  setSaving(true);setError("");setNotice("");
  const required=["legal_business_name","address_line1","city","state_region","postal_code","country"];
  const missing=required.filter(key=>!String(billing[key]||"").trim());
  if(missing.length){setError("Please complete all required billing fields before continuing.");setSaving(false);return;}
  const payload={...billing,client_id:selectedClient,updated_at:new Date().toISOString()};
  const {error:e}=await supabase.from("client_billing_profiles").upsert(payload,{onConflict:"client_id"});
  if(e)setError(errorText(e));else{setNotice("Client billing details saved. New invoices will use this billing name and address.");onSaved?.();}
  setSaving(false);
 };
 const saveCompany=async()=>{
  setSaving(true);setError("");setNotice("");
  const payload={...company,id:true,updated_by:user?.id||null,updated_at:new Date().toISOString()};
  const {error:e}=await supabase.from("biz3x_business_details").upsert(payload,{onConflict:"id"});
  if(e)setError(errorText(e));else setNotice("Biz3X Bill From details saved. New invoices will use this business identity.");
  setSaving(false);
 };
 const renderFields=(list,value,setter)=> <div className="biz-form-grid">{list.map(([key,label,type,required])=><label className="biz-field" key={key}>{label}{required&&<span className="required-indicator"> Required</span>}{type==="country"?<CountrySearchSelect value={value[key]||""} onChange={v=>change(setter,key,v)} label="Search billing country" placeholder="Search country…"/>:<input type={type} required={required} value={value[key]||""} onChange={e=>change(setter,key,e.target.value)} />}</label>)}</div>;
 return <div className="biz-billing-profiles">
  {error&&<div className="biz-alert error">{error}</div>}{notice&&<div className="biz-alert success">{notice}</div>}
  {isStaff&&<section className="biz-panel">
   <div className="biz-panel-heading"><div><h2><Building2 size={18}/> Bill From · Biz3X business details</h2><p>Maintain the official business identity and address printed on every newly issued invoice.</p></div></div>
   {isOwner? <>{renderFields(companyFields,company,setCompany)}<div className="biz-modal-actions"><button className="biz-btn primary" disabled={saving||loading} onClick={saveCompany}><Save size={15}/>{saving?"Saving…":"Save Biz3X details"}</button></div></> : <p className="biz-empty">Only the Owner / Super Admin can edit Biz3X billing identity. Ask the owner to complete these details.</p>}
  </section>}
  <section className="biz-panel">
   <div className="biz-panel-heading"><div><h2><UserRound size={18}/> Bill To · Client billing details</h2><p>The legal/business name and billing address below are copied onto new invoices and retained as an invoice snapshot.</p></div></div>
   {isStaff&&<label className="biz-field">Select client<select value={selectedClient} onChange={e=>setSelectedClient(e.target.value)}>{clients.map(c=><option key={c.id} value={c.id}>{c.business_name||c.full_name||c.email||c.id}</option>)}</select></label>}
   {loading?<p className="biz-empty"><RefreshCw size={15}/> Loading billing details…</p>:<>{renderFields(fields,billing,setBilling)}<div className="biz-modal-actions"><button className="biz-btn primary" disabled={saving||!selectedClient} onClick={saveClient}><Save size={15}/>{saving?"Saving…":"Save billing details"}</button></div></>}
  </section>
  <p className="biz-workspace-footnote"><MapPin size={14}/> Billing details are stored securely in Biz3X. Updating a client profile affects future invoices only; existing issued invoices retain the billing details captured when they were created.</p>
 </div>;
}
