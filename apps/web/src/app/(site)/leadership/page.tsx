import { HeritageTimeline } from '@/components/proto/Legacy';
import { Leadership, TrainingDirector } from '@/components/proto/People';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { photo } from '@/lib/site';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const generateMetadata = () => pageMetadata('leadership');

export default async function LeadershipPage() {
  const L = await getPageCopy('leadership');
  const j = L.copy.timeline;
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
            {j.confirm.length ? <div className="card card-pad" style={{ marginTop: 16 }}>
              <h2 style={{ fontSize: '1.15rem' }}>{j.confirmHeading}</h2>
              <ul className="small">
                {(j.confirm as string[]).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div> : null}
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
