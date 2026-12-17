import { ExpertModel } from '@/components/proto/People';
import { Crumbs, PageHero } from '@/components/proto/ui';
import type { FamilyId } from '@/lib/proto/types';
import { CATEGORIES } from '@/lib/proto/site';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Our Industry Expert Trainers',
  description: 'Every HR Remedy India practical training programme brings together industry professionals across ten areas of expertise.',
  path: '/industry-expert-trainers',
});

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
          {[
            ['Practitioners, not only teachers', 'Experts work in the areas they teach, so examples come from current workplace practice.'],
            ['Ten areas, one programme', 'Each programme covers ten areas of expertise, so you see how the whole function works.'],
            ['Feedback on your work', 'Experts review your assignments and projects and show you how to improve them.'],
          ].map(([t, d]) => (
            <div key={t} className="card card-pad">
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
