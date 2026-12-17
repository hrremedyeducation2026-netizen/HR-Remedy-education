# Final release report: feature/visual-cms-site-audit → main

**Date:** 2026-12-17. **PR:** https://github.com/hrremedyeducation2026-netizen/HR-Remedy-education/pull/1

## Where things stand

| Stage | Status |
|---|---|
| Implemented and tested locally | PASS |
| Pushed to GitHub | PASS |
| Vercel preview build | PASS (GitHub check "Vercel: Deployment has completed") |
| Preview verified in a browser | BLOCKED: the preview is behind Vercel SSO, and this machine has no Vercel access |
| Production database migrations | PENDING approval. The CLI account gets 403 on the project, so an owner must run them (see DATABASE-MIGRATION-REPORT.md) |
| Merged and deployed to production | PENDING approval |
| Verified on the live website | PENDING. Live is still old `main`, with localhost robots, sitemap and canonicals, and the demo-era email gate |

## Checks (local)

| Check | Result |
|---|---|
| `npm run typecheck:web` | PASS |
| `npm run lint:web` | PASS |
| `npm test` | PASS: 206 passed, 18 skipped. The skipped tests are the RLS and visual-CMS integration suites, which need the local Supabase stack. Docker is not installed: BLOCKED |
| `npm run build:web` | PASS: 117 static pages |
| Production-like build (`VERCEL_ENV=production`) | PASS: robots, 84 sitemap URLs and canonicals on `https://www.hrremedy-india.com` |
| SEO crawl, 181 pages | PASS on origin, H1, description, og:image and alt. Long titles and descriptions remain (TECHNICAL-SEO-AUDIT.md) |
| Browser checks at 360, 390, 768, 1024 and 1440 px, with and without reduced motion | PASS: one contact strip, one active nav item, no overflow, no page errors, hero has no rectangle, 4 social links, no letter tiles |
| Accessibility review (accessibility-lead) | PASS after fixes |
| Secrets in the browser bundle | none found |

## What this release changes

- **Enquiries:**
  - demo mode can never run in a Vercel production build;
  - email sends in production without `APP_ENV`;
  - a missing `EMAIL_PROVIDER` keeps events pending instead of suppressing them;
  - the templates get `to_email`, `reply_to`, `subject`, `from_name`, `reference` and `source`;
  - the subject is single-line;
  - the success message is the approved one.
- **SEO:**
  - production origin enforced;
  - robots simplified;
  - sitemap duplicates removed and 5 pages added;
  - `/upcoming-batches` permanently redirects to `/counselling`.
- **Content and CMS:**
  - "<Area> Practical Training" names, plus a compare-and-set migration;
  - claims register (5 statistics, editable, with verification rules);
  - social accounts section;
  - hero image field;
  - libraries panel;
  - read-only technology library.
- **Site:**
  - new hero artwork;
  - duplicate contact strip fixed at its source;
  - eyebrow dash removed;
  - nav `aria-current`;
  - semantic tool icons instead of initials;
  - links to Student Success Stories and the Pune page from programme pages.
- **SEO planning:**
  - `docs/seo/HR-Remedy-Keyword-Master.csv`, 318 rows, rebuilt by `npm run seo:keywords`. Volume, difficulty and ranking are "Not verified";
  - two draft landing pages, not published.
- **Cleanup:** removed the unused `apps/.web-verify` copy (556 files).

## Not done (honest list)

- **CMS:** 31 of 121 sections are still code-controlled (CMS-COVERAGE-REPORT.md). The technology library is not editable yet. There is no device-size preview or click-to-select.
- **EmailJS:** no real email has been sent or verified. That needs the release, then the approved test.
- **Migrations:** not tested on an isolated database.
- **SEO and performance:**
  - no `VideoObject` schema;
  - titles over 60 characters on 135 pages;
  - no Lighthouse or Core Web Vitals measurement in this session.
- **Security:** reviewed in code only. Admin pages call `requireStaff(permission)` on the server and RLS policies are in the migrations, but their integration tests could not run.
- **Leftovers on disk:** the modified screenshots in `docs/visual-audit/final/` are not committed, and the ignored leftovers of `apps/.web-verify` (node_modules, build output) are still on disk.
