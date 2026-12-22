import React, { useState } from "react";
import { ArrowRight, ShieldCheck, LoaderCircle } from "lucide-react";

const CHECKOUT_API = "https://biz3x-checkout.ar468jun.workers.dev";

export default function BusinessLaunchCheckoutPage() {
  const params = new URLSearchParams(window.location.search);
  const registrationId = params.get("registrationId") || "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function continueToPayPal() {
    if (busy) return;
    if (!registrationId) {
      setError("Your registration reference is missing. Please return to the Business Launch page and submit your details again.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(CHECKOUT_API + "/api/create-subscription", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ service: "founder25", registrationId })
      });
      const data = await response.json();
      if (!response.ok || !data.approvalUrl) {
        throw new Error(data.error || "Secure checkout could not be started. Your registration is saved; contact Biz3X with your reference.");
      }
      window.location.assign(data.approvalUrl);
    } catch (err) {
      setError(err.message || "We could not connect to secure checkout. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"28px 16px",background:"radial-gradient(ellipse at 12% 8%,rgba(44,214,204,.2),transparent 36%),radial-gradient(ellipse at 88% 85%,rgba(245,130,31,.12),transparent 34%),#080f20",color:"#f4f7f8"}}>
      <section style={{width:"100%",maxWidth:600,padding:"clamp(24px,5vw,44px)",border:"1px solid rgba(119,210,225,.22)",borderRadius:22,background:"linear-gradient(155deg,rgba(20,39,64,.98),rgba(13,25,45,.98))",boxShadow:"0 28px 90px rgba(0,0,0,.42)"}}>
        <a href="https://biz3xglobal.com" aria-label="Biz3X home" style={{display:"inline-flex",marginBottom:30,color:"#fff",fontSize:25,fontWeight:900,letterSpacing:".04em",textDecoration:"none"}}>BIZ<span style={{color:"#f5a623"}}>3</span>X</a>
        <p style={{color:"#55e2d2",fontSize:12,fontWeight:800,letterSpacing:".18em",margin:"0 0 12px"}}>BIZ3X SECURE CHECKOUT</p>
        <h1 style={{fontSize:"clamp(30px,6vw,44px)",lineHeight:1.1,letterSpacing:"-.04em",margin:"0 0 14px"}}>Your business launch is one step away.</h1>
        <p style={{color:"#c6d5e8",lineHeight:1.7}}>Your registration has been saved. Continue to PayPal to review and authorize the Business Launch offer. PayPal will show the final billing terms before you approve.</p>
        <div style={{padding:18,borderRadius:14,background:"rgba(255,255,255,.045)",border:"1px solid rgba(255,255,255,.12)",margin:"22px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><strong>Business Launch offer</strong><strong style={{fontSize:22}}>$99 setup</strong></div>
          <p style={{color:"#c6d5e8",fontSize:14,lineHeight:1.6,margin:"8px 0 0"}}>Then $49/month for required website hosting. Confirm the amount, billing frequency and any trial terms on PayPal before approving.</p>
        </div>
        {registrationId ? <p style={{color:"#a9bad1",fontSize:12,overflowWrap:"anywhere"}}>Registration reference: {registrationId}</p> : <p role="alert" style={{color:"#ffb7ae"}}>Registration reference missing. Please return to the Business Launch page.</p>}
        <button type="button" onClick={continueToPayPal} disabled={busy || !registrationId} style={{width:"100%",minHeight:56,border:0,borderRadius:12,background:"linear-gradient(105deg,#ffb21a,#ffc94d)",color:"#101827",fontSize:16,fontWeight:800,cursor:busy?"wait":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          {busy ? <><LoaderCircle size={18}/> Connecting securely…</> : <>Continue to PayPal <ArrowRight size={18}/></>}
        </button>
        {error && <p role="alert" style={{color:"#ffb7ae",lineHeight:1.6,marginTop:16}}>{error}</p>}
        <p style={{display:"flex",alignItems:"center",gap:8,color:"#a9bad1",fontSize:12,lineHeight:1.6,marginTop:22}}><ShieldCheck size={17}/> Payment is handled by PayPal. Biz3X activates the registration only after server-side verification.</p>
        <a href="https://biz3xglobal.com/business-launch" style={{display:"inline-block",marginTop:14,color:"#63e4d4",fontWeight:700,textDecoration:"none"}}>← Return to Business Launch</a>
      </section>
    </main>
  );
}
