import { notFound } from 'next/navigation';
import { cataloguePath, getLandingPage, publicPath } from '@hrri/content';
import { LandingView } from '@/components/landing/LandingView';
import { getCatalogue, getLanding } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

// The CMS copy wins once the page has been imported; until then the repository copy serves, so a deploy never 404s.
// Pune and classroom pages were always CMS pages: one that staff unpublished stays unpublished.
const load = async (path: string) => {
  const repo = getLandingPage(path);
  return (await getLanding(path)) ?? (repo?.status === 'published' && !cataloguePath(path) ? repo : null);
};

export async function pillarMetadata(path: string) {
  const page = await load(path);
  return page ? buildMetadata({ title: page.seo.title, description: page.seo.description, path, noindex: page.seo.noindex }) : {};
}

/** `inTraining` adds the training section to the breadcrumb, `area` also adds the training area (Pune pages). */
export async function PillarPage({ path, name, inTraining, area }: { path: string; name: string; inTraining?: boolean; area?: string }) {
  const [page, { programmes, categories }] = await Promise.all([load(path), getCatalogue()]);
  if (!page) notFound();
  const list = programmes.filter((p) => page.programmeSlugs.includes(p.slug));
  const parent = area && categories.find((c) => c.slug === area);
  const crumbs = [
    ...(inTraining ? [{ name: 'Practical training', path: '/training' }] : []),
    ...(parent ? [{ name: parent.seo.h1 || parent.name, path: publicPath(`/training/${parent.slug}`) }] : []),
    { name, path },
  ];
  return <LandingView page={page} programmes={list} crumbs={crumbs} />;
}
