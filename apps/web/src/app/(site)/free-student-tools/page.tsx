import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STUDENT_TOOLS } from '@hrri/content';
import { ToolGrid } from '@/components/proto/ToolGrid';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { itemListJsonLd } from '@/lib/seo';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const generateMetadata = () => pageMetadata('tools');

const toolHref = (slug: string) => (slug === 'compare' || slug === 'saved' ? `/${slug}` : `/free-student-tools/${slug}`);

export default async function ToolsPage() {
  const L = await getPageCopy('tools');
  return (
    <>
      <JsonLd data={itemListJsonLd(STUDENT_TOOLS.map((t) => ({ name: t.title, path: toolHref(t.slug) })))} />
      <Crumbs items={[{ label: 'Free Tools for Today' }]} />
      <PageHero eyebrow={L.copy.hero.eyebrow} title={L.copy.hero.title} lede={L.copy.hero.lede} />
      <section className="section-tight">
        <div className="wrap">
          <ToolGrid />
          <div className="row" style={{ marginTop: 24 }}>
            {(L.copy.grid.links as { label: string; href: string }[]).map((l, i) => (
              <Link key={l.href} href={l.href} className={i ? 'btn btn-soft' : 'btn'}>
                {l.label} {i ? null : <ArrowRight size={16} aria-hidden />}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CmsExtraBlocks blocks={L.blocks} />
    </>
  );
}
