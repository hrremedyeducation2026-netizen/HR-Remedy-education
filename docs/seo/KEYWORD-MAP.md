# Keyword map: the 25 supplied target keywords (2026-12-21)

> Superseded on 23 December 2026 by `EXACT-KEYWORD-URL-MAP.md` (one keyword = one page).

One URL per distinct search intent. A keyword whose intent is identical to another (singular/plural, word order, "classes" vs "course") is a **301 redirect** to the page that owns it, not a thin copy. Slugs, titles, descriptions and H1s carry no company name. Source: `packages/content/src/landing-keywords.ts` (pages and `KEYWORD_REDIRECTS`), `apps/web/next.config.ts` (redirects), `tests/unit/keyword-pages.test.ts` (guards all of it).

| # | Supplied keyword | URL | Result | Why |
|---|---|---|---|---|
| 1 | post graduate diploma in clinical research | /post-graduate-diploma-in-clinical-research | 301 → /pg-diploma-in-clinical-research | Same programme, same intent as #2 |
| 2 | pg diploma in clinical research | /pg-diploma-in-clinical-research | Page | Programme page: modules, eligibility, duration |
| 3 | diploma in clinical research | /diploma-in-clinical-research | Page | Different intent from #2: people comparing diploma, PG diploma and short courses. The page explains the choice and states that only a PG diploma is published (revised 2026-12-21 after review) |
| 4 | clinical research courses | /clinical-research-courses | Page | Compare all seven programmes |
| 5 | clinical research course | /clinical-research-course | Page (existing pillar moved here) | Main category intent. Old URL /clinical-research-practical-training 301s here |
| 6 | clinical research course in pune | /clinical-research-course-in-pune | Page | Local intent, Baner classroom |
| 7 | clinical research institute | /clinical-research-institute | Page | Institute-choice intent |
| 8 | clinical research courses pune | /clinical-research-courses-pune | 301 → #6 | Same local intent as #6 |
| 9 | best clinical research institute in india | /best-clinical-research-institute-in-india | Page | National "best" intent, no ranking claim |
| 10 | clinical research certification | /clinical-research-certification | Page | Certificate intent. The category page was retargeted to "clinical research programmes" |
| 11 | clinical data management course | /clinical-data-management-course | Page | Programme page |
| 12 | courses in clinical data management | /courses-in-clinical-data-management | 301 → #14 | Word-order variant |
| 13 | clinical data management | /clinical-data-management | Page | Informational guide (what CDM is) |
| 14 | clinical data management courses | /clinical-data-management-courses | Page | Compare ways to learn CDM |
| 15 | pharmacovigilance courses | /pharmacovigilance-courses | Page | Hub |
| 16 | pharmacovigilance certificate course | /pharmacovigilance-certificate-course | Page | Certificate intent |
| 17 | pharmacovigilance course with placement | /pharmacovigilance-course-with-placement | Page | Placement-assistance intent, no guarantee |
| 18 | pharmacovigilance training online | /pharmacovigilance-training-online | Page | Online mode |
| 19 | Pharmacovigilance Courses In Pune | /pharmacovigilance-courses-in-pune | Page | Local |
| 20 | medical coding classes in pune | /medical-coding-classes-in-pune | 301 → #21 | Same local intent |
| 21 | medical coding course in pune | /medical-coding-course-in-pune | Page | Local |
| 22 | medical coding course | /medical-coding-course | Page | Programme page |
| 23 | medical coding classes | /medical-coding-classes | 301 → #22 | Same intent |
| 24 | medical coding classes online | /medical-coding-classes-online | Page | Online mode |
| 25 | medical coding institute in pune | /medical-coding-institute-in-pune | Page | Institute intent, local |

20 pages, 5 redirects (#1, #8, #12, #20, #23). **Flagged conflicts:** 1/2/3 (same programme), 6/8, 12/14, 20/21, 22/23. If management wants a standalone page for any redirected keyword, it needs a genuinely different angle and facts that do not exist yet (for example, a separate diploma programme).

## Cannibalisation fixes made
- `/training/clinical-research/pune` was targeting "clinical research course in pune"; it now targets "clinical research training in pune".
- `/training/clinical-research` (category) was targeting "clinical research certification"; it now targets "clinical research programmes".
- The HR and clinical research pillar H1s no longer include the company name.

## Facts used and facts withheld
Only published programme facts appear: modules, mode (classroom in Baner, Pune, or live online), certificate wording, eligibility, 2007 founding. No fees, batch dates, placement percentages, job or salary promises. The official site's "100% placement" and "85% placement record" claims were deliberately not reused.

## Additional keyword opportunities (researched from the programme data; not built, not volume-checked)
No search-volume source was available in this session, so these are candidates, not measured demand.

| Type | Candidates | Would map to |
|---|---|---|
| Secondary | clinical research training, clinical research course online, clinical research course after bsc / b pharm | /clinical-research-course (already listed as secondary keywords) |
| Long-tail | clinical research course eligibility, pg diploma clinical research syllabus, medical coding course for freshers | existing pages (sections already answer them) |
| Question | what is clinical data management, what is pharmacovigilance, what is medical coding | /clinical-data-management exists; a pharmacovigilance and a medical coding explainer would be new, genuine pages |
| Location | clinical research training in pune (now owned by /training/clinical-research/pune) | existing |
| Programme | regulatory affairs course, medical writing course, clinical trials course | their programme pages, `/training/clinical-research/<slug>` |
