# HR keyword expansion: SEO implementation report

Date: 22 December 2026. Branch: `feat/hr-keyword-pages`.

Related documents:
- [HR-KEYWORD-MASTER-MAP.md](HR-KEYWORD-MASTER-MAP.md): all 58 phrases, with URL, H1, action and status.
- [HR-KEYWORD-TRACKER.csv](HR-KEYWORD-TRACKER.csv): per-keyword tracking, plus the URLs to monitor for cannibalisation.
- [HR-LANDING-PAGE-REPORT.md](HR-LANDING-PAGE-REPORT.md): the ten new pages.

## 1. Audit of what existed (Phase 1)

| Item | Found |
|---|---|
| Clusters E to H (clinical research, CDM, pharmacovigilance, medical coding) | 25 phrases already covered on 21 December 2026: 19 keyword pages, 5 redirects and the `/clinical-research-course` pillar. All checked live on 22 December (200, correct H1 and canonical; redirects 308 to the owner page). Kept unchanged. |
| HR | `/hr-practical-training` pillar (H1 "HR Practical Training"), with `/hr-training`, `/practical-hr-training`, `/hr-training-course` and `/hr-course` redirecting to it. Plus `/training/hr`, `/training/hr/pune` and twelve HR programme pages. No page existed for any of the other HR phrases: for example, `/hr-courses-in-pune` returned 404. |
| Admin CMS | Has a "Landing pages & new pages" editor. The CMS holds only 8 landing pages: the six Pune area pages, `/online-training` and `/classroom-training`. **The 19 clinical keyword pages and the 2 pillars were not in the CMS**, so they could not be edited in the admin panel. |
| Sitemap | Built from code. It includes every keyword page and excludes redirects and drafts. |
| Search Console | No access from this machine (see `SEARCH-CONSOLE-SETUP.md`). No ranking, impression or click data was available. |

## 2. Keyword inventory (Phase 2)

- 58 phrases in eight clusters: A 19, B 6, C 4, D 4, E 10, F 4, G 5, H 6.
- "managment" in the source list is corrected to "management".
- Every phrase appears in the master map and the tracker.
- A unit test (`tests/unit/keyword-pages.test.ts`) fails if any phrase stops resolving to a live page.

## 3. Page architecture (Phase 3)

| Outcome | Count | Detail |
|---|---|---|
| New pages created | 10 | `/hr-courses`, `/hr-courses-in-pune`, `/hr-training-institute-in-pune`, `/hr-training-online-classes`, `/hr-certification-courses`, `/pg-diploma-in-hr`, `/hr-analytics-course`, `/hr-analytics-certification-course-online`, `/hr-audit-course`, `/hr-audit-course-in-pune` |
| Pages updated | 0 | No live page content changed. Only the code defaults changed: the `/training/hr` primary keyword now matches its live CMS value, and keywords that now have their own pages were removed from the secondary keyword lists of the HR pillar and the Pune HR page. |
| Pages consolidated (redirects added) | 22 | Synonym, plural, word-order and local variants redirect permanently to their owner page. The full list, with reasons, is in the master map and in `HR_KEYWORD_REDIRECTS`. |
| Existing URLs preserved | All | No URL was removed or moved. `/training/hr/pune` keeps "hr training in pune", and `/hr-training-in-pune` redirects to it. `/hr-practical-training` keeps "hr training". |
| Redirect chains | 0 | Every new redirect goes straight to a page that answers 200 (checked locally). |

**Why not 58 pages.** Most variants differ by one word ("classes" or "courses", singular or plural, word order). Separate pages would repeat the same content and compete with each other. Each distinct need has its own page. Each variant's proposed URL redirects to that page, and the variant appears there as a secondary keyword. The reasoning for each group is in the master map.

## 4. Content (Phase 4)

- **Sources:** the live CMS programme records (modules, tools, practical work, projects, eligibility, delivery, certificate, published durations) and the contact settings (Baner address). Nothing was invented.
- **Not stated anywhere:** fees, batch dates, unpublished durations, placement numbers, salaries, accreditation and partner certificates. Where a visitor would expect them, the pages say they are confirmed by a counsellor or not published.
- **Certification and placement phrases:**
  - "Certified HR auditor course" and "HR certification" pages explain that the certificate is a training completion certificate from HR Remedy India, not a professional body's credential or licence.
  - The PG diploma page says it is not presented as a university degree or as accredited.
  - Placement wording is "placement assistance (CV preparation, interview practice and job-portal guidance); it does not promise a job or a salary."
- **Distinct pages:** each page has its own angle, set out in the landing page report. The unit test also checks that titles, descriptions, H1s and primary keywords are unique across the site.

## 5. Page development and technical SEO (Phases 5 and 6)

