# HR Remedy India Education: senior presentation readiness report

Date: 22 December 2026. Website: https://www.hrremedy-india.com. Branch: `docs/senior-presentation`, created from `main` at `1e4786b`.

Every result below comes from a run on 22 December 2026. Nothing was estimated. Screenshots marked "live" were taken from the production website. Admin screenshots were taken on a local copy of the admin panel loaded with a read-only export of the live content, because production admin screens need the owner's login, which was not requested or used.

## 1. Overview

The website runs on Next.js 16 (App Router) on Vercel, with Supabase as the content database, file storage and admin sign-in. The administrator panel at `/admin` edits every public section without a redeploy.

No redesign was started for this review. The work was quality checks, three small fixes found during the checks, more course photographs, an administrator testing checklist and this report.

| Item | Status |
|---|---|
| Public pages in the sitemap | 105, all return 200 |
| Published training programmes | 42 across 6 training areas |
| Course cards with a real photograph | 26 of 42 |
| Admin pages without sign-in | Redirect to `/admin/login` |
| Automated checks | Lint, TypeScript, build and unit tests pass. Accessibility audit: 0 violations after the fixes (section 11) |

## 2. Website improvements

Delivered in earlier releases (pull requests #1 to #14, all merged and live):

- A full content management system: every page, programme, statistic, image, logo, gallery, navigation item and SEO field is stored in Supabase and edited from the admin panel.
- Six training areas with category pages, a Pune location page per area, and 42 programme pages with curriculum, careers, FAQs and enquiry forms.
- Homepage statistics driven by the CMS, with digit grouping and screen-reader text.
- Course thumbnails, galleries with an accessible photo viewer (keyboard, Escape, touch swipe), awards and certification pages.
- SEO metadata, structured data (JSON-LD), sitemap and robots rules for every public page.

Fixed in this review (code changes on this branch):

1. **Header at 1361 to 1480 px wide.** At laptop widths such as 1366 px, the "Talk to a Counsellor" button was cut off by up to 23 px and the page scrolled sideways. Navigation spacing is now slightly tighter in that width range only (`apps/web/src/styles/refine.css`). Checked at every width from 1361 to 1700 px: no overflow. Screenshot: [fix-header-1366-before-after.png](senior-presentation/fix-header-1366-before-after.png) (live before, and live with the fix applied).
2. **Category page jump menu.** On category pages, a general layout rule stopped the sticky jump menu from sticking. It sat 72 px too low and covered the "Programmes in …" heading by 11 to 32 px on phone, tablet and small laptop widths. The menu is sticky again, and focused or jumped-to content is kept clear of it (WCAG 2.4.11). Screenshot of the problem: [fix-category-jumpnav-768-before.png](senior-presentation/fix-category-jumpnav-768-before.png).
3. **Video play buttons.** The accessible name of each video card button did not start with its visible text, which voice-control users need (WCAG 2.5.3). The name now starts with the visible area label (`apps/web/src/components/proto/VideoCard.tsx`).

The accessibility lead reviewed all three fixes and accepted them.

## 3. Homepage statistics

Live on 22 December 2026 (screenshots: [home-statistics.png](senior-presentation/home-statistics.png), [home-statistics-mobile.png](senior-presentation/home-statistics-mobile.png), both live):

| Card | Figure | Heading | Supporting text |
|---|---|---|---|
| 1 | 20 | Years of Operation | In our 20th year of operations. |
| 2 | 2.5 Lakh | Students trained for successful careers | (none) |
| 3 | 1 Lakh | Organisations Where Learners Have Worked | (none) |
| 4 | 100+ | Training Programmes | Across 6 training areas |

- The figures are management-provided values stored in the CMS. Supporting evidence for 2.5 Lakh, 1 Lakh and 100+ is kept in the internal notes, not on the website.
- "Years of operation" is counted from the 2007 founding year and becomes 21 in January 2027.
- The "Hours of training delivered" card stays hidden until a figure is supplied. No figure was invented.
- The "Organisations listed as clients" card (1,250) is hidden, not deleted.
- Each card is edited in **Admin → Statistics** (`/admin/statistics`).

## 4. Training programmes

- **Published:** 42 programmes across 6 areas: HR (12), Digital Marketing (8), Clinical Research (7), Data Science & AI (6), Entrepreneurship (5), Pharmaceutical (4).
- **Drafts:** 9 programme drafts are not published. They need content approval first.
- The production crawl loaded every programme page: each returned 200, had exactly one main heading (h1) and showed no debug text such as "undefined", "NaN" or "lorem".
- Screenshots (live): [training-listing-desktop.png](senior-presentation/training-listing-desktop.png), [training-listing-tablet.png](senior-presentation/training-listing-tablet.png), [course-detail-desktop.png](senior-presentation/course-detail-desktop.png), [course-detail-mobile.png](senior-presentation/course-detail-mobile.png).
- Brochure curriculum hours exist only as unpublished CMS drafts. Live module lists therefore show no hours. This is a content item, not a code fault (see section 11).

## 5. SEO

Results of `scripts/seo/audit.ts --source live` against production:

| Check | Result |
|---|---|
| Pages crawled | 200, all 200 OK |
| URLs in `sitemap.xml` | 105 |
| `robots.txt` | Correct; disallows `/api/` and `/admin` |
| Missing title or description | 0 |
| Canonical mismatches | 0 |
| Pages without exactly one h1 | 0 |
| JSON-LD errors | 0 |
| Images without alt text | 0 |
| Pages without an `og:image` | 0 |
| Internal links checked | 9,523, 0 broken |
| Titles over 60 characters | 3 (cosmetic) |
| Descriptions over 160 characters | 69 (cosmetic) |

- Duplicate titles occur only on filter URLs with query strings (`?area=`, `?goal=`, `?rel=`). The canonical tag points at the main page, so this is expected.
- Utility and policy pages are `noindex` on purpose: `/compare`, `/saved`, `/verify-certificate`, `/privacy-policy`, `/terms`, `/refund-policy`, `/cancellation-policy`, `/grievance`.
- External links (2,488) were not checked.
- The keyword plan is `docs/seo/HR-Remedy-Keyword-Master.csv`. It has 318 keywords: 56 page-level primary keywords on live pages, 233 secondary keywords mapped to those pages, 20 for draft pages and 9 blog topics not yet written. Search volume, difficulty and ranking were not verified with a keyword tool.

## 6. Thumbnail status

| Area | Real photo | Built-in illustration |
|---|---|---|
| HR | 12 | 0 |
| Entrepreneurship | 4 | 1 |
| Digital Marketing | 4 | 4 |
| Data Science & AI | 3 | 3 |
| Pharmaceutical | 2 | 2 |
| Clinical Research | 1 | 6 |
| **Total** | **26** | **16** |

- Batch 1: 15 photos from the training photo folder.
- Batch 2: 11 photos from `A final group photos`, published and confirmed on the live category pages on 22 December 2026.
- Contact sheets: `docs/course-thumbnails/photos/contact-sheet.jpg` and `contact-sheet-batch2.jpg`. Exact file-to-course table: `docs/course-thumbnails/photos/README.md`.
- The 16 courses still on illustrations, and what kind of photo would suit them, are listed in that README.

## 7. Image uniqueness

Rule applied: one photograph is used for one course, once, across all of the owner's projects (HR Remedy India, Kargar, Prezenti, Skill Guru).

- Every candidate was compared with perceptual hashes (pHash and dHash) against 486 existing images from all four projects and against every earlier selection. A distance of 12 or less counts as the same image.
- For batch 2, the closest match between a new thumbnail and any existing image is 14, and the closest match between two new thumbnails is 18.
- Photos that were other shots of a session already in use were also excluded, so that the listing does not look repetitive. 16 photos from batch 2 were excluded, each with its reason.
- All uses and exclusions are in the registry `docs/course-thumbnails/photos/image-usage-registry.json`.
- New check for future photos: `python scripts/course-thumbnails/check-photo.py <photo>...` prints `USED` or `OK` for each file against the registry, and exits with code 1 if any file is already used.
- The admin thumbnail manager also refuses to publish an image that another programme already uses.
- Original photographs were not modified or deleted.

## 8. Admin CMS

- **Website Content Manager** (`/admin/manage`): twelve plain-language choices that open the matching editor.
- **Statistics** (`/admin/statistics`): figure, unit, heading, supporting text, internal note, visibility and order, with a device preview.
- **Training programmes** (`/admin/training`): search, filters, editor with list fields for modules, careers and FAQs, save draft, publish, unpublish, archive, and safe delete with a redirect.
- **Thumbnails** (`/admin/training/thumbnails`) and **galleries** (`/admin/training/galleries`).
- **Media library** (`/admin/media`), **logos and branding** (`/admin/branding`), and the **visual page editor** (`/admin/cms`).

Screenshots (local copy with live content, not production):

- [admin-dashboard.png](admin-cms-upgrade/admin-dashboard.png)
- [admin-manage.png](admin-cms-upgrade/admin-manage.png) (Website Content Manager)
- [admin-statistics.jpg](admin-cms-upgrade/admin-statistics.jpg)
- [admin-thumbnails.jpg](admin-cms-upgrade/admin-thumbnails.jpg) (taken before the photo thumbnails were added)
- [admin-galleries.jpg](admin-cms-upgrade/admin-galleries.jpg)
- [admin-home-editor.jpg](admin-cms-upgrade/admin-home-editor.jpg) (page editor)
- [admin-programme-editor.jpg](admin-cms-upgrade/admin-programme-editor.jpg)
- [admin-media.png](admin-cms-upgrade/admin-media.png)

The step-by-step walkthrough for the owner is [ADMIN-TESTING-CHECKLIST.md](ADMIN-TESTING-CHECKLIST.md).

## 9. Database integration

- Content lives in Supabase tables `content_entries`, `content_drafts` and `content_revisions`. Files live in Supabase Storage, for example the `training-images` bucket, and are recorded in `media_assets`.
- Every admin write goes through row-level-security-protected database functions, using the signed-in user's session. The service-role key is never sent to the browser, and no public write endpoint exists.
- Every publish adds a revision, so any change can be restored from the editor's history.
- Before each direct content change in this work (statistics and both thumbnail batches), the affected rows were exported to `backups/` on the developer machine. That folder is not committed.
- No table was added, no migration was run for this review, and no data was deleted.

## 10. Immediate publishing

- Publishing from the admin panel refreshes the affected pages and the sitemap at once, through `revalidateTag('cms')`. No redeploy is needed.
- The thumbnail batches in this work were written to the database by script rather than through the admin panel, so they waited for the normal page cache. They appeared on the live category pages after 7 to 12 minutes.
- Confirming immediate publishing from the admin panel on production is part of the owner's walkthrough (section 13).

## 11. Testing results

| Check | Result |
|---|---|
| `npm run typecheck:web` | Pass, after the fixes |
| `npm run lint:web` | Pass, after the fixes |
| `next build` (production build) | Pass, exit 0, after the fixes |
| `npm test` (Vitest) | 29 files passed, 2 skipped; 290 tests passed, 18 skipped (run on 22 December 2026, after the fixes) |
| Playwright, before the fixes, against production | 30 passed, 16 failed, 1 skipped |
| Playwright, with the fixes, local build reading the live CMS | 44 passed, 2 failed, 1 skipped |
| axe accessibility audit, WCAG 2.2 AA, 14 pages at 1366 px and 390 px | Live: 1 issue type (video button names) on `/` and `/student-success-stories`. Local build with the fixes: 0 violations in all 28 runs |
| Production crawl of 105 sitemap URLs | All 200. 188 unique internal links, 0 broken. 142 images, 0 broken. No debug text |
| Admin routes without sign-in | `/admin`, `/admin/statistics`, `/admin/manage`, `/admin/training/thumbnails` all redirect (307) to `/admin/login` |

Notes on Playwright:

- The suites run were public pages, pillar pages, programme sweep, media galleries, contact strip, tools and curriculum.
- The enquiry, portal and CMS suites were not run, because they send real enquiries or need accounts.
- 14 of the 16 failures before the fixes were the header overflow at 1366 px.
- The 2 remaining failures are in `curriculum.spec` for `/training/hr/generalist` and `/training/hr/pg-diploma-hrm`. They expect module hours, which come from the brochure curriculum. That curriculum is not yet published in the live CMS, and the spec itself notes that it needs the static content source.

## 12. Production deployment

- Releases so far: pull requests #1 to #14, merged into `main` and deployed by the Vercel Git integration. The latest is `1e4786b`.
- This review: the CSS and accessible-name fixes are code changes, so they need a deployment. They are committed on `docs/senior-presentation` with the checklist, the photo check script, the registry and this report, and go live when that pull request is merged into `main`.
- The batch 2 thumbnails are content, not code. They were published in the CMS and are already live.
- Not committed: `.env.example` (local changes), the visual-audit images and the prompt files in the repository root.

## 13. Remaining requirements

Awaiting the owner's live verification:

- The production admin walkthrough in [ADMIN-TESTING-CHECKLIST.md](ADMIN-TESTING-CHECKLIST.md), which needs the owner's login. It covers statistics, course create, edit and archive, thumbnail upload and replace, gallery upload, delete and reorder, logo replacement, page editing, SEO metadata, draft preview, publishing and immediate updates.

Decisions needed from the owner:

- **HR Generalist hero image.** On 22 December 2026 at 03:45 UTC, the main photo of `/training/hr/generalist` was changed in the admin panel to the transparent HR Remedy logo, with the alt text "image show about the hr courses". Before that it was the classroom batch photo. It is still the logo on the live page. The checklist explains how to restore it, or a replacement photo can be chosen.
- **Navigation label.** The menu says "Free Tools for Students", but the page heading and breadcrumb say "Free Tools for Today". The label comes from CMS navigation data and can be changed in Admin → Navigation.

Content still needed:

- **Course photos:** 16 photographs, each from a session not used yet. The courses are listed in `docs/course-thumbnails/photos/README.md`.
- **Training hours figure:** the hours statistic stays hidden until a figure is supplied.
- **Curriculum hours:** the brochure curriculum drafts need review and publishing.
- **Draft programmes:** the 9 drafts need approval before publishing.
- **Search Console:** the sitemap needs resubmitting.

## 14. Future improvements

- Shorten the 3 long titles and 69 long meta descriptions.
- Check the 2,488 external links.
- Verify search volume and ranking for the 318 planned keywords with a keyword tool, then write the 9 planned blog topics.
- Add production-safe Playwright tests for the admin panel, using a dedicated test account and a test programme that is never published.
- Publish later thumbnail changes through the admin panel rather than by script, so they appear at once and are recorded under the editor's name.
- Add an automated check that fails the build if a course thumbnail matches an image already in the registry.
