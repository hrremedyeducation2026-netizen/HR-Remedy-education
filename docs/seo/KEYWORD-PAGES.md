# Keyword pillar pages

Two priority keyword clusters have one dedicated, indexable URL each.

| Cluster | URL (canonical) | Primary keyword | Variants that 301 to it |
|---|---|---|---|
| HR | `/hr-practical-training` | hr practical training | `/practical-hr-training`, `/hr-training`, `/hr-training-course`, `/hr-course` |
| Clinical research | `/clinical-research-practical-training` | clinical research course | `/clinical-research-training`, `/clinical-research-course`, `/practical-clinical-research-training` |

## Why one URL per intent, not one per phrase
"HR practical training", "practical HR training" and "HR training" are the same search intent. Separate near-identical pages would compete with each other and can be treated as duplicates. One strong page carries all the signals; the variants are permanent redirects, and the phrases appear in the title, H1, description, headings, FAQ and body of the page.

## What is on each page
Keyword in URL, title (under 65 characters), meta description (120 to 160), the single H1 (names HR Remedy India), the opening paragraph and the H2s. FAQ and ItemList structured data (no breadcrumb, removed on 2026-12-24), canonical, programme cards, a related-links block, and links from the matching category page (`/training/hr`, `/training/clinical-research`). The sitemap lists both.

The category pages no longer target the same keyword: `/training/hr` now targets "hr courses" and `/training/clinical-research` targets "clinical research certification" (code defaults; see the owner step below).

## Owner steps (nothing here was run against production)
1. Merge and deploy through GitHub as usual. The pillar pages serve from repository content until a CMS copy exists, so no production data change is needed for them to go live.
2. To edit them in the CMS, run the content importer once (it inserts missing rows only). Until then the repository copy is shown.
3. In the CMS, update the published SEO fields of the HR and Clinical Research category pages to match the new code defaults (title, H1, primary keyword); production reads the CMS, not the code defaults.
4. Google Search Console: resubmit `sitemap.xml`, then use URL Inspection, Request indexing on both new URLs.
5. Link to the two URLs from Google Business Profile, social profiles and any partner pages. Backlinks, reviews and a steady publishing rhythm move rankings; no on-page change guarantees a position.

## Not done on purpose
No pillar pages for Digital Marketing, Data Science, Pharma or Entrepreneurship: their category pages already target those keywords, and a second page would compete with them. Say the word and each can get its own pillar with distinct content.
No fees, placement percentages or job guarantees appear on these pages.
