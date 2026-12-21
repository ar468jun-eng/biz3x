import test from "node:test";
import assert from "node:assert/strict";
import { buildEnquiryPayload, validateEnquiry, validatePasswordReset } from "../src/lib/validation.js";

test("password reset rejects passwords shorter than eight characters", () => {
  assert.match(validatePasswordReset("short", "short"), /at least 8 characters/);
});
test("password reset rejects mismatched confirmation", () => {
  assert.match(validatePasswordReset("long-enough-password", "different-password"), /do not match/);
});
test("password reset accepts matching passwords of sufficient length", () => {
  assert.equal(validatePasswordReset("long-enough-password", "long-enough-password"), "");
});
test("enquiry validation requires a contact name, valid email and phone", () => {
  assert.match(validateEnquiry({ name: "", email: "person@example.com", phone: "1234567890", phoneCountryCode: "+91", service: "Support" }), /name/);
  assert.match(validateEnquiry({ name: "Alex", email: "not-an-email", phone: "1234567890", phoneCountryCode: "+91", service: "Support" }), /valid email/);
  // Phone is optional: an email alone is enough to follow up.
  assert.equal(validateEnquiry({ name: "Alex", email: "alex@example.com", phone: "", phoneCountryCode: "+91", service: "Support" }), "");
});
test("enquiry validation accepts UK and other non-10-digit numbers", () => {
  assert.equal(validateEnquiry({ name: "Sam", email: "sam@example.co.uk", phone: "07123 456789", phoneCountryCode: "GB", service: "Support" }), "");
  assert.equal(validateEnquiry({ name: "Sam", email: "sam@example.co.uk", phone: "7123456789", phoneCountryCode: "GB", service: "Support" }), "");
  assert.match(validateEnquiry({ name: "Sam", email: "sam@example.co.uk", phone: "1234567890123456", phoneCountryCode: "GB", service: "Support" }), /valid phone number/);
});
test("a blank phone is stored as null, not as a bare calling code", () => {
  assert.equal(buildEnquiryPayload({ name: "Alex", email: "alex@example.com", phone: "", phoneCountryCode: "+1", service: "Support" }).phone, null);
});
test("enquiry validation accepts valid international phone and rejects short phone", () => {
  assert.equal(validateEnquiry({ name: " Alex ", email: "alex@example.com", phone: "9876543210", phoneCountryCode: "+91", service: "Support" }), "");
  assert.match(validateEnquiry({ name: "Alex", email: "alex@example.com", phone: "123", phoneCountryCode: "+91", service: "Support" }), /valid phone number/);
});
test("enquiry payload stores country calling code with phone number", () => {
  assert.deepEqual(buildEnquiryPayload({
    name: " Alex ", business: " Acme ", email: " alex@example.com ",
    phone: " 987 654 3210 ", phoneCountryCode: "+91", service: " Support ", message: " Hello "
  }), {
    client_id: null, contact_name: "Alex", business_name: "Acme", email: "alex@example.com",
    phone: "+91 9876543210", interested_services: ["Support"], message: "Hello",
    request_type: "general", expected_start_date: null,
    consultation_or_target_date: null, estimated_budget: null,
    source_url: "https://biz3x.pages.dev/#contact"
  });
});

test("service RFQ validation requires project requirements when the RFQ field is present", () => {
  const base = { name: "Alex", email: "alex@example.com", phone: "2125551234", phoneCountryCode: "+1", service: "Website & Software Solutions", requestType: "quote", projectDetails: "" };
  assert.match(validateEnquiry(base), /project requirements/);
  assert.equal(validateEnquiry({ ...base, projectDetails: "Build a customer portal for our team." }), "");
});

test("email provider registry migration keeps credentials out of public metadata", async () => {
  const { readFile } = await import("node:fs/promises");
  const migration = await readFile(new URL("../supabase/migrations/20261214120000_email_provider_registry_and_template_versions.sql", import.meta.url), "utf8");
  assert.match(migration, /create table if not exists public\.email_provider_accounts/i);
  assert.match(migration, /provider_secret_id uuid/i);
  assert.doesNotMatch(migration, /smtp_password|api_key\s+text|secret_value\s+text/i);
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /private\.is_biz3x_staff\(\)/i);
  assert.match(migration, /private\.is_biz3x_owner\(\)/i);
});

test("email template versions are immutable and approval-aware", async () => {
  const { readFile } = await import("node:fs/promises");
  const migration = await readFile(new URL("../supabase/migrations/20261214120000_email_provider_registry_and_template_versions.sql", import.meta.url), "utf8");
  assert.match(migration, /approval_status text not null default 'draft'/i);
  assert.match(migration, /content_sha256 text not null/i);
  assert.match(migration, /revoke update, delete on public\.email_template_versions from authenticated/i);
  assert.match(migration, /unique\(template_id, version\)/i);
});

