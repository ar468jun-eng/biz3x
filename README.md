# Biz3X

Biz3X is a React/Vite business-services website with a Supabase-backed client and staff workspace.

## Stack
- React 18 and Vite 6
- Supabase Auth and PostgreSQL
- Cloudflare Pages static hosting
- Lucide icons

## Local development
```bash
npm install
npm run dev
```

## Checks
```bash
npm test
npm run build
```

## Cloudflare Pages
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

Set these environment variables in Cloudflare Pages and local `.env.local`:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the Supabase publishable/anon key only)

Never put a Supabase service-role or secret key in browser code.

## Authentication and recovery
- Supabase Auth is the only authentication provider.
- Public registration creates client accounts; staff accounts are provisioned by Biz3X management.
- Password recovery uses Supabase Auth one-time recovery token hashes (`token_hash` + `type=recovery`) and `verifyOtp`, so a reset can be requested on one device and completed on another.
- The recovery form is enabled only after Supabase verifies the one-time recovery token and establishes a real session. A bare `flow=recovery` URL never authorizes a password change.
- Add these exact redirect URLs to Supabase Auth's allowed redirect URLs: `https://biz3x.pages.dev/` and `http://localhost:5173/` (plus the root URL of any custom production domain you use).
- In Supabase Dashboard → Authentication → Email Templates → Reset Password, set the link to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery&flow=recovery`.
- The reset request sends users to the site root; the custom email template adds the recovery token hash. This avoids dependence on a PKCE verifier stored only in the browser that requested the email.

## Enquiries
The public enquiry form writes to `public.enquiries` using the Supabase anon/publishable key and the existing RLS insert policy. It shows a visible success or error state and includes a basic honeypot field. A honeypot is not a substitute for server-side rate limiting or CAPTCHA; configure an Edge Function or CAPTCHA provider before high-volume public launch.

## Database
The live Supabase project already contains production records. Database changes must be delivered as additive, reviewed migrations. Do not reset the project or recreate existing tables. Existing roles are `owner`, `admin`, `sales`, and `client`; the current schema is a single Biz3X organization/staff workspace with client records, not a multi-tenant customer SaaS yet.

## CI
GitHub Actions runs the Node regression tests and a Vite production build on pushes and pull requests to `main`.

## Public website content
- The public Insights & Blog is available at /insights; individual articles use /insights/<slug>.
- Biz3X owners and admins can manage posts at /insights/manage after signing in. Drafts are private; published posts are publicly readable.
- Blog content is stored in public.blog_posts. Row Level Security permits public reads only for published posts and permits content management only for active owner and admin profiles.
- The initial editorial library contains four practical articles. New articles can be created, edited, published or returned to draft from the content studio.
- Service pages contain related illustrative business scenarios. These are not presented as named-client results or verified performance claims.
- The public sitemap is public/sitemap.xml; update it when adding important public routes or initial editorial URLs.

## Client payments
- Biz3X currently uses its existing manual payment-link and payment-verification workflow. No payment gateway is embedded in the public website.
- Admins issue a custom payment link or instructions with the invoice; the payment remains pending until Biz3X verifies it in the client workspace.
- All recurring service subscriptions require a minimum initial commitment of six months. One-time projects follow their individually agreed scope, timeline and payment terms.


## Outreach unsubscribe and suppression
- The Supabase project includes a private `outreach_suppressions` do-not-contact table and hashed, expiring, single-recipient unsubscribe tokens. Both tables have RLS enabled and are inaccessible to browser roles.
- The public Edge Function `outreach-unsubscribe` handles one-click unsubscribe links. It stores the normalized address in the suppression list and displays a confirmation page. The raw token is never stored in the database.
- Before sending a prospecting email from an authenticated owner/admin workflow, call `createOutreachUnsubscribeUrl(supabase, recipientEmail)` from `src/lib/outreachUnsubscribe.js`. If it returns HTTP 409, do not send. Add `outreachEmailFooter(url)` to the message footer.
- The token-creation endpoint requires a real Supabase session and an active owner/admin profile. Do not expose the service-role key in the browser.
- This helper is available for integration by the outreach sender; existing external Gmail/ChatGPT draft workflows are not automatically intercepted by the website. Until every sender calls this helper and checks the 409 suppression response, do not enable unattended bulk sending.
