import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.10.1";
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";

const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const validEmail=(v:unknown):v is string=>typeof v==="string"&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const safe=(v:unknown)=>String(v??"—").replace(/[^\x20-\x7E]/g," ");
const date=(v:unknown)=>v?new Date(String(v).slice(0,10)+"T00:00:00").toLocaleDateString("en-US"):"—";
const money=(v:unknown,c:string)=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c||"USD"}).format(Number(v||0));}catch{return (c||"USD")+" "+Number(v||0).toFixed(2);}};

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
    draw(doc.invoice_number,12,true);
    draw("Invoice date: "+date(doc.issued_at));draw("Due date: "+date(doc.due_at));
    if(doc.billing_period_start||doc.billing_period_end)draw("Billing period: "+date(doc.billing_period_start)+" – "+date(doc.billing_period_end));
    draw("BILL FROM",11,true);
    const from=doc.bill_from_snapshot||{};
    draw(from.legal_name||from.display_name||"Biz3X",10,true);
    if(from.address_line1)draw(from.address_line1);
    if(from.address_line2)draw(from.address_line2);
    draw([from.city,from.state_region,from.postal_code].filter(Boolean).join(", "));
    draw(from.country);if(from.email)draw("Email: "+from.email);if(from.phone)draw("Phone: "+from.phone);
    if(from.website)draw("Website: "+from.website);
    if(from.tax_registration_number)draw("Tax registration number: "+from.tax_registration_number);
    if(from.company_registration_number)draw("Company registration number: "+from.company_registration_number);
    y-=5;draw("BILL TO",11,true);
    draw(doc.bill_to_legal_name||client.business_name||client.full_name||"Client",10,true);
    if(doc.bill_to_attention_to)draw("Attn: "+doc.bill_to_attention_to);
    if(doc.bill_to_address_line1)draw(doc.bill_to_address_line1);
    if(doc.bill_to_address_line2)draw(doc.bill_to_address_line2);
    draw([doc.bill_to_city,doc.bill_to_state_region,doc.bill_to_postal_code].filter(Boolean).join(", "));
    draw(doc.bill_to_country);
    if(doc.bill_to_email||client.email)draw("Email: "+(doc.bill_to_email||client.email));
    if(doc.bill_to_phone)draw("Phone: "+doc.bill_to_phone);
    if(doc.bill_to_tax_registration_number)draw("Tax registration number: "+doc.bill_to_tax_registration_number);
    if(doc.business_id||client.business_id)draw("Business ID: "+(doc.business_id||client.business_id));
    if(doc.rfq_number)draw("RFQ reference: "+doc.rfq_number);
    y-=5;draw("DESCRIPTION",11,true);draw(doc.description,10,true);
    draw("AMOUNT DUE: "+money(doc.amount,doc.currency),14,true);
    draw("Invoice status: "+doc.status);
    if(agreement)draw("Service agreement: "+agreement.agreement_number+" ("+agreement.duration_months+" months)");
    draw("Payment method: "+(doc.payment_method||"As agreed"));
    draw("Payment instructions: "+(doc.wise_payment_instructions||agreement?.payment_instructions||"Open your secure client dashboard to submit payment details."));
    draw("Please submit your payment reference and proof of payment in the Biz3X client dashboard. Payments are verified manually.");
    draw("TERMS & CONDITIONS",11,true);
    for(const term of String(doc.terms_text||"").split(/\\r?\\n/)){if(term.trim())draw(term);}
    draw("Acceptance: The client must check the Terms & Conditions acceptance box in the client dashboard before submitting payment confirmation.");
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
  if(body.action==="test"||body.action==="send"){
    const [{data:settings},{data:smtpPassword}]=await Promise.all([
      admin.from("email_settings").select("smtp_host,smtp_port,smtp_secure,smtp_username,from_email,from_name,reply_to,is_enabled,signature,smtp_secret_id").eq("user_id",user.id).maybeSingle(),
      admin.rpc("get_biz3x_smtp_secret",{target_user_id:user.id})
    ]);
    if(!settings||!settings.is_enabled||!settings.smtp_secret_id||typeof smtpPassword!=="string"||!smtpPassword)return reply({error:"Configure and enable your SMTP account in Email Centre before sending email."},409);
    const recipient=body.action==="test"?user.email:body.to;
    const subject=body.action==="test"?"Biz3X SMTP connection test":body.subject;
    const message=body.action==="test"?"Your Biz3X admin email account is configured correctly. This is a test message.":body.message;
    const emailType=body.action==="test"?"smtp_test":(typeof body.email_type==="string"?body.email_type.slice(0,60):"manual");
    if(!validEmail(recipient))return reply({error:"Enter a valid recipient email address."},400);
    if(typeof subject!=="string"||!subject.trim()||subject.length>180)return reply({error:"Subject is required and must be under 180 characters."},400);
    if(typeof message!=="string"||!message.trim()||message.length>20000)return reply({error:"Message is required and must be under 20,000 characters."},400);
    const key=typeof body.idempotency_key==="string"?body.idempotency_key.slice(0,120):crypto.randomUUID();
    const {data:existing}=await admin.from("email_delivery_logs").select("id,status,provider_message_id").eq("idempotency_key",key).maybeSingle();
    if(existing?.status==="sent")return reply({ok:true,duplicate:true,message_id:existing.provider_message_id});
    const payload={recipient_email:recipient,subject:subject.trim(),body_text:String(message).trim(),email_type:emailType,status:"queued",sent_by:user.id,sender_user_id:user.id,sender_email:settings.from_email,reply_to:settings.reply_to||settings.from_email,attempt_count:1,idempotency_key:key,error_message:null};
    let logId=existing?.id||null;
    if(logId){await admin.from("email_delivery_logs").update(payload).eq("id",logId);}
    else{const {data:row,error}=await admin.from("email_delivery_logs").insert(payload).select("id").single();if(error)return reply({error:"Could not create email delivery log."},500);logId=row.id;}
    let transporter:any=null;
    try{
      transporter=nodemailer.createTransport({host:settings.smtp_host,port:Number(settings.smtp_port),secure:Boolean(settings.smtp_secure),requireTLS:!settings.smtp_secure&&Number(settings.smtp_port)===587,auth:{user:settings.smtp_username,pass:smtpPassword},connectionTimeout:15000,greetingTimeout:10000,socketTimeout:20000});
      await transporter.verify();
      const signature=typeof settings.signature==="string"&&settings.signature.trim()?"\\n\\n"+settings.signature.trim():"";
      const textBody=String(message).trim()+signature;
      const html=`<div style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.6">${String(message).trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</div><hr><small>Biz3X · Business Growth. Simplified.</small>`;
      const info=await transporter.sendMail({from:{name:settings.from_name||"Biz3X",address:settings.from_email},to:recipient,replyTo:settings.reply_to||settings.from_email,subject:subject.trim(),text:textBody,html});
      await admin.from("email_delivery_logs").update({status:"sent",provider_message_id:info.messageId||null,sent_at:new Date().toISOString(),error_message:null}).eq("id",logId);
      return reply({ok:true,message_id:info.messageId||null,recipient});
    }catch(error){
      const detail=error instanceof Error?error.message.slice(0,1000):"SMTP delivery failed";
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
  try{
    transporter=nodemailer.createTransport({host:settings.smtp_host,port:Number(settings.smtp_port),secure:Boolean(settings.smtp_secure),requireTLS:!settings.smtp_secure&&Number(settings.smtp_port)===587,auth:{user:settings.smtp_username,pass:smtpPassword},connectionTimeout:15000,greetingTimeout:10000,socketTimeout:20000});
    await transporter.verify();
    const signature=typeof settings.signature==="string"&&settings.signature.trim()?"\n\n"+settings.signature.trim():"";
    const html="<div style=\"font-family:Arial,sans-serif;line-height:1.65;color:#17312c\">"+textBody.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>")+signature.replace(/\n/g,"<br>")+"</div><p><a href=\""+signed.signedUrl+"\">Open secure PDF copy</a></p><p><a href=\""+dashboardUrl+"\">Open Biz3X client dashboard</a></p><hr><small>Biz3X · Business Growth. Simplified.</small>";
    const info=await transporter.sendMail({from:{name:settings.from_name||"Biz3X",address:settings.from_email},to:recipient,cc:ownerCopy&&ownerCopy.toLowerCase()!==recipient.toLowerCase()?ownerCopy:undefined,replyTo:settings.reply_to||settings.from_email,subject,text:textBody+signature,html,attachments:[{filename:docNo+".pdf",content:pdf,contentType:"application/pdf"}]});
    await admin.from("email_delivery_logs").update({status:"sent",provider_message_id:info.messageId||null,sent_at:new Date().toISOString(),error_message:null}).eq("id",logId);
    if(kind==="agreement")await admin.from("service_agreements").update({email_sent_at:new Date().toISOString(),email_last_error:null}).eq("id",doc.id);
    else await admin.from("invoices").update({email_sent_at:new Date().toISOString(),email_last_error:null}).eq("id",doc.id);
    return reply({ok:true,recipient,owner_copy:ownerCopy,message_id:info.messageId||null,attachment:docNo+".pdf",document_url:signed.signedUrl});
  }catch(error){
    const message=error instanceof Error?error.message.slice(0,1000):"SMTP delivery failed";
    await admin.from("email_delivery_logs").update({status:"failed",error_message:message}).eq("id",logId);
    if(kind==="agreement")await admin.from("service_agreements").update({email_last_error:message}).eq("id",doc.id);
    else await admin.from("invoices").update({email_last_error:message}).eq("id",doc.id);
    return reply({error:message,log_id:logId},502);
  }finally{try{transporter?.close();}catch{}}
});
