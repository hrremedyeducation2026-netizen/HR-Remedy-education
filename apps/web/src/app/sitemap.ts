import type { MetadataRoute } from 'next';
import { KEYWORD_PAGES, PILLAR_PAGES, STUDENT_TOOLS, SUPPORT_CONTENT, SUPPORT_UPDATED, publicPath, punePath } from '@hrri/content';
import { getSitemapData } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

/** Day of the last change to every page (headings, titles and addresses in code). A CMS row only knows its own last edit, which can be older. */
const SITE_CHANGED = '2026-12-26';

/** Only published, indexable, canonical URLs. Utility pages (search, compare, saved, dashboards) are excluded. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getSitemapData();
  const u = (path: string, lastModified = '', priority = 0.6): MetadataRoute.Sitemap[number] => {
    const support = SUPPORT_CONTENT[publicPath(path)];
    const supported = support ? (support.updated ?? SUPPORT_UPDATED) : '';
    return { url: `${SITE_URL}${publicPath(path)}`, lastModified: new Date([lastModified, supported, SITE_CHANGED].sort().at(-1)!), priority };
  };
  const keywordPages = [...PILLAR_PAGES, ...KEYWORD_PAGES];
  const statics = ['/', punePath('hr'), punePath('clinical-research'), '/training', '/online-training', '/blog', '/free-student-tools', '/about', '/contact', '/counselling', '/faq', '/gallery', '/industry-connections', '/student-success-stories', '/placements', '/training-methodology', '/industry-expert-trainers', '/certifications-and-awards', '/leadership'];
  const tools = STUDENT_TOOLS.filter((t) => !['compare', 'saved'].includes(t.slug)).map((t) => `/free-student-tools/${t.slug}`);
  const pagePaths = new Set(d.pages.map((p) => p.path));
  const seen = new Set<string>();
  // shortcut: one sitemap file; switch to generateSitemaps() partitions before ~45,000 URLs (limit 50,000 / 50 MB).
  return [
    ...statics.filter((p) => !pagePaths.has(p)).map((p) => u(p, undefined, p === '/' ? 1 : 0.7)),
    ...keywordPages.filter((p) => !pagePaths.has(p.path)).map((p) => u(p.path, p.updatedAt, 0.7)),
    ...tools.map((p) => u(p, undefined, 0.5)),
    ...d.categories.map((c) => u(`/training/${c.slug}`, c.updatedAt, 0.9)),
    ...d.programmes.map((p) => u(`/training/${p.categorySlug}/${p.slug}`, p.updatedAt, 0.8)),
    ...d.pages.map((p) => u(p.path, p.updatedAt, 0.7)),
    ...d.articles.map((a) => u(`/blog/${a.slug}`, a.updatedAt, 0.6)),
  ].filter((e) => !seen.has(e.url) && Boolean(seen.add(e.url)));
}
