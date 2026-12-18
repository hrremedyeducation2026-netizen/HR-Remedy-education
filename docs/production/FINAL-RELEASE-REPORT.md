# Final release report: feature/visual-cms-site-audit → main

**Date:** 2026-12-17. **PR:** https://github.com/hrremedyeducation2026-netizen/HR-Remedy-education/pull/1

> **Update, 2026-12-17:** PR #1 is merged (fa98a23) and live. The sections below record the state before the merge. The current state is in [CODEX-PROJECT-HANDOVER.md](../CODEX-PROJECT-HANDOVER.md). The statement below that device preview, click-to-select and section duplication were missing was wrong: the editor already had them.

## Where things stand

| Stage | Status |
|---|---|
| Implemented and tested locally | PASS |
| Pushed to GitHub | PASS |
| Vercel preview build | PASS (GitHub check "Vercel: Deployment has completed") |
| Preview verified in a browser | BLOCKED: the preview is behind Vercel SSO, and this machine has no Vercel access |
| Production database migrations | PASS (owner-confirmed: all nine listed migrations applied and versions match; no rerun needed) |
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
  - staff routing is fixed to `training@hrremedyindia.com` and the staff phone template variable is `phone`;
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

## Codex verification update (2026-12-17)

| Check | Result |
|---|---|
| GitHub PR #1 | OPEN against `main`; latest checked Vercel statuses pass; no reviews are recorded. Merge remains blocked by the handover's review condition. |
| Production deployment | NOT DEPLOYED from this candidate. The latest Vercel preview deployment completed; preview access is protected. |
| Live robots, sitemap and canonicals | FAILED: `robots.txt` advertises `http://localhost:3000`; sitemap parses as XML with 79 URLs, all on localhost. Home, Contact and Placements canonical tags also use localhost. No homepage `X-Robots-Tag` header or noindex meta tag was found. |
| Google verification | HTTP 200; response body length 53. Exact local comparison was unavailable because the verification asset is not in this checkout. |
| Live routes | `/placements`, `/leadership`, `/training-methodology`, `/industry-expert-trainers`, `/certifications-and-awards`, and `/upcoming-batches` all return 200. The candidate build redirects `/upcoming-batches` with 308 to `/counselling`. |
| Apex redirect | HTTPS apex path and query reach the matching HTTPS `www` URL. |
| Local checks | typecheck PASS; lint PASS; unit tests PASS (206 passed, 18 skipped); production-like build PASS (117 pages; 84 sitemap URLs); CMS inventory PASS (52 routes, zero unclassified). |
| EmailJS | No production delivery verified. Code now fixes the staff recipient and uses the required `phone` template field. EmailJS and cron values are blank in local env files; Vercel values remain owner-reported and unreadable here. |
| CMS | 72/121 editable, 18 partial, 31 code-controlled; technology library remains read-only. Device-size previews, click-to-select and section duplication remain outstanding. |

Do not merge until a review is recorded and the latest head checks pass. After deployment, verify robots, sitemap, redirects, and EmailJS in production before Search Console submission or any live enquiry test.

## PR #2 release: feature/cms-completion → main (2026-12-18)

| Check | Result |
|---|---|
| PR #2 | MERGED by merge commit `cdd7c5cd76482e98bd9807315ee0de909d84546b` (head `a1f98ff`). It was mergeable with no conflicts, and the Vercel and Vercel Preview Comments checks passed. Branch protection on `main` is off; no review is recorded. |
| Production deployment | PASS (live). The GitHub status for `cdd7c5c` reports "Deployment has completed" from Vercel. A file added in PR #2 (`/assets/cms-thumbs/home.webp`) returns 200 on production. |
| Database | No new migration. The nine existing migrations were applied to an in-process Postgres (PGlite) with stubbed auth and storage: 287 permission, publishing, outbox and storage checks passed, 0 failed. The 18 `tests/integration` tests still need a real local Supabase stack. |
| Live content unchanged | PASS (live). 93 key URLs have the same text, titles, descriptions, canonicals, robots tags, links and images as before the merge. |
| Live browser sweep | PASS (live). 16 pages at 8 widths: 0 console errors, 0 broken images, 0 horizontal overflow. |
| Crawl and links | PASS (live). 181 pages return 200; 0 broken internal or external links. See [TECHNICAL-SEO-AUDIT.md](../seo/TECHNICAL-SEO-AUDIT.md). |
| Admin privacy | PASS (live). Signed out, every admin page redirects to `/admin/login`; cron and revalidate return 401. |
| Admin editing on production | NOT VERIFIED: needs the owner test in [CODEX-PROJECT-HANDOVER.md](../CODEX-PROJECT-HANDOVER.md). |
| EmailJS delivery | NOT VERIFIED: no real enquiry has been sent. |
| Rollback | Promote the previous production deployment in Vercel, or revert `cdd7c5c` with a pull request. The previous main commit is `fa98a23`. No database rollback is needed. |
