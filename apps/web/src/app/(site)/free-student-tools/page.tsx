import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STUDENT_TOOLS } from '@hrri/content';
import { ToolGrid } from '@/components/proto/ToolGrid';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { buildMetadata, itemListJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Free Career Tools for Students',
  description: 'Free tools to plan your career: career path finder, industry readiness test, resume checker, mock interview practice, skill gap analyser and career roadmap.',
  path: '/free-student-tools',
});

const toolHref = (slug: string) => (slug === 'compare' || slug === 'saved' ? `/${slug}` : `/free-student-tools/${slug}`);

export default async function ToolsPage() {
  const L = await getPageCopy('tools');
  return (
    <>
      <JsonLd data={itemListJsonLd(STUDENT_TOOLS.map((t) => ({ name: t.title, path: toolHref(t.slug) })))} />
      <Crumbs items={[{ label: 'Free Student Tools' }]} />
      <PageHero eyebrow={L.copy.hero.eyebrow} title={L.copy.hero.title} lede={L.copy.hero.lede} />
      <section className="section-tight">
        <div className="wrap">
          <ToolGrid />
          <div className="row" style={{ marginTop: 24 }}>
            <Link href="/free-student-tools/career-path-finder" className="btn">
              Career Path Finder <ArrowRight size={16} aria-hidden />
            </Link>
            <Link href="/compare" className="btn btn-soft">
              Compare Practical Training
            </Link>
            <Link href="/saved" className="btn btn-soft">
              Saved Programmes
            </Link>
          </div>
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
