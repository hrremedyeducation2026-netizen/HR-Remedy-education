import { ExpertModel } from '@/components/proto/People';
import { Crumbs, PageHero } from '@/components/proto/ui';
import type { FamilyId } from '@/lib/proto/types';
import { CATEGORIES } from '@/lib/proto/site';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const generateMetadata = () => pageMetadata('experts');

export default async function IndustryExpertTrainersPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const sp = await searchParams;
  const a = sp.area as FamilyId | undefined;
  const initial: FamilyId = a && CATEGORIES.some((c) => c.id === a) ? a : 'hr';

  const L = await getPageCopy('experts');
  return (
    <>
      <Crumbs items={[{ label: 'About Us', to: '/about' }, { label: 'Our Industry Expert Trainers' }]} />
      <PageHero
        eyebrow={L.copy.hero.eyebrow}
        title={L.copy.hero.title}
        lede={L.copy.hero.lede}
      />
      <ExpertModel initial={initial} />
      <section className="section-tight band-paper">
        <div className="wrap grid g3">
          {(L.copy.why.cards as { title: string; text: string }[]).map(({ title: t, text: d }, i) => (
            <div key={i} className="card card-pad">
              <h2 style={{ fontSize: '1.2rem' }}>{t}</h2>
              <p className="small" style={{ margin: 0 }}>
                {d}
              </p>
            </div>
          ))}
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
