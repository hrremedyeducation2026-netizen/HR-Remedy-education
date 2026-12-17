import Link from 'next/link';
import { BLOG_CATEGORIES } from '@hrri/content';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { IconArrowRight } from '@/components/ui/icons';
import { Section } from '@/components/ui/Section';
import { getArticles } from '@/lib/data';
import { itemListJsonLd } from '@/lib/seo';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { getPageCopy } from '@/lib/cms/visual/server';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const revalidate = 300;
export const generateMetadata = () => pageMetadata('blog');

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function Blog() {
  const [articles, L] = await Promise.all([getArticles(), getPageCopy('blog')]);
  const hero = L.copy.hero;
  const catName = (slug: string) => BLOG_CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
  return (
    <>
      <JsonLd data={itemListJsonLd(articles.map((a) => ({ name: a.title, path: `/blog/${a.slug}` })))} />
      <div className="border-b border-line bg-tint">
        <div className="container-page py-12">
          <Breadcrumbs items={[{ name: 'Blog', path: '/blog' }]} />
          {hero.eyebrow ? <p className="eyebrow mt-5">{hero.eyebrow}</p> : null}
          <h1 className="mt-5 text-4xl sm:text-5xl">{hero.title}</h1>
          {hero.lede ? <p className="mt-4 max-w-2xl text-lg text-ink-soft">{hero.lede}</p> : null}
        </div>
      </div>
      <Section>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <article className="card relative flex h-full flex-col p-6 hover:shadow-[var(--shadow-lift)]">
                <p className="eyebrow">{catName(a.category)}</p>
                <h2 className="mt-3 text-2xl leading-snug">
                  <Link href={`/blog/${a.slug}`} className="after:absolute after:inset-0 after:content-['']">
                    {a.title}
                  </Link>
                </h2>
                <p className="mt-3 flex-1 text-ink-soft">{a.excerpt}</p>
                <p className="mt-5 flex items-center justify-between text-sm text-ink-muted">
                  <time dateTime={a.publishedAt}>{fmt.format(new Date(a.publishedAt))}</time>
                  <span aria-hidden="true" className="inline-flex items-center gap-1 font-semibold text-brand-700">
                    Read <IconArrowRight size={16} />
                  </span>
                </p>
              </article>
            </li>
          ))}
        </ul>
      </Section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
