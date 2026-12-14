import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.10.1";
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";

const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const validEmail=(v:unknown):v is string=>typeof v==="string"&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const safe=(v:unknown)=>String(v??"—").replace(/[^\x20-\x7E]/g," ");
const date=(v:unknown)=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString("en-US"):"—";
const escapeTemplateValue=(v:unknown)=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\x27/g,"&#39;");
const renderTemplate=(html:string,vars:Record<string,unknown>)=>html.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g,(_m,key)=>escapeTemplateValue(vars[key]??""));
const unsubscribeEndpoint=(token:string)=>"https://litmgicgzhcuoebuljdp.supabase.co/functions/v1/biz3x-unsubscribe?token="+encodeURIComponent(token);
async function createMarketingUnsubscribe(admin:any,email:string){
  const normalized=email.trim().toLowerCase();
  const {data:blocked,error:blockedError}=await admin.from("email_suppressions").select("email").eq("email",normalized).maybeSingle();
  if(blockedError) throw new Error("Could not verify the marketing suppression list. Dispatch is blocked.");
  if(blocked) throw new Error("Recipient has opted out of marketing. Dispatch is blocked.");
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,"0")).join("");
  const tokenHash=await sha256(token);
  const {error}=await admin.from("email_unsubscribe_tokens").insert({token_hash:tokenHash,email:normalized});
  if(error) throw new Error("Could not create a secure unsubscribe token. Dispatch is blocked.");
  return unsubscribeEndpoint(token);
}
const sha256=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)))).map(b=>b.toString(16).padStart(2,"0")).join("");
const renderPlainTemplate=(value:string,vars:Record<string,unknown>)=>value.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g,(_m,key)=>String(vars[key]??""));
async function loadPinnedMarketingTemplate(admin:any,templateId:unknown,versionId:unknown,variables:unknown){
  if(typeof templateId!=="string"||typeof versionId!=="string") throw new Error("Select an approved, pinned marketing template version.");
  const {data:template,error:templateError}=await admin.from("email_templates").select("id,category,is_active,is_locked,pinned_version_id").eq("id",templateId).maybeSingle();
  if(templateError||!template) throw new Error("Marketing template was not found.");
  if(template.category!=="marketing"||!template.is_active||!template.is_locked||template.pinned_version_id!==versionId) throw new Error("The selected template version is not the active, locked, pinned marketing version.");
  const {data:version,error:versionError}=await admin.from("email_template_versions").select("id,template_id,version,subject,html_content,text_content,content_sha256,approval_status,approved_at,allowed_merge_fields,required_merge_fields").eq("id",versionId).eq("template_id",templateId).maybeSingle();
  if(versionError||!version||version.approval_status!=="approved"||!version.approved_at) throw new Error("The selected template version is not approved.");
  const actual=await sha256(version.subject+"\n"+version.html_content+"\n"+(version.text_content||""));
  if(actual!==String(version.content_sha256||"").toLowerCase()) throw new Error("Approved template integrity check failed. Dispatch is blocked.");
  const vars=variables&&typeof variables==="object"&&!Array.isArray(variables)?variables as Record<string,unknown>:{};
  const allowed=Array.isArray(version.allowed_merge_fields)?version.allowed_merge_fields:[];
  const required=Array.isArray(version.required_merge_fields)?version.required_merge_fields:[];
  if(Object.keys(vars).some(key=>!allowed.includes(key))) throw new Error("The request contains an unapproved template merge field.");
  for(const [key,value] of Object.entries(vars)){
    if(/(?:url|uri|href|website|link)$/i.test(key)){
      let parsed:URL;try{parsed=new URL(String(value));}catch{throw new Error("Template URL field "+key+" is invalid.");}
      if(!["https:","http:"].includes(parsed.protocol)) throw new Error("Template URL field "+key+" must use HTTP or HTTPS.");
    }
  }
  const missing=required.filter((key:string)=>!String(vars[key]??"").trim());
  if(missing.length) throw new Error("Required template fields are missing: "+missing.join(", "));
  const html=renderTemplate(version.html_content,vars),text=renderPlainTemplate(String(version.text_content||""),vars);
  if(/{{\s*[a-zA-Z0-9_]+\s*}}/.test(html)||/{{\s*[a-zA-Z0-9_]+\s*}}/.test(text)) throw new Error("The approved template contains unresolved merge fields.");
  if(/\[(?:Restaurant Name|Add one genuine, verified observation[^\]]*)\]/i.test(html)) throw new Error("The Design 02 source contains unfinished personalisation placeholders. Create and approve a completed candidate version first.");
  return {subject:version.subject,html,text,templateId:template.id,versionId:version.id,version:version.version,sha256:actual};
}
const money=(v:unknown,c:string)=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c||"USD"}).format(Number(v||0));}catch{return (c||"USD")+" "+Number(v||0).toFixed(2);}};


