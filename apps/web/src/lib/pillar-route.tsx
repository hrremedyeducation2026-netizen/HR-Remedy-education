import { notFound } from 'next/navigation';
import { getLandingPage } from '@hrri/content';
import { LandingView } from '@/components/landing/LandingView';
import { getCatalogue, getLanding } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

// The CMS copy wins once the page has been imported; until then the repository copy serves, so a deploy never 404s.
const load = async (path: string) => {
  const repo = getLandingPage(path);
  return (await getLanding(path)) ?? (repo?.status === 'published' ? repo : null);
};

export async function pillarMetadata(path: string) {
  const page = await load(path);
  return page ? buildMetadata({ title: page.seo.title, description: page.seo.description, path, noindex: page.seo.noindex }) : {};
}

export async function PillarPage({ path, name, parents = [] }: { path: string; name: string; parents?: { name: string; path: string }[] }) {
  const [page, { programmes }] = await Promise.all([load(path), getCatalogue()]);
  if (!page) notFound();
  const list = programmes.filter((p) => page.programmeSlugs.includes(p.slug));
  return <LandingView page={page} programmes={list} crumbs={[...parents, { name, path }]} />;
}
