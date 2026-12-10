import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import "./auth.css";

export default function AuthModal({ mode = "login", onClose }) {
  const [view, setView] = useState(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setMessage("Authentication is not configured. Please try again shortly.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (view === "register") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), business_name: businessName.trim() },
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        setMessage("Registration received. Check your email to confirm your account before signing in.");
        setView("login");
      } else if (view === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin
        });
        if (error) throw error;
        setMessage("If an account exists for that email, a password-reset link has been sent.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) throw error;
        const { data: userData } = await supabase.auth.getUser();
        const { data: profile, error: profileError } = await supabase
          .from("profiles").select("role,account_status,full_name").eq("id", userData.user.id).single();
        if (profileError) throw new Error("Your profile is not ready yet. Please contact Biz3X support.");
        if (profile.account_status !== "active") {
          await supabase.auth.signOut();
          throw new Error("This account is not active. Please contact Biz3X support.");
        }
        setMessage("Signed in successfully. Your secure client workspace is being prepared.");
        // The authenticated portal will be added in the next phase.
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (!supabase) return setMessage("Authentication is not configured yet.");
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin }
    });
    if (error) {
      setMessage(error.message);
      setBusy(false);
    }
  };

  return (
    <div className="biz-auth-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="biz-auth-card" role="dialog" aria-modal="true" aria-labelledby="biz-auth-title">
        <button className="biz-auth-close" onClick={onClose} aria-label="Close">×</button>
        <div className="biz-auth-brand">Biz<span>3X</span></div>
        <p className="biz-auth-kicker">YOUR BUSINESS. YOUR WORKSPACE.</p>
        <h2 id="biz-auth-title">{view === "register" ? "Create your client account" : view === "forgot" ? "Reset your password" : "Welcome back"}</h2>
        <p className="biz-auth-sub">{view === "register" ? "Register to manage enquiries, proposals and services." : view === "forgot" ? "We'll email you a secure password-reset link." : "Sign in to access your Biz3X client workspace."}</p>
        <form onSubmit={run} className="biz-auth-form">
          {view === "register" && <>
            <label>Full name<input required autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)} /></label>
            <label>Business name<input autoComplete="organization" value={businessName} onChange={e=>setBusinessName(e.target.value)} /></label>
          </>}
          <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} /></label>
          {view !== "forgot" && <label>Password<input required type="password" minLength="8" autoComplete={view === "register" ? "new-password" : "current-password"} value={password} onChange={e=>setPassword(e.target.value)} /></label>}
          <button className="biz-auth-submit" disabled={busy}>{busy ? "Please wait…" : view === "register" ? "Create client account" : view === "forgot" ? "Send reset link" : "Sign in"}</button>
        </form>
        {view !== "forgot" && <button className="biz-auth-google" onClick={google} disabled={busy}>Continue with Google</button>}
        {message && <p className="biz-auth-message" role="status">{message}</p>}
        <div className="biz-auth-links">
          {view === "login" && <><button onClick={()=>setView("forgot")}>Forgot password?</button><span>New to Biz3X?</span><button onClick={()=>setView("register")}>Create account</button></>}
          {view === "register" && <><span>Already registered?</span><button onClick={()=>setView("login")}>Sign in</button></>}
          {view === "forgot" && <button onClick={()=>setView("login")}>Back to sign in</button>}
        </div>
        <p className="biz-auth-note">Public registration is for clients only. Staff accounts are created by Biz3X management.</p>
      </section>
    </div>
  );
}
