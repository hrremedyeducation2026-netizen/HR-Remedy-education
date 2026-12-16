import { CATEGORIES } from '@hrri/content';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { FaqList } from '@/components/ui/FaqList';
import { Section } from '@/components/ui/Section';
import { getHomeFaqs } from '@/lib/data';
import { buildMetadata, faqJsonLd } from '@/lib/seo';

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: 'Frequently Asked Questions about Practical Training',
  description: 'Answers about practical training at HR Remedy India Education: who teaches, modes, fees, placement assistance, certificates and eligibility.',
  path: '/faq',
});

export default async function FaqPage() {
  const general = await getHomeFaqs();
  const groups = CATEGORIES.filter((c) => c.status === 'published' && c.faqs.length);
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: 'FAQ', path: '/faq' }]} />
        <h1 className="mt-5 text-4xl sm:text-5xl">Frequently asked questions</h1>
        <h2 className="mt-10 mb-4 text-2xl">General</h2>
        <FaqList faqs={general} schema={false} />
        {groups.map((c) => (
          <section key={c.slug} aria-labelledby={`faq-${c.slug}`}>
            <h2 id={`faq-${c.slug}`} className="mt-12 mb-4 text-2xl">
              {c.name}
            </h2>
            <FaqList faqs={c.faqs} schema={false} />
          </section>
        ))}
        <JsonLd data={faqJsonLd([...general, ...groups.flatMap((c) => c.faqs)])} />
        <div className="mt-12 rounded-2xl bg-tint p-6">
          <p className="font-semibold">Did not find your answer?</p>
          <ButtonLink href="/counselling" className="mt-3">
            Ask a counsellor
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
