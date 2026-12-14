import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Mail, RefreshCw, Send, Settings2, History, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
import "./email-template-preview.css";
import EmailTemplatePreview from "./EmailTemplatePreview";
import "./email-center.css";

const errorText = e => e?.message || "Something went wrong. Please try again.";
const templateKeys = html => Array.from(new Set((String(html || "").match(/{{[^}]+}}/g) || []).map(token => token.replace(/[{}]/g, "").trim())));
const templates = {
  manual: ["", ""],
  welcome: ["Welcome to Biz3X", "Hello {{client_name}},\n\nWelcome to Biz3X. We're glad to have you with us.\n\nIf you need assistance, simply reply to this email."],
  invoice: ["Your Biz3X invoice is ready", "Hello {{client_name}},\n\nYour invoice {{invoice_number}} is ready. Amount: {{invoice_amount}}. Due date: {{due_date}}.\n\nPlease refer to the invoice and payment instructions shared with you."],
  payment: ["Payment update from Biz3X", "Hello {{client_name}},\n\nThis is an update regarding your payment for invoice {{invoice_number}}."],
  reminder: ["Reminder: Biz3X invoice due", "Hello {{client_name}},\n\nThis is a friendly reminder that invoice {{invoice_number}} for {{invoice_amount}} is due on {{due_date}}."],
  proposal: ["Your Biz3X proposal", "Hello {{client_name}},\n\nPlease find the proposal details below. Let us know if you have any questions."],
  enquiry: ["Thank you for contacting Biz3X", "Hello {{client_name}},\n\nThank you for your enquiry. Our team will review your requirements and get back to you."],
  support: ["Biz3X support response", "Hello {{client_name}},\n\nThank you for contacting Biz3X Support.\n\n"]
};

