import { PROGRAMMES } from '@hrri/content';
import { CompareView } from '@/components/programme/CompareView';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Section } from '@/components/ui/Section';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Compare Practical Training Programmes', description: 'Compare up to three practical training programmes side by side: duration, modes, modules, tools and certificate.', path: '/compare', noindex: true });

export default function Page() {
  const all = PROGRAMMES.filter((p) => p.status === 'published').map((p) => ({
    slug: p.slug,
    categorySlug: p.categorySlug,
    title: p.title,
    summary: p.summary,
    duration: p.duration,
    modes: p.modes,
    eligibility: p.eligibility,
    certificate: p.certificate,
    tools: p.tools,
    modules: p.modules.map((m) => m.title),
    careers: p.careers.map((c) => c.role),
  }));
  return (
    <Section>
      <Breadcrumbs items={[{ name: 'Compare programmes', path: '/compare' }]} />
      <h1 className="mt-5 mb-8 text-4xl">Compare programmes</h1>
      <p id="list-status" role="status" className="sr-only" />
      <CompareView all={all} mode="compare" />
    </Section>
  );
}
