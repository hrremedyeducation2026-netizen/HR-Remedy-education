import { BRAND, heritageLabel } from '@hrri/shared';
import { PlacementsClient } from '@/components/proto/PagesClient';
import { getCatalogue } from '@/lib/data';
import { getClaims } from '@/lib/claims';
import { buildMetadata } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 600;
export const metadata = buildMetadata({
  title: 'Placements & Career Support',
  description: `Placement assistance built on ${heritageLabel()} of recruitment work at ${BRAND.siteName}: CV preparation, mock interviews, and job openings shared with learners.`,
  path: '/placements',
});

export default async function PlacementsPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const sp = await searchParams;
  const [{ programmes, categories }, L, claims] = await Promise.all([getCatalogue(), getPageCopy('placements'), getClaims()]);
  return (
    <>
      <PlacementsClient initialArea={sp.area} programmes={programmes} categories={categories} hero={L.copy.hero as never} claims={claims} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
