import { Check } from 'lucide-react';
import { EnquiryForm } from '@/components/proto/EnquiryForm';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { getCatalogue } from '@/lib/data';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { ContactPhone } from '@/components/cms/SiteContent';

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata('counselling');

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
            <h2>{L.copy.form.coverHeading}</h2>
            <ul className="tick-list">
              {(L.copy.form.cover as string[]).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="small muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Check size={16} aria-hidden />
              {L.copy.form.callLabel} <ContactPhone style={{ fontWeight: 600 }} />
            </p>
          </div>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.4rem' }}>{L.copy.form.formHeading}</h2>
            <EnquiryForm courseId={initialProg} source="Counselling page" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
