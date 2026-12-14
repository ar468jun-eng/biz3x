# Biz3X Email Provider & Template Data Foundation

## Scope
This migration adds metadata-only provider accounts and versioned HTML template records. It does not store provider passwords or API keys. Credentials must remain in server-side secret storage and only a secret reference may be recorded.

## Access
- Active Biz3X staff can read provider and template metadata.
- Only active owners can manage provider registry records.
- Active owners/admins can manage template identities and create template versions.
- Template version rows are immutable after insert. Edits create a new version.
- No public or client role receives access.

## Routing fields
Provider priority, allowed message categories, optional daily/monthly quota targets, safety buffer and health state are metadata for the routing service. They never override provider-side limits, consent, suppression, sender verification or provider policy.

## Template rules
A campaign must pin a specific approved template version and content hash. Locked Design 02 must be imported only from its authoritative approved HTML source; this migration does not recreate or replace it. New HTML supplied later can be added as a separate template version.

## Not yet implemented
This schema alone does not implement provider routing, atomic dispatch, suppression reconciliation, retries, RFC 8058 headers, or HTML sending. Those require server-side dispatch and provider adapter work plus adversarial tests. Do not apply this migration to production until those code paths and access policies have passed review.
