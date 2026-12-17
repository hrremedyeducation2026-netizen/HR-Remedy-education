import { BRAND, heritageLabel } from '@hrri/shared';
import { PlacementsClient } from '@/components/proto/PagesClient';
import { getCatalogue } from '@/lib/data';
import { getClaims } from '@/lib/claims';
import { pageMetadata } from '@/lib/cms/visual/metadata';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';


export const revalidate = 600;
export const generateMetadata = () => pageMetadata('placements');

export default async function PlacementsPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const sp = await searchParams;
  const [{ programmes, categories }, L, claims] = await Promise.all([getCatalogue(), getPageCopy('placements'), getClaims()]);
  return (
    <>
      <PlacementsClient initialArea={sp.area} programmes={programmes} categories={categories} copy={L.copy} shown={L.visible.map((b) => b.id)} claims={claims} />
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
