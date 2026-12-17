# Project handover (2026-12-17)

Read this first. Statuses: PASS, FAILED, PENDING, BLOCKED, NOT VERIFIED. "Live" means checked on `https://www.hrremedy-india.com`; "local" means checked only on a development machine.

## State

| Area | Status | Evidence | Next action |
|---|---|---|---|
| PR #1 | PASS (live) | Merged as `fa98a23`. Vercel deployment succeeded. Last commit before it: `3b96927`. | None |
| Live website | PASS (live) | 181 crawled pages return 200. 0 broken internal links, 0 canonical mismatches, 0 JSON-LD errors. 128 browser checks with no errors, broken images or overflow. | Recheck after each release |
| robots.txt and sitemap | PASS (live) | Production origin, 84 sitemap URLs. | Submit the sitemap in Search Console |
| Supabase content | PASS (live) | All nine migrations applied (owner confirmed). Anonymous reads return published content only; drafts, leads and revisions are denied. | Do not rerun migrations or the content import |
| Full CMS coverage | PASS (local), PENDING release | Branch `feature/cms-completion`. 210 sections: 159 editable, 44 copy editable, 7 code-controlled. No database migration. | Review the follow-up PR. Merge only with the owner's approval |
| Technology library | PASS (local), PENDING release | Add, edit, upload a logo, reorder, hide, assign to areas and programmes. | Same PR |
| Admin sign-in and publishing on the live site | NOT VERIFIED | No staff credentials were used. Sign-in, publish, restore and the editor role were tested only against an in-memory stand-in for Supabase. | Owner signs in and publishes one small change |
| RLS and database guard tests | BLOCKED | 18 tests in `tests/integration` need a local Supabase stack (Docker). | Run `npm run test` with a local stack |
| EmailJS | Code PASS, delivery NOT VERIFIED | Staff recipient is fixed on the server. No real message has been sent. | One approved live test enquiry |
| Search Console | NOT VERIFIED | No access. | Follow [SEARCH-CONSOLE-SETUP.md](seo/SEARCH-CONSOLE-SETUP.md) |
| Core Web Vitals, external links | NOT VERIFIED | Not measured. | Run PageSpeed Insights after the release |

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
2. Live check of admin sign-in and publishing by an owner.
3. 135 titles are over 60 characters, mostly because of the brand suffix. Shortening it is the owner's decision.
4. Two draft guide pages need review before publishing: `/training/hr/freshers` and `/training/clinical-research/life-science-graduates`.
5. Tools without an approved logo show an icon and the full name. Upload logos only with permission.
6. `VideoObject` structured data needs real upload dates for the videos, which are not recorded.

Leave the modified screenshots in `docs/visual-audit/final/` and the untracked prompt files in the working folder alone. `CODEX-MASTER-PROMPT.md` must stay out of Git.