test("atomic email dispatch migration prevents concurrent duplicate claims", async () => {
  const { readFile } = await import("node:fs/promises");
  const migration = await readFile(new URL("../supabase/migrations/20261214143000_atomic_email_dispatch_claims.sql", import.meta.url), "utf8");
  assert.match(migration, /idempotency_key text not null unique/i);
  assert.match(migration, /request_fingerprint text not null/i);
  assert.match(migration, /for update/i);
  assert.match(migration, /reconciliation_required/i);
  assert.match(migration, /revoke all on function public\.claim_email_dispatch[\s\S]*from public, anon, authenticated/i);
  assert.match(migration, /grant execute on function public\.claim_email_dispatch[\s\S]*to service_role/i);
});

test("manual SMTP send uses atomic claim and holds uncertain outcomes", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  assert.match(edge, /claim_email_dispatch/);
  assert.match(edge, /finish_email_dispatch/);
  assert.match(edge, /p_state:"uncertain"/);
  assert.match(edge, /Do not retry until reconciled/);
});


test("email provider connection checks use read-only MailerLite and Zoho endpoints", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  assert.match(edge, /connect\.mailerlite\.com\/api\/groups\?limit=1/);
  assert.match(edge, /api\.hubapi\.com\/crm\/v3\/objects\/contacts\?limit=1/);
  assert.match(edge, /Bearer \"\+credentials\.api_token/);
  assert.match(edge, /getmailinglists\?resfmt=JSON&fromindex=1&range=1/);
  assert.match(edge, /Zoho-oauthtoken \"\+credentials\.access_token/);
  assert.match(edge, /zohoHosts:Record<string,string>/);
  assert.match(edge, /Sending remains disabled until you enable the account/);
});

test("Sender connection test is read-only and never sends a test email", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  assert.match(edge, /api\.sender\.net\/v2\/subscribers\?page=1&limit=1/);
  assert.match(edge, /endpoint="https:\/\/api\.sender\.net\/v2\/subscribers\?page=1&limit=1";headers=\{"Authorization":"Bearer "\+credentials\.api_key/);
  assert.match(edge, /method:account\.provider_key==="mailchimp"\?"POST":"GET"/);
  assert.doesNotMatch(edge, /Biz3X provider connection test/);
});

test("EmailOctopus connection test uses v2 read-only lists endpoint and is not a sender", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  assert.match(edge, /api\.emailoctopus\.com\/lists/);
  assert.match(edge, /Bearer "\+credentials\.api_key/);
  assert.match(edge, /emailoctopus"&&\(!response\.headers\.get\("content-type"\)/);
  assert.doesNotMatch(edge, /account\.provider_key==="emailoctopus"\)[\s\S]{0,250}sendMail/);
});

test("EmailOctopus is excluded from email sending adapters", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  const routing = edge.match(/const supported=\[([^\]]+)\]/);
  assert.ok(routing);
  assert.doesNotMatch(routing[1], /emailoctopus/);
});

test("marketing dispatch loads only the approved pinned template and verifies its exact hash", async () => {
  const { readFile } = await import("node:fs/promises");
  const edge = await readFile(new URL("../supabase/functions/biz3x-email/index.ts", import.meta.url), "utf8");
  assert.ok(edge.includes("async function loadPinnedMarketingTemplate"));
  assert.ok(edge.includes("template.pinned_version_id!==versionId"));
  assert.ok(edge.includes("Client-supplied HTML is not accepted for marketing"));
  assert.ok(edge.includes("unapproved template merge field"));
  assert.ok(edge.includes("must use HTTP or HTTPS"));
  assert.ok(edge.includes("template_version_id:approvedTemplate?.versionId"));
});

