import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.10.1";

const SITE_URL = "https://biz3xglobal.com";
const allowedOrigins = new Set([
  "https://biz3xglobal.com",
  "https://www.biz3xglobal.com",
  "https://biz3x.pages.dev",
  "https://ai-visibility.biz3x.pages.dev",
  "http://localhost:5173",
]);
// Cloudflare Pages preview deployments, e.g. https://feature-cta.biz3x.pages.dev
const previewOrigin = /^https:\/\/[a-z0-9-]+\.biz3x\.pages\.dev$/;
const isAllowedOrigin = (origin: string) => allowedOrigins.has(origin) || previewOrigin.test(origin);
const trustedSourceHost = (value: unknown) => {
  try {
    const url = new URL(String(value || ""));
    const host = url.hostname;
    return url.protocol === "https:" && (
      host === "biz3xglobal.com" || host === "www.biz3xglobal.com" || host === "biz3x.pages.dev" || host.endsWith(".biz3x.pages.dev")
    );
  } catch { return false; }
};
const corsHeaders = (origin: string) => ({
  "Access-Control-Allow-Origin": isAllowedOrigin(origin) ? origin : SITE_URL,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
  "Content-Type": "application/json",
});
const json = (body: unknown, status = 200, origin = "") =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
const validEmail = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const escapeHtml = (value: unknown) => String(value ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const clean = (value: unknown, max = 4000) => String(value ?? "").trim().slice(0, max);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (req.method === "OPTIONS") {
    if (origin && !isAllowedOrigin(origin)) return new Response("Forbidden", { status: 403 });
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (!isAllowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403, origin);

  try {
    const { enquiryId } = await req.json();
    if (typeof enquiryId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(enquiryId)) {
      return json({ error: "A valid enquiry reference is required." }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return json({ error: "Email service is not configured." }, 503, origin);
    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const { data: enquiry, error: enquiryError } = await admin.from("enquiries")
      .select("id,contact_name,business_name,email,phone,interested_services,message,request_type,expected_start_date,consultation_or_target_date,estimated_budget,source_url,created_at")
      .eq("id", enquiryId).maybeSingle();
    if (enquiryError || !enquiry) return json({ error: "Enquiry not found." }, 404, origin);
    if (!trustedSourceHost(enquiry.source_url)) {
      return json({ error: "Enquiry source could not be verified." }, 403, origin);
    }
    const createdAt = new Date(enquiry.created_at).getTime();
    if (!Number.isFinite(createdAt) || Date.now() - createdAt > 24 * 60 * 60 * 1000) {
      return json({ error: "This enquiry notification has expired." }, 410, origin);
    }
    if (!validEmail(enquiry.email)) return json({ error: "The enquiry has no valid reply email." }, 422, origin);

    const { data: settings, error: settingsError } = await admin.from("email_settings")
      .select("user_id,smtp_host,smtp_port,smtp_secure,smtp_username,from_email,from_name,reply_to,is_enabled,smtp_secret_id")
      .eq("from_email", "biz3xofficial@gmail.com").eq("is_enabled", true).maybeSingle();
    if (settingsError || !settings || !settings.smtp_secret_id) {
      return json({ error: "The official Biz3X SMTP account is not enabled." }, 503, origin);
    }
    const { data: owner } = await admin.from("profiles").select("id,role,account_status")
      .eq("id", settings.user_id).maybeSingle();
    if (!owner || owner.role !== "owner" || owner.account_status !== "active") {
      return json({ error: "The official email account owner is not active." }, 503, origin);
    }
    const { data: smtpPassword, error: secretError } = await admin.rpc("get_biz3x_smtp_secret", {
      target_user_id: settings.user_id,
    });
    if (secretError || typeof smtpPassword !== "string" || !smtpPassword) {
      return json({ error: "The official SMTP credential is unavailable." }, 503, origin);
    }

    const details = [
      ["Name", enquiry.contact_name],
      ["Business", enquiry.business_name || "Not provided"],
      ["Email", enquiry.email],
      ["Phone", enquiry.phone || "Not provided"],
      ["Service", Array.isArray(enquiry.interested_services) ? enquiry.interested_services.join(", ") : "Not provided"],
      ["Request type", enquiry.request_type || "general"],
      ["Expected start", enquiry.expected_start_date || "Not provided"],
      ["Consultation / target date", enquiry.consultation_or_target_date || "Not provided"],
      ["Estimated budget", enquiry.estimated_budget || "Not provided"],
      ["Message", enquiry.message || "No additional details provided"],
      ["Page", enquiry.source_url || "Not provided"],
      ["Received", enquiry.created_at],
    ];
    const adminText = "A new enquiry has been submitted on the Biz3X website.\n\n" +
      details.map(([label, value]) => label + ": " + clean(value)).join("\n");
    const adminHtml = "<h2>New Biz3X website enquiry</h2><table cellpadding='7' cellspacing='0' border='1' style='border-collapse:collapse;border-color:#ddd'>" +
      details.map(([label, value]) => "<tr><th align='left'>" + escapeHtml(label) + "</th><td>" + escapeHtml(clean(value)) + "</td></tr>").join("") +
      "</table><p><a href='" + SITE_URL + "/'>Open Biz3X website</a></p>";
    const customerText = "Hello " + clean(enquiry.contact_name, 120) + ",\n\nThank you for contacting Biz3X. We have received your enquiry and our team will review your requirements and get back to you.\n\nBiz3X\nbiz3xofficial@gmail.com\n" + SITE_URL + "/";
    const customerHtml = "<p>Hello " + escapeHtml(clean(enquiry.contact_name, 120)) + ",</p><p>Thank you for contacting Biz3X. We have received your enquiry and our team will review your requirements and get back to you.</p><p><strong>Biz3X</strong><br><a href='mailto:biz3xofficial@gmail.com'>biz3xofficial@gmail.com</a><br><a href='" + SITE_URL + "/'>biz3xglobal.com</a></p>";

    // AI visibility self-check leads: the customer gets their score and fixes by email.
    const SELF_CHECK = "AI Visibility Self-Check";
    const isSelfCheck = Array.isArray(enquiry.interested_services) && enquiry.interested_services.includes(SELF_CHECK);
    let customerSubject = "We received your enquiry — Biz3X";
    let adminSubject = "New Biz3X website enquiry — " + clean(enquiry.contact_name, 100);
    let customerBodyText = customerText;
    let customerBodyHtml = customerHtml;
    if (isSelfCheck) {
      const results = clean(enquiry.message, 4000);
      const name = clean(enquiry.contact_name, 120);
      customerSubject = "Your AI visibility self-check results — Biz3X";
      adminSubject = "New AI self-check lead — " + clean(enquiry.contact_name, 100);
      customerBodyText = "Hello " + name + ",\n\nThank you for taking the Biz3X AI visibility self-check. Here are your results:\n\n" + results +
        "\n\nThis self-check scores the foundations AI assistants rely on, based on your answers. It does not measure what any AI assistant says about you.\n\n" +
        "Want to see what ChatGPT, Gemini and Google's AI actually say about your business? Reply to this email for a free AI visibility snapshot, or book a 30-minute call: https://cal.com/biz3xofficial/30min\n\nBiz3X\nbiz3xofficial@gmail.com\n" + SITE_URL + "/services/ai-visibility-geo";
      customerBodyHtml = "<div style='font-family:Arial,sans-serif;color:#0B1D3A;line-height:1.55;max-width:600px'>" +
        "<p>Hello " + escapeHtml(name) + ",</p><p>Thank you for taking the Biz3X AI visibility self-check. Here are your results:</p>" +
        "<div style='background:#F5F7FA;border:1px solid #E2E8F0;border-radius:10px;padding:16px 18px;white-space:pre-line'>" + escapeHtml(results) + "</div>" +
        "<p style='font-size:13px;color:#475569'>This self-check scores the foundations AI assistants rely on, based on your answers. It does not measure what any AI assistant says about you.</p>" +
        "<p><strong>Want to see what ChatGPT, Gemini and Google's AI actually say about your business?</strong> Reply to this email for a free AI visibility snapshot, or " +
        "<a href='https://cal.com/biz3xofficial/30min'>book a 30-minute call</a>.</p>" +
        "<p><strong>Biz3X</strong><br><a href='mailto:biz3xofficial@gmail.com'>biz3xofficial@gmail.com</a><br><a href='" + SITE_URL + "/services/ai-visibility-geo'>biz3xglobal.com</a></p></div>";
    }

    const transporter = nodemailer.createTransport({
      host: settings.smtp_host,
      port: Number(settings.smtp_port),
      secure: Boolean(settings.smtp_secure),
      auth: { user: settings.smtp_username, pass: smtpPassword },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });
    const sendLogged = async (recipient: string, subject: string, textBody: string, htmlBody: string, type: string) => {
      const key = "public-enquiry:" + enquiry.id + ":" + type;
      const { data: existing } = await admin.from("email_delivery_logs")
        .select("id,status").eq("idempotency_key", key).maybeSingle();
      if (existing?.status === "sent") return { sent: true, duplicate: true };
      const payload = {
        recipient_email: recipient, subject, body_text: textBody, email_type: type,
        status: "queued", sender_user_id: settings.user_id, sender_email: settings.from_email,
        reply_to: type === "public_enquiry_admin" ? enquiry.email : (settings.reply_to || settings.from_email),
        attempt_count: 1, idempotency_key: key, error_message: null,
      };
      let logId = existing?.id || null;
      if (logId) {
        const { error } = await admin.from("email_delivery_logs").update(payload).eq("id", logId);
        if (error) throw error;
      } else {
        const { data: log, error } = await admin.from("email_delivery_logs").insert(payload).select("id").single();
        if (error) throw error;
        logId = log.id;
      }
      try {
        const info = await transporter.sendMail({
          from: { name: settings.from_name || "Biz3X", address: settings.from_email },
          to: recipient,
          replyTo: type === "public_enquiry_admin" ? enquiry.email : (settings.reply_to || settings.from_email),
          subject, text: textBody, html: htmlBody,
        });
        await admin.from("email_delivery_logs").update({
          status: "sent", provider_message_id: info.messageId || null,
          sent_at: new Date().toISOString(), error_message: null,
        }).eq("id", logId);
        return { sent: true };
      } catch (error) {
        const message = error instanceof Error ? error.message.slice(0, 900) : "SMTP delivery failed.";
        await admin.from("email_delivery_logs").update({ status: "failed", error_message: message }).eq("id", logId);
        return { sent: false, error: message };
      }
    };

    const [adminResult, customerResult] = await Promise.all([
      sendLogged("biz3xofficial@gmail.com", adminSubject, adminText, adminHtml, "public_enquiry_admin"),
      sendLogged(enquiry.email, customerSubject, customerBodyText, customerBodyHtml, "public_enquiry_confirmation"),
    ]);
    try { transporter.close(); } catch { /* already closed */ }
    return json({ ok: adminResult.sent, admin_notified: adminResult.sent, customer_acknowledged: customerResult.sent }, adminResult.sent ? 200 : 502, origin);
  } catch (error) {
    console.error("Public enquiry notification failed:", error);
    return json({ error: error instanceof Error ? error.message.slice(0, 300) : "Notification failed." }, 500, origin);
  }
});
