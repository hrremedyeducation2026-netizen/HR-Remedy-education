# Project handover (updated 2026-12-18)

Read this first. Statuses: PASS, FAILED, PENDING, BLOCKED, NOT VERIFIED. "Live" means checked on `https://www.hrremedy-india.com`; "local" means checked only on a development machine.

## State

| Area | Status | Evidence | Next action |
|---|---|---|---|
| PR #1 | PASS (live) | Merged as `fa98a23`. Vercel deployment succeeded. Last commit before it: `3b96927`. | None |
| PR #2 (full CMS) | PASS (live) | Merged as `cdd7c5c` on 2026-12-18. Vercel deployment succeeded for that commit. Rollback point: `fa98a23`. | None |
| Live website after PR #2 | PASS (live) | 93 key URLs have the same text, titles, descriptions, canonicals, robots tags, links and images as before the merge. 128 browser checks (16 pages, 8 widths) found no console errors, broken images or overflow; each page has one h1, four social links and one footer. | Recheck after each release |
| robots.txt, sitemap, Google file | PASS (live) | Production origin, 84 sitemap URLs, the two draft pages are absent and return 404. The Google verification file is byte-identical to the repository copy. | Submit the sitemap in Search Console |
| Admin privacy | PASS (live) | Signed-out visits to every admin page redirect to `/admin/login`, which is `noindex`. The cron and revalidate endpoints return 401 without their secret. | None |
| Supabase content | PASS (live) | All nine migrations applied (owner confirmed). PR #2 added no migration. | Do not rerun migrations or the content import |
| Full CMS coverage | PASS (live code), editing NOT VERIFIED live | 210 sections: 159 editable, 44 copy editable, 7 code-controlled. | Owner test below |
| Technology library | PASS (live code) | 81 tools; 16 use an icon because no approved logo exists. | Upload logos only with permission |
| Admin sign-in and publishing on the live site | NOT VERIFIED | No staff credentials were used. Tested against an in-memory stand-in for Supabase (7 browser tests). | Owner test below |
| RLS and database guards | PASS (local, PGlite) | All nine migrations applied to an in-process Postgres (PGlite) with stubbed auth and storage: 287 checks passed, 0 failed. The 18 tests in `tests/integration` still need a real local Supabase stack, which this machine cannot run. | Run `npm run test` with a local stack on a machine with Docker |
| EmailJS | Code PASS, delivery NOT VERIFIED | Staff recipient is fixed on the server. No real message has been sent. | One approved live test enquiry |
| Search Console | NOT VERIFIED | No access. | Follow [SEARCH-CONSOLE-SETUP.md](seo/SEARCH-CONSOLE-SETUP.md) |
| Performance | Lab only (live) | Lighthouse 13.9 on this machine, see [TECHNICAL-SEO-AUDIT.md](seo/TECHNICAL-SEO-AUDIT.md). Accessibility 100, SEO 100, Best Practices 96, CLS 0, LCP 2.8 s or less on mobile. Total Blocking Time is high. No field data: the PageSpeed Insights quota ran out. | See open item 3 |

## How shared content works now

- `apps/web/src/lib/cms/visual/templates.ts` and `shared-templates.ts` list every page section and its built-in text. The CMS stores only values that differ.
- `apps/web/src/lib/cms/site-content.ts` works out the differences on the server and passes them to client components through `components/cms/SiteContent.tsx`. With no edits, nothing is passed and pages render the built-in values.
- A new field needs a manifest entry and a component that reads it. `tests/unit/visual-cms.test.ts` fails if a field is never read.
- After an edit to a shared list, that list travels with every page (the complete technology library is about 31 KB before compression). If this becomes a concern, send it only to pages that show tools.
- Page thumbnails: `BASE_URL=https://www.hrremedy-india.com npx tsx scripts/cms/thumbs.mts`.

## Tests

- `npm run typecheck:web`, `npm run lint:web`, `npm test` (223 passed, 18 skipped, see above).
- `tests/e2e/cms/shared-content.spec.ts`: 7 browser tests against `tests/e2e/cms/fake-supabase.mjs`. The header of the spec explains how to run it.
- Always pass `--output=<temp folder>` to Playwright. Otherwise it empties `tests/reports/playwright-artifacts`, which is tracked in Git.

## Operations

- Vercel deploys `main` automatically. To roll back, use [ROLLBACK-GUIDE.md](production/ROLLBACK-GUIDE.md). Do not reverse database migrations.
- The outbox cron runs every 15 minutes (`vercel.json`). Delivery history is not verified.
- Never use a production database for tests that write.

## Open items

1. One live test enquiry (needs the owner's approval, a student address and a test phone number).
2. Live check of admin sign-in and publishing by an owner. Steps:
   1. Sign in at `/admin/login` with the owner account.
   2. Open **CMS → Placements**, section **Placement questions**, and note the heading (built-in text: "Placement FAQs").
   3. Add one word to the heading, select **Save draft**, then **Preview**. The live page must not change yet.
   4. Select **Publish** and confirm. Within a minute the heading changes on `/placements`.
   5. Open **History** and select **Restore version** on the version before your change, then confirm. Restoring publishes at once, and the heading returns to its original text. If History shows no earlier version (first edit of this page), type the original heading back and publish again.
   6. Sign out and confirm that `/admin/cms` redirects to the sign-in page.
3. Total Blocking Time is high (home page: 7.4 s mobile and 3.0 s desktop in the lab). With reduced motion forced, desktop TBT falls to 0.8 s, so the start-up of decorative animations causes most of it. Next step: start those effects after the page becomes idle or visible, then measure again. This changes the site, so it needs its own reviewed release.
4. Titles: 67 of 93 key pages have titles over 60 characters, but the part before the brand is 61 characters or fewer on every page. Search results therefore show the full keyword part and cut only the brand suffix. Shortening the suffix would drop "Education" from the brand, so titles were left unchanged. Ten titles use the shorter suffix "| HR Remedy India" on purpose to stay within 60 characters.
4. The two draft guide pages (`/training/hr/freshers` and `/training/clinical-research/life-science-graduates`) were removed on 2026-12-29. `/hr-courses-for-freshers` and `/clinical-research-courses-for-life-science-graduates` replace them.
5. Tools without an approved logo show an icon and the full name. Upload logos only with permission.
6. `VideoObject` structured data needs real upload dates for the videos, which are not recorded.

Leave the modified screenshots in `docs/visual-audit/final/` and the untracked prompt files in the working folder alone. `CODEX-MASTER-PROMPT.md` must stay out of Git.
