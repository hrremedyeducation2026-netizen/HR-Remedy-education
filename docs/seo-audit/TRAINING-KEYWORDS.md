# Training keyword research (2026-12-17)

The full tracker is `TRAINING-KEYWORDS.csv` (163 rows). It covers every training category and every programme in the catalogue.

## Method and limits

- The sources are the catalogue SEO fields, the official programme pages and a manual judgement of search intent.
- No keyword tool or Search Console data was available. Search volume, difficulty and current ranking are marked "Not verified" in every row. Nothing in the file is an estimate presented as data.
- Close variations of the same intent (for example "SEO practical training" against "SEO course in Pune") are mapped to the strongest existing page. They are not turned into near-duplicate pages.
- A new page is recommended only when the audience or intent is clearly different and the published programme facts can support it.

## Statuses used

| Status | Meaning |
|---|---|
| Existing page mapped | The keyword is served by a live page that already covers it |
| Skipped due to duplication | Same intent as an existing page. A separate page would compete with it |
| Researched | A distinct intent that needs facts that are not yet confirmed (for example, online batch details) |
| Draft created | The draft exists with `status: 'draft'`. It is not served, not in the sitemap and not indexed |
| Awaiting factual verification | A proposed training area whose curriculum, duration and eligibility are not yet supplied |

No keyword is marked Implemented or Published by this work.

## Drafts created (not published)

| Path | Primary keyword | Built from |
|---|---|---|
| `/training/hr/freshers` | hr training for freshers | HR Generalist, Payroll, PG Diploma HRM records |
| `/training/clinical-research/life-science-graduates` | clinical research course for life science graduates | Clinical research category eligibility and programme list |

Both drafts are in `packages/content/src/landing.ts`. To publish one, review it, set `status: 'published'` (or publish it from the CMS after import), then request indexing in Search Console.

## Brief examples, decided individually

- **Payroll practical training in Excel:** mapped to `/training/hr/payroll`. That page already teaches payroll on Excel-based assignments.
- **HR analytics training with Power BI:** skipped as a duplicate. Power BI is already the core of `/training/hr/analytics`.
- **Recruitment process practical training:** mapped to HR Generalist. Recruitment is one of its modules, and there is no standalone programme to support a separate page.
- **HR interview preparation:** mapped to the free mock interview tool.
- **Online HR practical training:** researched. It needs confirmed online batch details before it can have its own page.
- **HR practical training in Pune:** the existing `/training/hr/pune` page.

## Category summary

| Category | Mapped | Skipped (duplicate) | Researched | Draft created | Awaiting facts |
|---|---|---|---|---|---|
| HR | 29 | 13 | 1 | 1 | 0 |
| Digital Marketing | 18 | 8 | 0 | 0 | 0 |
| Clinical Research | 16 | 7 | 0 | 1 | 0 |
| Pharmaceutical | 10 | 4 | 0 | 0 | 0 |
| Data Science & AI | 14 | 6 | 0 | 0 | 0 |
| Entrepreneurship | 12 | 5 | 0 | 0 | 0 |
| 9 proposed areas | 0 | 0 | 0 | 0 | 18 |

No ranking position or timeline is promised.
