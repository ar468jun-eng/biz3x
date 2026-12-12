import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { validatePasswordReset } from "../lib/validation.js";
import "./auth.css";

export default function AuthModal({ mode = "login", recoveryAuthorized = false, onClose }) {
  const [view, setView] = useState(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [busy, setBusy] = useState(false);
  const [recoveryComplete, setRecoveryComplete] = useState(false);

  useEffect(() => {
    setView(mode);
    setMessage("");
    setMessageType("info");
    setPassword("");
    setConfirmPassword("");
    setRecoveryComplete(false);
  }, [mode]);

  const showError = (text) => {
    setMessage(text);
    setMessageType("error");
  };

  const run = async (event) => {
    event.preventDefault();
    if (!supabase) {
      showError("Authentication is not configured. Please contact Biz3X support.");
      return;
    }

    if (view === "recovery") {
      const validationError = validatePasswordReset(password, confirmPassword);
      if (validationError) {
        showError(validationError);
        return;
      }
    }

    setBusy(true);
    setMessage("");
    setMessageType("info");
    try {
      if (view === "recovery") {
        if (!recoveryAuthorized) throw new Error("This password-reset link has not been verified. Request a new reset link and open the newest email.");
        const { data: { session: recoverySession }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!recoverySession?.user?.id) throw new Error("Your secure recovery session has expired. Request a new password-reset link.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setRecoveryComplete(true);
        setMessage("Your password has been updated. You can now continue to your Biz3X workspace.");
      } else if (view === "register") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), business_name: businessName.trim() },
            emailRedirectTo: `${window.location.origin}/auth/confirm`
          }
        });
        if (error) throw error;
        setMessage("Registration received. Check your inbox for the confirmation email. If you do not see it, check your Spam/Junk folder and Promotions tab before requesting help.");
        setMessageType("success");
        setView("login");
        setPassword("");
      } else if (view === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          // The reset email template appends a one-time token_hash. Keeping this
          // redirect at the site root makes the same link work on another device.
          redirectTo: `${window.location.origin}/`
        });
        if (error) throw error;
        setMessage("If an account exists for that email, a password-reset link has been sent. Please check your inbox, and also your Spam/Junk folder and Promotions tab if it has not arrived.");
        setMessageType("success");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) throw error;

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user?.id) {
          await supabase.auth.signOut();
          throw new Error("We couldn't verify your account. Please try signing in again.");
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role,account_status,full_name")
          .eq("id", userData.user.id)
          .maybeSingle();

        if (profileError || !profile) {
          await supabase.auth.signOut();
          throw new Error("Your profile is not ready yet. Please contact Biz3X support.");
        }
        if (profile.account_status !== "active") {
          await supabase.auth.signOut();
          throw new Error("This account is not active. Please contact Biz3X support.");
        }
        onClose();
      }
    } catch (error) {
      showError(error?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (!supabase) {
      showError("Authentication is not configured. Please contact Biz3X support.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      showError(error?.message || "Google sign-in could not be started.");
      setBusy(false);
    }
  };

  const title = view === "register"
    ? "Create your client account"
    : view === "forgot"
      ? "Reset your password"
      : view === "recovery"
        ? "Choose a new password"
        : "Welcome back";

  const subtitle = view === "register"
    ? "Register to manage enquiries, proposals and services."
    : view === "forgot"
      ? "We'll email you a secure password-reset link. If it does not arrive, check Spam/Junk and Promotions."
      : view === "recovery"
        ? "Choose a strong password you haven't used before."
        : "Sign in to access your Biz3X client workspace.";

  return (
    <div className="biz-auth-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <section className="biz-auth-card" role="dialog" aria-modal="true" aria-labelledby="biz-auth-title">
        <button className="biz-auth-close" type="button" onClick={onClose} aria-label="Close" disabled={busy}>×</button>
        <div className="biz-auth-brand">Biz<span>3X</span></div>
        <p className="biz-auth-kicker">YOUR BUSINESS. YOUR WORKSPACE.</p>
        <h2 id="biz-auth-title">{title}</h2>
        <p className="biz-auth-sub">{subtitle}</p>

        {recoveryComplete ? (
          <div className="biz-auth-complete">
            {message && <p className="biz-auth-message success" role="status">{message}</p>}
            <button className="biz-auth-submit" type="button" onClick={onClose}>Continue to Biz3X</button>
          </div>
        ) : (
          <form onSubmit={run} className="biz-auth-form">
            {view === "register" && <>
              <label>Full name<input required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>
              <label>Business name<input autoComplete="organization" value={businessName} onChange={(event) => setBusinessName(event.target.value)} /></label>
            </>}
            {view !== "recovery" && <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>}
            {view !== "forgot" && <label>{view === "recovery" ? "New password" : "Password"}<input required type="password" minLength="8" autoComplete={view === "register" || view === "recovery" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
            {view === "recovery" && <label>Confirm new password<input required type="password" minLength="8" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>}
            <button className="biz-auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait…" : view === "register" ? "Create client account" : view === "forgot" ? "Send reset link" : view === "recovery" ? "Update password" : "Sign in"}
            </button>
          </form>
        )}

        {view === "login" && !recoveryComplete && <button className="biz-auth-google" type="button" onClick={google} disabled={busy}>Continue with Google</button>}
        {message && !recoveryComplete && <p className={`biz-auth-message ${messageType}`} role={messageType === "error" ? "alert" : "status"}>{message}</p>}
        {!recoveryComplete && <div className="biz-auth-links">
          {view === "login" && <><button type="button" onClick={() => { setView("forgot"); setMessage(""); }}>Forgot password?</button><span>New to Biz3X?</span><button type="button" onClick={() => { setView("register"); setMessage(""); }}>Create account</button></>}
          {view === "register" && <><span>Already registered?</span><button type="button" onClick={() => { setView("login"); setMessage(""); }}>Sign in</button></>}
          {view === "forgot" && <button type="button" onClick={() => { setView("login"); setMessage(""); }}>Back to sign in</button>}
          {view === "recovery" && <span>Use this form only after opening the secure password-reset link.</span>}
        </div>}
        <p className="biz-auth-note">Public registration is for clients only. Staff accounts are created by Biz3X management.</p>
      </section>
    </div>
  );
}
