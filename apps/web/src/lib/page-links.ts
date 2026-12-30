import 'server-only';
import { publicPath } from '@hrri/content/paths';
import { TEMPLATES } from '@/lib/cms/visual/templates';
import { getPageCopy } from '@/lib/cms/visual/server';
import { getArticles, getCatalogue, getLandingPages } from '@/lib/data';

/** Internal links with the heading of the page each one leads to. An address without a live page is left out. */
export async function pageLinks(paths: string[] = []): Promise<{ path: string; title: string }[]> {
  if (!paths.length) return [];
  const [{ categories, programmes }, pages, articles] = await Promise.all([getCatalogue(), getLandingPages(), getArticles()]);
  const titles = new Map([
    ...categories.map((c) => [publicPath(`/training/${c.slug}`), c.seo.h1 || c.name] as const),
    ...programmes.map((p) => [publicPath(`/training/${p.categorySlug}/${p.slug}`), p.seo.h1 || p.title] as const),
    ...articles.map((a) => [`/blog/${a.slug}`, a.title] as const),
    ...pages.map((p) => [p.path, p.seo.h1] as const),
  ]);
  const links = await Promise.all(
    [...new Set(paths.map(publicPath))].map(async (path) => {
      const page = TEMPLATES.find((t) => t.binding === 'layout' && t.route === path);
      const title = titles.get(path) ?? (page && (await getPageCopy(page.id)).copy.seo?.title);
      return title ? [{ path, title: String(title) }] : [];
    }),
  );
  return links.flat();
}
