import { PROGRAMMES } from '@hrri/content';
import { CompareView } from '@/components/programme/CompareView';
import { Section } from '@/components/ui/Section';
import { buildMetadata } from '@/lib/seo';
import { plainDuration } from '@/lib/site';

const HEADING = 'Compare Practical Training';
export const metadata = buildMetadata({ title: HEADING, description: 'Compare up to three practical training programmes side by side: duration, modes, modules, tools and certificate.', path: '/compare', noindex: true });

export default function Page() {
  const all = PROGRAMMES.filter((p) => p.status === 'published').map((p) => ({
    slug: p.slug,
    categorySlug: p.categorySlug,
    title: p.title,
    summary: p.summary,
    duration: plainDuration(p.duration),
    modes: p.modes,
    eligibility: p.eligibility,
    certificate: p.certificate,
    tools: p.tools,
    modules: p.modules.map((m) => m.title),
    careers: p.careers.map((c) => c.role),
  }));
  return (
    <Section>
      <h1 className="mb-8 text-4xl">{HEADING}</h1>
      <p id="list-status" role="status" className="sr-only" />
      <CompareView all={all} mode="compare" />
    </Section>
  );
}
