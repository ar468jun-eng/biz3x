import React, { useMemo, useState } from "react";
import clientWelcome from "../../email-templates/client-welcome.html?raw";
import enquiryResponse from "../../email-templates/enquiry-response.html?raw";
import consultationConfirmation from "../../email-templates/consultation-confirmation.html?raw";
import invoiceNotice from "../../email-templates/invoice-notice.html?raw";
import marketingNewsletter from "../../email-templates/marketing-newsletter.html?raw";
import design02RestaurantMaster from "../../email-templates/design-02-restaurant-master.html?raw";

const LIBRARY = [
  { id: "client-welcome", name: "Client welcome", subject: "Welcome to Biz3X", html: clientWelcome },
  { id: "enquiry-response", name: "Enquiry response", subject: "Thank you for contacting Biz3X", html: enquiryResponse },
  { id: "consultation-confirmation", name: "Consultation confirmation", subject: "Your Biz3X consultation", html: consultationConfirmation },
  { id: "invoice-notice", name: "Invoice notice", subject: "Your Biz3X invoice is ready", html: invoiceNotice },
  { id: "marketing-newsletter", name: "Marketing newsletter", subject: "Updates from Biz3X", html: marketingNewsletter },
  { id: "design-02-restaurant-master", name: "Design 02 — Restaurant master (locked source)", subject: "Restaurant operations support from Biz3X", html: design02RestaurantMaster }
];

const SAMPLE = {
  client_name: "Jordan Smith",
  first_name: "Jordan",
  business_name: "Example Restaurant",
  invoice_number: "BZ-2026-001",
  invoice_amount: "$250.00",
  due_date: "December 21, 2026",
  consultation_url: "https://biz3x.pages.dev/",
  unsubscribe_url: "https://biz3x.pages.dev/unsubscribe"
};

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

function renderSample(html) {
  return html.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(SAMPLE, key) ? escapeHtml(SAMPLE[key]) : match
  );
}

export default function EmailTemplatePreview({ value, onChange, templates = LIBRARY }) {
  const [internalId, setInternalId] = useState(value || templates[0]?.id || "");
  const [viewport, setViewport] = useState("desktop");
  const selectedId = value ?? internalId;
  const selected = useMemo(() => templates.find(t => t.id === selectedId) || templates[0], [templates, selectedId]);
  const html = selected ? renderSample(selected.html) : "";
  const choose = id => { setInternalId(id); onChange?.(templates.find(t => t.id === id) || null); };

  if (!selected) return <div className="biz-template-preview-empty">No email templates are available.</div>;

  return <section className="biz-template-studio" aria-label="Email template selector and live preview">
    <div className="biz-template-studio-head">
      <div><h3>Email template</h3><p>Select the exact template this CRM workflow must use.</p></div>
      <label className="biz-template-select">Selected template
        <select value={selected.id} onChange={e => choose(e.target.value)}>
          {templates.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}
        </select>
      </label>
    </div>
    <div className="biz-template-preview-toolbar">
      <div><strong>Live client preview</strong><span>Sample CRM data · Preview only</span></div>
      <div className="biz-template-viewport" role="group" aria-label="Preview viewport">
        <button type="button" aria-pressed={viewport === "desktop"} className={viewport === "desktop" ? "active" : ""} onClick={() => setViewport("desktop")}>Desktop</button>
        <button type="button" aria-pressed={viewport === "mobile"} className={viewport === "mobile" ? "active" : ""} onClick={() => setViewport("mobile")}>Mobile</button>
      </div>
    </div>
    <div className="biz-template-envelope">
      <div className="biz-template-envelope-meta">
        <div><small>From</small><strong>Biz3X &lt;biz3xofficial@gmail.com&gt;</strong></div>
        <div><small>Subject</small><strong>{selected.subject || "Subject configured by this template"}</strong></div>
      </div>
      <div className="biz-template-canvas-wrap">
        <div className={`biz-template-canvas ${viewport}`}>
          <iframe
            title={`${selected.name} email preview — ${viewport}`}
            srcDoc={html}
            sandbox=""
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        </div>
      </div>
    </div>
    <p className="biz-template-preview-note">This is a viewport preview, not a guarantee of identical rendering in every email client. Remote images may be blocked by recipient settings. Opening this preview never sends an email.</p>
  </section>;
}
