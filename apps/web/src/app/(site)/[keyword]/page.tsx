import { COURSE_KEYWORDS, LANDING_PAGES, cataloguePath, keywordPath } from '@hrri/content';
import { notFound } from 'next/navigation';
import { getLanding } from '@/lib/data';
import { redirectOrNotFound } from '@/lib/cms/redirects';
import { PillarPage, pillarMetadata } from '@/lib/pillar-route';
import { NOT_FOUND_METADATA } from '@/lib/seo';
import AreaPage, { generateMetadata as areaMetadata } from '../training/[category]/page';
import CoursePage, { generateMetadata as courseMetadata } from '../training/[category]/[slug]/page';

export const revalidate = 300;
// Every keyword URL is one segment at the site root: landing pages in @hrri/content (or their CMS copy), course and
// area pages (packages/content/src/paths.ts), and landing pages created in the CMS. Anything else follows a CMS
// redirect or is a 404. Pages with a folder of their own (/hr-practical-training, /online-training, ...) win over this route.
export const dynamicParams = true;
const isSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const OWN_ROUTE = new Set(['/hr-practical-training', '/clinical-research-course', '/online-training']);
const landing = (path: string) => LANDING_PAGES.find((p) => p.status === 'published' && p.path === path);

/** Area and course behind a keyword URL; null for landing pages and unknown addresses. */
function catalogue(path: string) {
  const [, , category, slug] = (landing(path) ? undefined : cataloguePath(path))?.split('/') ?? [];
  return category ? { category, slug } : null;
}

export const generateStaticParams = () =>
  [...new Set([...LANDING_PAGES.filter((p) => p.status === 'published').map((p) => p.path), ...Object.values(COURSE_KEYWORDS).map(keywordPath)])]
    .filter((path) => isSlug(path.slice(1)) && !OWN_ROUTE.has(path))
    .map((path) => ({ keyword: path.slice(1) }));

export async function generateMetadata({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  if (!isSlug(keyword)) return NOT_FOUND_METADATA;
  const c = catalogue(`/${keyword}`);
  if (c?.slug) return courseMetadata({ params: Promise.resolve(c) });
  if (c) return areaMetadata({ params: Promise.resolve(c) });
  return pillarMetadata(`/${keyword}`);
}

export default async function Page({ params }: { params: Promise<{ keyword: string }> }) {
  const { keyword } = await params;
  if (!isSlug(keyword)) notFound();
  const path = `/${keyword}`;
  const c = catalogue(path);
  if (c?.slug) return <CoursePage params={Promise.resolve(c)} />;
  if (c) return <AreaPage params={Promise.resolve(c)} />;
  if (landing(path)) return <PillarPage path={path} />;
  const cms = await getLanding(path);
  if (!cms) return redirectOrNotFound(path);
  return <PillarPage path={cms.path} />;
}
