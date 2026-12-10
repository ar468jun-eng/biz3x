# Biz3X Website

Marketing website foundation for **Biz3X — Business Growth. Simplified.**

## Stack
- React
- Vite
- Lucide icons
- Cloudflare Pages-compatible static build

## Local development
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

Vite outputs the static site to `dist/`.

## Cloudflare Pages settings
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

Connect this GitHub repository to Cloudflare Pages and enable deployments from the chosen production branch.

## Environment variables
The `.env.example` file documents the public Supabase browser configuration for the next integration phase:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Do not commit real credentials. Never expose a Supabase service-role key in browser code.

## Current implementation notes
- This is the first public marketing-site foundation.
- The enquiry form currently opens the visitor's email application; it does not yet persist enquiries to Supabase or send server-side notifications.
- Client login, staff dashboards, newsletter, blog CMS, booking, subscriptions, invoices and payment workflows are planned for subsequent secure implementation.
- Public contact details and social profile links should be reviewed before launch.
- Legal pages and consent-managed analytics still need to be implemented before production launch.
