import { HeritageTimeline } from '@/components/proto/Legacy';
import { Leadership, TrainingDirector } from '@/components/proto/People';
import { PageHero } from '@/components/proto/ui';
import { photo } from '@/lib/site';
import { getMilestones } from '@/lib/cms/site-content';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const generateMetadata = () => pageMetadata('leadership');

export default async function LeadershipPage() {
  const [L, milestones] = await Promise.all([getPageCopy('leadership'), getMilestones()]);
  const j = L.copy.timeline;
  return (
    <>
      <PageHero
        eyebrow={L.copy.hero.eyebrow}
        title={L.copy.hero.title}
        lede={L.copy.hero.lede}
      />
      {milestones.length > 0 && (
        <section className="section-tight anchor-target" id="our-journey" aria-labelledby="journey-h">
          <h2 id="journey-h" className="sr-only">Our journey</h2>
          <div className="wrap history-grid">
            <div>
              <HeritageTimeline items={milestones} variant="full" />
            </div>
            <aside>
              {j.graphic.src ? <figure className="card card-pad" style={{ margin: 0 }}>
                <img
                  src={/^[a-z0-9-]+$/.test(j.graphic.src) ? photo(j.graphic.src) : j.graphic.src}
                  alt={j.graphic.decorative ? '' : j.graphic.alt}
                  width={1200}
                  height={1158}
                  loading="lazy"
                  style={{ width: '100%', height: 'auto' }}
                />
                {j.graphic.caption ? (
                  <figcaption className="xs muted" style={{ marginTop: 8 }}>
                    {j.graphic.caption}
                  </figcaption>
                ) : null}
              </figure> : null}
            </aside>
          </div>
        </section>
      )}
      <Leadership short={false} />
      <div className="band-paper">
        <TrainingDirector />
      </div>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
