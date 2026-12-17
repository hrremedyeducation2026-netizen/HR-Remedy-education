# SEO and launch-readiness audit (read-only)

- **Date:** 2026-12-16
- **Branch:** `feature/visual-cms-site-audit`
- **Baseline:** `main` @ `3b96927`
- **Tool:** `scripts/seo/audit.ts` and `scripts/seo/report.ts`. They send only GET and HEAD requests, one at a time. They send no cookies and submit no forms.
- **Changes made:** none. All fixes below are proposals and are **deferred**. No public pages, sitemaps, redirects, robots rules, canonicals or analytics settings were changed.

| Source | What | Scope |
|---|---|---|
| `live` | https://www.hrremedy-india.com (production) | 150 pages (cap), 1.5 s between requests, 300 external destinations checked (HEAD, falling back to GET; 8 s timeout; at most 3 redirects). The other 323 external destinations were not checked because of the cap. |
| `local-build` | Production build of this branch on `localhost:3200`, local-only env, `ALLOW_INDEXING` unset | 216 URLs: routes from the manifest, the content registry, sitemap and links |
| `baseline-build` | Production build of `main` on `localhost:3300`, same env | 216 URLs |

Files:
- [pages.csv](pages.csv): one row per URL per source
- [internal-links.csv](internal-links.csv): unique source and target pairs, with occurrence counts
- [external-links.csv](external-links.csv): deduplicated destinations and their check results
- [sitemap-diff.csv](sitemap-diff.csv)
- [findings.json](findings.json)

Raw crawl data goes in `docs/seo-audit/data/`, which is git-ignored. Regenerate it with:

```
npx tsx scripts/seo/audit.ts --source <name> --base <url> --inventory [--external]
npx tsx scripts/seo/report.ts
```

## Critical: production canonicals, sitemap and robots point to `http://localhost:3000`

Evidence from `live`, 2026-12-16:

- All 150 crawled pages have `<link rel="canonical" href="http://localhost:3000/...">`. Their `og:image` URLs are also `http://localhost:3000/media/...`. Example: `/` has canonical `http://localhost:3000`.
- `/sitemap.xml` returns 200 with 79 URLs, and every `<loc>` is `http://localhost:3000/...`.
- `/robots.txt` contains `Host: http://localhost:3000` and `Sitemap: http://localhost:3000/sitemap.xml`.
- The pages are indexable: meta robots is `index, follow, max-image-preview:large, max-snippet:-1`, and the home page sends no `X-Robots-Tag`.

**Impact:**
- Google is told that the preferred URL of every page is on a host it cannot reach. Canonical signals are lost, and pages can be excluded or not chosen as canonical.
- The sitemap is unusable for Search Console, because its URLs are on a different host from the property.
- Social previews have broken images.

**Cause:**
- `apps/web/src/lib/site.ts:3` and `apps/web/src/lib/server/config.ts:90` fall back to `http://localhost:3000` when `NEXT_PUBLIC_SITE_URL` / `SITE_URL` are not set.
- The Production build on Vercel therefore has neither variable set, or has it set to localhost.

**Recommended change (needs your approval, not done):**
1. Set `NEXT_PUBLIC_SITE_URL=https://www.hrremedy-india.com` and `SITE_URL=https://www.hrremedy-india.com` for Production in Vercel, then redeploy from GitHub.
2. Optionally, make production builds fail when the site URL is a localhost value.

**Verify after the change:**
- `curl -s https://www.hrremedy-india.com/ | grep canonical` shows the https www URL.
- `/sitemap.xml` locs use `https://www.hrremedy-india.com`.
- `/robots.txt` declares `Sitemap: https://www.hrremedy-india.com/sitemap.xml`.
- Then submit the sitemap in Search Console. That needs your account, and was not done here.

## High and medium

