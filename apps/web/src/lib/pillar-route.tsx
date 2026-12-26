import { notFound } from 'next/navigation';
import { LandingView } from '@/components/landing/LandingView';
import { getCatalogue, getLanding } from '@/lib/data';
import { buildMetadata, NOT_FOUND_METADATA } from '@/lib/seo';

export async function pillarMetadata(path: string) {
  const page = await getLanding(path);
  return page ? buildMetadata({ title: page.seo.title, description: page.seo.description, path, noindex: page.seo.noindex }) : NOT_FOUND_METADATA;
}

export async function PillarPage({ path }: { path: string }) {
  const [page, { programmes }] = await Promise.all([getLanding(path), getCatalogue()]);
  if (!page) notFound();
  const list = programmes.filter((p) => page.programmeSlugs.includes(p.slug));
  return <LandingView page={page} programmes={list} />;
}
