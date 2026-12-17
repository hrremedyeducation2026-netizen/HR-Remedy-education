import { CertsClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const metadata = buildMetadata({
  title: 'Certifications, Awards & Recognition',
  description: 'Original award documents and registration marks from HR Remedy India’s website, and the completion certificate learners receive.',
  path: '/certifications-and-awards',
});

export default async function CertificationsAndAwardsPage() {
  const L = await getPageCopy('certifications');
  return (
    <>
      <CertsClient hero={L.copy.hero as never} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
