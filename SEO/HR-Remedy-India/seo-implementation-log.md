# SEO implementation log

## 2026-12-21: brand-free page titles
Branch `feat/seo-brand-free-metadata` from `origin/main` (fe8315e).

Cause found: two sources of the suffix.
1. Root layout template `%s | HR Remedy India Education` (every title that lacked the brand).
2. Hard-coded ` | HR Remedy India` in 5 category titles, 7 programme titles and 2 pillar titles in `packages/content`, plus CMS copies of them.

Changes
- `apps/web/src/lib/seo.ts`: absolute titles, trailing-brand strip, optional `brand` flag; OG and Twitter titles match.
- `apps/web/src/app/layout.tsx`: template removed (default title for the home page unchanged).
- `apps/web/src/app/(site)/contact/page.tsx`: `brand: true` (identity page).
- `packages/content`: brand removed from 14 titles, from the 2 pillar descriptions and from the online and classroom landing descriptions. Draft-category title template now `<name> Training Programmes`.
- Tests: new `tests/unit/metadata-brand.test.ts`; pillar unit and e2e tests now assert no brand in title and description.
- Before and after for every crawled URL: `metadata-register.csv`.

Verified (local dev server, raw HTML): `/training/hr/payroll`, `/training/hr`, `/hr-practical-training`, `/online-training` have no suffix in title, og:title or twitter:title. `/`, `/about` and `/contact` keep the brand. `npm test` 281 passed, `typecheck:web` and `lint:web` clean. Production `next build` not run.

Not done, needs owner approval
- CMS descriptions still carry the brand (local render of `/online-training` still shows "from HR Remedy India", so live pages read CMS rows, not code defaults). Titles are already fixed at render time; descriptions need a CMS edit or import.
- No Search Console data, so indexing causes, duplicates in Google's view, and URL migrations are unassessed. No URL, redirect or sitemap changes were made.
