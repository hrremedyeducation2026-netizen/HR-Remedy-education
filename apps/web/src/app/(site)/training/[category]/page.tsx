import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, KEYWORD_PAGES, LANDING_PAGES, PILLAR_PAGES, punePath } from '@hrri/content';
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
import { fillDeep, getSharedCopy } from '@/lib/cms/visual/server';
import { redirectOrNotFound } from '@/lib/cms/redirects';
import { PillarPage, pillarMetadata } from '@/lib/pillar-route';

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

/** Exact-keyword landing pages share this segment with the training areas: /training/<keyword>. */
const keywordPage = (slug: string) => LANDING_PAGES.find((p) => p.status === 'published' && p.path === `/training/${slug}`);

export function generateStaticParams() {
  const keywords = LANDING_PAGES.filter((p) => p.status === 'published' && /^\/training\/[^/]+$/.test(p.path)).map((p) => ({ category: p.path.slice('/training/'.length) }));
  return [...CATEGORIES.filter((c) => c.status === 'published').map((c) => ({ category: c.slug })), ...keywords];
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (keywordPage(category)) return pillarMetadata(`/training/${category}`);
  const data = await getCategoryPage(category);
  if (!data) return {};
  const c = data.category;
  return buildMetadata({ title: c.seo.title, description: c.seo.description, path: `/training/${c.slug}`, image: photo(c.image), noindex: c.seo.noindex });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const kw = keywordPage(category);
  if (kw) return <PillarPage path={kw.path} name={kw.seo.h1} parents={[{ name: 'Practical training', path: '/training' }]} />;
  const [data, catalogue, labels] = await Promise.all([getCategoryPage(category), getCatalogue(), getSharedCopy('shared-training')]);
  if (!data) return redirectOrNotFound(`/training/${category}`);
  const { category: c, programmes } = data;
  const path = `/training/${c.slug}`;
  const t = fillDeep(labels.copy['category-page'], { category: c.name, categoryLower: c.name.toLowerCase(), categoryShort: c.shortName || c.name, count: programmes.length });
  const famId = CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr';
  const protoCat = catById(famId);
  // Tools named on this category's programme pages, most used first (no tool is listed that a programme doesn't name).
  const toolCount = new Map<string, number>();
  for (const p of catalogue.programmes) if (p.categorySlug === c.slug) for (const x of p.tools ?? []) toolCount.set(x, (toolCount.get(x) ?? 0) + 1);
  const tools = [...toolCount.entries()].sort((a, b) => b[1] - a[1]).map(([x]) => x);
  const others = catalogue.categories.filter((o) => o.slug !== c.slug);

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
            {PILLAR_PAGES.filter((x) => x.categorySlug === c.slug).map((x) => (
              <p key={x.path}>
                <Link href={x.path}>{x.seo.h1.split(':')[0]}: what it is, what you learn and who can join</Link>
              </p>
            ))}
            <div className="row" style={{ marginTop: 20 }}>
              <a className="btn" href="#programmes" style={{ ['--bg' as string]: protoCat.color, ['--bd' as string]: protoCat.color }}>
                {t.seeProgrammes}
              </a>
              <Link className="btn btn-ghost" href={`/counselling?area=${famId}`}>
                {t.counsellor}
              </Link>
            </div>
          </div>
          <Photo name={c.image} eager caption sizes="(max-width: 960px) 100vw, 520px" className="cat-photo" />
        </div>
      </header>

      <nav className="wrap jump" aria-label="On this page">
        <ul>
          <li>
            <a href="#programmes">{t.navProgrammes}</a>
          </li>
          <li>
            <a href="#careers">{t.navCareers}</a>
          </li>
          <li>
            <a href="#eligibility">{t.navEligibility}</a>
          </li>
          <li>
            <a href="#methods">{t.navMethods}</a>
          </li>
          {c.faqs.length > 0 && (
            <li>
              <a href="#faq">{t.navFaq}</a>
            </li>
          )}
          <li>
            <a href="#enquire">{t.navEnquire}</a>
          </li>
        </ul>
      </nav>

      <section className="section" id="programmes" aria-labelledby="p-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="p-h">{t.programmesHeading}</h2>
            <p>
              {t.programmesText} <Link href={punePath(c.slug)}>{t.puneLink}</Link>.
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
              <h2 id="c-h">{t.careersHeading}</h2>
              <p>{t.careersText}</p>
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
            <span className="eyebrow">{t.navEligibility}</span>
            <h2>{t.eligibilityHeading}</h2>
            <p className="lede">{c.eligibility}</p>
          </div>
          <div id="methods">
            <span className="eyebrow">{t.navMethods}</span>
            <h2>{t.methodsHeading}</h2>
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
            <span className="eyebrow">{t.toolsEyebrow}</span>
            <h2 id="t-h">{t.toolsHeading}</h2>
            <p className="muted">{t.toolsText}</p>
            <ul className="cat-tool-list">
              {tools.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {c.faqs.length > 0 && (
        <section className="section band-paper" id="faq" aria-labelledby="f-h">
          <div className="wrap faq-grid">
            <div>
              <h2 id="f-h">{t.faqHeading}</h2>
              <p className="muted">
                {t.compareText} <Link href="/compare">{t.compareLink}</Link> {t.compareAfter}
              </p>
            </div>
            <Accordion items={c.faqs.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section cat-related" aria-labelledby="r-h">
          <div className="wrap">
            <span className="eyebrow">{t.relatedEyebrow}</span>
            <h2 id="r-h">{t.relatedHeading}</h2>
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

      {KEYWORD_PAGES.some((x) => x.categorySlug === c.slug) && (
        <section className="section" aria-labelledby="kw-h">
          <div className="wrap">
            <h2 id="kw-h">Guides and course pages</h2>
            <ul className="cat-related-list">
              {KEYWORD_PAGES.filter((x) => x.categorySlug === c.slug).map((x) => (
                <li key={x.path}>
                  <Link href={x.path} className="cat-related-card">
                    <span>{x.seo.h1}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section" id="enquire" aria-labelledby="e-h">
        <div className="wrap enquire-grid">
          <div>
            <h2 id="e-h">{t.enquireHeading}</h2>
            <p className="lede">{t.enquireText}</p>
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source={`Category page – ${c.name}`} programmes={catalogue.programmes} categories={catalogue.categories} />
          </div>
        </div>
      </section>
    </div>
  );
}
