import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, PUBLISHED_CATEGORIES, PUBLISHED_PROGRAMMES } from '@hrri/content';
import { ProgrammeCard } from '@/components/programme/ProgrammeCard';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { Accordion, Crumbs, Photo } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { PaperAccent, type PaperVariant } from '@/components/paper/PaperAccent';
import { getCatalogue, getCategoryPage } from '@/lib/data';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { buildMetadata, itemListJsonLd } from '@/lib/seo';
import { photo } from '@/lib/site';
import { redirectOrNotFound } from '@/lib/cms/redirects';

export const revalidate = 300;

/** Miniature paper sculpture per training area (decorative; areas without a matching object show none). */
const CAT_ACCENT: Partial<Record<string, PaperVariant>> = {
  hr: 'resume',
  dm: 'megaphone',
  mkt: 'megaphone',
  fin: 'spreadsheet',
  cr: 'microscope',
  pharma: 'microscope',
  hcm: 'microscope',
  scm: 'parcel',
  ops: 'parcel',
  ib: 'parcel',
  ds: 'cloud',
  ent: 'briefcase',
};
export const dynamicParams = true;

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.status === 'published').map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const data = await getCategoryPage(category);
  if (!data) return {};
  const c = data.category;
  return buildMetadata({ title: c.seo.title, description: c.seo.description, path: `/training/${c.slug}`, image: photo(c.image), noindex: c.seo.noindex });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const [data, catalogue] = await Promise.all([getCategoryPage(category), getCatalogue()]);
  if (!data) return redirectOrNotFound(`/training/${category}`);
  const { category: c, programmes } = data;
  const path = `/training/${c.slug}`;
  const famId = CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr';
  const protoCat = catById(famId);
  // Tools named on this category's programme pages, most used first (no tool is listed that a programme doesn't name).
  const toolCount = new Map<string, number>();
  for (const p of PUBLISHED_PROGRAMMES) if (p.categorySlug === c.slug) for (const t of p.tools ?? []) toolCount.set(t, (toolCount.get(t) ?? 0) + 1);
  const tools = [...toolCount.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const others = PUBLISHED_CATEGORIES.filter((o) => o.slug !== c.slug);

  return (
    <div style={{ ['--fam' as string]: protoCat.color }} className={`cat cat-${famId}`}>
      <JsonLd data={itemListJsonLd(programmes.map((p) => ({ name: p.title, path: `/training/${p.categorySlug}/${p.slug}` })))} />
      <Crumbs items={[{ label: 'Practical Training', to: '/training' }, { label: c.name }]} />
      <header className="cat-hero" style={{ background: protoCat.tint }}>
        <div className="wrap cat-hero-grid">
          <div>
            {CAT_ACCENT[famId] && <PaperAccent variant={CAT_ACCENT[famId]} size={92} mobile className="cat-accent" />}
            <span className="eyebrow" style={{ color: protoCat.color }}>
              {protoCat.mood}
            </span>
            <h1>{c.seo.h1 || c.name}</h1>
            <p className="lede">{c.intro}</p>
            <div className="row" style={{ marginTop: 20 }}>
              <a className="btn" href="#programmes" style={{ ['--bg' as string]: protoCat.color, ['--bd' as string]: protoCat.color }}>
                See {programmes.length} programmes
              </a>
              <Link className="btn btn-ghost" href={`/counselling?area=${famId}`}>
                Talk to a Counsellor
              </Link>
            </div>
          </div>
          <Photo name={c.image} eager caption sizes="(max-width: 960px) 100vw, 520px" className="cat-photo" />
        </div>
      </header>

      <nav className="wrap jump" aria-label="On this page">
        <ul>
          <li>
            <a href="#programmes">Programmes</a>
          </li>
          <li>
            <a href="#careers">Careers</a>
          </li>
          <li>
            <a href="#eligibility">Eligibility</a>
          </li>
          <li>
            <a href="#methods">How you learn</a>
          </li>
          {c.faqs.length > 0 && (
            <li>
              <a href="#faq">FAQ</a>
            </li>
          )}
          <li>
            <a href="#enquire">Enquire</a>
          </li>
        </ul>
      </nav>

      <section className="section" id="programmes" aria-labelledby="p-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="p-h">Programmes in {c.shortName || c.name}</h2>
            <p>
              Practical training programmes in {c.name.toLowerCase()}. Also available:{' '}
              <Link href={`${path}/pune`}>{c.name} in Pune</Link>.
            </p>
          </div>
          <div className="grid g3">
            {programmes.map((p) => (
              <ProgrammeCard key={p.code} p={p} categoryName={c.name} />
            ))}
          </div>
        </div>
      </section>

      {c.careers.length > 0 && (
        <section className="section band-paper" id="careers" aria-labelledby="c-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="c-h">Where this can lead</h2>
              <p>Typical entry roles in this field. Roles depend on your qualification, the employer and your experience. Training does not guarantee employment.</p>
            </div>
            <ol className="pathway">
              {c.careers.map((r, i) => (
                <li key={r.role}>
                  <span className="pw-n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{r.role}</h3>
                  <p>{r.work}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section" aria-label="Eligibility and learning methods">
        <div className="wrap grid g2">
          <div id="eligibility">
            <span className="eyebrow">Eligibility</span>
            <h2>Who it suits</h2>
            <p className="lede">{c.eligibility}</p>
          </div>
          <div id="methods">
            <span className="eyebrow">How you learn</span>
            <h2>Training methods</h2>
            <ul className="tick-list">
              {c.methods.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {tools.length > 0 && (
        <section className="section cat-tools" aria-labelledby="t-h">
          <div className="wrap">
            <span className="eyebrow">Hands-on</span>
            <h2 id="t-h">Tools you will practise on</h2>
            <p className="muted">As named on the {c.shortName || c.name} programme pages.</p>
            <ul className="cat-tool-list">
              {tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {c.faqs.length > 0 && (
        <section className="section band-paper" id="faq" aria-labelledby="f-h">
          <div className="wrap faq-grid">
            <div>
              <h2 id="f-h">{c.shortName || c.name} FAQs</h2>
              <p className="muted">
                Compare programmes side by side on the <Link href="/compare">Compare Practical Training</Link> page.
              </p>
            </div>
            <Accordion items={c.faqs.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section cat-related" aria-labelledby="r-h">
          <div className="wrap">
            <span className="eyebrow">Related training</span>
            <h2 id="r-h">Explore other practical training</h2>
            <ul className="cat-related-list">
              {others.map((o) => {
                const oc = catById(CAT_SLUG_TO_FAMILY[o.slug] ?? 'hr');
                return (
                  <li key={o.slug}>
                    <Link href={`/training/${o.slug}`} className="cat-related-card" style={{ ['--fam' as string]: oc.color, ['--fam-t' as string]: oc.tint }}>
                      <span className="fam-dot" aria-hidden="true" />
                      <span>{o.name}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section className="section" id="enquire" aria-labelledby="e-h">
        <div className="wrap enquire-grid">
          <div>
            <h2 id="e-h">Ask about {c.shortName || c.name}</h2>
            <p className="lede">A counsellor will call you back about eligibility, syllabus and the next batch.</p>
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source={`Category page – ${c.name}`} programmes={catalogue.programmes} categories={catalogue.categories} />
          </div>
        </div>
      </section>
    </div>
  );
}