| Check | Result |
|---|---|
| Where the pages live | `packages/content/src/landing-keywords-hr.ts`, added to the existing `KEYWORD_PAGES` and `KEYWORD_REDIRECTS`. No new route or component. |
| What the existing setup provides | The `[keyword]` route, the sitemap and the "Guides and course pages" block on `/training/hr` all read those lists, so the pages are routed, listed and linked from the HR category page automatically. |
| URL / H1 | Lowercase, hyphens, keyword only, no brand. One H1 per page, the keyword alone (checked on each page). |
| Title / description | Unique. Titles are at most 65 characters. Descriptions are 120 to 160 characters. The keyword appears in both. |
| Canonical / robots | Self-canonical. `index, follow, max-image-preview:large, max-snippet:-1`. |
| Open Graph | `og:image` present on every page. |
| Structured data | BreadcrumbList and FAQPage on every page, and EducationalOrganization on the Pune pages. No reviews, ratings, prices or certifications in the markup. Google now shows FAQ rich results only for a few authoritative sites, so the FAQPage markup is unlikely to produce a rich result. It is kept because the FAQs are visible on the page. |
| Sitemap | The 10 pages are listed. None of the 22 redirect sources is listed. |
| Redirects | 22 of 22 return 308 straight to a page that returns 200. They are listed in `apps/web/next.config.ts` and kept in step by a unit test. |
| Internal links | Each page links to its programme pages (cards), 4 to 5 related keyword pages, the enquiry form and the breadcrumb. `/training/hr` links to all ten. Anchors are the page H1s, so they vary. Internal links per page: 7 to 14 unique. |

### Fixes found while testing

- **Enquiry form, dark variant** (used on every landing page):
  - The "privacy policy" link was green on green: 1.54:1 contrast, a WCAG 1.4.3 fail. The same bug was already on the 21 live keyword pages.
  - The same bug affected the error-summary links and the phone links on the dark panel.
  - Focus outlines on that panel were green on green, a WCAG 1.4.11 fail.
  - **Fix:** these links now inherit the panel's text colour, and the form uses the existing `on-dark` focus style (marigold outline). Reviewed by the accessibility lead.
- **Admin editor:** the landing-page editor had no field for the related-pages list. It now has "Related pages (internal links)", validated as site paths, up to 12.
- **Importer** (`scripts/cms/import-content.ts`):
  - New `--kind` and `--published-only` options, so a single content kind can be imported without touching anything else.
  - Validation now refuses only rows that would actually be inserted. Before, an old CMS page with a too-long description blocked every import.

## 6. Admin CMS integration (Part 7)

- **Current state:** the keyword pages are served from the repository copy. The CMS copy takes over as soon as it exists, using the existing logic in `lib/pillar-route.tsx`.
- **Import:**
  - Command: `npx tsx scripts/cms/import-content.ts --target remote --kind=landing_page --published-only --apply --confirm-remote=kfruedjtlailujooriyo`.
  - What it does: inserts the 31 keyword and pillar pages (10 HR, 19 clinical, 2 pillars) as published CMS landing pages.
  - What it leaves alone: existing rows are never overwritten, and draft rows and other content kinds are skipped.
  - A dry run against production listed exactly those 31 rows on 22 December 2026.
- **Editable after the import:** URL, H1, title, meta description, keywords, introduction, sections, FAQs, programmes listed and related pages. Also save draft, preview, publish, unpublish and archive. Changing the URL of a live page adds a redirect automatically. Publishing refreshes the page and the sitemap at once.
- **Not editable, because the landing-page template has neither:**
  - images and alt text;
  - the enquiry CTA text, which is fixed as "Ask about batches, fees and the right programme".
  - Both need a template change, which was not part of this task.

## 7. Testing (Phase 7)

All runs were on 22 December 2026, on a local production build reading the live CMS.

| Check | Result |
|---|---|
| `npm run typecheck:web` | Pass |
| `npm run lint:web` | Pass |
| `npm test` | 29 files passed, 2 skipped. 290 tests passed, 18 skipped. |
| `next build` | Pass |
| 10 pages at 1440, 768 and 390 px | 200, one H1 (the keyword), self-canonical, indexable, no horizontal overflow |
| axe (WCAG 2.2 AA) at 1440 and 390 px | 0 violations on all 10 pages after the form fix. Before the fix: 1 contrast violation per page, which was already on the live pages. |
| Redirects | 22 of 22 correct |
| Sitemap | 10 of 10 listed, 0 redirect sources listed |

## 8. What is not done, and why

- **Search Console** (sitemap resubmission, URL inspection, indexing and performance tracking): there is no access from here. Steps are in `SEARCH-CONSOLE-SETUP.md`. The tracker marks every measured value as pending.
- **Search volume, ranking and SERP research:** there is no keyword tool or Search Console access, so nothing is filled in. The intent decisions are judgement, recorded as such.
- **Core Web Vitals:** not measured for the new pages. They use the same template as the 21 live keyword pages, with no images and no new scripts.
- **Cannibalisation to monitor** (listed in the tracker):
  - `/pg-diploma-in-hr` and the programme page `/training/hr/pg-diploma-hrm`;
  - `/hr-analytics-course` and `/training/hr/analytics`;
  - `/hr-audit-course` and `/training/hr/audit`;
  - `/hr-courses` and `/hr-certification-courses` with `/training/hr`.
  - This mirrors the clinical clusters, where keyword guides sit alongside programme pages. If Search Console later shows the two pages of a pair swapping positions for a query, retitle one of them.
- **CMS keyword fields:** the live CMS records of `/training/hr`, `/training/hr/pune` and three programmes still list some of these phrases as secondary keywords. Those fields are planning notes and are not rendered on the site. They can be tidied in the admin panel.

## 9. Pages awaiting information or approval

- **Awaiting course information:** durations for HR analytics and HR audit (the pages say "not published yet"), plus fees and batch dates for every page.
- **Awaiting approval:**
  - the production CMS import in section 6;
  - Search Console submission by the owner.