| # | Severity | Finding (source) | Evidence | Proposed change |
|---|---|---|---|---|
| 1 | High | Indexable pages missing from the sitemap (live and local) | `/placements`, `/training-methodology`, `/industry-expert-trainers`, `/certifications-and-awards`, `/leadership`. Locally `/gallery` and `/upcoming-batches` also. All return 200, are self-canonical and are linked from navigation. | Add these information routes to the static list in `app/sitemap.ts`. Do not add `/upcoming-batches`; see #2. |
| 2 | High | Legacy `/upcoming-batches` is live, 200 and **indexable** (live) | Meta robots `index, follow`. Batch listings are intentionally not revived. | Set noindex, or return 404/410 for the route, after approval. Keep it out of navigation and the sitemap. |
| 3 | Medium | Search Console verification file | `/googlede3553f73dfe7877.html` returns 200 with the exact body `google-site-verification: googlede3553f73dfe7877.html`, with no redirect (live). | None. Ownership status in Search Console is **unknown**: no account evidence. |
| 4 | Medium | `/gallery` has no crawl path from home in the local build | It does not appear in the link graph from `/` (local-build). On live it is reached only through the crawl seeds. | Add a contextual link, for example from About, after approval. |
| 5 | Medium | robots.txt declares no sitemap in local builds | This is the environment gate: `ALLOW_INDEXING` is unset, so the whole site is `Disallow` + noindex. Expected for non-production. | None for local builds. On production, see Critical. |
| 6 | Low | Titles longer than ~60 characters | 63 live URLs, for example `/training/pharmaceutical` (84) and `/industry-connections` (84). Guidance only: Google may rewrite them. | Review during content work. Not changed. |
| 7 | Low | Thin-content candidates (<150 words in `<main>`) | Tool pages, for example `/free-student-tools/mock-interview` (79 words). These are interactive tools, so their content is not prose. | Review manually. Intro copy is now editable in the CMS. |
| 8 | Info | Legacy private routes | `/checkout`, `/dashboard` and `/login` return 200 with `noindex, nofollow`, and robots.txt disallows them. | Keep as is, or retire them (404) later. A crawler blocked by robots never sees their noindex, which is acceptable here. |

## Checked and passing

- **Host redirects (live):**
  - `http://hrremedy-india.com/` → 308 `https://hrremedy-india.com/` → 308 `https://www.hrremedy-india.com/`
  - `http://www` → 308 https
  - A trailing slash → 308 to the path without one
  - Mixed case (`/About`) → 404
  - `?utm_source` → 200
- **Status codes (live):** unknown URLs return 404 with `noindex`. All 150 crawled pages returned 200.
- **Admin (live):** `/admin` and `/admin/preview` redirect to `/admin/login` with `X-Robots-Tag: noindex, nofollow, noarchive`, and robots.txt disallows `/admin`.
- **Security headers (live):** HSTS (preload), `X-Frame-Options: DENY` and CSP are present.
- **Page markup (live):**
  - Exactly one H1 on every crawled page
  - No `<img>` without `alt`
  - JSON-LD parses on every page
  - No internal links to error pages and no internal redirect chains
- **External links (live):**
  - 298 of the 300 checked returned OK, and 2 mailto/tel links passed the offline check.
  - None was broken and none needed manual review. 323 destinations were not checked because of the cap.
- **Before and after the CMS work** (`baseline-build` vs `local-build`):
  - **URL sets:** the same 216 URLs. No new public routes.
  - **Metadata:** zero differences in status, title, description, canonical, meta robots, X-Robots-Tag, JSON-LD types, H1, OG, image alt, word count and internal link count.
  - **Sitemap and robots:** identical.
  - **Visible text:** identical on 195 pages. On home only, the heritage heading "2007:" is now one animated word instead of two spans. Its aria-label and appearance are the same.
- **Screenshots:** 60 before/after pairs (12 routes × 360/390/768/1024/1440 px, reduced motion):
  - Every pair has the same page height, no horizontal overflow, and no editor markup (`data-cms-*`) on public pages.
  - 53 pairs differ by ≤ 0.015 % of pixels.
  - `/training` and `/training/hr` (several widths), `/` at 360 px and `/student-success-stories` at 360 px differ by more. On inspection this is the whole-page background layer and timing-dependent imagery. Layout, text and height are identical, as the crop comparison shows.
  - Screenshots are kept outside Git.

## Not verified (blocked or out of scope)

- Search Console ownership, coverage and sitemap submission. These need your account.
- Field Core Web Vitals (CrUX/RUM). No lab Lighthouse run was made in this pass.
- GA4/GTM duplication on live. Not inspected beyond the CSP allowing GTM, and no analytics were sent.
- The live crawl stopped at 150 pages. The 79 sitemap URLs were all covered, but programme pages beyond the cap were not.
