import { publicPath } from '@hrri/content/paths';
import { permanentRedirect } from 'next/navigation';
import { PUBLISHED_PROGRAMMES } from '@hrri/content';

export default async function PracticalTrainingSlugRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PUBLISHED_PROGRAMMES.find((x) => x.slug === slug || `practical-${x.slug}` === slug);
  if (p) permanentRedirect(publicPath(`/training/${p.categorySlug}/${p.slug}`));
  permanentRedirect('/training');
}