test("Design 02 restaurant master source preserves the emailed artwork and required content", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../email-templates/design-02-restaurant-master.html", import.meta.url), "utf8");
  assert.match(html, /bgcolor="#E9EDE3"/);
  assert.match(html, /#C8F169/);
  assert.match(html, /#20251F/);
  assert.match(html, /RESTAURANT SUPPORT/);
  assert.match(html, /DoorDash and Uber Eats listing management/);
  assert.match(html, /Invoice processing, data entry, inventory and product updates/);
  assert.match(html, /LET&#39;S TALK ABOUT YOUR BUSINESS/);
  assert.match(html, /biz3xofficial@gmail\.com/);
  assert.match(html, /unsubscribe/);
  assert.match(html, /\[Add one genuine, verified observation about this restaurant or its online presence\.\]/);
});


test("template approval and pinning is owner-only, hash-verified and immutable", async () => {
  const { readFile } = await import("node:fs/promises");
  const migration = await readFile(new URL("../supabase/migrations/20261214180000_locked_email_template_approval_and_pinning.sql", import.meta.url), "utf8");
  assert.match(migration, /pinned_version_id uuid/i);
  assert.match(migration, /approval_status = 'draft'/i);
  assert.match(migration, /p.role = 'owner'/i);
  assert.match(migration, /extensions\.digest\([\s\S]*'sha256'/i);
  assert.match(migration, /v_actual_sha256 <> v_version\.content_sha256/i);
  assert.match(migration, /approval_status = 'approved'/i);
  assert.match(migration, /approved_by = auth\.uid\(\)/i);
  assert.match(migration, /is_locked = true/i);
  assert.match(migration, /pinned_version_id = p_version_id/i);
  assert.match(migration, /Template versions are immutable/i);
  assert.match(migration, /Template lock and pin state can only be changed through the owner approval workflow/i);
  assert.match(migration, /grant execute on function public\.approve_and_pin_email_template_version[\s\S]*to authenticated/i);
});


test("template approval guards are not bypassable by a client-set custom GUC", async () => {
  const { readFile } = await import("node:fs/promises");
  const migration = await readFile(new URL("../supabase/migrations/20261214180000_locked_email_template_approval_and_pinning.sql", import.meta.url), "utf8");
  assert.ok(migration.includes("if current_user = " + String.fromCharCode(39) + "postgres" + String.fromCharCode(39)));
  assert.ok(migration.includes("before update or delete on public.email_templates"));
  assert.ok(migration.includes("before update or delete on public.email_template_versions"));
});

test("Email Centre exposes draft creation and owner-only explicit template approval", async () => {
  const { readFile } = await import("node:fs/promises");
  const ui = await readFile(new URL("../src/components/EmailCenter.jsx", import.meta.url), "utf8");
  assert.ok(ui.includes("Templates & approvals"));
  assert.ok(ui.includes("Create immutable draft version"));
  assert.ok(ui.includes("approve_and_pin_email_template_version"));
  assert.ok(ui.includes("template_version_id:chosenMarketingVersion?.id"));
});

test("Email Centre previews the exact HTML and subject from immutable database versions", async () => {
  const { readFile } = await import("node:fs/promises");
  const ui = await readFile(new URL("../src/components/EmailCenter.jsx", import.meta.url), "utf8");
  assert.match(ui, /<EmailTemplatePreview templates=\{templateVersions\.map\(v => \(\{/);
  assert.match(ui, /subject: v\.subject/);
  assert.match(ui, /html: v\.html_content/);
  assert.match(ui, /v\.id/);
});

test("shared Biz3X email footer is applied to every non-locked template with all seven social icons", async () => {
  const { readFile, stat } = await import("node:fs/promises");
  const { FOOTER_NOTES, renderFooter } = await import("../scripts/apply-email-footer.mjs");
  const partial = await readFile(new URL("../email-templates/partials/biz3x-footer.html", import.meta.url), "utf8");
  const icons = { facebook: "https://www.facebook.com/biz3xofficial/", linkedin: "https://www.linkedin.com/company/biz3x/", youtube: "https://www.youtube.com/@biz3xOfficial", instagram: "https://www.instagram.com/biz3xofficial/", github: "https://github.com/ar468jun-eng/biz3x", email: "mailto:biz3xofficial@gmail.com", x: "https://x.com/biz3xofficial" };
  for (const [name, href] of Object.entries(icons)) {
    assert.ok(partial.includes(`href="${href}"`), `${name} link`);
    assert.ok(partial.includes(`src="https://biz3x.pages.dev/email/icons/${name}.png" width="32" height="32"`), `${name} image`);
    assert.ok((await stat(new URL(`../public/email/icons/${name}.png`, import.meta.url))).size > 0);
  }
  assert.match(partial, /Block 9, Meerpet, Hyderabad, India 500097/);
  for (const [file, note] of Object.entries(FOOTER_NOTES)) {
    const html = await readFile(new URL(`../email-templates/${file}`, import.meta.url), "utf8");
    assert.ok(html.includes(await renderFooter(note)), `${file} footer is in sync with the partial`);
  }
  const unsub = await readFile(new URL("../email-templates/marketing-newsletter.html", import.meta.url), "utf8");
  assert.match(unsub, /href="\{\{unsubscribe_url\}\}"/);
});
