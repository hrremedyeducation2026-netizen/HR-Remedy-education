import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { ButtonLink } from '@/components/ui/Button';
import { FaqList } from '@/components/ui/FaqList';
import { Section } from '@/components/ui/Section';
import { getCatalogue, getHomeFaqs } from '@/lib/data';
import { faqJsonLd } from '@/lib/seo';
import { CmsExtraBlocks } from '@/components/cms/CmsBlocks';
import { getPageCopy } from '@/lib/cms/visual/server';
import { pageMetadata } from '@/lib/cms/visual/metadata';

export const revalidate = 3600;
export const generateMetadata = () => pageMetadata('faq');

export default async function FaqPage() {
  const [general, { categories }, L] = await Promise.all([getHomeFaqs(), getCatalogue(), getPageCopy('faq')]);
  const groups = categories.filter((c) => c.faqs.length);
  const { hero, list } = L.copy;
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: 'FAQ', path: '/faq' }]} />
        {hero.eyebrow ? <p className="eyebrow mt-5">{hero.eyebrow}</p> : null}
        <h1 className="mt-5 text-4xl sm:text-5xl">{hero.title}</h1>
        {hero.lede ? <p className="mt-4 text-lg text-ink-soft">{hero.lede}</p> : null}
        <h2 className="mt-10 mb-4 text-2xl">{list.generalHeading}</h2>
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
          <p className="font-semibold">{list.helpText}</p>
          <ButtonLink href={list.helpLink.href} className="mt-3">
            {list.helpLink.label}
          </ButtonLink>
        </div>
      </div>
      <CmsExtraBlocks blocks={L.blocks} />
    </Section>
  );
}
