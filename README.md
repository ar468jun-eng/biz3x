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
