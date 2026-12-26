import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { PROGRAMMES, STUDENT_TOOLS } from '@hrri/content';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { IS_DEMO_MODE } from '@/config/app';
import { getArticles, getLandingPages } from '@/lib/data';
import { API_URL } from '@/lib/site';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Search', description: 'Search practical training programmes and career guides.', path: '/search', noindex: true });

interface Results {
  programmes: { slug: string; categorySlug: string; title: string; summary?: string }[];
  articles: { slug: string; title: string; excerpt?: string }[];
  tools?: { slug: string; title: string; blurb: string }[];
}

async function search(q: string): Promise<Results> {
  if (!IS_DEMO_MODE) {
    try {
      const res = await fetch(`${API_URL}/api/public/search?q=${encodeURIComponent(q)}`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
      if (res.ok) return res.json();
    } catch {
      /* fall back to local content */
    }
  }
  const ql = q.toLowerCase();
  return {
    programmes: PROGRAMMES.filter((p) => p.status === 'published' && [p.title, p.summary, ...p.keywords].join(' ').toLowerCase().includes(ql)).slice(0, 20),
    articles: (await getArticles()).filter((a) => [a.title, a.excerpt].join(' ').toLowerCase().includes(ql)).slice(0, 10),
    tools: STUDENT_TOOLS.filter((t) => [t.title, t.blurb].join(' ').toLowerCase().includes(ql)),
  };
}

/** Keyword and location pages, found by their heading. */
const findPages = async (q: string) => (await getLandingPages()).filter((p) => q.toLowerCase().split(/\s+/).every((w) => p.seo.h1.toLowerCase().includes(w))).slice(0, 12);

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const query = q.trim().slice(0, 80);
  const [r, pages] = query.length >= 2 ? await Promise.all([search(query), findPages(query)]) : [null, []];
  const total = r ? r.programmes.length + pages.length + r.articles.length + (r.tools?.length ?? 0) : 0;
  return (
    <Section>
      <h1 className="text-4xl">Search</h1>
      <form role="search" action="/search" className="mt-6 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">
          Search programmes and guides
        </label>
        <input id="q" name="q" type="search" defaultValue={query} minLength={2} className="field" />
        <button type="submit" className="rounded-full bg-brand-700 px-5 font-semibold text-white hover:bg-brand-800">
          Search
        </button>
      </form>
      {r && (
        <p role="status" className="mt-4 text-ink-muted">
          {total} result{total === 1 ? '' : 's'} for “{query}”
        </p>
      )}
      {r && r.programmes.length > 0 && (
        <section aria-labelledby="res-prog" className="mt-8">
          <h2 id="res-prog" className="text-2xl">
            Practical training
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {r.programmes.map((p) => (
              <li key={`${p.categorySlug}/${p.slug}`} className="p-5">
                <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)} className="font-semibold text-brand-700 hover:underline">
                  {p.title}
                </Link>
                {p.summary && <p className="mt-1 text-sm text-ink-soft">{p.summary}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {pages.length > 0 && (
        <section aria-labelledby="res-page" className="mt-8">
          <h2 id="res-page" className="text-2xl">
            Pages
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {pages.map((p) => (
              <li key={p.path} className="p-5">
                <Link href={p.path} className="font-semibold text-brand-700 hover:underline">
                  {p.seo.h1}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {r?.tools && r.tools.length > 0 && (
        <section aria-labelledby="res-tool" className="mt-8">
          <h2 id="res-tool" className="text-2xl">
            Free student tools
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {r.tools.map((t) => (
              <li key={t.slug} className="p-5">
                <Link href={t.slug === 'compare' || t.slug === 'saved' ? `/${t.slug}` : `/free-student-tools/${t.slug}`} className="font-semibold text-brand-700 hover:underline">
                  {t.title}
                </Link>
                <p className="mt-1 text-sm text-ink-soft">{t.blurb}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {r && r.articles.length > 0 && (
        <section aria-labelledby="res-art" className="mt-8">
          <h2 id="res-art" className="text-2xl">
            Guides
          </h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {r.articles.map((a) => (
              <li key={a.slug} className="p-5">
                <Link href={`/blog/${a.slug}`} className="font-semibold text-brand-700 hover:underline">
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {r && total === 0 && (
        <div className="mt-8">
          <p className="text-ink-soft">Nothing matched. Browse all programmes or ask a counsellor.</p>
          <div className="mt-4 flex gap-3">
            <ButtonLink href="/training">All programmes</ButtonLink>
            <ButtonLink href="/counselling" variant="secondary">
              Talk to a Counsellor
            </ButtonLink>
          </div>
        </div>
      )}
    </Section>
  );
}
