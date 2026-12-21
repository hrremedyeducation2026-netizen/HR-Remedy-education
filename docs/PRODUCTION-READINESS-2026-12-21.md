# Production readiness review, 2026-12-21

Nothing here is committed, migrated or deployed. All results are from a local production build (`next start`, port 3200, no Supabase claims).

## Migration `20261221000100_homepage_claims_and_awards.sql`

**Tested** on an in-process Postgres (PGlite) with stubbed `auth`/`storage` schemas: all 10 migrations applied in order, then the new one re-run.
- Claims: `years` 20, `clients` 1250, `alumni` "1" + " Lakh", all `verification: management`. `awards` hidden. `hours` added hidden with `pending`. `programmes` untouched.
- Awards: with the 24 original awards pre-seeded, plus one editor-made draft award: 32 new published, 24 old archived (not deleted), the editor draft untouched.
- Repeatable: a second run changes nothing (versions, revisions and counts identical). Review fix: the first version bumped versions on every run; the claim patch is now skipped when already applied.
- Rollback added: `supabase/rollback/20261221000100_homepage_claims_and_awards_rollback.sql` (archives new awards, republishes old, restores claims to computed values; deletes nothing).

**Not tested:** a real Supabase project. PGlite stubs `auth.*`, `storage.*` and `gen_random_bytes`; RLS policy behaviour with real roles was not exercised.

**Execution plan (needs your approval):**
1. Database: the Supabase project named in `NEXT_PUBLIC_SUPABASE_URL` (production). There is no staging project in the repo.
2. Back up first: Supabase dashboard, Database, Backups (point-in-time or a manual `pg_dump` of `content_entries`, `content_drafts`, `content_revisions`).
3. Apply with `psql "$DATABASE_URL" -f supabase/migrations/20261221000100_homepage_claims_and_awards.sql` (or `npm run db:migrate` if that targets Supabase; check first).
4. Verify: `select slug, published->>'value', published->>'verification' from content_entries where kind='metric'` shows 20 / 1250 / 1; `select count(*) from content_entries where kind='award' and status='published'` is 32.
5. Revalidate the site (`/api/revalidate`) so the homepage reads the new claims.
6. Rollback if wrong: the rollback file above.

## Awards

See `docs/awards-comparison.md`. 32 of 32 match the document by year, title and issuer; no duplicates. 21 kept old entries keep their certificate panel link; 11 added entries have none; 3 old entries were replaced because the document words them differently (needs management to confirm).

## SEO

Structure after review: 20 pages and 5 redirects. Change from the earlier plan: `diploma in clinical research` now has its own page (`/diploma-in-clinical-research`): different intent (choosing between diploma, PG diploma and short courses), and it does not claim a programme that does not exist. The 5 redirects are exact word-order or wording variants of one page, with identical intent:

| Redirected keyword | Destination | Why no separate page |
|---|---|---|
| post graduate diploma in clinical research | /pg-diploma-in-clinical-research | "post graduate" = "pg"; same programme, same searcher |
| clinical research courses pune | /clinical-research-course-in-pune | Same local intent |
| courses in clinical data management | /clinical-data-management-courses | Word order only |
| medical coding classes in pune | /medical-coding-course-in-pune | "classes" = "course"; same local intent |
| medical coding classes | /medical-coding-course | Same intent |

A redirect keyword can still rank: Google treats the destination as the answer and the destination page includes the phrase in its copy.

**Tested locally (203 pages crawled with `scripts/seo/audit.ts`):** all 200; 1 H1 on every page; canonical matches on every page; titles at most 65 characters; no JSON-LD errors; no images without alt; 0 broken internal links; 0 redirect chains; 0 internal links pointing at a redirect; sitemap lists all 20 keyword pages with no duplicates; robots.txt allows `/`, blocks `/api/` and `/admin`, lists the sitemap; no brand name in any keyword-page title, slug or H1.
**Findings:** 95 pages have descriptions outside 120-160 characters (mostly existing pages, including tool and counselling pages); one keyword page, `/medical-coding-course`, is exactly 120. Duplicate titles/descriptions exist only on filtered query-string variants (`?area=`, `?programme=`) of `/placements`, `/counselling`, `/free-student-tools/*`, `/industry-connections`; they share a canonical with the unfiltered page. 8 pages are deliberately noindex (policies, `/compare`, `/saved`, `/verify-certificate`). The home, `/about` and `/contact` titles carry the brand (existing, not keyword pages).
**Added from review:** category pages now link to every keyword page of their category (`/training/clinical-research` links the 20), so no keyword page depends only on the sitemap.
**Needs live data / Search Console:** Core Web Vitals (field data), indexing status, real rankings and search volume, rich-result validation of the FAQ/Breadcrumb/Organization JSON-LD with Google's tool, mobile usability report, live robots.txt fetch. Lighthouse lab runs were not done.

