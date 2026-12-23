import { notFound } from 'next/navigation';
import { KEYWORD_PAGES } from '@hrri/content';
import { getLanding } from '@/lib/data';
import { redirectOrNotFound } from '@/lib/cms/redirects';
import { PillarPage, pillarMetadata } from '@/lib/pillar-route';

export const revalidate = 300;
// Top-level slugs: the keyword landing pages in @hrri/content (or their CMS copy), and pages created in the CMS
// (landing pages with a one-segment address). Anything else follows a CMS redirect or is a 404.
export const dynamicParams = true;
const isSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

export const generateStaticParams = () => KEYWORD_PAGES.filter((p) => isSlug(p.path.slice(1))).map((p) => ({ keyword: p.path.slice(1) }));

export async function generateMetadata({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  return isSlug(keyword) ? pillarMetadata(`/${keyword}`) : {};
}

export default async function Page({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  if (!isSlug(keyword)) notFound();
  const page = KEYWORD_PAGES.find((p) => p.path === `/${keyword}`);
  if (page) return <PillarPage path={page.path} name={page.seo.h1} />;
  const cms = await getLanding(`/${keyword}`);
  if (!cms) return redirectOrNotFound(`/${keyword}`);
  return <PillarPage path={cms.path} name={cms.seo?.h1 || cms.hero?.eyebrow || keyword.replace(/-/g, ' ')} />;
}