type ProviderMessage = { messageId: string | null; provider: string; accountId: string };
async function sendViaRegisteredProvider(admin:any, category:string, message:any, idempotencyKey:string, selectedAccountId:string|null=null):Promise<ProviderMessage|null>{
  let query=admin.from("email_provider_accounts").select("id,provider_key,account_key,display_name,sender_email,reply_to,allowed_categories,provider_secret_id,provider_config").eq("is_enabled",true).order("priority",{ascending:true});
  if(selectedAccountId) query=query.eq("id",selectedAccountId);
  const {data:accounts,error}=await query;
  if(error) throw new Error("Could not load enabled email providers.");
  for(const account of accounts||[]){
    if(!(account.allowed_categories||[]).includes(category)) continue;
    const supported=["sender","brevo","mailjet","mailchimp","google_smtp","custom_smtp"];
    if(!supported.includes(account.provider_key)){
      if(selectedAccountId) throw new Error("This provider is registered but its send adapter is not available yet. No alternate provider was used.");
      continue;
    }
    if(!account.provider_secret_id) {if(selectedAccountId) throw new Error("Selected provider has no saved credential.");continue;}
    const {data:secret,error:secretError}=await admin.rpc("get_biz3x_provider_secret",{p_secret_id:account.provider_secret_id});
    if(secretError||typeof secret!=="string"||!secret){if(selectedAccountId) throw new Error("Selected provider credential is unavailable.");continue;}
    let credentials:any;try{credentials=JSON.parse(secret);}catch{throw new Error("Provider credential format is invalid.");}
    if(!validEmail(account.sender_email)) throw new Error("Provider sender email is invalid.");
    const reservationKey=idempotencyKey+":"+account.id;
    const reservation=await admin.rpc("reserve_biz3x_provider_usage",{p_provider_account_id:account.id,p_idempotency_key:reservationKey});
    if(reservation.error) throw new Error("Provider quota reservation failed closed.");
    if(reservation.data?.status!=="reserved"){
      if(selectedAccountId) throw new Error("Selected provider is not available within its operational quota ("+String(reservation.data?.status||"unknown")+"). No alternate provider was used.");
      continue;
    }
    const unsubscribeHeaders=message.unsubscribeUrl?{"List-Unsubscribe":"<"+message.unsubscribeUrl+">","List-Unsubscribe-Post":"List-Unsubscribe=One-Click"}:{};\n    const html=message.html||`<div style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.6">${String(message.text||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div>`;
    let endpoint="",headers:Record<string,string>={},payload:any={},method="POST",providerId:string|null=null;
    if(account.provider_key==="sender"){
      if(category!=="transactional"){await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"failed"});throw new Error("Sender transactional API is restricted to transactional messages.");}
      endpoint="https://api.sender.net/v2/message/send";headers={"Authorization":"Bearer "+credentials.api_key,"Accept":"application/json","Content-Type":"application/json","Idempotency-Key":idempotencyKey};
      payload={from:{email:account.sender_email,name:message.fromName||"Biz3X"},to:{email:message.to},subject:message.subject,text:message.text,html,headers:account.reply_to?{"Reply-To":account.reply_to}:{}};
    }else if(account.provider_key==="brevo"){
      endpoint="https://api.brevo.com/v3/smtp/email";headers={"api-key":credentials.api_key,"Content-Type":"application/json","Accept":"application/json"};
      payload={sender:{name:message.fromName||"Biz3X",email:account.sender_email},to:[{email:message.to}],subject:message.subject,textContent:message.text,htmlContent:html,replyTo:{email:account.reply_to||message.replyTo||account.sender_email},...(Object.keys(unsubscribeHeaders).length?{headers:unsubscribeHeaders}:{}),...(message.cc?{cc:[{email:message.cc}]}:{})};
    }else if(account.provider_key==="mailjet"){
      endpoint="https://api.mailjet.com/v3.1/send";headers={"Authorization":"Basic "+btoa(credentials.api_key+":"+credentials.api_secret),"Content-Type":"application/json"};
      payload={Messages:[{From:{Email:account.sender_email,Name:message.fromName||"Biz3X"},To:[{Email:message.to}],Subject:message.subject,TextPart:message.text,HTMLPart:html,ReplyTo:{Email:account.reply_to||message.replyTo||account.sender_email},...(Object.keys(unsubscribeHeaders).length?{Headers:unsubscribeHeaders}:{}),...(message.cc?{Cc:[{Email:message.cc}]}:{})}]};
    }else if(account.provider_key==="mailchimp"){
      if(category!=="transactional"){await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"failed"});throw new Error("Mailchimp Transactional is restricted to transactional messages. Use a consent-based campaign workflow for marketing.");}
      endpoint="https://mandrillapp.com/api/1.0/messages/send";headers={"Content-Type":"application/json"};
      payload={key:credentials.api_key,message:{from_email:account.sender_email,from_name:message.fromName||"Biz3X",to:[{email:message.to,type:"to"}],subject:message.subject,text:message.text,html,headers:account.reply_to?{"Reply-To":account.reply_to}:{}}};
    }else{
      const transporter=nodemailer.createTransport({host:credentials.host||"smtp.gmail.com",port:Number(credentials.port||465),secure:credentials.secure===undefined?true:Boolean(credentials.secure),auth:{user:credentials.username,pass:credentials.password},connectionTimeout:15000,greetingTimeout:10000,socketTimeout:20000});
      try{
        await transporter.verify();
        const info=await transporter.sendMail({from:{name:message.fromName||"Biz3X",address:account.sender_email},to:message.to,cc:message.cc||undefined,replyTo:account.reply_to||message.replyTo||account.sender_email,subject:message.subject,text:message.text,html,headers:unsubscribeHeaders});
        providerId=info.messageId||null;
      }catch(error){
        const detail=error instanceof Error?error.message.slice(0,300):"SMTP delivery failed";
        await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"uncertain"});
        await admin.from("email_provider_accounts").update({last_health_status:"degraded",last_health_check_at:new Date().toISOString()}).eq("id",account.id);
        throw new Error("SMTP delivery outcome uncertain or failed: "+detail);
      }finally{try{transporter.close();}catch{}}
    }
    let response:Response|null=null;
    if(endpoint){
      try{response=await fetch(endpoint,{method,headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});}
      catch{await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"uncertain"});throw new Error("Provider outcome is uncertain; do not retry or switch providers until reconciled.");}
      const responseText=await response.text();
      if(!response.ok){
        const authFailure=response.status===401||response.status===403;
        await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"failed"});
        await admin.from("email_provider_accounts").update({last_health_status:authFailure?"failed":"degraded",last_health_check_at:new Date().toISOString(),...(authFailure?{is_enabled:false}:{})}).eq("id",account.id);
        throw new Error(account.provider_key+" rejected the send ("+response.status+"). No alternate provider was used.");
      }
      let result:any={};try{result=JSON.parse(responseText);}catch{}
      if(account.provider_key==="sender") providerId=result.id?String(result.id):result.message_id?String(result.message_id ):null;
      if(account.provider_key==="brevo") providerId=result.messageId?String(result.messageId):null;
      if(account.provider_key==="mailjet") providerId=result?.Messages?.[0]?.To?.[0]?.MessageID?String(result.Messages[0].To[0].MessageID):null;
      if(account.provider_key==="mailchimp"){
        const item=Array.isArray(result)?result[0]:null;
        if(item?.status==="rejected"||item?.status==="invalid") {await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"failed"});throw new Error("Mailchimp Transactional rejected the recipient: "+String(item.reject_reason||item.status));}
        providerId=item?String(item._id||""):null;
      }
    }
    const {error:usageError}=await admin.rpc("finish_biz3x_provider_usage",{p_idempotency_key:reservationKey,p_state:"sent"});
    if(usageError) throw new Error("Provider accepted the message but quota reconciliation failed. Do not resend.");
    await admin.from("email_provider_accounts").update({last_health_status:"healthy",last_health_check_at:new Date().toISOString()}).eq("id",account.id);
    return {messageId:providerId,provider:account.provider_key,accountId:account.id};
  }
  return null;
}
async function makePdf(kind:"agreement"|"invoice", doc:any, client:any, agreement:any|null) {
  const pdf=await PDFDocument.create();
  const pageSize=[595.28,841.89] as [number,number];
  const regular=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  let page=pdf.addPage(pageSize),y=790;
  const left=48,right=547;
  const draw=(value:unknown,size=10,strong=false)=>{
    const text=safe(value),font=strong?bold:regular;
    const words=text.split(/\s+/);let line="";
    for(const word of words){
      const next=line?line+" "+word:word;
      if(font.widthOfTextAtSize(next,size)>right-left){
        if(y<55){page=pdf.addPage(pageSize);y=790;}
        page.drawText(line,{x:left,y,size,font,color:rgb(.13,.22,.19)});y-=size+6;line=word;
      }else line=next;
    }
    if(line){if(y<55){page=pdf.addPage(pageSize);y=790;}page.drawText(line,{x:left,y,size,font,color:rgb(.13,.22,.19)});y-=size+7;}
  };
  page.drawText("Biz",{x:left,y,size:26,font:bold,color:rgb(.08,.20,.17)});
  page.drawText("3X",{x:left+38,y,size:26,font:bold,color:rgb(.45,.61,.24)});
  page.drawText(kind==="invoice"?"INVOICE":"SERVICE AGREEMENT",{x:350,y:y+8,size:12,font:bold,color:rgb(.08,.20,.17)});
  y-=30;page.drawText("BUSINESS GROWTH. SIMPLIFIED.",{x:left,y,size:7,font:regular,color:rgb(.4,.48,.43)});y-=22;
  page.drawLine({start:{x:left,y},end:{x:right,y},thickness:2,color:rgb(.53,.69,.31)});y-=28;
  if(kind==="agreement"){
    draw(doc.agreement_number,12,true);draw("Agreement status: "+doc.status);draw("Date created: "+date(doc.created_at));
    draw("Client: "+(client.business_name||client.full_name||"Client"));draw("Client email: "+client.email);
    draw("Service: "+doc.title,11,true);draw("Scope of work: "+(doc.scope_of_work||"As defined in the accepted quotation."));
    draw("Term: "+doc.duration_months+" months");draw("Monthly fee: "+money(doc.monthly_amount,doc.currency));
    draw("Payment option: "+(doc.payment_choice==="full_advance"?"Full advance":doc.payment_choice==="monthly"?"Monthly payments":"Client selects monthly payments or full advance when accepting this agreement."));
    draw("Payment terms: "+(doc.payment_instructions||"As shown on the invoice issued by Biz3X."));
    draw("Payment link: "+(doc.payment_url||"See the client dashboard for payment instructions."));
    draw("Start date: "+date(doc.start_date));draw("End date: "+date(doc.end_date));
    draw("Acceptance: Please review and accept this agreement through your secure Biz3X client dashboard. This agreement becomes active according to the payment and activation terms displayed in the dashboard.");
    draw("Questions: Reply to this email to contact Biz3X.");
  } else {
    const navy=rgb(.07,.13,.25),pale=rgb(.94,.96,.98),line=rgb(.82,.86,.90),green=rgb(.53,.69,.31),ink=rgb(.15,.19,.24),muted=rgb(.39,.44,.50),white=rgb(1,1,1);
    const W=right-left;
    const write=(value:string,x:number,yy:number,size=8,strong=false,maxWidth=W,color=ink)=>{
      const font=strong?bold:regular;const words=safe(value).split(/\\s+/);let lineText="";
      for(const word of words){const next=lineText?lineText+" "+word:word;
        if(font.widthOfTextAtSize(next,size)>maxWidth&&lineText){page.drawText(lineText,{x,y:yy,size,font,color});yy-=size+3;lineText=word;}
        else lineText=next;
      }
      if(lineText){page.drawText(lineText,{x,y:yy,size,font,color});yy-=size+3;}
      return yy;
    };
    const section=(title:string)=>{
      y-=5;page.drawText(title.toUpperCase(),{x:left,y,size:8.5,font:bold,color:navy});
      y-=7;page.drawLine({start:{x:left,y},end:{x:right,y},thickness:.65,color:line});y-=12;
    };
    const panel=(x:number,top:number,w:number,h:number,title:string,rows:string[])=>{
      page.drawRectangle({x,y:top-h,width:w,height:h,color:pale,borderColor:line,borderWidth:.6});
      page.drawText(title,{x:x+9,y:top-15,size:7,font:bold,color:muted});
      let yy=top-29;
      for(let i=0;i<rows.length;i++)yy=write(rows[i],x+9,yy,i===0?8:7.2,i===0,w-18,ink);
    };
    const from=doc.bill_from_snapshot||{};
    const months=Number(doc.subscription_months||doc.service_duration_months||3);
    const rate=Number(doc.monthly_rate||0);
    const option=doc.payment_option||"monthly";
    const service=doc.service_name||doc.description||"Business services";
    const price=(n:number)=>rate*n-(n===12&&months===12&&option==="full_advance"?rate*1.2:0);
    const clientName=doc.bill_to_legal_name||client.business_name||client.full_name||"Client";
    const sellerRows=[from.legal_name||from.display_name||"Biz3X",from.address_line1,from.address_line2,[from.city,from.state_region,from.postal_code].filter(Boolean).join(", "),from.country,from.email,from.phone,from.website,from.tax_registration_number?"Tax registration: "+from.tax_registration_number:""].filter(Boolean);
    const buyerRows=[clientName,doc.bill_to_attention_to?"Attn: "+doc.bill_to_attention_to:"",doc.bill_to_address_line1,doc.bill_to_address_line2,[doc.bill_to_city,doc.bill_to_state_region,doc.bill_to_postal_code].filter(Boolean).join(", "),doc.bill_to_country,doc.bill_to_email||client.email,doc.bill_to_phone,doc.bill_to_tax_registration_number?"Tax registration: "+doc.bill_to_tax_registration_number:""].filter(Boolean);
    page.drawText("Biz",{x:left,y,size:24,font:bold,color:rgb(.08,.20,.17)});
    page.drawText("3X",{x:left+35,y,size:24,font:bold,color:green});
    page.drawText("DIGITAL SOLUTIONS & BUSINESS SERVICES",{x:left,y:y-13,size:6.5,font:bold,color:muted});
    page.drawText("SUBSCRIPTION",{x:355,y:y+7,size:12,font:bold,color:navy});
    page.drawText("INVOICE",{x:355,y:y-8,size:17,font:bold,color:navy});
    page.drawText("Invoice No: "+safe(doc.invoice_number),{x:355,y:y-22,size:7,font:regular,color:muted});
    page.drawText("Currency: "+safe(doc.currency||"USD"),{x:355,y:y-33,size:7,font:regular,color:muted});
    page.drawText("Monthly service rate: "+money(rate,doc.currency),{x:355,y:y-44,size:7,font:regular,color:muted});
    y-=39;page.drawLine({start:{x:left,y},end:{x:right,y},thickness:2,color:green});y-=18;
    const gap=10,pw=(W-gap)/2,top=y;
    panel(left,top,pw,115,"SERVICE PROVIDER",sellerRows);
    panel(left+pw+gap,top,pw,115,"CLIENT / BILL TO",buyerRows);
    y=top-127;
    const meta=[["INVOICE DATE",date(doc.issued_at)],["DUE DATE",date(doc.due_at)],["SERVICE PERIOD",date(doc.service_period_start||doc.billing_period_start)+" – "+date(doc.service_period_end||doc.billing_period_end)],["RFQ REFERENCE",doc.rfq_number||"—"]];
    const mw=W/4;
    meta.forEach((m,i)=>{page.drawText(m[0],{x:left+i*mw,y,size:6.3,font:bold,color:muted});page.drawText(safe(m[1]),{x:left+i*mw,y:y-12,size:7,font:bold,color:ink});});
    y-=31;
    section("Service & billing basis");
    const col=[W*.43,W*.34,W*.23],rowH=31;
    page.drawRectangle({x:left,y:y-rowH,width:W,height:rowH,color:pale,borderColor:line,borderWidth:.6});
    const headers=["SERVICE","BILLING BASIS","MINIMUM TERM"];let xx=left;
    headers.forEach((h,i)=>{page.drawText(h,{x:xx+7,y:y-11,size:6.4,font:bold,color:muted});xx+=col[i];});
    xx=left;const vals=[service,"Recurring monthly subscription","3 consecutive months"];
    vals.forEach((v,i)=>{write(v,xx+7,y-23,7,true,col[i]-14);xx+=col[i];});
    y-=rowH+13;
    section("Subscription duration & pricing");
    const hH=21,rH=23;
    page.drawRectangle({x:left,y:y-hH,width:W,height:hH,color:navy});
    const xs=[left,left+W*.34,left+W*.68];
    ["CUSTOMER OPTION","CALCULATION","TOTAL PRICE"].forEach((v,i)=>page.drawText(v,{x:xs[i]+8,y:y-14,size:7,font:bold,color:white}));
    y-=hH;
    const priceRows=[["3 months","Monthly rate × 3",price(3)],["6 months","Monthly rate × 6",price(6)],["12 months – prepaid",option==="full_advance"?"Monthly rate × 12, less 10%":"Monthly rate × 12 (no advance discount)",price(12)]];
    priceRows.forEach((r,i)=>{
      const selected=months===[3,6,12][i];
      page.drawRectangle({x:left,y:y-rH,width:W,height:rH,color:selected?rgb(.92,.98,.94):white,borderColor:line,borderWidth:.35});
      page.drawText(r[0],{x:left+8,y:y-14,size:7.2,font:selected?bold:regular,color:ink});
      page.drawText(r[1],{x:xs[1]+8,y:y-14,size:7,font:regular,color:ink});
      page.drawText(safe(money(r[2],doc.currency)+(selected?" (selected)":"")),{x:xs[2]+8,y:y-14,size:7,font:selected?bold:regular,color:ink});
      y-=rH;
    });
    y-=8;
    y=write("Agreed monthly service rate: "+money(rate,doc.currency)+". The 10% annual discount is deducted only from the 12-month total when the full 12-month amount is paid in advance.",left,y,6.8,false,W,muted);
    y-=5;
    const summaryH=37;
    page.drawRectangle({x:left,y:y-summaryH,width:W,height:summaryH,color:pale,borderColor:line,borderWidth:.6});
    page.drawText("PAYMENT OPTION",{x:left+9,y:y-12,size:6.5,font:bold,color:muted});
    page.drawText(option==="full_advance"?"Full advance":"Monthly payments",{x:left+9,y:y-25,size:8,font:bold,color:ink});
    page.drawText("COMMITMENT",{x:left+170,y:y-12,size:6.5,font:bold,color:muted});
    page.drawText(months+" months",{x:left+170,y:y-25,size:8,font:bold,color:ink});
    page.drawText("TOTAL AMOUNT DUE",{x:right-145,y:y-12,size:6.5,font:bold,color:muted});
    page.drawText(money(doc.amount,doc.currency),{x:right-145,y:y-27,size:12,font:bold,color:navy});
    y-=summaryH+12;
    section("Payment & service terms");
    const terms=String(doc.terms_text||"").split(/\\r?\\n/).filter(Boolean);
    for(const term of terms)y=write(term,left,y,6.6,false,W,ink);
    y-=3;
    section("Payment details – Wise");
    const wise=String(doc.wise_payment_instructions||"").split(/\\r?\\n/).map((entry:string)=>{const split=entry.indexOf(":");return split<0?[entry.trim(),""]:[entry.slice(0,split).trim(),entry.slice(split+1).trim()];}).filter((entry:string[])=>entry[0]||entry[1]);
    const labelW=155,wiseH=17;
    wise.forEach((r,i)=>{
      page.drawRectangle({x:left,y:y-wiseH,width:W,height:wiseH,color:i%2===0?pale:white,borderColor:line,borderWidth:.35});
      page.drawText(r[0],{x:left+7,y:y-11,size:6.2,font:bold,color:muted});
      page.drawText(safe(r[1]),{x:left+labelW,y:y-11,size:6.8,font:regular,color:ink});
      y-=wiseH;
    });
    y-=9;
    page.drawRectangle({x:left,y:y-31,width:W,height:31,color:pale,borderColor:line,borderWidth:.5});
    page.drawText("Thank you for choosing Biz3X. We appreciate your business.",{x:left+9,y:y-13,size:7,font:bold,color:navy});
    page.drawText("Important: Minimum subscription is 3 consecutive months. Final invoices state the agreed rate, term, service period, invoice date and due date.",{x:left+9,y:y-24,size:5.8,font:regular,color:muted});
    if(doc.wise_payment_url){y-=42;y=write("Payment link: "+doc.wise_payment_url,left,y,6.5,false,W,muted);}
  }
  for(const p of pdf.getPages()){p.drawText("Biz3X · "+(kind==="invoice"?doc.invoice_number:doc.agreement_number),{x:left,y:25,size:7,font:regular,color:rgb(.48,.54,.49)});}
  return await pdf.save({useObjectStreams:true,addDefaultPage:false});
}

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return reply({error:"Method not allowed"},405);
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!serviceKey)return reply({error:"Email service is not configured."},503);
  const authHeader=req.headers.get("Authorization")||"";
  if(!authHeader.startsWith("Bearer "))return reply({error:"Authentication required."},401);
  const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:authData,error:authError}=await userClient.auth.getUser();
  if(authError||!authData.user)return reply({error:"Invalid session."},401);
  const user=authData.user;
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:staff}=await admin.from("profiles").select("id,email,full_name,role,account_status").eq("id",user.id).maybeSingle();
  if(!staff||!["owner","admin","sales"].includes(staff.role)||staff.account_status!=="active")return reply({error:"Active Biz3X staff access is required."},403);
  let body:any;try{body=await req.json();}catch{return reply({error:"Invalid JSON body."},400);}
  if(body.action==="save_provider_credentials"){
    if(staff.role!=="owner") return reply({error:"Only the Biz3X owner can manage provider credentials."},403);
    if(typeof body.provider_account_id!=="string"||typeof body.credentials!=="object"||!body.credentials||Array.isArray(body.credentials)) return reply({error:"A provider account and credential object are required."},400);
    const {data:account,error:accountError}=await admin.from("email_provider_accounts")
      .select("id,provider_key,account_key,provider_secret_id").eq("id",body.provider_account_id).maybeSingle();
    if(accountError||!account) return reply({error:"Provider account not found."},404);
    const credentials=body.credentials as Record<string,unknown>;
    const allowedFields:Record<string,string[]> = {
      brevo:["api_key"],mailjet:["api_key","api_secret"],
      sender:["api_key"],emailoctopus:["api_key"],zoho_campaigns:["access_token"],
      mailerlite:["api_token"],mailchimp:["api_key"],
      hubspot:["access_token"],google_smtp:["username","password","host","port","secure"],
      custom_smtp:["username","password","host","port","secure"]
    };
    const allowed=allowedFields[account.provider_key];
    if(!allowed) return reply({error:"Unsupported provider credential schema."},400);
    const clean:Record<string,unknown>={};
    for(const key of allowed){const value=credentials[key];if(value!==undefined&&value!==null&&String(value).trim())clean[key]=String(value).trim();}
    const missing=allowed.filter(k=>!clean[k]);
    if(missing.length) return reply({error:"Missing required credential fields: "+missing.join(", ")},400);
    if(["google_smtp","custom_smtp"].includes(account.provider_key)){
      const port=Number(clean.port);
      if(!validEmail(clean.username)||!clean.host||!Number.isInteger(port)||port<1||port>65535) return reply({error:"SMTP host, valid username, password and port are required."},400);
      clean.port=port;clean.secure=String(clean.secure)==="true";
    }
    const secretName=("biz3x_provider_"+account.provider_key+"_"+account.account_key).toLowerCase().replace(/[^a-z0-9_]/g,"_").slice(0,90);
    const {data:secretId,error:secretError}=await admin.rpc("put_biz3x_provider_secret",{
      p_secret_id:account.provider_secret_id||null,p_secret:JSON.stringify(clean),
      p_secret_name:secretName,p_description:"Biz3X provider credentials for account "+account.account_key
    });
    if(secretError||!secretId) return reply({error:"Credential could not be stored in Vault. Check that the secure credential migration is applied."},503);
    const {error:updateError}=await admin.from("email_provider_accounts").update({
      provider_secret_id:secretId,is_enabled:false,last_health_status:"not_tested",last_health_check_at:null
    }).eq("id",account.id);
    if(updateError) return reply({error:"Credential saved but provider record could not be updated. Keep the account disabled and contact support."},500);
    return reply({ok:true,provider_account_id:account.id,credential_saved:true,enabled:false,message:"Credential stored securely. Run a connection test before enabling this account."});
  }
  if(body.action==="test_provider_connection"){
    if(staff.role!=="owner") return reply({error:"Only the Biz3X owner can test provider connections."},403);
    if(typeof body.provider_account_id!=="string") return reply({error:"Provider account is required."},400);
    const {data:account,error:accountError}=await admin.from("email_provider_accounts")
      .select("id,provider_key,provider_secret_id,sender_email").eq("id",body.provider_account_id).maybeSingle();
    if(accountError||!account||!account.provider_secret_id) return reply({error:"Provider account or saved credential not found."},404);
    const {data:secret,error:secretError}=await admin.rpc("get_biz3x_provider_secret",{p_secret_id:account.provider_secret_id});
    if(secretError||typeof secret!=="string") return reply({error:"Could not read the provider credential from Vault."},503);
    let credentials:any;try{credentials=JSON.parse(secret);}catch{return reply({error:"Stored credential format is invalid."},409);}
    let endpoint="",headers:Record<string,string>={};
    if(account.provider_key==="brevo"){endpoint="https://api.brevo.com/v3/account";headers={"api-key":credentials.api_key,"Accept":"application/json"};}
    else if(account.provider_key==="mailjet"){endpoint="https://api.mailjet.com/v3/REST/myprofile";headers={"Authorization":"Basic "+btoa(credentials.api_key+":"+credentials.api_secret),"Accept":"application/json"};}
    else if(account.provider_key==="emailoctopus"){endpoint="https://api.emailoctopus.com/lists";headers={"Authorization":"Bearer "+credentials.api_key,"Accept":"application/json"};}
    else if(account.provider_key==="sender"){endpoint="https://api.sender.net/v2/subscribers?page=1&limit=1";headers={"Authorization":"Bearer "+credentials.api_key,"Accept":"application/json","Content-Type":"application/json"};}
    else if(account.provider_key==="mailchimp"){endpoint="https://mandrillapp.com/api/1.0/users/ping";headers={"Content-Type":"application/json"};}
    else if(account.provider_key==="mailerlite"){endpoint="https://connect.mailerlite.com/api/groups?limit=1";headers={"Authorization":"Bearer "+credentials.api_token,"Accept":"application/json","Content-Type":"application/json"};}
    else if(account.provider_key==="hubspot"){endpoint="https://api.hubapi.com/crm/v3/objects/contacts?limit=1";headers={"Authorization":"Bearer "+credentials.access_token,"Accept":"application/json"};}
    else if(account.provider_key==="zoho_campaigns"){
      const region=String((account.provider_config||{}).region||"com").toLowerCase();
      const zohoHosts:Record<string,string>={com:"https://campaigns.zoho.com/api/v1.1",eu:"https://campaigns.zoho.eu/api/v1.1",in:"https://campaigns.zoho.in/api/v1.1",com_au:"https://campaigns.zoho.com.au/api/v1.1",jp:"https://campaigns.zoho.jp/api/v1.1"};
      const base=zohoHosts[region];
      if(!base)return reply({error:"Unsupported Zoho data-centre region. Configure a supported region (com, eu, in, com_au or jp)."},400);
      endpoint=base+"/getmailinglists?resfmt=JSON&fromindex=1&range=1";headers={"Authorization":"Zoho-oauthtoken "+credentials.access_token,"Accept":"application/json"};
    }
    else if(["google_smtp","custom_smtp"].includes(account.provider_key)){
      const transporter=nodemailer.createTransport({host:credentials.host,port:Number(credentials.port),secure:Boolean(credentials.secure),auth:{user:credentials.username,pass:credentials.password},connectionTimeout:12000,greetingTimeout:10000,socketTimeout:15000});
      try{await transporter.verify();}catch(error){const detail=error instanceof Error?error.message.slice(0,300):"SMTP verification failed";await admin.from("email_provider_accounts").update({last_health_status:"failed",last_health_check_at:new Date().toISOString(),is_enabled:false}).eq("id",account.id);return reply({error:detail},502);}finally{transporter.close();}
      await admin.from("email_provider_accounts").update({last_health_status:"healthy",last_health_check_at:new Date().toISOString()}).eq("id",account.id);
      return reply({ok:true,provider:account.provider_key,status:"healthy",message:"SMTP connection verified. Sending remains disabled until you enable the account."});
    }else return reply({error:"Connection test adapter is not yet implemented for "+account.provider_key+". Account remains disabled."},501);
    const testBody=account.provider_key==="mailchimp"?{key:credentials.api_key}:undefined;
    const response=await fetch(endpoint,{method:account.provider_key==="mailchimp"?"POST":"GET",headers,...(testBody?{body:JSON.stringify(testBody)}:{}),signal:AbortSignal.timeout(15000)});
    if(!response.ok){const authFailure=response.status===401||response.status===403;await admin.from("email_provider_accounts").update({last_health_status:authFailure?"failed":"degraded",last_health_check_at:new Date().toISOString(),...(authFailure?{is_enabled:false}:{})}).eq("id",account.id);return reply({error:"Provider connection test failed ("+response.status+"). Account remains disabled."},502);}
    if(["sender","zoho_campaigns","mailerlite","emailoctopus"].includes(account.provider_key)){
      const bodyText=await response.clone().text();let body:any={};try{body=JSON.parse(bodyText);}catch{}
      if(account.provider_key==="sender"&&(!response.headers.get("content-type")?.includes("application/json")||!Array.isArray(body?.data)))return reply({error:"Sender returned an unexpected response. Verify API access and permissions."},502);
      if(account.provider_key==="emailoctopus"&&(!response.headers.get("content-type")?.includes("application/json")||!Array.isArray(body?.data)))return reply({error:"EmailOctopus returned an unexpected response. Verify that this is a v2 API key with list-read access."},502);
      if(account.provider_key==="zoho_campaigns"&&(String(body?.status||"").toLowerCase()==="error"||body?.code&&String(body.code)!=="200"))return reply({error:"Zoho Campaigns authenticated but returned an API-level error. Verify its region and required scopes."},502);
      if(account.provider_key==="mailerlite"&&(!response.headers.get("content-type")?.includes("application/json")||body?.message&& !body?.data))return reply({error:"MailerLite returned an unexpected response. Verify API permissions."},502);
    }
    await admin.from("email_provider_accounts").update({last_health_status:"healthy",last_health_check_at:new Date().toISOString()}).eq("id",account.id);
    return reply({ok:true,provider:account.provider_key,status:"healthy",message:"Provider API authentication verified. Sending remains disabled until you enable the account."});
  }
  if(body.action==="test"||body.action==="send"){
    const [{data:settings},{data:smtpPassword}]=await Promise.all([
      admin.from("email_settings").select("smtp_host,smtp_port,smtp_secure,smtp_username,from_email,from_name,reply_to,is_enabled,signature,smtp_secret_id").eq("user_id",user.id).maybeSingle(),
      admin.rpc("get_biz3x_smtp_secret",{target_user_id:user.id})
    ]);

    const recipient=body.action==="test"?user.email:body.to;
    let subject=body.action==="test"?"Biz3X SMTP connection test":body.subject;
    let message=body.action==="test"?"Your Biz3X admin email account is configured correctly. This is a test message.":body.message;
    const emailType=body.action==="test"?"smtp_test":(typeof body.email_type==="string"?body.email_type.slice(0,60):"manual");
    const normalizedEmailType=emailType.toLowerCase();
    const isMarketingEmail=["marketing","newsletter","campaign","outreach","marketing-newsletter"].includes(normalizedEmailType)||normalizedEmailType.includes("marketing");
    if(!validEmail(recipient))return reply({error:"Enter a valid recipient email address."},400);
    if(!isMarketingEmail&&(typeof subject!=="string"||!subject.trim()||subject.length>180))return reply({error:"Subject is required and must be under 180 characters."},400);
    if(!isMarketingEmail&&(typeof message!=="string"||!message.trim()||message.length>20000))return reply({error:"Plain-text alternative is required and must be under 20,000 characters."},400);
    if(body.html_content!==undefined&&body.html_content!==null&&(typeof body.html_content!=="string"||body.html_content.length>200000))return reply({error:"HTML template is invalid or exceeds 200,000 characters."},400);
    let htmlContent=typeof body.html_content==="string"&&body.html_content.trim()?renderTemplate(body.html_content,body.template_variables&&typeof body.template_variables==="object"?body.template_variables:{}):null;
    let approvedTemplate:any=null;
    if(isMarketingEmail){
      if(body.html_content!==undefined&&body.html_content!==null)return reply({error:"Client-supplied HTML is not accepted for marketing. Select an approved pinned template version."},400);
      try{approvedTemplate=await loadPinnedMarketingTemplate(admin,body.template_id,body.template_version_id,body.template_variables);subject=approvedTemplate.subject;message=approvedTemplate.text;htmlContent=approvedTemplate.html;if(!message.trim())return reply({error:"The approved template must include a plain-text alternative."},409);}
      catch(error){return reply({error:error instanceof Error?error.message:"Approved template validation failed."},409);}
    }
    let unsubscribeUrl:string|null=null;
    if(isMarketingEmail){
      try{unsubscribeUrl=await createMarketingUnsubscribe(admin,recipient);}
      catch(error){return reply({error:error instanceof Error?error.message:"Marketing suppression check failed."},409);}
      const optoutHtml=`<div style="margin-top:24px;padding-top:12px;border-top:1px solid #d8ded2;font:12px Arial,sans-serif;color:#555">To stop receiving marketing emails from Biz3X, <a href="${unsubscribeUrl}">unsubscribe here</a>.</div>`;
      const optoutText="\n\nTo stop receiving marketing emails from Biz3X, unsubscribe here: "+unsubscribeUrl;
      htmlContent=(htmlContent||"")+optoutHtml;
      message=String(message||"")+optoutText;
      if(approvedTemplate){approvedTemplate.html=htmlContent;approvedTemplate.text=message;}
    }
    const key=typeof body.idempotency_key==="string"?body.idempotency_key.slice(0,120):crypto.randomUUID();
    const {data:existing}=await admin.from("email_delivery_logs").select("id,status,provider_message_id").eq("idempotency_key",key).maybeSingle();
    if(existing?.status==="sent")return reply({ok:true,duplicate:true,message_id:existing.provider_message_id});
    const payload={recipient_email:recipient,subject:subject.trim(),body_text:String(message).trim(),email_type:emailType,status:"queued",sent_by:user.id,sender_user_id:user.id,sender_email:settings.from_email,reply_to:settings.reply_to||settings.from_email,attempt_count:1,idempotency_key:key,error_message:null};
    let logId:string|null=null;
    let transporter:any=null;
    let dispatchLease:string|null=null;
    try{
      const fingerprint=await sha256(JSON.stringify({recipient,subject:subject.trim(),message:String(message).trim(),html:htmlContent,emailType,template_id:approvedTemplate?.templateId||null,template_version_id:approvedTemplate?.versionId||null,template_sha256:approvedTemplate?.sha256||null}));
      const {data:claim,error:claimError}=await admin.rpc("claim_email_dispatch",{p_idempotency_key:key,p_request_fingerprint:fingerprint});
      if(claimError||!claim)return reply({error:"Could not safely claim this email for dispatch. No email was sent."},503);
      if(claim.status!=="claimed")return reply({error:claim.status==="reconciliation_required"?"Previous delivery may have been accepted; reconcile before retrying.":claim.status==="in_progress"?"This email is already being processed.":"This idempotency key was already used with different message content or was already sent.",status:claim.status},409);
      dispatchLease=claim.lease_token;
      const logPayload={...payload,status:"queued"};
      if(existing?.id){logId=existing.id;const {error:logError}=await admin.from("email_delivery_logs").update(logPayload).eq("id",logId);if(logError){await admin.rpc("finish_email_dispatch",{p_idempotency_key:key,p_lease_token:dispatchLease,p_state:"retryable_failure",p_error:"Could not update email delivery log before sending."});dispatchLease=null;throw new Error("Could not update the email delivery log.");}}
      else{const {data:row,error:logError}=await admin.from("email_delivery_logs").insert(logPayload).select("id").single();if(logError){await admin.rpc("finish_email_dispatch",{p_idempotency_key:key,p_lease_token:dispatchLease,p_state:"retryable_failure",p_error:"Could not create email delivery log before sending."});dispatchLease=null;throw new Error("Could not create email delivery log.");}logId=row.id;}
      const signature=typeof settings.signature==="string"&&settings.signature.trim()?"\n\n"+settings.signature.trim():"";
      const textBody=approvedTemplate?String(message).trim():String(message).trim()+signature;
      const html=htmlContent||`<div style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.6">${String(message).trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div><hr><small>Biz3X · Business Growth. Simplified.</small>`;
      const selectedProviderId=typeof body.provider_account_id==="string"&&body.provider_account_id?body.provider_account_id:null;
      const routed=await sendViaRegisteredProvider(admin,isMarketingEmail?"marketing":"transactional",{to:recipient,subject:subject.trim(),text:textBody,html,fromName:settings?.from_name||"Biz3X",replyTo:settings?.reply_to||settings?.from_email,unsubscribeUrl},key,selectedProviderId);
      if(!routed&&selectedProviderId)return reply({error:"The selected provider is not eligible or does not have a supported adapter. No alternate provider was used."},409);
      if(!routed&&!transporter&&settings?.is_enabled&&settings?.smtp_secret_id&&typeof smtpPassword==="string"&&smtpPassword){transporter=nodemailer.createTransport({host:settings.smtp_host,port:Number(settings.smtp_port),secure:Boolean(settings.smtp_secure),requireTLS:!settings.smtp_secure&&Number(settings.smtp_port)===587,auth:{user:settings.smtp_username,pass:smtpPassword},connectionTimeout:15000,greetingTimeout:10000,socketTimeout:20000});await transporter.verify();}
      if(!routed&&!transporter)return reply({error:"No eligible enabled provider is configured for this email category. Configure a supported provider or enable SMTP."},409);
      const info=routed?{messageId:routed.messageId}:await transporter.sendMail({from:{name:settings.from_name||"Biz3X",address:settings.from_email},to:recipient,replyTo:settings.reply_to||settings.from_email,subject:subject.trim(),text:textBody,html,headers:unsubscribeUrl?{"List-Unsubscribe":"<"+unsubscribeUrl+">","List-Unsubscribe-Post":"List-Unsubscribe=One-Click"}:{}});
      const {data:finished,error:finishError}=await admin.rpc("finish_email_dispatch",{p_idempotency_key:key,p_lease_token:dispatchLease,p_state:"sent",p_provider_message_id:info.messageId||null});
      if(finishError||finished!==true){await admin.from("email_delivery_logs").update({status:"failed",error_message:"Provider accepted the message, but dispatch confirmation failed. Reconciliation required; do not resend."}).eq("id",logId);return reply({error:"Provider may have accepted the message. Reconciliation is required before retrying.",log_id:logId},503);}
      await admin.from("email_delivery_logs").update({status:"sent",provider_message_id:info.messageId||null,sent_at:new Date().toISOString(),error_message:null}).eq("id",logId);
      return reply({ok:true,message_id:info.messageId||null,recipient});
    }catch(error){
      const detail=error instanceof Error?error.message.slice(0,1000):"SMTP delivery failed";
      if(dispatchLease){await admin.rpc("finish_email_dispatch",{p_idempotency_key:key,p_lease_token:dispatchLease,p_state:"uncertain",p_error:detail});await admin.from("email_delivery_logs").update({status:"failed",error_message:"Delivery outcome uncertain; reconciliation required before retry. "+detail}).eq("id",logId);return reply({error:"Delivery outcome is uncertain. Do not retry until reconciled.",log_id:logId},503);}
      await admin.from("email_delivery_logs").update({status:"failed",error_message:detail}).eq("id",logId);
      return reply({error:detail,log_id:logId},502);
    }finally{try{transporter?.close();}catch{}}
  }
  if(body.action!=="send_document"||!["agreement","invoice"].includes(body.document_type)||typeof body.document_id!=="string")return reply({error:"A valid agreement or invoice reference is required."},400);
  const kind=body.document_type as "agreement"|"invoice";
  let smtpUserId=user.id;
  let {data:settings}=await admin.from("email_settings").select("smtp_host,smtp_port,smtp_secure,smtp_username,from_email,from_name,reply_to,is_enabled,signature,smtp_secret_id").eq("user_id",smtpUserId).maybeSingle();
  if(!settings||!settings.is_enabled||!settings.smtp_secret_id){
    const {data:available}=await admin.from("email_settings").select("user_id,smtp_host,smtp_port,smtp_secure,smtp_username,from_email,from_name,reply_to,is_enabled,signature,smtp_secret_id").eq("is_enabled",true).not("smtp_secret_id","is",null).order("from_email");
    let fallback:any=null;
    for(const account of available||[]){
      const {data:p}=await admin.from("profiles").select("id,email,role,account_status").eq("id",account.user_id).maybeSingle();
      if(p?.role==="owner"&&p.account_status==="active"){
        if(!fallback)fallback={account,profile:p};
        if(String(account.from_email).toLowerCase()==="biz3xofficial@gmail.com"){fallback={account,profile:p};break;}
      }
    }
    if(fallback){settings=fallback.account;smtpUserId=fallback.account.user_id;}
  }
  if(!settings||!settings.is_enabled||!settings.smtp_secret_id)return reply({error:"No enabled Biz3X owner SMTP account is configured. Open Email Centre and enable the official sending account."},409);
  const {data:smtpPassword}=await admin.rpc("get_biz3x_smtp_secret",{target_user_id:smtpUserId});
  if(typeof smtpPassword!=="string"||!smtpPassword)return reply({error:"The configured SMTP credential is unavailable. Re-save the SMTP password in Email Centre."},409);
  if(!settings.smtp_host||!settings.smtp_username||!validEmail(settings.from_email))return reply({error:"SMTP settings are incomplete."},409);

  let doc:any,agreement:any|null=null;
  if(kind==="agreement"){
    const {data,error}=await admin.from("service_agreements").select("*").eq("id",body.document_id).maybeSingle();
    if(error||!data)return reply({error:"Service agreement not found."},404);
    doc=data;
    if(!["sent","accepted","active"].includes(doc.status))return reply({error:"Only sent or accepted agreements can be emailed."},409);
  }else{
    const {data,error}=await admin.from("invoices").select("*").eq("id",body.document_id).maybeSingle();
    if(error||!data)return reply({error:"Invoice not found."},404);
    doc=data;
    if(doc.agreement_id){const {data:a}=await admin.from("service_agreements").select("*").eq("id",doc.agreement_id).maybeSingle();agreement=a||null;}
    if(["draft","void"].includes(doc.status))return reply({error:"Only issued invoices can be emailed."},409);
  }
  const {data:client}=await admin.from("profiles").select("id,email,full_name,business_name,business_id").eq("id",doc.client_id).maybeSingle();
  const {data:authClient}=await admin.auth.admin.getUserById(doc.client_id);
  const recipient=validEmail(authClient?.user?.email)?authClient.user.email:client?.email;
  if(!client||!validEmail(recipient))return reply({error:"The client account does not have a valid registered email address."},409);
  const {data:ownerProfile}=await admin.from("profiles").select("id,email").eq("role","owner").eq("account_status","active").limit(1).maybeSingle();
  let ownerCopy=validEmail(ownerProfile?.email)?ownerProfile.email:null;
  if(!ownerCopy&&ownerProfile?.id){const {data:ownerAuth}=await admin.auth.admin.getUserById(ownerProfile.id);if(validEmail(ownerAuth?.user?.email))ownerCopy=ownerAuth.user.email;}
  if(!ownerCopy&&staff.role==="owner"&&validEmail(staff.email))ownerCopy=staff.email;
  const idempotencyKey="document:"+kind+":"+doc.id;
  const {data:existing}=await admin.from("email_delivery_logs").select("id,status").eq("idempotency_key",idempotencyKey).maybeSingle();
  if(existing?.status==="sent")return reply({ok:true,duplicate:true,recipient});
  const docNo=kind==="invoice"?doc.invoice_number:doc.agreement_number;
  const subject=kind==="invoice"?"Biz3X invoice "+docNo+" is ready":"Biz3X service agreement "+docNo+" for review";
  const origin=(Deno.env.get("BIZ3X_APP_URL")||"https://biz3x.pages.dev").replace(/\/$/,"");
  const dashboardUrl=origin+"/#client-proposals";
  const pdf=await makePdf(kind,doc,client,agreement);
  const folder=kind==="invoice"?"invoices":"agreements";
  const storagePath=doc.client_id+"/service-documents/"+folder+"/"+docNo+".pdf";
  const {error:uploadError}=await admin.storage.from("client-rfq-files").upload(storagePath,pdf,{upsert:true,contentType:"application/pdf",cacheControl:"3600"});
  if(uploadError)return reply({error:"Could not securely store the PDF: "+uploadError.message},500);
  const {data:signed,error:signedError}=await admin.storage.from("client-rfq-files").createSignedUrl(storagePath,60*60*24*14);
  if(signedError||!signed?.signedUrl)return reply({error:"Could not create the secure document link."},500);
  const amount=kind==="invoice"?money(doc.amount,doc.currency):money(doc.monthly_amount,doc.currency)+"/month";
  const textBody=kind==="invoice"
    ? "Hello "+(client.full_name||client.business_name||"there")+",\n\nYour Biz3X invoice "+docNo+" is ready.\nAmount: "+amount+"\nDue date: "+date(doc.due_at)+"\n\nPDF copy: "+signed.signedUrl+"\nClient dashboard: "+dashboardUrl+"\n\nPayment instructions: "+(doc.wise_payment_instructions||agreement?.payment_instructions||"Please use the payment link in your dashboard.")+"\nPayment link: "+(doc.wise_payment_url||agreement?.payment_url||"Open your dashboard to submit payment details.")+"\n\nBiz3X"
    : "Hello "+(client.full_name||client.business_name||"there")+",\n\nYour Biz3X service agreement "+docNo+" is ready for review.\nService: "+doc.title+"\nTerm: "+doc.duration_months+" months\nFee: "+amount+"\n\nPDF copy: "+signed.signedUrl+"\nReview and accept securely in your client dashboard: "+dashboardUrl+"\n\nBiz3X";
  const logPayload={recipient_email:recipient,subject,body_text:textBody,email_type:kind==="invoice"?"invoice_document":"service_agreement",status:"queued",sent_by:user.id,sender_user_id:user.id,sender_email:settings.from_email,reply_to:settings.reply_to||settings.from_email,attempt_count:existing?2:1,idempotency_key:idempotencyKey,related_invoice_id:kind==="invoice"?doc.id:null,related_agreement_id:kind==="agreement"?doc.id:(doc.agreement_id||null),attachment_path:storagePath,error_message:null};
  let logId=existing?.id||null;
  if(logId){const {error}=await admin.from("email_delivery_logs").update(logPayload).eq("id",logId);if(error)return reply({error:"Could not update the email retry log."},500);}
  else {const {data:row,error}=await admin.from("email_delivery_logs").insert(logPayload).select("id").single();if(error)return reply({error:"Could not create the email delivery log."},500);logId=row.id;}
  let transporter:any=null;
  let documentLease:string|null=null;
  try{
    transporter=nodemailer.createTransport({host:settings.smtp_host,port:Number(settings.smtp_port),secure:Boolean(settings.smtp_secure),requireTLS:!settings.smtp_secure&&Number(settings.smtp_port)===587,auth:{user:settings.smtp_username,pass:smtpPassword},connectionTimeout:15000,greetingTimeout:10000,socketTimeout:20000});
    await transporter.verify();
    const fingerprint=await sha256(JSON.stringify({kind,documentId:doc.id,recipient,subject,textBody,updatedAt:doc.updated_at||null}));
    const {data:claim,error:claimError}=await admin.rpc("claim_email_dispatch",{p_idempotency_key:idempotencyKey,p_request_fingerprint:fingerprint});
    if(claimError||!claim)return reply({error:"Could not safely claim document email. No email was sent."},503);
    if(claim.status!=="claimed")return reply({error:claim.status==="reconciliation_required"?"Previous document delivery may have been accepted; reconcile before retrying.":"Document email is already processing, already sent, or conflicts with previous content.",status:claim.status},409);
    documentLease=claim.lease_token;
    const signature=typeof settings.signature==="string"&&settings.signature.trim()?"\n\n"+settings.signature.trim():"";
    const html="<div style=\"font-family:Arial,sans-serif;line-height:1.65;color:#17312c\">"+textBody.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>")+signature.replace(/\n/g,"<br>")+"</div><p><a href=\""+signed.signedUrl+"\">Open secure PDF copy</a></p><p><a href=\""+dashboardUrl+"\">Open Biz3X client dashboard</a></p><hr><small>Biz3X · Business Growth. Simplified.</small>";
    const info=await transporter.sendMail({from:{name:settings.from_name||"Biz3X",address:settings.from_email},to:recipient,cc:ownerCopy&&ownerCopy.toLowerCase()!==recipient.toLowerCase()?ownerCopy:undefined,replyTo:settings.reply_to||settings.from_email,subject,text:textBody+signature,html,attachments:[{filename:docNo+".pdf",content:pdf,contentType:"application/pdf"}]});
    const {data:finished,error:finishError}=await admin.rpc("finish_email_dispatch",{p_idempotency_key:idempotencyKey,p_lease_token:documentLease,p_state:"sent",p_provider_message_id:info.messageId||null});
    if(finishError||finished!==true){await admin.from("email_delivery_logs").update({status:"failed",error_message:"Provider may have accepted document email; reconciliation required before retry."}).eq("id",logId);return reply({error:"Document delivery confirmation failed. Reconciliation required; do not resend.",log_id:logId},503);}
    await admin.from("email_delivery_logs").update({status:"sent",provider_message_id:info.messageId||null,sent_at:new Date().toISOString(),error_message:null}).eq("id",logId);
    if(kind==="agreement")await admin.from("service_agreements").update({email_sent_at:new Date().toISOString(),email_last_error:null}).eq("id",doc.id);
    else await admin.from("invoices").update({email_sent_at:new Date().toISOString(),email_last_error:null}).eq("id",doc.id);
    return reply({ok:true,recipient,owner_copy:ownerCopy,message_id:info.messageId||null,attachment:docNo+".pdf",document_url:signed.signedUrl});
  }catch(error){
    const message=error instanceof Error?error.message.slice(0,1000):"SMTP delivery failed";
    if(documentLease){await admin.rpc("finish_email_dispatch",{p_idempotency_key:idempotencyKey,p_lease_token:documentLease,p_state:"uncertain",p_error:message});await admin.from("email_delivery_logs").update({status:"failed",error_message:"Document delivery outcome uncertain; reconciliation required before retry. "+message}).eq("id",logId);}
    else await admin.from("email_delivery_logs").update({status:"failed",error_message:message}).eq("id",logId);
    if(kind==="agreement")await admin.from("service_agreements").update({email_last_error:message}).eq("id",doc.id);
    else await admin.from("invoices").update({email_last_error:message}).eq("id",doc.id);
    return reply({error:message,log_id:logId},502);
  }finally{try{transporter?.close();}catch{}}
});