## Thumbnails and galleries

53 specifications (`docs/course-thumbnails/brief.csv`, `packages/content/data/course-thumbnails.json`); 0 delivered; none marked ready. `verify.ts`: 53 mapped, 0 ready, 53 not delivered, 0 problems.

Workflow: (1) produce one 2D WebP per row, 16:9, 1280x720, at most 120 KB, named exactly as in `file`; (2) place in `apps/web/public/assets/course-thumbs/`; (3) `npx tsx scripts/course-thumbnails/verify.ts`; (4) set `ready: true` per file in the JSON (re-running `build-spec.ts` keeps flags); (5) rebuild. Cards switch only for ready entries. Original images stay in the galleries.

Original images: `public/assets/images` holds 18 files, 9 of them shared batch photos; every programme gallery comes from per-area sets (HR: classroom-batch, learners-with-certificates, batch-group-office; other areas share 2 or 3 batch photos). **No original image is course-specific**; all are shared by training area. Gallery keyboard and dialog behaviour verified (below).

## Videos

All 13 verified with YouTube's public oEmbed endpoint (no key, only the video ID is sent) and thumbnail requests: 13 of 13 available, thumbnails load (200), channel is the HR Remedy India channel. Categories match: HR 4, Clinical Research 5, Digital Marketing 4. Titles are retrievable (oEmbed returns them, for example "Clinical Research Training | Vaishnavi's Review"); they are **not stored yet**, cards still say "<area> student testimonial". There is no server-side YouTube integration or API key in the repo, so additional channel videos cannot be listed without one. Adding titles, or a key stored only as a server-side variable, needs your decision.

## Accessibility (axe-core 4.x, WCAG 2.0/2.1/2.2 A and AA plus best practice)

Pages: home (desktop, mobile, reduced motion), course page, keyword page, awards, stories. Result: no colour-contrast, name, role, label or alt violations. One finding on every page, `region`: the `.strip` element in `SiteChrome.tsx:588` is outside a landmark (existing, best-practice level, moderate). Not fixed here.
Keyboard, tested with Playwright: video thumbnails are buttons with descriptive labels; focus ring 3px visible; the dialog opens, moves focus in, closes on Escape and Close, and returns focus to the thumbnail; iframe has a title; the scroll strips are focusable with a label and Previous/Next buttons that scroll. Course gallery dialog opens, takes focus, ArrowRight moves, Escape closes. First Tab stop is "Skip to main content". Mobile menu button has a label and `aria-expanded`. Under reduced motion the strip uses non-smooth scrolling.
Caveat: once focus is inside the YouTube iframe, Escape is handled by YouTube, not the dialog; the Close button remains reachable. The accessibility-lead agent review was **not** run (agents were not launched, since not requested); this section is my own automated and keyboard testing, not a manual screen reader test.

## Regression results

- ESLint: pass. TypeScript: pass. Unit tests: 27 files passed, 2 skipped; 275 tests passed, 18 skipped. Production build: pass.
- Playwright (Chromium installed, run against `next start`): `pillar-pages` 6/6, `public` 9 passed 1 skipped (mobile skip-link), `tools` 2/2, `contact-strip`, `programme-sweep` passed; `curriculum` **2 failed**: `/training/hr/generalist` and `/training/hr/pg-diploma-hrm` expect a module-hours label that renders only when the curriculum comes from the database (`Curriculum.tsx`, `m.hours`). Local build has no database, so none renders. Not touched by this work; I did not run a baseline build to prove it. Not run: `enquiry`, `portals`, `cms/` specs (need accounts, a live backend or write enquiries).

## Before production

1. Approve and run the migration per the plan above (with backup).
2. Management confirms: hours figure, the 3 replaced awards, the 1250 and 1 Lakh figures' evidence.
3. Decide on video titles and any YouTube key.
4. Deliver the 53 thumbnails, verify, mark ready.
5. Update CMS-held SEO copy for the pillar and category pages (production reads the CMS); a saved header label in the CMS would still read "Free Student Tools".
6. Search Console: submit the sitemap, inspect the 20 new URLs; watch coverage, Core Web Vitals and queries for 2-4 weeks.
7. Confirm the `curriculum` e2e failures against a database-backed run.
8. Commit, PR and deploy only after your approval.
