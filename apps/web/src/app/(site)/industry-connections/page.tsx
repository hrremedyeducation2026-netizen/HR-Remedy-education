import { IndustryClient } from '@/components/proto/PagesClient';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 600;
export const generateMetadata = () => pageMetadata('industry-connections');

export default async function IndustryConnectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; rel?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const rel = sp.rel ?? (sp.type === 'historical_client' ? 'client' : sp.type === 'learner_employer' ? 'alumni-employer' : 'all');
  const L = await getPageCopy('industry-connections');
  return (
    <>
      <IndustryClient initialQ={sp.q ?? ''} initialRel={rel} copy={L.copy} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
