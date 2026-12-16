import { BRAND } from '@hrri/shared';
import { HeritageTimeline } from '@/components/proto/Legacy';
import { Leadership, TrainingDirector } from '@/components/proto/People';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { HISTORY } from '@/lib/proto/legacy-content';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Leadership & Our Journey Since 2007',
  description: `HR Remedy India's milestones from ${BRAND.foundingYear} to 2025 and leadership behind ${BRAND.siteName}.`,
  path: '/leadership',
});

export default async function LeadershipPage() {
  const L = await getPageCopy('leadership');
  return (
    <>
      <Crumbs items={[{ label: 'About us', to: '/about' }, { label: 'Leadership & history' }]} />
      <PageHero
        eyebrow={L.copy.hero.eyebrow}
        title={L.copy.hero.title}
        lede={L.copy.hero.lede}
      />
      <section className="section-tight anchor-target" id="our-journey" aria-label="Our journey">
        <div className="wrap history-grid">
          <div>
            <HeritageTimeline variant="full" />
          </div>
          <aside>
            <figure className="card card-pad" style={{ margin: 0 }}>
              <img
                src={HISTORY.graphic}
                alt="HR Remedy India's original “Our History” graphic: milestones from 2008 to 2025, matching the timeline on this page."
                width={1200}
                height={1158}
                loading="lazy"
                style={{ width: '100%', height: 'auto' }}
              />
              <figcaption className="xs muted" style={{ marginTop: 8 }}>
                The original “Our History” graphic from hrremedyindia.com.
              </figcaption>
            </figure>
            <div className="card card-pad" style={{ marginTop: 16 }}>
              <h2 style={{ fontSize: '1.15rem' }}>Points for management to confirm</h2>
              <ul className="small">
                {HISTORY.conflicts.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
      <Leadership short={false} />
      <div className="band-paper">
        <TrainingDirector />
      </div>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
