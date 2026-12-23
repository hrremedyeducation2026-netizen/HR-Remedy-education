# Branding and metadata rules

Domain stays `https://www.hrremedy-india.com/`. Slugs never contain the company name.

## Rules (implemented 2026-12-21, branch `feat/seo-brand-free-metadata`)
- Page titles are complete and keyword-led. No site-wide suffix. `apps/web/src/app/layout.tsx` no longer has a `%s | HR Remedy India Education` template.
- `buildMetadata` (`apps/web/src/lib/seo.ts`) emits `{ absolute: title }` and strips a trailing `| HR Remedy`, `| HR Remedy India` or `| HR Remedy India Education` from any title, including titles stored in the CMS. Open Graph and Twitter titles use the same string.
- Brand allowed in: home title, `/about`, H1 and body copy where it says who provides the training, Organization / EducationalOrganization / WebSite JSON-LD, `og:site_name`, footer, logo.
- Brand not allowed in: title, description, OG or Twitter text of programme, category, pillar, mode and blog pages.
- Descriptions: the brand name is not auto-appended. Code defaults were rewritten (pillars, online, classroom). CMS-held descriptions are not changed by code; see implementation log.
- No `meta keywords` tag.

## Heading and URL rule (2026-12-23)
One page = one primary keyword. The H1 and the SEO title are exactly that keyword, with no extra words. The URL is the keyword at the site root, without "in" before the place name. `packages/content/src/paths.ts` holds the rule and the keyword of each area and course page; a CMS edit cannot change the title or H1 of a listed page.

Information pages (About, Contact, FAQ, Blog, Placements and similar) do not target a training keyword. Their H1 and SEO title are one plain name of the page, held in `apps/web/src/lib/cms/visual/templates.ts`; staff can still edit them in the CMS. The company name appears only on the homepage and `/about`. The homepage title is `HOME_PAGE_DEFAULT.seo.title` in `apps/web/src/lib/cms/kinds.ts` and always comes from the code; the homepage H1 is the approved hero text and differs from the title on purpose.

On hold: `/training/entrepreneurship/start-up-india-learning-programme` keeps its name and address until the owner approves a keyword.

## Guard
`tests/unit/metadata-brand.test.ts` fails if a published programme or category title in `packages/content` carries the brand, or if `buildMetadata` adds one. `tests/unit/keyword-pages.test.ts` fails if a published page has a title that differs from its H1, or if two pages share a title.
