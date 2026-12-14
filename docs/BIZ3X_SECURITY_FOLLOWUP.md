# Biz3X security follow-up — verified profile grants and CI review
Date: 2026-12-14
Branch: feature/biz3x-automation-foundation

## Verified profile permissions (Supabase read-only inspection)
The earlier security review listed profile self-update as an area to investigate. The follow-up inspected both table-level and column-level grants.

- `authenticated` has SELECT on `public.profiles`.
- `authenticated` has UPDATE only on `business_name`, `full_name`, `phone`, and `updated_at`.
- `authenticated` does not have UPDATE on `role`, `account_status`, or `business_id`.
- The RLS policy `profile_update_own` additionally limits the target row to `id = auth.uid()` and requires an active account.

**Conclusion:** the inspected grants do not support the earlier concern that an ordinary authenticated user can update their own role, account status, or business ID through the current profile UPDATE path. Keep a regression test for these columns, but do not change the current grants based on the earlier suspicion. The audit should be updated to mark this specific escalation path as not demonstrated.

## Verified proposal RPC exposure
The database privilege check confirms:
- `anon` can EXECUTE `public.respond_to_proposal(uuid,text)`.
- `authenticated` can EXECUTE it.
- Its body updates only a proposal matching `client_id = auth.uid()`, `status = 'sent'`, and an active-user check. For an anonymous request, `auth.uid()` is null, so the update predicate cannot match a normal client row.
- The anonymous grant is still unnecessary for a client-only action. A narrowly scoped migration may revoke EXECUTE from `anon` while retaining authenticated access, after confirming the public website does not intentionally use an anonymous proposal workflow.

## Trigger function grant
The ACL for `public.assign_biz3x_business_id()` includes PUBLIC and anon. It is declared as a trigger function and assigns a business ID to a profile row. Review its attached trigger(s) and invocation requirements before revoking direct execution. Do not convert it to SECURITY INVOKER without checking its trigger execution privileges and data dependencies.

## Existing CI workflow
The repository already has:
- `npm test` using Node's built-in test runner.
- `npm run build` using Vite.
- GitHub Actions workflow `.github/workflows/build.yml` runs install, tests and production build on pull requests to main.
- A package lockfile exists, so the conditional lockfile-generation/commit branch is not expected to run in normal CI.

The workflow currently declares `permissions: contents: write`. Because the normal PR validation only needs to check out code and run tests/build, least-privilege review should consider changing this to `contents: read` and removing the conditional write-back path if the team confirms lockfile generation is no longer required. This is a proposed CI hardening change, not applied.

## Next tests to implement
1. A profile authorization integration test: authenticated user may update only full_name/business_name/phone; attempts to update role/account_status/business_id are denied.
2. Proposal RPC: anonymous caller cannot alter proposal state; authenticated owner can only respond to their own sent proposal; repeat response is rejected/no-op as designed.
3. Trigger function: profile creation still assigns business IDs after any ACL change.
4. Payment verification: client-submitted payment remains unverified until staff verification.
5. SMTP: user can only manage their own credential; secret value never appears in settings reads or logs.

## Change status
This is a documentation-only commit. No production SQL, RLS, Auth configuration, Edge Function, CI workflow, production data, deployment, email or payment was changed.
