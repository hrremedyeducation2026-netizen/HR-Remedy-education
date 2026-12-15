import { notFound } from 'next/navigation';
import { LandingView } from '@/components/landing/LandingView';
import { getCatalogue, getLanding } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;
const PATH = '/classroom-training';

export async function generateMetadata() {
  const page = await getLanding(PATH);
  return page ? buildMetadata({ title: page.seo.title, description: page.seo.description, path: PATH, noindex: page.seo.noindex }) : {};
}

export default async function Page() {
  const [page, { programmes }] = await Promise.all([getLanding(PATH), getCatalogue()]);
  if (!page) notFound();
  const list = page.programmeSlugs.length ? programmes.filter((p) => page.programmeSlugs.includes(p.slug)) : programmes.filter((p) => p.modes.includes('classroom')).slice(0, 9);
  return <LandingView page={page} programmes={list} crumbs={[{ name: 'Classroom training in Pune', path: PATH }]} />;
}
