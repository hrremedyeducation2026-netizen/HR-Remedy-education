import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STUDENT_TOOLS } from '@hrri/content';
import { ToolGrid } from '@/components/proto/ToolGrid';
import { Crumbs, PageHero } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata, itemListJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Free Career Tools for Students',
  description: 'Free tools to plan your career: career path finder, industry readiness test, resume checker, mock interview practice, skill gap analyser and career roadmap.',
  path: '/free-student-tools',
});

const toolHref = (slug: string) => (slug === 'compare' || slug === 'saved' ? `/${slug}` : `/free-student-tools/${slug}`);

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={itemListJsonLd(STUDENT_TOOLS.map((t) => ({ name: t.title, path: toolHref(t.slug) })))} />
      <Crumbs items={[{ label: 'Free Student Tools' }]} />
      <PageHero
        eyebrow="Free Student Tools"
        title="Plan your next step privately"
        lede="Practical self-assessment tools. Everything runs in your browser, needs no sign-up, and stores nothing on a server."
      />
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
    </>
  );
}
