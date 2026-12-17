import { Check } from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { getCatalogue } from '@/lib/data';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata } from '@/lib/seo';
import { PHONE_HREF } from '@/lib/site';

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Free Career Counselling for Practical Training',
  description:
    'Book a free call with a counsellor to choose the right practical training programme for your background and goal — HR, digital marketing, clinical research and more.',
  path: '/counselling',
});

export default async function CounsellingPage({ searchParams }: { searchParams: Promise<{ programme?: string }> }) {
  const sp = await searchParams;
  const { programmes, categories } = await getCatalogue();
  const initialProg = sp.programme ? programmes.find((p) => p.slug === sp.programme || p.code === sp.programme)?.code ?? '' : '';

  const L = await getPageCopy('counselling');
  return (
    <>
      <Crumbs items={[{ label: 'Talk to a counsellor' }]} />
      <PageHero
        eyebrow={L.copy.hero.eyebrow}
        title={L.copy.hero.title}
        lede={L.copy.hero.lede}
      />
      <section className="section-tight">
        <div className="wrap enquire-grid">
          <div>
            <h2>On the call we will cover</h2>
            <ul className="tick-list">
              {[
                'Your background, current role and goal',
                'Which programme and mode fit, and why',
                'Next batch dates, fees and payment options',
                'What placement assistance includes (and what it does not)',
              ].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="small muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Check size={16} aria-hidden />
              Prefer to call now?{' '}
              <a href={PHONE_HREF} style={{ fontWeight: 600 }}>
                {BRAND.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.4rem' }}>Request a call back</h2>
            <EnquiryForm courseId={initialProg} source="Counselling page" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
