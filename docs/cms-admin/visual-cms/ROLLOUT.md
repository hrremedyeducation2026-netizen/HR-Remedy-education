# Visual CMS rollout

Everything here was verified only on the local Supabase stack (`.env.localstack`, ports 553xx). Nothing was pushed, deployed or written to the hosted project `kfruedjtlailujooriyo`.

## What changes on release

- **New migration:** `supabase/migrations/20261216000700_visual_cms.sql`. It adds two functions only:
  - `cms_entry_dependencies` (read-only)
  - `cms_delete_unpublished_entry` (removes never-published drafts that nothing depends on)

  It changes no tables. Earlier migrations are untouched.
- **Reversal:** `supabase/rollback/20261216000700_visual_cms_rollback.sql` drops those two functions. No data is involved.
- **No new environment variables.** These names are used as before:
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
  - `ADMIN_PANEL_ENABLED`, `CMS_READ_SOURCE`, `ALLOW_INDEXING`
- **No data transfer is needed.** Pages store only the fields someone changed. Until a page is published from the CMS it renders its code defaults, which is the current copy. Home keeps its older `sections` list in step, so earlier readers still work. The existing importer (`scripts/cms/import-content.ts`, dry-run by default, never overwrites) was not re-run.
- **Public output is unchanged** before any publish. This was checked against a production build of `main`: 216 URLs, titles, descriptions, canonicals, robots, JSON-LD, H1, OG, word counts and the sitemap are identical. Visible text is identical on 195 pages. The one exception is the home heritage heading, where "2007:" now animates as one word instead of two spans. Its aria-label and appearance are the same.
- **Framing:** pages may be framed by the same origin only when the Next draft-mode cookie is set, which only happens in staff preview. The CMS editor pages may embed same-origin frames. Every other response keeps `X-Frame-Options: DENY` and `frame-ancestors 'none'`. This is tested in the e2e suite.

## Order (needs your approval at each step)

1. Back up: `npx supabase db dump --linked -f backup-pre-visual-cms.sql` (and a data dump).
2. Apply the migration: `npx supabase db push`. This adds the two functions.
3. Merge the pull request from `feature/visual-cms-site-audit` into `main` on GitHub. Vercel deploys from GitHub. No CLI login is needed.
4. Owner smoke test on production:
   - Open `/admin/cms` and open Placements.
   - Change the intro, save a draft, and confirm `/placements` does not change.
   - Publish, then restore the previous version from History.
   - With `CMS_READ_SOURCE=static`, public pages keep using code until cutover. This is by design: the preview shows drafts either way.
5. Cutover (separate decision): set `CMS_READ_SOURCE=supabase`, then repeat the smoke test.

**Rollback:** revert the merge commit and redeploy. Optionally run the rollback SQL. Published layouts are ignored by older builds, so the code copy returns.

## Local proof (commands run)

| Check | Result |
|---|---|
| `npm run typecheck:web` and `npm run lint:web` | pass |
| `npm test` (vitest, including local Supabase integration) | 18 files, 199 tests passed |
| `tests/e2e/cms/visual-cms.spec.ts` (Playwright, local dev server, `CMS_READ_SOURCE=supabase`) | 15 passed: roles, draft, compare, publish, history, conflict, keyboard reorder, mobile panes and focus, programme heading + photo + video + rollback, edit/publish/revert on 8 template families including the shared footer across 2 routes |
| Production build (`next build`, local-only env) | pass, 117 static pages |
| Before/after crawl vs `main` | identical (see above) |
| Before/after screenshots at 360, 390, 768, 1024 and 1440 px, reduced motion, 12 routes | see the screenshots row in [../../seo-audit/SEO-AUDIT.md](../../seo-audit/SEO-AUDIT.md). No editor UI leaked onto public pages, and no horizontal overflow. |

## Scale (10,000+ records, 5,000+ logos)

- **Blueprint:** server-side counts only, with one embedded count query for categories (no N+1). Programme and article branches load when opened and are paged 50 at a time. The table view is paged 25 at a time with stable sorting and server-side search.
- **Media picker:** server-side search, 24 per page, lazy thumbnails.
- **Publish:** revalidates only the affected kind tag and paths. The shared header and footer revalidate the layout.
- **Not measured with 10k fixtures in this release.** The timings above are local small-data runs.
- **Recommended next:**
  - incremental static regeneration per record
  - sitemap partitioning before 50,000 URLs
  - slug collision and duplicate-intent checks
  - editorial quality gates before any bulk content
