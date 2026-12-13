# Biz3X 2.0 — Stage 2 Design System

**Status:** Review draft — not deployed  
**Direction:** Monochrome Precision  
**Typography:** Editorial  
**Motion:** Bold  
**Surface strategy:** Mixed dark surfaces

## Design intent
A premium, editorial technology and business-operations brand. The system should feel precise and established rather than playful or template-driven. Dark graphite surfaces create depth; a restrained acid-lime accent is reserved for actions, active states and small visual signals.

## Color tokens
| Token | Value | Use |
|---|---|---|
| Background | #08090B | Main canvas |
| Surface | #101215 | Standard cards and content surfaces |
| Raised surface | #171A1E | Hover and elevated panels |
| Soft surface | #0C0E11 | Inputs and recessed panels |
| Primary text | #F1F2F0 | Headlines and key content |
| Muted text | #A3A8A8 | Body copy |
| Subtle text | #747B7D | Metadata |
| Accent | #C7F36B | Primary CTA, focus and selected details |
| Accent ink | #11150A | Text on accent surfaces |
| Border | rgba(231,235,239,.13) | Quiet separation |

## Typography
- Display: Georgia / Times New Roman editorial serif stack.
- Body and interface: Inter with system sans-serif fallbacks.
- Headlines use tighter tracking, confident scale and short line lengths.
- Body copy prioritizes legibility and comfortable line-height.
- No external font service is required for the initial system layer.

## Layout and surfaces
- Alternate the near-black page canvas with graphite sections and raised panels.
- Keep content on a consistent centered grid; preserve the existing responsive breakpoints.
- Use fine, low-contrast borders instead of heavy shadows.
- Use mostly square or subtly rounded corners; avoid pill-heavy UI.
- Reserve lime for high-intent interactions rather than decorative fills.

## Motion
- Bold entrance motion for the hero and section headings.
- Fast, directional card lift and border emphasis on hover.
- CTA sheen is brief and interaction-triggered.
- No continuous ambient animation that competes with content.
- Respect prefers-reduced-motion and disable non-essential movement.

## Interaction and accessibility
- Preserve visible keyboard focus and readable contrast.
- Accent focus rings use a low-opacity lime halo.
- Buttons retain clear labels and distinct hover/focus/disabled states.
- Form fields use dark recessed surfaces with clear borders and labels.
- Motion is removed when the user requests reduced motion.

## Scope of this stage
This stage introduces the visual token layer and homepage style overrides only. It does not alter routing, Supabase, authentication, forms, database schemas, pricing logic, the six-month minimum subscription policy, or any operational workflows.

## Review checklist
- [ ] Desktop and mobile visual review
- [ ] Contrast and keyboard-focus review
- [ ] Form readability and validation-state review
- [ ] Reduced-motion review
- [ ] Cross-browser review
- [ ] Build and regression tests before merge/deployment

**Release rule:** Do not merge or deploy this draft until the owner approves the visual direction and review build.
