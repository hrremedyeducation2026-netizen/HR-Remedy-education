import { MethodologyClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const metadata = buildMetadata({
  title: 'Training Methodology',
  description: 'How HR Remedy India’s practical training works: eight stages from understanding the concept to workplace readiness.',
  path: '/training-methodology',
});

export default async function TrainingMethodologyPage() {
  const L = await getPageCopy('methodology');
  return (
    <>
      <MethodologyClient hero={L.copy.hero as never} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
