# Biz3X Multi-Provider Email System

## Approved scope

Build one central email-provider control plane for Biz3X with these 13 configurable sending sources:

1. Sender
2. EmailOctopus
3. Brevo
4. Zoho Campaigns
5. Mailjet
6. MailerLite
7. Mailchimp
8. HubSpot
9. Google SMTP account 1
10. Google SMTP account 2
11. Google SMTP account 3
12. Google SMTP account 4
13. Future custom-domain SMTP/provider configuration (disabled until configured)

This is an integration target, not a claim that any provider account is already connected or that a provider supports every message type.

## Admin provider registry

Each provider/account must have:
- Stable provider ID and display name
- Provider type: marketing API, transactional API, SMTP, or custom
- Enabled/disabled state and connection/test status
- Encrypted credential reference (never store secrets in browser/local storage or readable client tables)
- Verified sender identity, from name/address, reply-to
- Supported message categories and recipient eligibility
- Priority/order and manual selection override
- Editable operational quota fields: limit, period (daily/monthly), period start/reset date, safety buffer
- Usage counters derived from successful provider acceptance and reconciled with provider-reported usage where available
- Last successful test, last error, and health state

Editable quota is an internal planning cap only. Provider-enforced limits, terms, sender verification and recipient eligibility always take precedence.

## Routing behaviour

1. Classify each message before routing: transactional/client service, support, or permission-based marketing.
2. Filter to enabled, healthy providers that explicitly support that category and recipient type.
3. Exclude providers at/over the configured operational cap or their known provider-enforced limit.
4. Honour admin priority and allow an admin to select a specific provider for a campaign.
5. If automatic routing is enabled, choose the next eligible provider; do not rotate identities to evade provider limits, account restrictions, reputation controls, or anti-abuse rules.
6. Use a stable idempotency key across retries and provider changes. Never create a second send merely because the first provider timed out; reconcile provider status first.
7. Retry transient failures only. Authentication, sender-verification, policy, quota and suppression failures must pause that route and surface an actionable error.
8. Log provider, account, campaign/message ID, recipient, message category, quota snapshot, provider message ID, outcome and timestamps. Never log credentials or full sensitive message content unnecessarily.

## Global safeguards

- Maintain one central suppression/unsubscribe registry and apply it before every marketing send, regardless of provider.
- Do not import or send unsolicited scraped lists through permission-based marketing services. Marketing lists require appropriate consent and provider-policy eligibility.
- Keep marketing campaigns separate from transactional messages.
- Respect each provider's own free-tier caps and terms; do not create accounts or rotate senders to bypass limits.
- Authenticate sender domains and configure SPF, DKIM and DMARC before using custom-domain sending.
- Keep the existing approved prospecting cap and campaign approval gates intact.
- Preserve the locked Biz3X outreach email design; provider integration must not alter its HTML/template.
- Record audit events for provider changes, quota edits, manual routing overrides and campaign dispatches.

## Suggested implementation sequence

### Phase 1 — Foundation
- Inspect and extend the existing email settings, delivery logs and Edge Function; do not create a parallel email system.
- Add provider registry and quota configuration schema with staff-only RLS.
- Add server-side credential storage and provider adapter interface.
- Add admin UI for provider setup, test, enable/disable, priority, quotas and usage.

### Phase 2 — Provider adapters
- Implement and test one adapter at a time for Sender, EmailOctopus, Brevo, Zoho Campaigns, Mailjet, MailerLite, Mailchimp and HubSpot.
- Add four independently configured Google SMTP accounts.
- Add a disabled custom-domain provider slot for later configuration.
- Use each provider's official API/SMTP and current documented capabilities. Never assume identical API support.

### Phase 3 — Safe routing and observability
- Implement category-aware provider selection, quota accounting, idempotency, retry/reconciliation and audit logging.
- Add tests for quota exhaustion, disabled/unhealthy providers, invalid credentials, duplicate retries, suppression, provider timeout, manual override and cross-account credential isolation.
- Add delivery/usage dashboard and exportable logs.

### Phase 4 — Controlled activation
- Test with provider sandbox/test modes or internal test recipients first.
- Require explicit admin approval before enabling production sending for each provider/campaign.
- No provider account creation, paid-plan activation, production deployment, production database migration or external campaign send is implied by this specification.

## Acceptance criteria

- All 13 slots are visible/configurable; future custom domain defaults disabled.
- Four Google SMTP accounts have independent credentials, sender identities, quotas and health.
- Quotas/periods are editable by authorised staff and remaining allowance is calculated.
- Provider selection can be manual or automatic among eligible sources.
- One global suppression check applies to all providers.
- Idempotency prevents duplicate sends across retries and failover.
- Provider limits and marketing consent requirements cannot be overridden by editable internal quotas.
- Existing email templates, prospecting caps, approvals and audit boundaries remain intact.
- Secrets never reach the browser or client-readable tables.
- Automated tests and CI pass before requesting production approval.
