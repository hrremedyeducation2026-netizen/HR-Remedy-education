# Production environment checklist (Vercel, Production scope)

The owner reports these values are configured. This audit could not read the values back: the Vercel connection has no access to the project. The names below are the ones the code actually reads (`git grep process.env` in `apps/web/src`, 2026-12-17).

Local environment-name check (2026-12-17), values not displayed: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` are non-empty in a local env file. The five `EMAILJS_*` settings and `CRON_SECRET` are present but empty locally. No storage-bucket env variables are used; bucket names are fixed in code and migrations. This does not verify Vercel Production values.

## Required

| Name | Purpose | Example / rule |
|---|---|---|
| `SITE_URL`, `NEXT_PUBLIC_SITE_URL` | Canonical origin | `https://www.hrremedy-india.com` (hyphen, https, www) |
| `ALLOW_INDEXING` | Enables robots `Allow` and `index` | `true` in Production only |
| `NEXT_PUBLIC_DEMO_MODE` | Demo UI | `false`. Ignored in a Vercel production build anyway |
| `DATABASE_PROVIDER` | Data layer | `supabase` |
| `CMS_READ_SOURCE` | Public pages read published CMS content | `supabase` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project | `https://kfruedjtlailujooriyo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe key | `sb_publishable_…` |
| `SUPABASE_SECRET_KEY` | Server-only key for lead intake and outbox | secret. Never `NEXT_PUBLIC_` |
| `ADMIN_PANEL_ENABLED` | Turns on `/admin` | `true` |
| `EMAIL_PROVIDER` | Selects EmailJS | `emailjs` |
| `EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_TEMPLATE_STAFF`, `EMAILJS_TEMPLATE_STUDENT` | EmailJS REST send | Private key is secret. Templates `template_dyh4i6g` (staff) and `template_52rbsl8` (learner) |
| `CRON_SECRET` | Bearer token for `/api/cron/notifications` (Vercel Schedule every 15 minutes) | random, 32+ characters |

## Optional

| Name | Purpose |
|---|---|
| `REVALIDATE_SECRET` | Lets the worker call `/api/revalidate`. Not needed when publishing from `/admin` |
| `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID` | Analytics, loaded only after consent |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Meta-tag verification (the HTML file method already works) |
| `NEXT_PUBLIC_STUDENT_SUCCESS_PLAYLIST_URL` | Combined YouTube playlist. Leave unset until a real playlist exists |
| `CDN_BASE_URL` | Only if media moves to a CDN |

## Not needed

- `APP_ENV`: production is detected from Vercel's `VERCEL_ENV`. `APP_ENV` is read only on self-hosted servers without `VERCEL_ENV`.
- `ADMIN_PANEL_PATH`: not read by the code. The admin path is fixed at `/admin`.
- Storage bucket variables: the bucket names (`media-drafts` and the public media buckets) are fixed in code and in the migrations.

## What production can never do (enforced in code)

| Risk | Guard |
|---|---|
| localhost, http or `*.vercel.app` origin | `lib/site.ts` replaces it with `PRODUCTION_ORIGIN` when `VERCEL_ENV=production` or `ALLOW_INDEXING=true` |
| Demo or simulated enquiries | `config/app.ts`: demo is off whenever `NEXT_PUBLIC_VERCEL_ENV=production` |
| Captured (not sent) email | `lib/server/config.ts`: capture runs only off production. Production without EmailJS keys keeps events pending |
| Preview sending real email | Previews are not production, so they always use capture |
| Secret in the browser | No `NEXT_PUBLIC_` secret. The 2026-12-17 bundle scan of `.next/static` found none |

Preview deployments should not have `EMAILJS_*` or `ALLOW_INDEXING` set. Even if they do, they cannot send.

**Preview data risk.** If `SUPABASE_SECRET_KEY` is also set for the Preview scope, a test enquiry on a preview is stored in the production database, though no email is sent. Keep the Supabase secret and `CMS_READ_SOURCE` Production-only, or label preview test enquiries clearly and archive them.
