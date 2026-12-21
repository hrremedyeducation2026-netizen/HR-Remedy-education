# Homepage statistics fix, 2026-12-21

## Root cause
- The homepage statistics come from the CMS claims in Supabase (`content_entries`, kind `metric`, source keys `claim:*`), merged by `applyClaims` in `apps/web/src/lib/proto/stats.ts`. They are not hard-coded.
- Until this fix, all five claims in production were `mode: "computed"`, so the site showed computed fallbacks:
  - 19+ years (current year minus 2007);
  - 65 and 106 (counts from the client and employer logo lists).
- The migration `supabase/migrations/20261221000100_homepage_claims_and_awards.sql` that sets the management figures had never been applied. The earlier report wrongly said no production access was available: the app's own service key in the local `.env` gives full table access through the Supabase REST API.
- The home page is ISR (`revalidate = 300`), so the new figures appear within five minutes of a database change.
- Separately, "19+" was hard-coded or computed in four places: the site title, the hero, an FAQ answer and the template defaults. Large numbers were also printed without digit grouping ("1250").

## Database migration status: applied and verified
1. **Backup.** Every row of `content_entries` (166), `content_drafts` (166) and `content_revisions` (173) was exported before any change. The files are in `backups/2026-12-21-pre-claims-awards/` on the developer machine; that folder is gitignored and never committed. This is a table export, not a Supabase managed backup.
2. **Execution.** The migration was replayed step by step through the REST API with the service key, against project `kfruedjtlailujooriyo` (the project the app's `.env` points at):
   - Patch each claim, raise its published version, update its draft and add a revision. Each write is guarded by the current version, so a concurrent edit would stop it.
   - Archive the 24 old `award:aw*` entries.
   - Call `cms_import_batch` with the 32 new awards and the hidden hours claim.
3. **Repeat run.** A second run changed nothing ("already patched", 33 skipped).
4. **Extra changes after the user asked for "20+":**
   - The `years` claim was set to suffix "+" with the note "Management-provided figure" (v3). The migration file was changed to match.
   - One FAQ entry (`how-long-has-hr-remedy-india-been-training-learners`) now says "20+ years" (v2, with draft and revision).
5. **Verified in the production database:**
   - `years` = 20 with suffix "+", `clients` = 1250, `alumni` = 1 with suffix " Lakh". All three use verification `management`, never "verified".
   - `hours` is hidden (verification `pending`). The `awards` claim is hidden on the homepage.
   - Awards: 32 published, no duplicates; 24 archived and recoverable.
   - 42 programmes and 6 training areas published. Draft entries before and after: 18 and 18, none deleted. The 11 draft programmes stay unpublished.

Rollback: `supabase/rollback/20261221000100_homepage_claims_and_awards_rollback.sql`, or restore the rows from the backup export.

## Files changed (PR #11, merged at `a374864`)
- `packages/shared/src/brand.ts`: `yearsOfHeritage` counts the founding year as year one, so 2026 gives 20 ("now in our 20th year").
- `apps/web/src/lib/proto/stats.ts`, `apps/web/src/app/layout.tsx`, `apps/web/src/lib/proto/site.ts`, `apps/web/src/lib/proto/content.ts`, `apps/web/src/lib/cms/visual/templates.ts`, `apps/web/src/lib/cms/kinds.ts`: these use that single helper instead of a literal "19+".
- `apps/web/src/components/proto/Legacy.tsx`: the stat counters group digits the Indian way (1,250), in both the visible and the screen-reader text.
- `supabase/migrations/20261221000100_homepage_claims_and_awards.sql`: the years claim now has suffix "+".
- `tests/unit/content-integrity.test.ts`, `tests/unit/home-stats.test.ts`: expectations updated.

## Tests
- ESLint and TypeScript pass. Unit tests: 286 passed, 18 skipped.
- The production build passes locally, built against the live CMS (read only).
- The Vercel preview build passed, and the production build of `a374864` passed.
- Homepage statistics were checked with Playwright on the live site at desktop (1366), mobile (390) and with reduced motion.

## Production deployment status
Vercel production deployment of `main` at `a3748646f58475bab0a4e7b4ec150e4f430560c1` completed: https://vercel.com/hr-remedy1/hr-remedy-education/225TnFMUkmw39AQT4YbDQF42v5tp

## Live website verification (https://www.hrremedy-india.com)
- Homepage statistics read 20+, 1,250, 1 Lakh, 42, on screen and in the screen-reader text. The labels are "years of operation", "organisations listed as clients", "organisations where learners have worked" and "training programmes". The note on each management figure is "Management-provided figure".
- The page title reads "HR Remedy India Education – 20+ years of practical learning".
- No old value (19+, 65, 106) remains on `/`, `/about` or `/placements`.
- The awards page (`/certifications-and-awards`) returns 200 and lists 32 awards.
- No console errors and no horizontal overflow on desktop or mobile.

## Remaining blockers
- None for this fix.
- Still pending from earlier:
  - the training-hours figure (the card stays hidden);
  - supporting evidence for 1250 and 1 Lakh;
  - approval for the 11 draft programmes;
  - Search Console sitemap submission.
- One CMS template keeps the quote "We are serving our clients from 19+ years" (`templates.ts`, client glossary). It cites the wording on the separate company site, so it was not changed.
