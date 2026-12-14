# Biz3X CRM Template Preview and Responsive Client View

## CRM editor experience

Every selectable email template must have a live preview panel. The preview is rendered from the exact saved HTML template and the currently selected sample/CRM merge data. It must not be a separately recreated approximation.

Provide an always-visible preview control with two viewport modes:
- **Desktop** — wide email-client preview, with a representative 600–680px message canvas.
- **Mobile** — narrow phone-width preview, with responsive scaling and vertical scrolling.

The user can switch between Desktop and Mobile at any time without changing the template, its saved content, or the campaign configuration. Show the selected mode clearly.

## Preview behaviour

- Render the selected template in an isolated, sandboxed preview frame so template CSS and markup cannot affect the CRM application.
- Render the exact HTML and inline styles that will be sent, with only the approved merge-field substitutions applied.
- Use realistic sample values for missing preview-only fields, visibly marked as preview data. Preview sample values must never be sent.
- Include a subject-line preview and sender/from display above the message body, as email clients commonly show them.
- Support vertical scrolling for long messages. Do not crop, reflow manually, or replace sections to make the preview fit.
- Keep image dimensions, CTA placement, footer, unsubscribe links, typography, colours, spacing and all authored content intact.
- Do not load arbitrary scripts from a template. Disable scripts and isolate external resource loading; allow only approved image/resource URLs.
- Show a clear warning if remote images are blocked or unavailable, because some email clients do not automatically display images.
- The preview must not send email, change template state, or count as a test send.

## Fidelity and client differences

- Desktop and Mobile are viewport previews, not a guarantee that every email client renders identically. Email clients have different CSS support and image-loading behaviour.
- Preserve email-safe markup and inline CSS. Where possible, add optional client rendering checks (e.g. Gmail/Outlook compatibility) without rewriting the approved template.
- If a template has a known mobile overflow or unsupported feature, show a diagnostic warning; do not silently edit the template. The user must create and approve a new template version to change it.

## Approval and dispatch integrity

- The live preview must use the same immutable template version pinned to the campaign.
- Before dispatch, verify the approved template hash. The preview cannot alter the snapshot or bypass hash verification.
- The selected Desktop/Mobile toggle is a preview-only setting and has no effect on the email delivered.
- Include acceptance tests for both viewport modes, merge substitution, script isolation, blocked images, long-message scrolling, no accidental send, and unchanged template snapshot.

