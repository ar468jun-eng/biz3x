import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Content-Type":"text/html; charset=utf-8"};
const page=(title:string,body:string,status=200)=>new Response("<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'><title>"+title+"</title></head><body style='font:16px Arial,sans-serif;max-width:620px;margin:12vh auto;padding:24px;color:#20251f'><h1>"+title+"</h1><p>"+body+"</p></body></html>",{status,headers});
const sha256=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)))).map(b=>b.toString(16).padStart(2,"0")).join("");
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers});
 if(req.method!=="GET"&&req.method!=="POST")return page("Request not supported","Use the unsubscribe link in your email.",405);
 const url=new URL(req.url);
 let token=url.searchParams.get("token");
 if(req.method==="POST"&&!token){
   const raw=await req.text();
   const contentType=req.headers.get("content-type")||"";
   if(contentType.includes("application/x-www-form-urlencoded")) token=new URLSearchParams(raw).get("token");
 }
 if(!token||!/^[a-f0-9]{64}$/i.test(token))return page("Invalid unsubscribe link","This link is invalid or incomplete.",400);
 if(req.method==="GET"){
   return new Response("<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'><title>Confirm unsubscribe</title></head><body style='font:16px Arial,sans-serif;max-width:620px;margin:12vh auto;padding:24px;color:#20251f'><h1>Confirm unsubscribe</h1><p>Click below to stop marketing emails from Biz3X. Opening this link alone will not change your subscription.</p><form method='POST'><input type='hidden' name='token' value='"+token+"'><button style='padding:12px 20px;background:#20251f;color:white;border:0;border-radius:6px'>Unsubscribe</button></form></body></html>",{status:200,headers});
 }
 const supabaseUrl=Deno.env.get("SUPABASE_URL"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!supabaseUrl||!serviceKey)return page("Temporarily unavailable","Please try again later.",503);
 const admin=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false}});
 const hash=await sha256(token);
 const {data:record,error}=await admin.from("email_unsubscribe_tokens").select("token_hash,email,used_at").eq("token_hash",hash).maybeSingle();
 if(error||!record)return page("Link unavailable","This unsubscribe link is invalid or has expired.",404);
 if(!record.used_at){
   const {error:upsertError}=await admin.from("email_suppressions").upsert({email:record.email,reason:"unsubscribe",source:"email_link"},{onConflict:"email"});
   if(upsertError)return page("Temporarily unavailable","We could not process your request. Please try again later.",503);
   await admin.from("email_unsubscribe_tokens").update({used_at:new Date().toISOString()}).eq("token_hash",hash).is("used_at",null);
 }
 return page("You’re unsubscribed",record.email+" has been added to the Biz3X marketing suppression list. We will not send further marketing emails to this address.");
});