# Technical SEO audit (2026-12-17)

**Tool:** `scripts/seo/audit.ts`, a repeatable GET-only crawler. Raw output is in `docs/seo-audit/data/<source>/`.

## Live production after PR #1 (`https://www.hrremedy-india.com`, commit fa98a23, checked 2026-12-17)

| Check | Result |
|---|---|
| `/robots.txt` | 200. Sitemap line is `https://www.hrremedy-india.com/sitemap.xml`. PASS |
| `/sitemap.xml` | 200, 84 URLs on the production origin. PASS |
| Crawl | 181 pages, all 200. 0 broken internal links, 0 canonical mismatches, 0 JSON-LD parse errors. PASS |
| Titles and descriptions | 0 duplicates across 91 canonical pages. 135 titles over 60 characters and 71 descriptions over 160 remain |
| `noindex` | 8 pages, by design |
| `/googlede3553f73dfe7877.html` | 200 |
| `/upcoming-batches` | 308 to `/counselling`. PASS |
| Search Console submission and indexing | NOT VERIFIED (no access) |
| External links | NOT VERIFIED |

Before this release the live robots, sitemap and canonicals used `http://localhost:3000`, which is why Search Console rejected the sitemap.

## Branch `feature/visual-cms-site-audit` (production-like local build, `VERCEL_ENV=production`)

| Check | Result |
|---|---|
| robots | `Allow: /`, disallows only `/api/` and `/admin`, `Sitemap: https://www.hrremedy-india.com/sitemap.xml`, no Host line. PASS |
| sitemap | 84 URLs, all `https://www.hrremedy-india.com/…`. Includes `/placements`, `/leadership`, `/training-methodology`, `/industry-expert-trainers`, `/certifications-and-awards`. No drafts, admin or auth pages. PASS |
| canonical and og:url | absolute https www on every crawled page. Parameter URLs (`?area=`, `?programme=`, `?q=`) canonicalise to the base page. PASS |
| Pages crawled | 181, all HTTP 200 |
| Non-www or localhost canonicals | 0 |
| Exactly one H1 | 181 of 181 |
| Missing meta description | 0 |
| Missing og:image | 0 |
| Images without alt | 0 |
| JSON-LD parse errors | 0 |
| `X-Robots-Tag` headers | none |
| `noindex` pages | 8 (compare, verify-certificate and policy or utility pages, by design). None are in the sitemap |

## Remaining findings (not fixed)

| Finding | Count | Recommendation |
|---|---|---|
| Title over 60 characters | 135 | The " \| HR Remedy India Education" suffix adds 29 characters. A shorter suffix (" \| HR Remedy India") in `lib/seo.ts` would fix most. Brand decision for the owner |
| Meta description over 160 characters | 71 | Shorten in the CMS (SEO fields). Google truncates, but it does not penalise |
| Thin pages (under 200 words) | 9 | Free student tools, which are interactive pages. Acceptable |

## Structured data in use

Found in the crawl (pages carrying each type): `Course` 42, `BreadcrumbList` 37, `EducationalOrganization` 10, `FAQPage` 10 (only where FAQs are visible), `ItemList` 9, `Article` 6, `Organization` 2, `WebSite` 1. No ratings, reviews, prices or guarantees are marked up. `VideoObject` is not emitted. Adding it to the student video cards (name, thumbnail, uploadDate from YouTube) is a remaining task. `sameAs` lists the four verified social profiles and the original company site.

## Sitemap scale

`app/sitemap.ts` produces one file and removes duplicate URLs. One file holds up to 50,000 URLs. When the site approaches that, switch to `generateSitemaps()`, which Next.js serves as `/sitemap/<id>.xml` with an index (a comment in the file marks where). Drafts are excluded because the sitemap lists only published records, and publishing or unpublishing revalidates it.

## Live recheck (2026-12-17)

Unauthenticated GETs confirmed `robots.txt` and `sitemap.xml` return 200. The sitemap parses as XML, but its `Host` and `Sitemap` directives use `http://localhost:3000`, and all 79 `<loc>` entries use localhost. The `/`, `/contact` and `/placements` canonical tags also use localhost. No `X-Robots-Tag` header or noindex meta tag was found on the homepage. The Google verification path returns 200. The six routes listed above return 200 on production; specifically, live `/upcoming-batches` has not received the candidate's 308 redirect. The candidate's local production-like build produces 84 canonical `https://www.hrremedy-india.com/` sitemap URLs and no localhost references. PR #1 remains unmerged and has no reviews, so the candidate has not fixed production yet.
