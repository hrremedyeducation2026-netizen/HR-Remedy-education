import { MethodologyClient } from '@/components/proto/PagesClient';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const generateMetadata = () => pageMetadata('methodology');

export default async function TrainingMethodologyPage() {
  const L = await getPageCopy('methodology');
  return (
    <>
      <MethodologyClient copy={L.copy} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
