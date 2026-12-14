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
7. Retry transient provider failures with bounded exponential backoff and jitter. Authentication, sender-verification, policy and quota failures disable only the affected provider route until remediated; they must not corrupt or discard the queued message.
8. Log provider, account, campaign/message ID, recipient, message category, quota snapshot, provider message ID, outcome and timestamps. Never log credentials or full sensitive message content unnecessarily.
9. Run unsubscribe/suppression eligibility and idempotency through a highly available, server-side preflight backed by indexed database constraints and atomic operations. These controls must be engineered as core infrastructure, not optional best-effort checks.

## Global safeguards

- Maintain one central suppression/unsubscribe registry and apply it before every marketing send, regardless of provider. Propagate new opt-outs to every provider and reconcile provider-side suppression state.
- Do not import or send unsolicited scraped lists through permission-based marketing services. Marketing lists require appropriate consent and provider-policy eligibility.
- Keep marketing campaigns separate from transactional messages.
- Respect each provider's own free-tier caps and terms; do not create accounts or rotate senders to bypass limits.
- Authenticate sender domains and configure SPF, DKIM and DMARC before using custom-domain sending.
- Apply provider-specific enforced quotas and campaign approval gates; do not introduce a separate manually configured Biz3X-wide send cap.
- Preserve the locked Biz3X outreach email design; provider integration must not alter its HTML/template.
- Record audit events for provider changes, quota edits, manual routing overrides and campaign dispatches.

## Reliability contract: suppression, unsubscribe and duplicate prevention

These three controls are mandatory platform capabilities. They are not ordinary campaign filters and must not be implemented as fragile one-off checks inside individual provider adapters.

### Required behaviour

- **Unsubscribe and suppression:** A confirmed opt-out is an absolute prohibition only for the marketing/list scope covered by that opt-out. Enforce it consistently across every provider and campaign entry point; provider switching must never bypass it. Do not incorrectly apply a marketing-list opt-out to an unrelated, genuinely transactional message (for example, a requested password reset or receipt). Keep message classification and scope explicit and auditable. A hard bounce, invalid address, legal block or provider-level block remains separately enforced for the message types it affects.
- **Duplicate prevention:** A message already accepted by a provider, or already reserved for dispatch under the same idempotency key, must never be sent again as a second message. Retries and provider failover reuse the same logical message identity.
- **Eligible message:** When the recipient is not suppressed for this message category/list, the message is not already sent/reserved, and an eligible provider exists, the unsubscribe/suppression subsystem must not itself cause a send failure. A stale UI flag, missing optional activity log, cache inconsistency, or transient read timeout must not silently mark the prospect as skipped or permanently discard the send.
- **Transient technical fault:** Retry the check using bounded backoff, refresh/reconcile authoritative state, and retain the message in a visible retryable state. Do not classify a temporary database/network/provider timeout as an unsubscribe, duplicate, or permanent suppression. When the safety decision cannot be verified, pause only the affected message rather than bypassing compliance or failing the whole campaign.
- **Unresolved safety state:** Never fail open. If authoritative suppression state or dispatch/idempotency state cannot be established after retries, hold only that message in `preflight_pending` / `reconciliation_required`, alert operations, and resume automatically after recovery. Do not send blindly, and do not mark it as permanently skipped or count it as a completed send.
- **Confirmed block:** Only a positively verified opt-out/suppression or a positively reconciled prior send may produce a terminal `suppressed` or `duplicate_prevented` result. Store the evidence, timestamp, source and decision reason.
- **Atomic dispatch:** Use a server-side transaction/RPC or equivalent atomic claim to reserve the logical message and enforce a unique idempotency key before provider dispatch. A plain client-side check-then-send or check-then-insert sequence is insufficient under concurrent workers.
- **Ambiguous provider response:** If a provider times out after a request may have been accepted, query/reconcile using its idempotency key or provider message ID before retrying or failing over. Never assume timeout means not sent.
- **Recovery:** A scheduled reconciler must revisit pending/unknown outcomes, refresh provider status, release only demonstrably stale reservations under a safe lease protocol, and resume eligible queued sends. Every transition must be auditable.
- **Observability:** Dashboard metrics must distinguish `sent`, `suppressed`, `duplicate_prevented`, `preflight_pending`, `reconciliation_required`, `provider_deferred`, and `failed_permanent`. Show the precise reason and next retry/recovery action. Do not collapse infrastructure failures into “not emailed” or silently drop work.

### Compliance and message-scope requirements

- Implement unsubscribe in line with applicable law and recipient/provider requirements for the recipient's jurisdiction and the message type. For US commercial email, meet CAN-SPAM requirements including a clear opt-out method, accurate sender/subject information and a valid postal address; the FTC says opt-outs must be honoured within 10 business days. Operationally, Biz3X should process requests immediately where technically possible and target no more than 48 hours, matching Gmail's subscription guidance.
- For Gmail bulk-sender marketing/subscription messages, implement RFC 8058 one-click unsubscribe using both `List-Unsubscribe` and `List-Unsubscribe-Post` headers. The unsubscribe endpoint must accept the one-click POST, validate the request safely, record the opt-out idempotently, and return a successful response without forcing login.
- Include a clear, working visible unsubscribe mechanism in marketing email as well as the required one-click headers where applicable. Test links and headers in the actual provider-generated message, not only in the HTML preview.
- Store suppression scope (all marketing, specific list/category, or address-wide hard block), source, timestamp, jurisdiction/legal basis where known, and audit history. Do not infer a broader opt-out scope than the recipient selected; do not narrow a global opt-out.
- Keep marketing subscriptions/preferences separate from transactional/service communications. A marketing opt-out must not automatically block essential messages the recipient explicitly requested or that are genuinely transactional, but never relabel promotional content as transactional to evade an opt-out.
- Sync suppression changes to provider-side lists/suppression APIs where supported, while the Biz3X central registry remains the authoritative cross-provider control. Reconcile and alert on provider sync drift.
- If the central suppression service is unavailable, fail closed for the affected marketing message, queue it for automatic recovery, and do not record it as a permanent email failure. This safety pause is not a campaign-wide failure; other independently eligible recipients may continue only if their own authoritative checks succeed.
- Add automated conformance tests for CAN-SPAM disclosures/opt-out flow, RFC 8058 headers and POST handling, idempotent unsubscribe, scope-specific suppression, provider sync, and recovery from dependency outages.

### Reliability and adversarial test gates

1. Concurrent workers attempt the same recipient/campaign/message: exactly one provider dispatch is accepted.
2. Provider accepts a message but the response is lost: reconciliation finds the accepted send; no second send occurs.
3. Database/network transient outage during preflight: message remains queued and is retried; it is not silently skipped and is never sent without a verified safety decision.
4. New unsubscribe arrives during campaign processing: the atomic final preflight sees it and blocks that marketing send.
5. Suppression added through any provider or entry point is visible to every provider route.
6. Repeated unsubscribe requests are idempotent and cannot remove or weaken suppression.
7. Provider failover keeps the same logical message ID, idempotency key, template snapshot and suppression decision; failover cannot bypass policy.
8. A confirmed suppressed recipient is never sent marketing email, even if the CRM UI or provider cache is stale.
9. A confirmed prior send is never resent, including after worker restart, timeout, retry, or provider switch.
10. Recovery worker resumes eligible pending messages after the underlying dependency is healthy, without manual re-entry or duplicate delivery.

**Engineering target:** no silent loss, no fail-open, no duplicate dispatch, and automatic recovery from transient faults. Absolute zero downtime cannot be promised; correctness and safe recovery take priority over sending through an unknown safety state.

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
