import { notFound } from 'next/navigation';
import { KEYWORD_PAGES } from '@hrri/content';
import { PillarPage, pillarMetadata } from '@/lib/pillar-route';

export const revalidate = 300;
// Only the keyword landing pages in @hrri/content (or its CMS copy) live at a top-level slug; anything else is a 404.
export const dynamicParams = false;

export const generateStaticParams = () => KEYWORD_PAGES.map((p) => ({ keyword: p.path.slice(1) }));

export async function generateMetadata({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  return pillarMetadata(`/${keyword}`);
}

export default async function Page({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  const page = KEYWORD_PAGES.find((p) => p.path === `/${keyword}`);
  if (!page) notFound();
  return <PillarPage path={page.path} name={page.seo.h1} />;
}
