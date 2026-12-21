# Final production deployment report, 2026-12-21

Production: https://www.hrremedy-india.com (the bare domain 308-redirects to www).

## A. Development
Deployed: homepage stats code (management-provided figures, hours card hidden, awards card removed), 32-award list, 20 keyword landing pages and 5 redirects, 53 course thumbnails, three-row student video gallery with real titles, "Free Tools for Today" label (header, mobile menu, footer, breadcrumbs, home and pillar tools headings, CMS templates), accessibility fixes, tests and docs.

Two fixes came out of the live check after the first deploy:
- PR #8: the home and pillar tools section headings still used the old label (template default).
- PR #9: production reads programmes from the CMS, which has no thumbnail field, so cards still showed the old photos. The verified thumbnail mapping is now merged into CMS programmes. The page behind an open dialog is also made inert, which keeps focus and screen readers inside the dialog.

## B. Statistics
| Card | Before | Live now | After the migration |
|---|---|---|---|
| Years | 19+ (computed) | 19+ | 20, "years of operation, now in our 20th year (management-provided figure)" |
| Clients | 65 (computed) | 65 | 1250 (management) |
| Learner organisations | 106 (computed) | 106 | 1 Lakh (management) |
| Hours | hidden | hidden | hidden until a figure exists |
| Programmes | 42 | 42 | 42 |

**The migration was not run, so the live site still shows the computed values.** See section L.

## C. Awards
The repository list has 32 awards: no duplicates, every one with a year. The production CMS still publishes the earlier 24, because the migration that swaps them is pending. No certificates were added or removed.

## D. Training programmes
42 published (production CMS count, matching the code). 11 drafts stay unpublished.

## E. Course images
- 53 generated, delivered and verified: 1280x720 WebP, 9 to 20 KB each, no byte or near duplicates, alt text on all.
- All 53 files return 200 `image/webp` on production.
- Cards show the thumbnails on production at desktop and mobile widths.
- Original photo galleries remain: 84 of 84 page-and-width checks pass on production (42 pages x 2 widths), covering loading, enlarging, keyboard, Escape and focus return.
- The 11 draft images are not shown.

## F. SEO (checked on production)
- 25 keywords: 20 pages return 200, are indexable, have a self canonical and are in the sitemap; 5 redirects are single-hop 308s to 200 pages.
- No duplicate titles, descriptions or H1s, and no brand name in the keyword URLs or H1s.
- `robots.txt` allows crawling and points to the sitemap; the sitemap has 105 URLs.
- Search Console: no authorised connection is available here, so the sitemap was **not submitted** and indexing is not confirmed.

## G. Videos
- 13 of 13 videos on production in 3 rows, each scrolling on its own.
- Real titles, with neutral titles for the two placement-claim videos.
- No page overflow at 1366, 820 or 390 px.
- The playback dialog opens with the hint text.
- No console errors and no HTTP errors (4xx or 5xx).

## H. Testing
- ESLint: pass.
- TypeScript: pass.
- Production build: pass locally, against both the static content and the live CMS (read only), and on Vercel for every PR.
- Unit tests: 29 files passed, 2 skipped; 286 tests passed, 18 skipped.
- Playwright, static-content build:
  - `pillar-pages`, `public`, `tools`, `contact-strip`, `curriculum`, `media-galleries`: 32 passed, 1 skipped.
  - `programme-sweep`: 14 of 14 passed.
- Playwright, live-CMS build after PR #9:
  - `media-galleries`, `public`, `pillar-pages`, `contact-strip`, `tools`: 28 passed, 1 skipped.
- Accessibility: axe (WCAG 2.0 to 2.2 A/AA) reports zero violations on production for the category page, the video dialog and the gallery dialog, on desktop and mobile.
- Not run:
  - `enquiry.spec.ts`: it submits a real enquiry, and no isolated stack is available.
  - `portals.spec.ts`: needs demo accounts.
  - `tests/e2e/cms/*` and `tests/integration`: need a local Supabase stack, which this machine cannot run.

## I. GitHub
- Repository: `hrremedyeducation2026-netizen/HR-Remedy-education`. Production branch: `main`.
- PR #7 (commit `27262ff`), PR #8 and PR #9 were merged with merge commits. There was no force push and no history rewrite.
- `main` is at `eee851b149b2d64a0d9ae973d2b682557f79ad4e`.
- Left uncommitted on purpose:
  - `.env.example`, because the working copy holds real-looking keys.
  - Regenerated `docs/visual-audit` screenshots.
  - Untracked prompt files in the repository root.

## J. Vercel
- Project `hr-remedy-education` in team `hr-remedy1`, deployed by the Git integration from `main`.
- Last production deployment: https://vercel.com/hr-remedy1/hr-remedy-education/CiNfigqdJdbJCPLLEY8kWspVDb2U. GitHub status: "Deployment has completed".
- The local Vercel CLI and MCP are signed in to a different account, so no settings or environment variables were read or changed.

## K. Live verification
Checked on production:
- Home page: stats, 3 video rows, Free Tools label.
- All 42 programme pages, with their galleries, at 2 widths.
- The clinical research category cards at 2 widths.
- All 20 SEO pages and all 5 redirects.
- All 53 thumbnail files.
- `robots.txt` and the sitemap.
- Console and network errors: none.

The enquiry form was not submitted.

## L. Outstanding
1. **Database migration (blocker).**
   - The Supabase CLI here is signed in to an account that does not include the production project `kfruedjtlailujooriyo`.
   - No database password or access token is available.
   - So no supported backup could be made and the SQL could not be run. Per the instructions, the migration was stopped.
   - To finish, the project owner must:
     - take a backup in the Supabase dashboard (Database > Backups, or export the `content_entries`, `content_drafts` and `content_revisions` tables);
     - run `supabase/migrations/20261221000100_homepage_claims_and_awards.sql` in the SQL editor;
     - check the claims (20 / 1250 / 1 Lakh) and the award counts (32 published, 24 archived).
   - The rollback is `supabase/rollback/20261221000100_homepage_claims_and_awards_rollback.sql`.
   - The migration is repeatable and leaves editor drafts untouched (tested on PGlite).
2. Training-hours figure.
3. Evidence for the 1250 and 1 Lakh figures; the 3 replaced awards.
4. Approval and details for the 11 draft programmes.
5. Search Console sitemap submission (needs the owner's access).
6. Your visual review of the 53 illustrations; whether the other 11 YouTube titles may stay as written.
7. The tests listed in H that could not run.
