# Google Search Console

**Status:** NOT VERIFIED from here. There is no Search Console access, so nothing has been submitted.

## After the release is live

1. Check, in a private browser window:
   - `https://www.hrremedy-india.com/robots.txt`: the Sitemap line must be `https://www.hrremedy-india.com/sitemap.xml`;
   - `https://www.hrremedy-india.com/sitemap.xml`: every `<loc>` must start with `https://www.hrremedy-india.com/`.
2. Search Console → property `https://www.hrremedy-india.com/` (URL prefix), or the domain property `hrremedy-india.com`. Verification uses `googlede3553f73dfe7877.html`, which already returns 200; do not change or delete it.
3. **Sitemaps** → remove the old failed entry if one is shown → add `sitemap.xml` → Submit. Expect "Success" and about 84 discovered URLs.
4. **URL Inspection** → `https://www.hrremedy-india.com/` → **Request indexing**. Repeat for `/training`, `/placements` and the six training area pages.
5. Check again after 3 to 7 days: Pages → "Why pages aren't indexed". "Discovered – currently not indexed" is normal at first.

Do not report pages as indexed until Search Console shows them indexed.
