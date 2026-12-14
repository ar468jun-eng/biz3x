# Biz3X — Read-only security and architecture review
Date: 2026-12-14
Branch: feature/biz3x-automation-foundation

## Scope and safety
This review queried the connected Supabase project and inspected the existing repository package metadata. It was read-only. No production data, database policy, Auth setting, Edge Function, email, payment, or deployment was changed.

## Confirmed application baseline
- Front end package: React 18.3.1, Vite 6.0.7, Supabase JS 2.89.0.
- Existing public schema includes profiles, enquiries, proposals, proposal_items, invoices, payments, service_agreements, client RFQs and related messages/items/attachments/status history, audit_logs, blog_posts, email_settings, email_delivery_logs, outreach_campaigns, outreach_prospects, outreach_prospect_profiles, outreach_activities, outreach_daily_reports, outreach_files, outreach_suppressions and outreach_unsubscribe_tokens.
- RLS is enabled on the sampled business tables returned by the table inventory. The existing design already contains staff/client separation and ownership checks; extend it rather than replacing the CRM or billing model.

## Confirmed Supabase security findings

### 1. Public-schema SECURITY DEFINER RPC exposure — investigate / remediate with a migration
The Supabase security checks report two functions executable by anon:
- public.assign_biz3x_business_id() — trigger function; ACL explicitly includes PUBLIC and anon. Its body assigns a business identifier on profile row creation/update. It is a trigger function, not a normal RPC endpoint, so the linter finding should be handled by revoking unnecessary direct EXECUTE grants while preserving trigger execution.
- public.respond_to_proposal(target_proposal_id uuid, decision text) — SECURITY DEFINER, ACL includes anon and authenticated. Its body limits updates to rows where client_id = auth.uid(), status='sent', and the active-user predicate passes. For anon, auth.uid() is null, so the current WHERE clause should prevent a proposal update; nevertheless anonymous EXECUTE is unnecessary and should be revoked after validating client call sites.

Do not make blanket changes to all SECURITY DEFINER functions. The linter also reports ten authenticated-callable SECURITY DEFINER functions. Several are intentional application operations with explicit authorization checks:
- accept_invoice_terms: matches invoice to auth.uid(), active-user check, and allowed invoice statuses.
- client_accept_service_agreement: matches agreement to auth.uid(), requires sent status and active-user check.
- create_agreement_initial_invoice, create_next_agreement_invoice and start_rfq_service: staff-only checks; service activation also requires paid invoice.
- get_my_biz3x_email_settings, set_my_biz3x_smtp_secret, clear_my_biz3x_smtp_secret: user-scoped staff checks; SMTP secret value is stored through Vault, not returned by the settings getter.
- respond_to_proposal: owner-client row check and active-user check.
These bodies provide useful authorization gates, but still need adversarial tests for wrong-user IDs, inactive accounts, invalid state transitions, replay and race conditions. Keep privileged functions in scope for deeper review.

### 2. Leaked-password protection disabled
Supabase Auth currently reports leaked-password protection disabled. This is a dashboard Auth configuration change, not something to silently alter during a code-only review. Recommend enabling it after confirming the project’s Auth policy and testing signup/password-reset UX.

### 3. RLS policy design
The observed policies commonly use ownership predicates (client_id = auth.uid()) and private helper predicates for active users/staff. Staff role checks are tied to profiles.role and account_status, rather than user-editable metadata. This is a sound foundation.
Follow-up review should focus on:
- profile self-update: ensure clients cannot modify their own role/account_status/business_id/email or other privileged fields through a broad row UPDATE policy. The existing profile_update_own policy constrains row identity but a row-level policy alone does not restrict which columns can be updated.
- payments: client INSERT policy requires submitted status and null verification fields; test that client cannot forge verified status or change another client's payment.
- RFQ draft ownership and state transitions: test cross-client references and draft-to-submitted boundary.
- email settings: ensure staff can only access their own settings and never read secret material.
- audit logs: ensure clients cannot write or alter audit history.

### 4. SECURITY DEFINER implementation hygiene
The reviewed privileged functions generally set an explicit search_path, and most public RPCs shown contain user/role checks. Continue verifying every function's search_path, object qualification, caller ACL and auth checks. Trigger functions and internal private-schema helpers should not be treated as public RPCs just because they use SECURITY DEFINER.

## Immediate remediation proposal (not yet applied)
1. Create a reviewed migration to revoke EXECUTE on public.assign_biz3x_business_id() from PUBLIC/anon/authenticated if direct invocation is not needed; trigger execution remains the intended path. Confirm function grants and trigger dependency before applying.
2. Revoke EXECUTE on public.respond_to_proposal(uuid,text) from anon only; preserve authenticated access because the function implements the client proposal response flow. Confirm frontend RPC call sites and test anon/authenticated behavior first.
3. Review profiles column-level update grants / split profile updates so self-service profile edits cannot modify role, account_status, or business_id. Preserve legitimate editable fields.
4. Enable leaked-password protection through Auth configuration after owner approval and UX verification.
5. Add regression tests for client/staff/anon role boundaries, payment verification, proposal response, agreement acceptance, SMTP secret isolation, unsubscribe suppression and idempotent retries.

## Automation architecture — recommended implementation sequence
1. **Operational data layer:** keep the existing enquiries, outreach, RFQ, proposal, invoice and payment tables as the source of truth. Avoid creating a duplicate CRM.
2. **Approval queue:** represent outbound emails, client-facing changes, payment actions and production releases as explicit pending approvals, with actor, payload hash, timestamps and audit log.
3. **Sales pipeline:** unify prospect → contacted → replied → consultation → proposal → won/lost; enforce suppression checks immediately before each send and retain the existing send cap.
4. **Content pipeline:** idea/research/hook/script/design/caption/hashtags/schedule/community/analytics; store drafts and publishing outcomes, preserving Design 2 and the approved email design.
5. **Client delivery:** enquiry triage → RFQ → proposal → accepted agreement → invoice → verified payment → activation → delivery milestones → support.
6. **Finance:** never infer payment verification from client submission; keep manual staff verification as the only paid-state transition.
7. **Management dashboard:** pipeline, approvals waiting, outreach limits/suppression, content calendar, client delivery, overdue invoices and automation health.
8. **Observability:** record job run IDs, idempotency keys, retries, errors, rate-limit decisions and last-success timestamps.

## Validation status
- Repository package metadata read successfully.
- Supabase table inventory, security findings, relevant policy definitions and ten flagged public RPC definitions were inspected.
- No build/test was run because the repository working tree is not mounted in this environment; no CI run was initiated.
- No production mutation or external communication occurred.

## Decision gates
The next implementation step should be a development-branch code review and regression test suite, followed by a pull request. Production SQL, Auth configuration, production deployment and external customer communications remain approval-gated.
