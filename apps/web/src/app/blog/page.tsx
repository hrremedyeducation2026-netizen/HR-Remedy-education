import Link from 'next/link';
import { BLOG_CATEGORIES } from '@hrri/content';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { IconArrowRight } from '@/components/ui/icons';
import { Section } from '@/components/ui/Section';
import { getArticles } from '@/lib/data';
import { buildMetadata, itemListJsonLd } from '@/lib/seo';

export const revalidate = 300;
export const metadata = buildMetadata({
  title: 'Career Guides and Practical Training Blog',
  description: 'Practical career guides for HR, payroll, digital marketing, clinical research, pharmacovigilance and data roles — written by the HR Remedy India training desk.',
  path: '/blog',
});

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function Blog() {
  const articles = await getArticles();
  const catName = (slug: string) => BLOG_CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
  return (
    <>
      <JsonLd data={itemListJsonLd(articles.map((a) => ({ name: a.title, path: `/blog/${a.slug}` })))} />
      <div className="border-b border-line bg-tint">
        <div className="container-page py-12">
          <Breadcrumbs items={[{ name: 'Blog', path: '/blog' }]} />
          <h1 className="mt-5 text-4xl sm:text-5xl">Career guides and practical advice</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">What the work actually involves, how to prepare for interviews, and how to choose the right training.</p>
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
    </>
  );
}
