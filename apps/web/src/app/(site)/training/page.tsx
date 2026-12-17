import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { ProgrammeCard } from '@/components/programme/ProgrammeCard';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata, itemListJsonLd } from '@/lib/seo';

export const revalidate = 300;
export const metadata = buildMetadata({
  title: 'All Practical Training Programmes',
  description: `Browse every ${BRAND.siteName} practical training programme across human resources, digital marketing, clinical research, pharmaceutical, data science and entrepreneurship.`,
  path: '/training',
});

export default async function TrainingHub() {
  const { categories, programmes } = await getCatalogue();
  const L = await getPageCopy('training', { programmeCount: programmes.length, categoryCount: categories.length });
  return (
    <>
      <JsonLd data={itemListJsonLd(categories.map((c) => ({ name: c.name, path: `/training/${c.slug}` })))} />
      <Crumbs items={[{ label: 'Practical Training' }]} />
      <PageHero
        eyebrow={L.copy.hero.eyebrow}
        title={L.copy.hero.title}
        lede={L.copy.hero.lede}
      >
        <div className="row" style={{ marginTop: 20 }}>
          {categories.map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="chip" style={{ textDecoration: 'none', color: 'var(--ink-900)' }}>
              <span className="fam-dot" style={{ ['--fam' as string]: catById(CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr').color }} />
              {c.shortName || c.name}
            </a>
          ))}
        </div>
      </PageHero>

      {categories.map((c, i) => {
        const list = programmes.filter((p) => p.categorySlug === c.slug);
        return (
          <section key={c.slug} id={c.slug} className={`section${i % 2 ? ' band-paper' : ''}`} aria-labelledby={`${c.slug}-title`}>
            <div className="wrap">
              <div className="section-head">
                <div>
                  <span className="eyebrow">{c.shortName || c.name}</span>
                  <h2 id={`${c.slug}-title`}>{c.name}</h2>
                </div>
                <div>
                  <p>{c.intro}</p>
                  <Link href={`/training/${c.slug}`} className="btn-text" style={{ marginTop: 8 }}>
                    {c.name} overview <ArrowRight size={15} aria-hidden />
                  </Link>
                </div>
              </div>
              <div className="grid g3">
                {list.map((p) => (
                  <ProgrammeCard key={p.code} p={p} categoryName={c.name} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section className="section band-paper">
        <div className="wrap">
          <h2>Practical Training Categories</h2>
          <div className="grid g3" style={{ marginTop: 24 }}>
            {categories.map((c) => {
              const fam = CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr';
              const color = catById(fam).color;
              const count = programmes.filter((p) => p.categorySlug === c.slug).length;
              return (
                <Link key={c.slug} href={`/training/${c.slug}`} className="area-tile" style={{ ['--fam' as string]: color }}>
                  <span className="fam-dot" />
                  <h3>{c.name}</h3>
                  <p className="small muted">{c.intro}</p>
                  <span className="small" style={{ fontWeight: 600, color }}>
                    {count} {count === 1 ? 'programme' : 'programmes'} <ArrowRight size={14} style={{ verticalAlign: -2 }} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
