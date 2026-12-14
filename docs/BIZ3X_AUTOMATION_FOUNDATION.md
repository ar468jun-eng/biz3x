# Biz3X Automation Foundation — Implementation Plan

## Operating permissions

This branch is for reviewed development work. No production deployment, production database mutation, customer email, payment action, or external customer communication is authorised by this plan.

Autonomous work may include repository inspection, internal code changes on this branch, local/test-environment validation, documentation, and draft preparation. Any production-facing action requires owner approval.

## Existing platform

- Front end: React 18 + Vite 6.
- Backend: Supabase Auth and PostgreSQL.
- Hosting: Cloudflare Pages.
- Repository: `ar468jun-eng/biz3x`.
- Existing database contains production records. Do not reset, recreate, or destructively migrate it.
- Existing public website, client/staff workspace, enquiry workflow, blog/content studio, proposal/invoice/payment workflows and outreach-related tables must be preserved.

## Non-negotiable safeguards

1. Supabase Auth remains the only authentication provider for business owners, staff and clients.
2. Never add local/demo/fallback authentication or store passwords in application tables.
3. Never expose Supabase service-role or secret keys in browser code.
4. Keep row-level security enabled and preserve least-privilege access.
5. All database changes must be additive, migration-based, reviewed and tested against a non-production environment first.
6. Do not send prospecting or customer emails unless the owner approves the specific production send. Respect unsubscribe and suppression checks on every sender.
7. Never mark an invoice paid based only on a customer claim or an unverified webhook.
8. Preserve the approved Biz3X Design 2 visual direction and existing email template.
9. No production deployment without owner approval.

## Workstreams and order

### 0. Baseline and security
- Map application routes, components, data access, Edge Functions, scheduled workflows and environment-variable usage.
- Review Supabase security findings individually. Do not blanket-revoke SECURITY DEFINER functions: inspect function bodies, intended callers, grants and RLS assumptions first.
- Review public/anon callable functions, password-protection configuration, RLS policy performance findings and duplicate indexes.
- Add regression tests for authentication, enquiry submission, role boundaries, unsubscribe/suppression and payment verification.
- Produce a risk-ranked remediation proposal before changing production policies or database functions.

### 1. Central operations workspace
- Build on existing profiles, enquiries, client records, proposals, invoices, payments, audit logs and outreach tables.
- Define a single operational view for leads, prospects, clients, tasks, approvals and service delivery.
- Add auditability and idempotency to workflow actions.
- Avoid duplicating existing records or introducing a second CRM without a clear migration plan.

### 2. Sales and prospecting
- Centralise prospect status, source, owner, contact history, consent/suppression state and next action.
- Prepare personalised drafts and follow-up queues.
- Enforce suppression/unsubscribe checks immediately before every send.
- Keep production sending approval-gated.

### 3. Marketing and content
- Plan content against the Biz3X 12-step marketing workflow.
- Generate platform-specific copy and creative briefs while preserving approved branding.
- Use connected publishing tools only under the owner's publishing permissions.
- Track drafts, approvals, scheduled posts and publishing results.

### 4. Client delivery
- Automate enquiry triage, proposal preparation, onboarding checklists, task assignment, status updates and support tracking.
- Keep client-visible messages approval-gated until explicit permission is granted.

### 5. Finance and reporting
- Connect existing invoice/payment records to approval-based reminders and reconciliation.
- Preserve manual payment verification.
- Create operational reports for leads, pipeline, delivery, publishing and finance.

## Definition of done for each workstream

- Scope and data flows documented.
- Threat and permission review completed.
- Tests cover success, failure, duplicate/retry and unauthorised access.
- No secrets committed.
- Build and regression tests pass.
- Changes reviewed in a pull request.
- Production rollout remains disabled until owner approval.

## Current known review items

The current Supabase project health checks surfaced warnings for:
- SECURITY DEFINER functions callable by anon and/or authenticated roles.
- Leaked-password protection disabled.
- RLS policies that may re-evaluate auth helpers per row.
- Duplicate indexes and multiple permissive policies.

These are findings to investigate, not proof that each item is exploitable or safe to change. Function bodies, policy definitions, call sites and business intent must be reviewed before remediation.

## Immediate next deliverable

Complete a read-only application and database map, then submit a risk-ranked security and architecture review. No production data or settings are changed as part of this first deliverable.
