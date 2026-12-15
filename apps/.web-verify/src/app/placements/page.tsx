import { BRAND, heritageLabel } from '@hrri/shared';
import { PlacementsClient } from '@/components/proto/PagesClient';
import { getCatalogue } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 600;
export const metadata = buildMetadata({
  title: 'Placements & Career Support',
  description: `Placement assistance built on ${heritageLabel()} of recruitment work at ${BRAND.siteName}: CV preparation, mock interviews, and job openings shared with learners.`,
  path: '/placements',
});

export default async function PlacementsPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const sp = await searchParams;
  const { programmes, categories } = await getCatalogue();
  return <PlacementsClient initialArea={sp.area} programmes={programmes} categories={categories} />;
}