export default function EmailCenter({ user, profile }) {
  const [section, setSection] = useState("settings");
  const [providerAccounts, setProviderAccounts] = useState([]);
  const [providerLoadError, setProviderLoadError] = useState("");
  const [providerSaving, setProviderSaving] = useState(false);
  const [credentialTarget, setCredentialTarget] = useState("");
  const [credentialJson, setCredentialJson] = useState("");
  const [providerActionBusy, setProviderActionBusy] = useState(false);
  const [providerForm, setProviderForm] = useState({provider_key:"google_smtp",account_key:"",display_name:"",sender_email:"",reply_to:"",priority:100,daily_quota:"",monthly_quota:"",safety_buffer_percent:10,allowed_categories:["transactional"]});
  const [settings, setSettings] = useState({
    smtp_host: "smtp.gmail.com", smtp_port: 465, smtp_secure: true,
    smtp_username: user?.email || "", from_email: user?.email || "",
    from_name: profile?.full_name || "Biz3X", reply_to: user?.email || "",
    is_enabled: false, signature: "", has_password: false
  });
  const [password, setPassword] = useState("");
  const [logs, setLogs] = useState([]);
  const [to, setTo] = useState("");
  const [emailType, setEmailType] = useState("manual");
  const [providerAccountId, setProviderAccountId] = useState("");
  const [selectedHtmlTemplate, setSelectedHtmlTemplate] = useState(null);
  const [dbEmailTemplates, setDbEmailTemplates] = useState([]);
  const [templateVersions, setTemplateVersions] = useState([]);
  const [draftTemplate, setDraftTemplate] = useState({template_key:"",display_name:"",subject:"",html_content:"",text_content:"",source_reference:"",allowed_merge_fields:"",required_merge_fields:""});
  const [templateBusy, setTemplateBusy] = useState(false);
  const [marketingVersionId, setMarketingVersionId] = useState("");
  const [templateVariables, setTemplateVariables] = useState({});
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const missingTemplateVariables = selectedHtmlTemplate ? templateKeys(selectedHtmlTemplate.html).some(key => !String(templateVariables[key] || "").trim()) : false;
  const chosenMarketingVersion = templateVersions.find(v => v.id === marketingVersionId) || null;

  const loadSettings = useCallback(async () => {
    const { data, error: e } = await supabase.rpc("get_my_biz3x_email_settings");
    if (e) throw e;
    if (data?.length) setSettings(v => ({ ...v, ...data[0] }));
  }, []);

  const loadProviders = useCallback(async () => {
    const { data, error: e } = await supabase.from("email_provider_accounts")
      .select("id,provider_key,account_key,display_name,sender_email,reply_to,is_enabled,priority,allowed_categories,last_health_status,last_health_check_at,daily_quota,monthly_quota,safety_buffer_percent")
      .order("priority", { ascending: true });
    if (e) { setProviderLoadError(e.message); setProviderAccounts([]); return; }
    setProviderLoadError(""); setProviderAccounts(data || []);
  }, []);

  const saveProvider = async () => {
    setProviderSaving(true); setProviderLoadError(""); setNotice("");
    try {
      const row={...providerForm,account_key:providerForm.account_key.trim(),display_name:providerForm.display_name.trim(),sender_email:providerForm.sender_email.trim().toLowerCase(),reply_to:providerForm.reply_to.trim()||null,priority:Number(providerForm.priority),daily_quota:providerForm.daily_quota===""?null:Number(providerForm.daily_quota),monthly_quota:providerForm.monthly_quota===""?null:Number(providerForm.monthly_quota),safety_buffer_percent:Number(providerForm.safety_buffer_percent),is_enabled:false,provider_config:{}};
      if(!row.account_key||!row.display_name||!row.sender_email) throw new Error("Account key, display name and valid sender email are required.");
      if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(row.sender_email)) throw new Error("Enter a valid sender email address.");
      const {error:e}=await supabase.from("email_provider_accounts").insert(row);
      if(e) throw e;
      setProviderForm({provider_key:"google_smtp",account_key:"",display_name:"",sender_email:"",reply_to:"",priority:100,daily_quota:"",monthly_quota:"",safety_buffer_percent:10,allowed_categories:["transactional"]});
      setNotice("Provider account registered in disabled state. Add and verify its server-side credential before enabling sending.");
      await loadProviders();
    } catch(e) { setProviderLoadError(errorText(e)); }
    finally { setProviderSaving(false); }
  };

  const saveProviderCredentials = async () => {
    setProviderActionBusy(true); setProviderLoadError(""); setNotice("");
    try {
      const credentials=JSON.parse(credentialJson);
      const {data,error:e}=await supabase.functions.invoke("biz3x-email",{body:{action:"save_provider_credentials",provider_account_id:credentialTarget,credentials}});
      if(e) throw e;
      if(data?.error) throw new Error(data.error);
      setCredentialJson(""); setCredentialTarget("");
      setNotice("Credential saved in Supabase Vault. The account remains disabled until its connection test passes.");
      await loadProviders();
    } catch(e) { setProviderLoadError(errorText(e)); }
    finally { setProviderActionBusy(false); }
  };

  const testProviderConnection = async id => {
    setProviderActionBusy(true); setProviderLoadError(""); setNotice("");
    try {
      const {data,error:e}=await supabase.functions.invoke("biz3x-email",{body:{action:"test_provider_connection",provider_account_id:id}});
      if(e) throw e;
      if(data?.error) throw new Error(data.error);
      setNotice(data?.message || "Connection verified.");
      await loadProviders();
    } catch(e) { setProviderLoadError(errorText(e)); await loadProviders(); }
    finally { setProviderActionBusy(false); }
  };

  const setProviderEnabled = async (account, enabled) => {
    if(enabled && account.last_health_status!=="healthy") { setProviderLoadError("Run a successful connection test before enabling this provider."); return; }
    setProviderActionBusy(true); setProviderLoadError(""); setNotice("");
    try {
      const {error:e}=await supabase.from("email_provider_accounts").update({is_enabled:enabled}).eq("id",account.id);
      if(e) throw e;
      setNotice(enabled?"Provider enabled. It is now eligible only for its configured categories and operational quotas.":"Provider disabled.");
      await loadProviders();
    } catch(e) { setProviderLoadError(errorText(e)); }
    finally { setProviderActionBusy(false); }
  };

  const loadDbTemplates = useCallback(async () => {
    const [{data:templatesData,error:templatesError},{data:versionsData,error:versionsError}] = await Promise.all([
      supabase.from("email_templates").select("id,template_key,display_name,category,current_version,is_active,is_locked,pinned_version_id,source_reference,locked_at").order("display_name"),
      supabase.from("email_template_versions").select("id,template_id,version,subject,html_content,text_content,content_sha256,approval_status,approved_by,approved_at,created_at,allowed_merge_fields,required_merge_fields").order("created_at",{ascending:false})
    ]);
    if(templatesError) throw templatesError; if(versionsError) throw versionsError;
    setDbEmailTemplates(templatesData||[]); setTemplateVersions(versionsData||[]);
  }, []);

  const createTemplateDraft = async () => {
    setTemplateBusy(true); setError(""); setNotice("");
    try {
      const key=draftTemplate.template_key.trim().toLowerCase().replace(/[^a-z0-9_-]/g,"-");
      const name=draftTemplate.display_name.trim(),subjectValue=draftTemplate.subject.trim(),html=draftTemplate.html_content,textValue=draftTemplate.text_content;
      if(!key||!name||!subjectValue||!html.trim()||!textValue.trim()) throw new Error("Template key, name, subject, HTML and plain-text alternative are required.");
      const allowed=draftTemplate.allowed_merge_fields.split(",").map(v=>v.trim()).filter(Boolean);
      const required=draftTemplate.required_merge_fields.split(",").map(v=>v.trim()).filter(Boolean);
      if(required.some(v=>!allowed.includes(v))) throw new Error("Every required merge field must also appear in the allowed list.");
      const {data:existing,error:lookupError}=await supabase.from("email_templates").select("id,current_version").eq("template_key",key).maybeSingle();
      if(lookupError) throw lookupError;
      let templateId=existing?.id,versionNumber=Number(existing?.current_version||0)+1;
      if(existing){const prior=templateVersions.filter(v=>v.template_id===templateId).map(v=>Number(v.version||0));versionNumber=Math.max(versionNumber-1,...prior)+1;}
      if(!templateId){
        const {data:created,error:createError}=await supabase.from("email_templates").insert({template_key:key,display_name:name,category:"marketing",current_version:1,is_active:false,is_locked:false,source_reference:draftTemplate.source_reference.trim()||null}).select("id").single();
        if(createError) throw createError; templateId=created.id; versionNumber=1;
      }
      const digestInput=subjectValue+"\n"+html+"\n"+textValue;
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(digestInput)))).map(b=>b.toString(16).padStart(2,"0")).join("");
      const {error:versionError}=await supabase.from("email_template_versions").insert({template_id:templateId,version:versionNumber,subject:subjectValue,html_content:html,text_content:textValue,content_sha256:digest,approval_status:"draft",allowed_merge_fields:allowed,required_merge_fields:required});
      if(versionError) throw versionError;
      setDraftTemplate({template_key:"",display_name:"",subject:"",html_content:"",text_content:"",source_reference:"",allowed_merge_fields:"",required_merge_fields:""});
      setNotice("Draft template version created. Review its exact preview and hash before owner approval."); await loadDbTemplates();
    } catch(e) { setError(errorText(e)); } finally { setTemplateBusy(false); }
  };

  const approveTemplateVersion = async version => {
    if(profile?.role!=="owner") { setError("Only the active Biz3X owner can approve a production template."); return; }
    if(!window.confirm("Approve and pin this exact immutable template version for marketing dispatch?")) return;
    setTemplateBusy(true); setError(""); setNotice("");
    try {
      const {data,error:e}=await supabase.rpc("approve_and_pin_email_template_version",{p_template_id:version.template_id,p_version_id:version.id,p_expected_sha256:version.content_sha256});
      if(e) throw e; if(!data?.ok) throw new Error("Template approval did not complete.");
      setNotice("Template version approved, hash-verified and pinned."); await loadDbTemplates();
    } catch(e) { setError(errorText(e)); } finally { setTemplateBusy(false); }
  };
  const loadLogs = useCallback(async () => {
    const { data, error: e } = await supabase.from("email_delivery_logs")
      .select("id,recipient_email,subject,email_type,status,error_message,provider_message_id,created_at,sent_at,body_text,related_invoice_id,related_agreement_id")
      .eq("sender_user_id", user.id).order("created_at", { ascending: false }).limit(100);
    if (e) throw e;
    setLogs(data || []);
  }, [user.id]);

  useEffect(() => {
    Promise.all([loadSettings(), loadLogs(), loadProviders(), loadDbTemplates()]).catch(e => setError(errorText(e)));
  }, [loadSettings, loadLogs, loadProviders, loadDbTemplates]);

  const saveSettings = async () => {
    setBusy(true); setError(""); setNotice("");
    try {
      const row = {
        user_id: user.id,
        smtp_host: settings.smtp_host.trim(),
        smtp_port: Number(settings.smtp_port),
        smtp_secure: Boolean(settings.smtp_secure),
        smtp_username: settings.smtp_username.trim(),
        from_email: settings.from_email.trim(),
        from_name: settings.from_name.trim() || "Biz3X",
        reply_to: settings.reply_to.trim() || null,
        signature: settings.signature || null,
        is_enabled: false,
        updated_at: new Date().toISOString()
      };
      const { error: saveError } = await supabase.from("email_settings").upsert(row, { onConflict: "user_id" });
      if (saveError) throw saveError;
      if (password.trim()) {
        const { error: secretError } = await supabase.rpc("set_my_biz3x_smtp_secret", { secret_value: password });
        if (secretError) throw secretError;
        const { error: enableError } = await supabase.from("email_settings").update({ is_enabled: true }).eq("user_id", user.id);
        if (enableError) throw enableError;
        setSettings(v => ({ ...v, has_password: true, is_enabled: true }));
        setPassword("");
      } else if (settings.has_password) {
        const { error: enableError } = await supabase.from("email_settings").update({ is_enabled: true }).eq("user_id", user.id);
        if (enableError) throw enableError;
        setSettings(v => ({ ...v, is_enabled: true }));
      } else {
        setSettings(v => ({ ...v, is_enabled: false }));
      }
      setNotice("Your SMTP settings were saved securely.");
      await loadSettings();
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  };

  const clearPassword = async () => {
    if (!window.confirm("Remove your saved SMTP password and disable email sending?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: e } = await supabase.rpc("clear_my_biz3x_smtp_secret");
      if (e) throw e;
      setSettings(v => ({ ...v, has_password: false, is_enabled: false }));
      setPassword("");
      setNotice("SMTP credential removed. Email sending is disabled until you configure it again.");
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  };

  const send = async (action = "send", retryLog = null) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const payload = retryLog?.email_type === "invoice_document" ? {
        action: "send_document", document_type: "invoice", document_id: retryLog.related_invoice_id
      } : retryLog?.email_type === "service_agreement" ? {
        action: "send_document", document_type: "agreement", document_id: retryLog.related_agreement_id
      } : retryLog ? {
        action: "send", to: retryLog.recipient_email, subject: retryLog.subject,
        message: retryLog.body_text, email_type: retryLog.email_type,
        idempotency_key: crypto.randomUUID()
      } : action === "test" ? { action: "test" } : {
        action: "send", to: to.trim(), subject: subject.trim(), message,
        email_type: emailType, provider_account_id: providerAccountId || null,
        ...(emailType==="marketing" ? {template_id:chosenMarketingVersion?.template_id,template_version_id:chosenMarketingVersion?.id,template_variables:templateVariables} : {html_template_id:selectedHtmlTemplate?.id||null,html_content:selectedHtmlTemplate?.html||null,template_variables:templateVariables}),
        idempotency_key: crypto.randomUUID()
      };
      const { data, error: invokeError } = await supabase.functions.invoke("biz3x-email", { body: payload });
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      setNotice(action === "test" ? "Test email sent to your login email address." : "Email sent successfully.");
      if (!retryLog && action !== "test") { setTo(""); setSubject(""); setMessage(""); setEmailType("manual"); setProviderAccountId(""); }
      await loadLogs();
    } catch (e) { setError(errorText(e)); await loadLogs().catch(() => {}); }
    finally { setBusy(false); }
  };

  const chooseTemplate = value => {
    setMarketingVersionId("");
    setEmailType(value);
    setSubject(templates[value][0]);
    setMessage(templates[value][1]);
  };

  return <div className="biz-email-center">
    <div className="biz-email-intro">
      <div><h2>Email Centre</h2><p>Configure your own sending account, compose client emails and review delivery history.</p></div>
      <span className={settings.is_enabled ? "biz-email-ready" : "biz-email-not-ready"}>{settings.is_enabled ? "SMTP enabled" : "SMTP not configured"}</span>
    </div>
    <div className="biz-email-tabs">
      <button className={section === "settings" ? "active" : ""} onClick={() => setSection("settings")}><Settings2 size={15}/> SMTP settings</button>
      <button className={section === "providers" ? "active" : ""} onClick={() => { setSection("providers"); loadProviders().catch(e => setProviderLoadError(errorText(e))); }}><ShieldCheck size={15}/> Email providers</button>
      <button className={section === "templates" ? "active" : ""} onClick={() => { setSection("templates"); loadDbTemplates().catch(e => setError(errorText(e))); }}><ShieldCheck size={15}/> Templates & approvals</button>
      <button className={section === "compose" ? "active" : ""} onClick={() => setSection("compose")}><Send size={15}/> Compose email</button>
      <button className={section === "logs" ? "active" : ""} onClick={() => { setSection("logs"); loadLogs().catch(e => setError(errorText(e))); }}><History size={15}/> Delivery history</button>
    </div>
    {error && <div className="biz-alert error"><AlertCircle size={17}/>{error}</div>}
    {notice && <div className="biz-alert success"><CheckCircle2 size={17}/>{notice}</div>}

    {section === "settings" && <>
      <div className="biz-panel">
        <div className="biz-panel-heading"><div><h2>Your SMTP account</h2><p>Only your logged-in account can access these settings. Your password is stored in Supabase Vault and is never displayed again.</p></div></div>
        <div className="biz-email-security-note"><ShieldCheck size={18}/><span>Gmail recommendation: use an App Password, not your normal Google password. Port 465 with SSL/TLS is used for the Supabase Edge email service.</span></div>
        <div className="biz-form-grid">
          <label className="biz-field">SMTP provider<select value={settings.smtp_host} onChange={e => setSettings(v => ({...v, smtp_host:e.target.value, smtp_port: e.target.value === "smtp.gmail.com" ? 465 : v.smtp_port, smtp_secure: e.target.value === "smtp.gmail.com" ? true : v.smtp_secure}))}><option value="smtp.gmail.com">Gmail</option><option value="smtp.office365.com">Microsoft 365 / Outlook</option><option value="custom">Custom SMTP</option></select></label>
          <label className="biz-field">SMTP host<input value={settings.smtp_host === "custom" ? "" : settings.smtp_host} onChange={e => setSettings(v => ({...v, smtp_host:e.target.value}))} placeholder="smtp.example.com"/></label>
          <label className="biz-field">SMTP port<input type="number" min="1" max="65535" value={settings.smtp_port} onChange={e => setSettings(v => ({...v, smtp_port:e.target.value}))}/></label>
          <label className="biz-field">Encryption<select value={settings.smtp_secure ? "ssl" : "starttls"} onChange={e => setSettings(v => ({...v, smtp_secure:e.target.value === "ssl", smtp_port:e.target.value === "ssl" ? 465 : 2525}))}><option value="ssl">SSL / TLS (465)</option><option value="starttls">STARTTLS (2525)</option></select></label>
          <label className="biz-field">SMTP username<input autoComplete="username" value={settings.smtp_username} onChange={e => setSettings(v => ({...v, smtp_username:e.target.value}))} placeholder="you@example.com"/></label>
          <label className="biz-field">Sender email<input type="email" value={settings.from_email} onChange={e => setSettings(v => ({...v, from_email:e.target.value}))} placeholder="you@example.com"/></label>
          <label className="biz-field">Sender name<input value={settings.from_name} onChange={e => setSettings(v => ({...v, from_name:e.target.value}))} placeholder="Your name"/></label>
          <label className="biz-field">Reply-To email<input type="email" value={settings.reply_to || ""} onChange={e => setSettings(v => ({...v, reply_to:e.target.value}))} placeholder="you@example.com"/></label>
          <label className="biz-field">SMTP password / App Password<input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder={settings.has_password ? "Saved securely — enter only to replace" : "Enter SMTP password or app password"}/></label>
          <label className="biz-field">Email signature<textarea rows="3" value={settings.signature || ""} onChange={e => setSettings(v => ({...v, signature:e.target.value}))} placeholder={"Regards,\n" + (profile.full_name || "Your name") + "\nBiz3X"}/></label>
        </div>
        <div className="biz-modal-actions"><button className="biz-btn secondary" disabled={busy || !settings.has_password} onClick={clearPassword}>Remove SMTP password</button><button className="biz-btn primary" disabled={busy || !settings.smtp_host || !settings.smtp_username || !settings.from_email || (!password && !settings.has_password)} onClick={saveSettings}>{busy ? "Saving…" : "Save SMTP settings"}</button></div>
      </div>
      <div className="biz-panel biz-email-test"><div><h2>Connection test</h2><p>Send a test message to your signed-in email address to verify the SMTP configuration.</p></div><button className="biz-btn secondary" disabled={busy || !settings.is_enabled} onClick={() => send("test")}><Mail size={15}/> Send test email</button></div>
    </>}

    {section === "providers" && <div className="biz-panel">
      <div className="biz-panel-heading"><div><h2>Provider accounts</h2><p>Registered sending accounts and their routing metadata. Credentials are never displayed here.</p></div><button className="biz-btn secondary" onClick={() => loadProviders().catch(e => setProviderLoadError(errorText(e)))}><RefreshCw size={14}/> Refresh</button></div>
      {providerLoadError && <div className="biz-alert error"><AlertCircle size={17}/>{providerLoadError}. Apply the reviewed provider-registry migration in a non-production environment before using this section.</div>}
      <div className="biz-panel" style={{marginTop:16}}><h3>Register provider account</h3><p>Registration creates a disabled account record only. Configure credentials through the secured server-side credential workflow before enabling an account. Set optional internal daily/monthly ceilings below provider limits; the safety buffer reserves headroom. EmailOctopus is supported for read-only audience/list connectivity only; its API does not send campaigns, so it is never used as a sending route.</p><div className="biz-form-grid"><label className="biz-field">Provider<select value={providerForm.provider_key} onChange={e=>setProviderForm(v=>({...v,provider_key:e.target.value}))}>{["sender","emailoctopus","brevo","zoho_campaigns","mailjet","mailerlite","mailchimp","hubspot","google_smtp","custom_smtp"].map(k=><option key={k} value={k}>{k.replaceAll("_"," ")}</option>)}</select></label><label className="biz-field">Account key<input value={providerForm.account_key} onChange={e=>setProviderForm(v=>({...v,account_key:e.target.value}))} placeholder="e.g. google-primary"/></label><label className="biz-field">Display name<input value={providerForm.display_name} onChange={e=>setProviderForm(v=>({...v,display_name:e.target.value}))} placeholder="Primary Google SMTP"/></label><label className="biz-field">Sender email<input type="email" value={providerForm.sender_email} onChange={e=>setProviderForm(v=>({...v,sender_email:e.target.value}))} placeholder="hello@biz3x.com"/></label><label className="biz-field">Reply-To email<input type="email" value={providerForm.reply_to} onChange={e=>setProviderForm(v=>({...v,reply_to:e.target.value}))} placeholder="support@biz3x.com"/></label><label className="biz-field">Routing priority<input type="number" min="1" max="10000" value={providerForm.priority} onChange={e=>setProviderForm(v=>({...v,priority:e.target.value}))}/></label><label className="biz-field">Daily operational quota<input type="number" min="0" value={providerForm.daily_quota} onChange={e=>setProviderForm(v=>({...v,daily_quota:e.target.value}))} placeholder="No internal ceiling"/></label><label className="biz-field">Monthly operational quota<input type="number" min="0" value={providerForm.monthly_quota} onChange={e=>setProviderForm(v=>({...v,monthly_quota:e.target.value}))} placeholder="No internal ceiling"/></label><label className="biz-field">Safety buffer (%)<input type="number" min="0" max="50" value={providerForm.safety_buffer_percent} onChange={e=>setProviderForm(v=>({...v,safety_buffer_percent:e.target.value}))}/></label><label className="biz-field">Allowed category<select value={providerForm.allowed_categories[0]} onChange={e=>setProviderForm(v=>({...v,allowed_categories:[e.target.value]}))}><option value="transactional">Transactional</option><option value="marketing">Marketing (permission-based only)</option><option value="internal">Internal</option></select></label></div><button className="biz-btn primary" disabled={providerSaving} onClick={saveProvider}>{providerSaving?"Registering…":"Register disabled provider"}</button></div>
      {!!providerAccounts.length && <div className="biz-table-wrap"><table><thead><tr><th>Provider</th><th>Account</th><th>Sender</th><th>Categories</th><th>Priority</th><th>Daily cap</th><th>Monthly cap</th><th>Enabled</th><th>Health</th></tr></thead><tbody>{providerAccounts.map(p => <tr key={p.id}><td><strong>{p.provider_key.replaceAll("_"," ")}</strong></td><td>{p.display_name}<small>{p.account_key}</small></td><td>{p.sender_email}</td><td>{(p.allowed_categories || []).join(", ")}</td><td>{p.priority}</td><td>{p.daily_quota ?? "Provider limit"}</td><td>{p.monthly_quota ?? "Provider limit"}</td><td>{p.is_enabled ? "Enabled" : "Disabled"}</td><td>{p.last_health_status || "Unknown"}</td></tr>)}</tbody></table></div>}
      <div className="biz-panel" style={{marginTop:16}}>
        <h3>Secure credentials & connection test</h3>
        <p>Choose an account and paste its credential fields as JSON. The browser sends them only to the authenticated Edge Function; secrets are written to Vault and never returned. Google SMTP accounts must each be registered separately with a unique account key.</p>
        <div className="biz-form-grid">
          <label className="biz-field">Provider account<select value={credentialTarget} onChange={e=>setCredentialTarget(e.target.value)}><option value="">Choose account…</option>{providerAccounts.map(p=><option key={p.id} value={p.id}>{p.display_name} · {p.provider_key} · {p.account_key}</option>)}</select></label>
          <label className="biz-field">Credential JSON<textarea rows="4" value={credentialJson} onChange={e=>setCredentialJson(e.target.value)} placeholder={'{"api_key":"…"} or SMTP {"host":"smtp.gmail.com","port":"465","secure":"true","username":"…","password":"…"}'} autoComplete="off"/></label>
        </div>
        <button className="biz-btn primary" disabled={providerActionBusy || !credentialTarget || !credentialJson.trim()} onClick={saveProviderCredentials}>{providerActionBusy?"Saving…":"Save credentials securely"}</button>
      </div>
      {!!providerAccounts.length && <div className="biz-table-wrap"><table><thead><tr><th>Provider</th><th>Account</th><th>Sender</th><th>Categories</th><th>Priority</th><th>Daily cap</th><th>Monthly cap</th><th>Enabled</th><th>Health</th><th>Actions</th></tr></thead><tbody>{providerAccounts.map(p => <tr key={p.id}><td><strong>{p.provider_key.replaceAll("_"," ")}</strong></td><td>{p.display_name}<small>{p.account_key}</small></td><td>{p.sender_email}</td><td>{(p.allowed_categories || []).join(", ")}</td><td>{p.priority}</td><td>{p.daily_quota ?? "Provider limit"}</td><td>{p.monthly_quota ?? "Provider limit"}</td><td>{p.is_enabled ? "Enabled" : "Disabled"}</td><td>{p.last_health_status || "Unknown"}</td><td><button className="biz-btn secondary" disabled={providerActionBusy} onClick={()=>testProviderConnection(p.id)}>Test</button> <button className="biz-btn secondary" disabled={providerActionBusy || (!p.is_enabled && p.last_health_status!=="healthy")} onClick={()=>setProviderEnabled(p,!p.is_enabled)}>{p.is_enabled?"Disable":"Enable"}</button></td></tr>)}</tbody></table></div>}
      <p className="biz-email-hint">Accounts without a completed adapter remain visible but cannot send. Do not use permission-based campaign platforms for scraped or non-consented prospects. Provider terms and actual provider limits always override internal quotas.</p>
    </div>}

    {section === "templates" && <div className="biz-panel">
      <div className="biz-panel-heading"><div><h2>Marketing template library</h2><p>Each version is immutable. The active pinned version is the only version accepted by marketing dispatch. The emailed Design 02 source remains preserved separately and is not automatically promoted.</p></div><button className="biz-btn secondary" onClick={() => loadDbTemplates().catch(e => setError(errorText(e)))}><RefreshCw size={14}/> Refresh</button></div>
      <div className="biz-panel" style={{marginTop:12}}><h3>Create a draft version</h3><p>Paste the exact approved artwork and its matching plain-text alternative. Creating a draft does not approve it or enable sending.</p>
        <div className="biz-form-grid">
          <label className="biz-field">Template key<input value={draftTemplate.template_key} onChange={e=>setDraftTemplate(v=>({...v,template_key:e.target.value}))} placeholder="restaurant-design-02-candidate"/></label>
          <label className="biz-field">Display name<input value={draftTemplate.display_name} onChange={e=>setDraftTemplate(v=>({...v,display_name:e.target.value}))} placeholder="Restaurant outreach — Design 02 candidate"/></label>
          <label className="biz-field">Subject<input value={draftTemplate.subject} onChange={e=>setDraftTemplate(v=>({...v,subject:e.target.value}))} placeholder="Exact approved subject"/></label>
          <label className="biz-field">Source reference<input value={draftTemplate.source_reference} onChange={e=>setDraftTemplate(v=>({...v,source_reference:e.target.value}))} placeholder="Source email, document or approval reference"/></label>
          <label className="biz-field" style={{gridColumn:"1 / -1"}}>HTML content<textarea rows="12" value={draftTemplate.html_content} onChange={e=>setDraftTemplate(v=>({...v,html_content:e.target.value}))} placeholder="Paste the exact HTML snapshot"/></label>
          <label className="biz-field" style={{gridColumn:"1 / -1"}}>Plain-text alternative<textarea rows="6" value={draftTemplate.text_content} onChange={e=>setDraftTemplate(v=>({...v,text_content:e.target.value}))} placeholder="Matching plain-text content"/></label>
          <label className="biz-field">Allowed merge fields (comma-separated)<input value={draftTemplate.allowed_merge_fields} onChange={e=>setDraftTemplate(v=>({...v,allowed_merge_fields:e.target.value}))} placeholder="business_name, verified_observation"/></label>
          <label className="biz-field">Required merge fields (comma-separated)<input value={draftTemplate.required_merge_fields} onChange={e=>setDraftTemplate(v=>({...v,required_merge_fields:e.target.value}))} placeholder="business_name, verified_observation"/></label>
        </div><button className="biz-btn primary" disabled={templateBusy} onClick={createTemplateDraft}>{templateBusy?"Saving…":"Create immutable draft version"}</button>
      </div>
      <div className="biz-table-wrap" style={{marginTop:16}}><table><thead><tr><th>Template</th><th>Category</th><th>Current pin</th><th>Version</th><th>Status</th><th>SHA-256</th><th>Action</th></tr></thead><tbody>
        {dbEmailTemplates.flatMap(t => templateVersions.filter(v=>v.template_id===t.id).map(v => <tr key={v.id}><td><strong>{t.display_name}</strong><small>{t.template_key}</small></td><td>{t.category}</td><td>{t.pinned_version_id===v.id?"Pinned": "—"}</td><td>v{v.version}</td><td>{v.approval_status}</td><td><small>{v.content_sha256}</small></td><td>{v.approval_status==="draft" && profile?.role==="owner" ? <button className="biz-btn secondary" disabled={templateBusy} onClick={()=>approveTemplateVersion(v)}>Review & approve</button> : "—"}</td></tr>))}
      </tbody></table>{!templateVersions.length && <p className="biz-empty">No database template versions yet. Create a draft to begin the approval workflow.</p>}</div>
      <div className="biz-panel" style={{marginTop:16}}>
        <h3>Saved-version preview</h3>
        <p>This preview is loaded from the exact HTML and subject stored in the selected immutable database version. Desktop and mobile views are isolated from the Email Centre and never send email.</p>
        <EmailTemplatePreview templates={templateVersions.map(v => ({
          id: v.id,
          name: (dbEmailTemplates.find(t => t.id === v.template_id)?.display_name || "Email template") + " · v" + v.version + " · " + v.approval_status,
          subject: v.subject,
          html: v.html_content
        }))} />
      </div>
      <p className="biz-email-hint">Approval is an explicit owner action. The approval RPC recomputes the SHA-256 hash, checks the declared merge-field contract, records the approver and pins that exact version. It does not modify the original source file.</p>
    </div>}
    {section === "compose" && <div className="biz-panel">
      <div className="biz-panel-heading"><div><h2>Compose & send</h2><p>Emails are routed through the selected provider account or the configured automatic priority route. Provider availability and category restrictions are enforced server-side.</p></div></div>
      <label className="biz-field">Approved marketing template<select value={marketingVersionId} onChange={e=>{const id=e.target.value;setMarketingVersionId(id);const version=templateVersions.find(v=>v.id===id);setSelectedHtmlTemplate(null);setTemplateVariables({});if(version){setEmailType("marketing");setSubject(version.subject);setMessage(version.text_content||"");}}}><option value="">Choose a pinned approved version…</option>{dbEmailTemplates.filter(t=>t.category==="marketing"&&t.is_active&&t.is_locked&&t.pinned_version_id).map(t=>{const v=templateVersions.find(x=>x.id===t.pinned_version_id&&x.approval_status==="approved");return v?<option key={v.id} value={v.id}>{t.display_name} · v{v.version}</option>:null;})}</select></label>
      {chosenMarketingVersion && <p className="biz-email-hint">Pinned version selected. Subject, HTML and plain-text content are loaded server-side from this immutable version and re-hash-verified immediately before dispatch.</p>}
      <label className="biz-field">Sending provider<select value={providerAccountId} onChange={e=>setProviderAccountId(e.target.value)}><option value="">Automatic routing (priority order)</option>{providerAccounts.filter(p=>p.is_enabled && ["sender","brevo","mailjet","mailchimp","google_smtp","custom_smtp"].includes(p.provider_key)).map(p=><option key={p.id} value={p.id}>{p.display_name} · {p.provider_key}</option>)}</select></label><p className="biz-email-hint">Manual selection uses only the chosen account. If it is unavailable or rejects the request, no alternate provider is silently substituted.</p><EmailTemplatePreview onChange={template => { setSelectedHtmlTemplate(template); setTemplateVariables({}); if (template) { setSubject(template.subject || ""); setEmailType(template.id); } }} />
      <p className="biz-email-hint">Built-in templates are preview references. HTML marketing sends are currently blocked until an approved, locked database template version is pinned and hash-verified; this protects the approved Design 02 from client-side changes.</p>
      <div className="biz-form-grid">
        <label className="biz-field">Message template<select value={emailType} onChange={e => chooseTemplate(e.target.value)}>{Object.keys(templates).map(k => <option key={k} value={k}>{k.replaceAll("_"," ").replace(/^./,c=>c.toUpperCase())}</option>)}</select></label>
        <label className="biz-field">Recipient email<input type="email" value={to} onChange={e => setTo(e.target.value)} placeholder="client@example.com"/></label>
        <label className="biz-field">Subject<input readOnly={emailType==="marketing" && !!chosenMarketingVersion} value={subject} onChange={e => setSubject(e.target.value)} placeholder="Email subject"/></label>
        <label className="biz-field">Plain-text alternative<textarea readOnly={emailType==="marketing" && !!chosenMarketingVersion} rows="10" value={message} onChange={e => setMessage(e.target.value)} placeholder="Write the accessible plain-text alternative…"/></label>
      </div>
      {selectedHtmlTemplate && <div className="biz-form-grid"><div className="biz-field" style={{gridColumn:"1 / -1"}}><strong>Personalise selected template</strong><small>Complete every field so no placeholder text is sent.</small></div>{templateKeys(selectedHtmlTemplate.html).map(key => <label className="biz-field" key={key}>{key.replaceAll("_"," ")}<input value={templateVariables[key] || ""} onChange={e => setTemplateVariables(v => ({...v,[key]:e.target.value}))} placeholder={"Enter " + key.replaceAll("_"," ")}/></label>)}</div>}
      <p className="biz-email-hint">Template variables such as {"{{client_name}}"} and {"{{invoice_number}}"} are placeholders for now; replace them with the client's actual details before sending.</p>
      <div className="biz-modal-actions"><button className="biz-btn primary" disabled={busy || !settings.is_enabled || !to.trim() || !subject.trim() || !message.trim() || missingTemplateVariables} onClick={() => send("send")}><Send size={15}/>{busy ? "Sending…" : "Send email"}</button></div>
      {!settings.is_enabled && <p className="biz-empty">Configure and test your SMTP account before sending emails.</p>}
    </div>}

    {section === "logs" && <div className="biz-panel">
      <div className="biz-panel-heading"><div><h2>Your email activity</h2><p>Only emails sent from your own admin account are listed here.</p></div><button className="biz-btn secondary" onClick={() => loadLogs().catch(e => setError(errorText(e)))}><RefreshCw size={14}/> Refresh</button></div>
      <div className="biz-table-wrap"><table><thead><tr><th>Recipient</th><th>Subject</th><th>Category</th><th>Status</th><th>Sent / Created</th><th>Action</th></tr></thead><tbody>
        {logs.map(log => <tr key={log.id}><td>{log.recipient_email}</td><td><strong>{log.subject}</strong>{log.error_message && <small>{log.error_message}</small>}</td><td>{log.email_type}</td><td><span className={"biz-status status-" + log.status}>{log.status}</span></td><td>{log.sent_at ? new Date(log.sent_at).toLocaleString() : new Date(log.created_at).toLocaleString()}</td><td>{log.status === "failed" && log.body_text ? <button className="biz-btn mini secondary" disabled={busy} onClick={() => send("send", log)}>Retry</button> : "—"}</td></tr>)}
      </tbody></table>{!logs.length && <p className="biz-empty">No email activity yet.</p>}</div>
    </div>}
  </div>;
}
