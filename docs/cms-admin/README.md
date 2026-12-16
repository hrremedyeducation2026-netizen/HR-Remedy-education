# Supabase CMS, staff admin and enquiries: handover

| Doc | For |
|---|---|
| [SETUP.md](SETUP.md) | environment variables, Auth settings, migrations, backup and rollback, import, cutover, PowerShell commands |
| [FIRST-OWNER.md](FIRST-OWNER.md) | creating the first owner by hand (SQL) |
| [EMAILJS.md](EMAILJS.md) | template variable mapping and when email is sent |
| [SCHEDULER.md](SCHEDULER.md) | Vercel schedule and optional pg_cron for the notification worker |
| [ADMIN-GUIDE.md](ADMIN-GUIDE.md) | how staff use the admin |

## Status (2026-12-16)

"Verified locally" means tested against the isolated local Supabase stack (Docker, ports 553xx).
There is no separate hosted staging project, and the hosted production project was not used for
testing.

| Item | Status |
|---|---|
| Google verification file `/googlede3553f73dfe7877.html` (exact bytes, no redirect, no auth) | implemented and verified locally; **not yet deployed** (live URL is 404) |
| Migrations 0100–0600: roles, RLS, storage policies, last-owner rule, audit, leads, outbox, import | implemented and verified locally (32 policy/integration tests); not applied to hosted project |
| Rollback script (guarded) | verified locally: guard refuses with data; full run leaves no objects; migrations re-apply |
| Staff auth: login, reset, MFA (TOTP), fresh sign-in for staff changes, no public sign-up | implemented and verified locally |
| CMS: pages, homepage copy, training, FAQs, stories/videos, testimonials, trainers, certifications, awards, blog, settings; draft/preview/publish/rollback; cache revalidation | implemented and verified locally (browser proof 13/13) |
| Media library, organisations (paged), SEO/redirects + keyword map, staff, audit | implemented and verified locally (browser smoke 20/20) |
| Enquiry intake (both forms → one validated server route), idempotency, honeypot, rate limits, inbox, notes, follow-ups, assignment, CSV export | implemented and verified locally |
| EmailJS server dispatch, outbox, retries, uncertain state, worker | implemented; unit-tested with a stubbed EmailJS; **blocked**: no EmailJS keys exist in `.env` or Vercel, and a live test needs approval |
| Content importer (dry run default, never overwrites) | verified locally (161 entries + 134 organisations, re-run inserts 0); not run against hosted project |
| Vercel schedule `notification-outbox` | configured in `vercel.json`; takes effect on deploy |
| `ALLOW_INDEXING` | kept `false`; noindex everywhere |
| Live site | nothing deployed or changed |

Checks run: `npm run typecheck:web`, `npm run lint:web`, `npm test` (158 tests), production build,
client-bundle secret scan (clean), Playwright screenshots at desktop and mobile with and without
reduced motion, accessibility review of admin and forms (serious findings fixed).

## Known limits
- The `/about`, `/leadership`, `/training-methodology`, `/industry-connections`,
  `/industry-expert-trainers`, `/placements` and `/gallery` pages, the contact layout copy, the policy
  pages, `/grievance` and the free student tools still render from code. Their content isn't in the CMS yet.
- Homepage section order is fixed; only the "paths" section can be hidden.
- After a failed submit, some simple admin forms (invite staff, add organisation, add redirect, add
  note) show the error but clear what was typed. The content editor and the public forms keep input.
- Success-stories CTA stays hidden until a verified combined playlist URL is set in Site settings.

## Pending operations: need your approval
1. Push migrations 0100–0600 to Supabase project `kfruedjtlailujooriyo` (`supabase db push`, after a dump).
2. In Supabase Auth, set the redirect URLs, turn off sign-up and enable TOTP (SETUP.md §2).
3. Add the Vercel environment variables in SETUP.md §1 (`SUPABASE_SECRET_KEY` and `CRON_SECRET` are new secrets; you enter them).
4. Create the first owner (FIRST-OWNER.md). You choose the email.
5. Deploy to production. This publishes the Google verification file and the admin.
6. In Search Console, click **Verify** for the file method, then submit `https://www.hrremedy-india.com/sitemap.xml`. An HTTP 200 alone doesn't prove verification.
7. Run the remote import: `npx tsx scripts/cms/import-content.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo`.
8. Supply the EmailJS keys (Production only) and authorise one live test enquiry.
9. Set `NEXT_PUBLIC_DEMO_MODE=false` so the public forms submit for real.
10. Later, and separately: `CMS_READ_SOURCE=supabase` (cutover) and `ALLOW_INDEXING=true` (launch).
