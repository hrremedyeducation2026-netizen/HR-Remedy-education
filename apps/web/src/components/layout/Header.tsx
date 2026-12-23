import { publicPath } from '@hrri/content/paths';
import { getSharedCopy } from '@/lib/cms/visual/server';
import { STUDENT_TOOLS } from '@hrri/content';
import { getArticles, getCatalogue } from '@/lib/data';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { SiteHeaderClient, type ChromeCategory, type SearchEntry } from './SiteChrome';

export async function Header() {
  const [{ categories, programmes }, articles] = await Promise.all([getCatalogue(), getArticles()]);

  const menu: ChromeCategory[] = categories.map((c) => {
    const fam = CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr';
    const catProgs = programmes
      .filter((p) => p.categorySlug === c.slug)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title));
    return {
      slug: c.slug,
      name: c.name,
      shortName: c.shortName || c.name,
      intro: c.intro,
      color: catById(fam).color,
      tint: catById(fam).tint,
      programmes: catProgs.map((p) => ({ title: p.shortTitle || p.title, href: publicPath(`/training/${p.categorySlug}/${p.slug}`) })),
      total: catProgs.length,
    };
  });

  const searchDocs: SearchEntry[] = [
    ...programmes.map((p) => ({
      type: 'course' as const,
      title: p.title,
      to: publicPath(`/training/${p.categorySlug}/${p.slug}`),
      sub: categories.find((c) => c.slug === p.categorySlug)?.name ?? 'Practical Training',
      keywords: `${p.summary} ${p.keywords.join(' ')} ${p.tools.join(' ')}`,
    })),
    ...categories.map((c) => ({
      type: 'category' as const,
      title: c.name,
      to: publicPath(`/training/${c.slug}`),
      sub: 'Practical Training Category',
      keywords: c.intro,
    })),
    ...articles.map((a) => ({
      type: 'article' as const,
      title: a.title,
      to: `/blog/${a.slug}`,
      sub: 'Career Guide',
      keywords: a.excerpt,
    })),
    ...STUDENT_TOOLS.map((t) => ({
      type: 'page' as const,
      title: t.title,
      to: t.slug === 'compare' || t.slug === 'saved' ? `/${t.slug}` : `/free-student-tools/${t.slug}`,
      sub: 'Free Student Tool',
      keywords: t.blurb,
    })),
    { type: 'page', title: 'Placement Assistance', to: '/placements', sub: 'Page' },
    { type: 'page', title: 'Classroom Training in Pune', to: '/classroom-training-pune', sub: 'Page' },
    { type: 'page', title: 'Live Online Training', to: '/online-training', sub: 'Page' },
    { type: 'page', title: 'Industry Connections', to: '/industry-connections', sub: 'Page' },
    { type: 'page', title: 'Leadership & Our Story', to: '/leadership', sub: 'Page' },
    { type: 'page', title: 'Certifications & Awards', to: '/certifications-and-awards', sub: 'Page' },
    { type: 'page', title: 'Training Methodology', to: '/training-methodology', sub: 'Page' },
    { type: 'page', title: 'Industry Expert Trainers', to: '/industry-expert-trainers', sub: 'Page' },
  ];

  return <SiteHeaderClient categories={menu} searchDocs={searchDocs} copy={(await getSharedCopy('shared-header')).copy} />;
}
