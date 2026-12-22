import React, { useEffect, useRef, useState } from "react";
import { ShieldCheck, LoaderCircle, CreditCard, ArrowLeft, CheckCircle2 } from "lucide-react";

const CHECKOUT_API = "https://biz3x-checkout.ar468jun.workers.dev";
const SDK_ID = "biz3x-paypal-subscriptions-sdk";

export default function BusinessLaunchCheckoutPage() {
  const params = new URLSearchParams(window.location.search);
  const registrationId = params.get("registrationId") || "";
  const containerRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function prepareCheckout() {
      if (!registrationId) {
        setStatus("missing");
        setError("Checkout needs a saved business registration before payment can begin. Start with the short registration form; we'll bring you back here automatically.");
        return;
      }
      try {
        const response = await fetch(CHECKOUT_API + "/api/subscription-config", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ registrationId })
        });
        const config = await response.json();
        if (!response.ok || !config.clientId || !config.planId || !config.customId) {
          throw new Error(config.error || "Secure checkout could not be initialized.");
        }
        if (cancelled) return;
        setReference(registrationId);
        let script = document.getElementById(SDK_ID);
        if (!script) {
          script = document.createElement("script");
          script.id = SDK_ID;
          script.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(config.clientId) + "&components=buttons&vault=true&intent=subscription&currency=USD&enable-funding=card";
          script.async = true;
          document.body.appendChild(script);
        }
        if (!window.paypal) {
          await new Promise((resolve, reject) => {
            const onLoad = () => resolve();
            const onError = () => reject(new Error("PayPal checkout could not load. Please refresh and try again."));
            script.addEventListener("load", onLoad, { once: true });
            script.addEventListener("error", onError, { once: true });
            if (window.paypal) resolve();
          });
        }
        if (cancelled) return;
        if (!window.paypal || !containerRef.current) throw new Error("PayPal checkout is unavailable in this browser.");
        containerRef.current.innerHTML = "";
        const buttons = window.paypal.Buttons({
          style: { layout: "vertical", shape: "rect", label: "subscribe", height: 48 },
          createSubscription: function(data, actions) {
            return actions.subscription.create({
              plan_id: config.planId,
              custom_id: config.customId,
              application_context: {
                brand_name: "Biz3X",
                user_action: "SUBSCRIBE_NOW"
              }
            });
          },
          onApprove: async function(data) {
            setStatus("verifying");
            setError("");
            try {
              const verifyResponse = await fetch(CHECKOUT_API + "/api/complete-founder-subscription", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ registrationId, subscriptionID: data.subscriptionID })
              });
              const verified = await verifyResponse.json();
              if (!verifyResponse.ok || verified.status !== "ACTIVE") {
                throw new Error(verified.error || "PayPal has not confirmed an active subscription yet. Please contact Biz3X with your registration reference.");
              }
              setStatus("success");
              setMessage("Your subscription is active and your business registration is confirmed. Biz3X will contact you using the details you provided.");
            } catch (err) {
              setStatus("error");
              setError(err.message || "We could not verify the PayPal subscription. Please contact Biz3X before trying again.");
            }
          },
          onCancel: function() {
            setStatus("ready");
            setMessage("Checkout was cancelled. Your registration is saved and no subscription was activated.");
          },
          onError: function(err) {
            setStatus("error");
            setError(err && err.message ? err.message : "PayPal could not complete checkout. Please try again or contact Biz3X.");
          }
        });
        const eligible = await buttons.isEligible();
        if (!eligible) throw new Error("PayPal has no eligible subscription payment option for this browser or account. Please contact Biz3X for an alternative payment method.");
        await buttons.render(containerRef.current);
        if (!cancelled) setStatus("ready");
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setError(err.message || "We could not connect to secure checkout. Please try again.");
        }
      }
    }
    prepareCheckout();
    return () => { cancelled = true; };
  }, [registrationId]);

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"28px 16px",background:"radial-gradient(ellipse at 12% 8%,rgba(44,214,204,.2),transparent 36%),radial-gradient(ellipse at 88% 85%,rgba(245,130,31,.12),transparent 34%),#080f20",color:"#f4f7f8"}}>
      <section style={{width:"100%",maxWidth:620,padding:"clamp(24px,5vw,44px)",border:"1px solid rgba(119,210,225,.22)",borderRadius:22,background:"linear-gradient(155deg,rgba(20,39,64,.98),rgba(13,25,45,.98))",boxShadow:"0 28px 90px rgba(0,0,0,.42)"}}>
        <a href="https://biz3xglobal.com" aria-label="Biz3X home" style={{display:"inline-flex",marginBottom:30,color:"#fff",fontSize:25,fontWeight:900,letterSpacing:".04em",textDecoration:"none"}}>BIZ<span style={{color:"#f5a623"}}>3</span>X</a>
        <p style={{color:"#55e2d2",fontSize:12,fontWeight:800,letterSpacing:".18em",margin:"0 0 12px"}}>BIZ3X SECURE CHECKOUT</p>
        <h1 style={{fontSize:"clamp(30px,6vw,44px)",lineHeight:1.1,letterSpacing:"-.04em",margin:"0 0 14px"}}>Choose how you want to pay.</h1>
        <p style={{color:"#c6d5e8",lineHeight:1.7}}>Your business registration is saved. PayPal will show the payment methods available for your location and transaction, which may include a debit or credit card without a PayPal login.</p>
        <div style={{padding:18,borderRadius:14,background:"rgba(255,255,255,.045)",border:"1px solid rgba(255,255,255,.12)",margin:"22px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><strong>Business Launch offer</strong><strong style={{fontSize:22}}>$99 setup</strong></div>
          <p style={{color:"#c6d5e8",fontSize:14,lineHeight:1.6,margin:"8px 0 0"}}>Then $49/month for required website hosting. Review the full amount, billing frequency and terms in PayPal before approving.</p>
        </div>
        {reference && <p style={{color:"#a9bad1",fontSize:12,overflowWrap:"anywhere"}}>Registration reference: {reference}</p>}
        {status === "loading" && <p style={{display:"flex",alignItems:"center",gap:10,color:"#d5e3f2"}}><LoaderCircle size={18}/> Preparing secure payment options…</p>}
        {status === "verifying" && <p style={{display:"flex",alignItems:"center",gap:10,color:"#d5e3f2"}}><LoaderCircle size={18}/> Verifying your subscription with PayPal…</p>}
        {status === "missing" && <div role="alert" style={{padding:18,borderRadius:14,background:"rgba(245,166,35,.10)",border:"1px solid rgba(245,166,35,.35)"}}><h2 style={{margin:"0 0 10px"}}>One quick step before payment</h2><p style={{color:"#d5e3f2",lineHeight:1.6}}>{error}</p><a href="https://biz3xglobal.com/business-launch#contact" style={{display:"inline-flex",justifyContent:"center",padding:"13px 18px",borderRadius:9,background:"#f5a623",color:"#101827",fontWeight:800,textDecoration:"none"}}>Complete business registration <ArrowLeft size={16} style={{transform:"rotate(180deg)",marginLeft:8}}/></a></div>}
        {status === "success" ? <div role="status" style={{padding:18,borderRadius:14,background:"rgba(34,197,94,.12)",border:"1px solid rgba(34,197,94,.35)"}}><CheckCircle2 size={28} color="#70e0a0"/><h2 style={{margin:"10px 0"}}>Payment confirmed</h2><p style={{color:"#d5e3f2",lineHeight:1.6}}>{message}</p><a href="https://biz3xglobal.com" style={{color:"#63e4d4",fontWeight:700}}>Return to Biz3X</a></div> :
          <div style={{minHeight:52}}>
            <div ref={containerRef} />
            {status === "ready" && <p style={{color:"#b5c6d9",fontSize:12,lineHeight:1.6,marginTop:12}}>If card payment is eligible, PayPal will display a debit/credit card option. Availability is determined by PayPal and may vary by buyer country, account and risk checks.</p>}
          </div>}
        {message && status !== "success" && <p role="status" style={{color:"#f6d28b",lineHeight:1.6,marginTop:12}}>{message}</p>}
        {error && <p role="alert" style={{color:"#ffb7ae",lineHeight:1.6,marginTop:16}}>{error}</p>}
        <p style={{display:"flex",alignItems:"center",gap:8,color:"#a9bad1",fontSize:12,lineHeight:1.6,marginTop:22}}><ShieldCheck size={17}/> PayPal securely processes payment details. Biz3X activates the registration only after server-side subscription verification.</p>
        <a href="https://biz3xglobal.com/business-launch" style={{display:"inline-flex",alignItems:"center",gap:7,marginTop:14,color:"#63e4d4",fontWeight:700,textDecoration:"none"}}><ArrowLeft size={15}/> Return to Business Launch</a>
      </section>
    </main>
  );
}
