# Biz3X CRM Template Lock and Automation Rules

## Non-negotiable rule

The template selected by an authorised user in the CRM is the single source of truth for that campaign or automated email workflow. Automation must send that exact approved template without redesign, rewriting, rearranging, restyling, or changing its content.

## CRM selection and versioning

- Add a template selector to the CRM campaign/workflow setup.
- Show a rendered preview and identify the selected template by immutable template ID and version.
- A campaign must save the selected template ID and version before it can be activated.
- Store the approved subject, HTML, plain-text alternative, sender display configuration, and allowed merge-field schema as one versioned template snapshot.
- When a campaign is activated, pin it to that snapshot. Editing the library template later must not silently alter an active campaign.
- To change an active campaign's template, require an authorised user to select and approve a new version explicitly.
- Keep the previously locked Biz3X Design 2 prospecting template unchanged. It remains its own protected template/version.

## Automation execution

- Automation must load the campaign's pinned template snapshot. It must never generate replacement HTML or rewrite copy at send time.
- Only documented merge fields may be substituted, e.g. recipient first name, business name, approved offer, consultation URL, unsubscribe URL, and campaign-specific fields.
- Merge substitution must escape untrusted values for HTML text/attribute contexts. URLs must be validated against allowed schemes.
- Missing required merge fields must block the send and create an actionable CRM error; do not invent content.
- Preserve exact HTML structure, CSS, images, CTA text, CTA destination, spacing, typography, colours, footer and legal/unsubscribe elements.
- Do not add/remove sections, change CTA wording, insert promotional copy, or alter the layout.
- Provider adapters may transform only what is technically required for transport. They must not alter the authored template. If a provider cannot preserve the approved HTML, mark it incompatible and do not silently downgrade.
- Generate a plain-text alternative from the approved template at approval time and pin it with the version; do not create a materially different message.

## Change detection and audit

- Calculate and store a cryptographic hash of the approved HTML and subject.
- Verify the hash immediately before dispatch. A mismatch blocks the send.
- Log template ID/version/hash, campaign ID, provider, merge-field names, actor/automation identity, and dispatch result.
- Keep an audit trail of template creation, edits, approvals, campaign selection, version changes and test sends.
- Test sends must be clearly marked as tests and sent only to authorised internal test recipients unless separately approved.

## Acceptance tests

1. CRM campaign saves a selected template ID and immutable version.
2. Campaign dispatch uses the exact pinned HTML and subject.
3. Changing the library template after campaign activation does not affect that campaign.
4. Only approved merge fields are substituted; HTML structure and fixed copy remain byte-for-byte stable apart from substitutions.
5. Unknown/missing required fields block dispatch.
6. HTML hash mismatch blocks dispatch.
7. Provider fallback/retry uses the same template snapshot and stable idempotency key.
8. A provider that modifies or cannot preserve the template is not eligible for that template.
9. Existing Design 2 template remains unchanged.
