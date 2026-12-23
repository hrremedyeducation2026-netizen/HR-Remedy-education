import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARTICLES, BLOG_CATEGORIES, PROGRAMMES } from '@hrri/content';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { IconArrowRight } from '@/components/ui/icons';
import { getArticleBySlug, getCatalogue } from '@/lib/data';
import { articleJsonLd, buildMetadata } from '@/lib/seo';
import { redirectOrNotFound } from '@/lib/cms/redirects';

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() {
  return ARTICLES.filter((a) => a.status === 'published').map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return {};
  return buildMetadata({ title: a.seo?.title || a.title, description: a.seo?.description || a.excerpt, path: `/blog/${a.slug}`, type: 'article', publishedTime: a.publishedAt, modifiedTime: a.updatedAt, noindex: a.seo?.noindex });
}

const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [a, catalogue] = await Promise.all([getArticleBySlug(slug), getCatalogue()]);
  if (!a) return redirectOrNotFound(`/blog/${slug}`);
  const path = `/blog/${a.slug}`;
  const heading = a.seo?.h1 || a.title;
  const related = a.relatedProgrammes.map((key) => PROGRAMMES.find((p) => `${p.categorySlug}/${p.slug}` === key && p.status === 'published')).filter(Boolean);
  const words = a.body.flatMap((s) => [...s.paragraphs, ...(s.bullets ?? [])]).join(' ').split(/\s+/).length;
  const minutes = a.readingMinutes ?? Math.max(2, Math.round(words / 220));
  const catName = BLOG_CATEGORIES.find((c) => c.slug === a.category)?.name ?? a.category;

  return (
    <>
      <JsonLd data={articleJsonLd({ title: heading, excerpt: a.excerpt, path, publishedAt: a.publishedAt, updatedAt: a.updatedAt, author: a.author })} />
      <article>
        <header className="border-b border-line bg-tint">
          <div className="container-page max-w-4xl py-12">
            <Breadcrumbs items={[{ name: 'Blog', path: '/blog' }, { name: heading, path }]} />
            <p className="eyebrow mt-6">{catName}</p>
            <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{heading}</h1>
            <p className="mt-4 text-lg text-ink-soft">{a.excerpt}</p>
            <p className="mt-5 text-sm text-ink-muted">
              By {a.author} · <time dateTime={a.publishedAt}>{fmt.format(new Date(a.publishedAt))}</time>
              {a.updatedAt !== a.publishedAt && (
                <>
                  {' '}
                  · Updated <time dateTime={a.updatedAt}>{fmt.format(new Date(a.updatedAt))}</time>
                </>
              )}{' '}
              · {minutes} min read
            </p>
          </div>
        </header>
        <div className="container-page grid max-w-6xl gap-12 py-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {a.body.length > 3 && (
              <nav aria-label="Contents" className="mb-10 rounded-2xl border border-line bg-white p-5">
                <p className="font-semibold text-ink">In this guide</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
                  {a.body.map((s) => (
                    <li key={s.heading}>
                      <a href={`#${slugify(s.heading)}`} className="hover:text-brand-700 hover:underline">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div className="prose-hrri">
              {a.body.map((s) => (
                <section key={s.heading} aria-labelledby={slugify(s.heading)}>
                  <h2 id={slugify(s.heading)}>{s.heading}</h2>
                  {s.paragraphs.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                  {s.bullets?.length ? (
                    <ul>
                      {s.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
            {a.faqs?.length ? (
              <section aria-labelledby="article-faq" className="mt-12">
                <h2 id="article-faq" className="mb-5 text-3xl">
                  Frequently asked questions
                </h2>
                <FaqList faqs={a.faqs} />
              </section>
            ) : null}
          </div>
          <aside className="space-y-6 lg:col-span-4" aria-label="Related training">
            {related.length > 0 && (
              <div className="card p-6">
                <h2 className="text-xl">Related practical training</h2>
                <ul className="mt-3 space-y-2">
                  {related.map((p) => (
                    <li key={p!.code}>
                      <Link href={publicPath(`/training/${p!.categorySlug}/${p!.slug}`)} className="inline-flex items-start gap-1.5 font-medium text-brand-700 hover:underline">
                        <IconArrowRight size={16} className="mt-1 shrink-0" /> {p!.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="card p-6 lg:sticky lg:top-28">
              <h2 className="text-xl">Want advice for your situation?</h2>
              <p className="mt-1 text-sm text-ink-soft">A counsellor will call you back.</p>
              <div className="mt-4">
                <EnquiryForm type="counselling" ctaLocation={`blog_${a.slug}`} programmeOptions={catalogue.programmes.map((p) => p.title)} compact showMessage={false} submitLabel="Request a call back" />
              </div>
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
