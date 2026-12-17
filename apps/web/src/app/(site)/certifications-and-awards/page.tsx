import { CertsClient } from '@/components/proto/PagesClient';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const generateMetadata = () => pageMetadata('certifications');

export default async function CertificationsAndAwardsPage() {
  const L = await getPageCopy('certifications');
  return (
    <>
      <CertsClient copy={L.copy} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
