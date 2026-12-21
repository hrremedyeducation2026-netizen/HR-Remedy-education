# Branding and metadata rules

Domain stays `https://www.hrremedy-india.com/`. Slugs never contain the company name.

## Rules (implemented 2026-12-21, branch `feat/seo-brand-free-metadata`)
- Page titles are complete and keyword-led. No site-wide suffix. `apps/web/src/app/layout.tsx` no longer has a `%s | HR Remedy India Education` template.
- `buildMetadata` (`apps/web/src/lib/seo.ts`) emits `{ absolute: title }` and strips a trailing `| HR Remedy`, `| HR Remedy India` or `| HR Remedy India Education` from any title, including titles stored in the CMS. Open Graph and Twitter titles use the same string.
- Brand allowed in: home title, `/about`, `/contact` (via `brand: true`), H1 and body copy where it says who provides the training, Organization / EducationalOrganization / WebSite JSON-LD, `og:site_name`, footer, logo.
- Brand not allowed in: title, description, OG or Twitter text of programme, category, pillar, mode and blog pages.
- Descriptions: the brand name is not auto-appended. Code defaults were rewritten (pillars, online, classroom). CMS-held descriptions are not changed by code; see implementation log.
- No `meta keywords` tag.

## Guard
`tests/unit/metadata-brand.test.ts` fails if a published programme or category title in `packages/content` carries the brand, or if `buildMetadata` adds one.
