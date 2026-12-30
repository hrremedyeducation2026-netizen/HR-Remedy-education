import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import type { LandingPage } from '@hrri/shared';
import { BRAND } from '@hrri/shared';
import { CATEGORIES, PILLAR_PAGES, punePath } from '@hrri/content';
import { EnquiryForm } from '../forms/EnquiryForm';
import { ProgrammeCard } from '../programme/ProgrammeCard';
import { JsonLd } from '../seo/JsonLd';
import { ButtonLink } from '../ui/Button';
import { FaqList } from '../ui/FaqList';
import { IconCheck, IconMapPin, IconPhone } from '../ui/icons';
import { Section, SectionHeading } from '../ui/Section';
import type { ProgrammeView } from '@/lib/data';
import { localBusinessJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { getContact } from '@/lib/cms/site-content';
import { pageLinks } from '@/lib/page-links';
import { SourceList } from './SourceList';

/** Template for location and mode landing pages. Each page has its own copy from the CMS (no spun text). */
export async function LandingView({ page, programmes }: { page: LandingPage; programmes: ProgrammeView[] }) {
  const isLocal = page.type === 'location' || page.path === '/classroom-training-pune';
  const [contact, related] = await Promise.all([getContact(), pageLinks(page.related)]);
  return (
    <>
      {isLocal && <JsonLd data={localBusinessJsonLd(contact)} />}
      {page.type === 'hub' && programmes.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: page.seo.h1,
            itemListElement: programmes.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${SITE_URL}${publicPath(`/training/${p.categorySlug}/${p.slug}`)}` })),
          }}
        />
      )}
      <section aria-labelledby="landing-title" className="on-dark bg-brand-900 text-white">
        <div className="container-page py-12 lg:py-16">
          <p className="eyebrow text-gold-300">{page.hero.eyebrow}</p>
          <h1 id="landing-title" className="mt-3 max-w-4xl text-4xl text-white sm:text-5xl">
            {page.seo.h1}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/85">{page.hero.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="#enquire" variant="gold" size="lg">
              Talk to a Counsellor
            </ButtonLink>
            <a href={contact.phoneHref} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-semibold text-white hover:bg-white/10">
              <IconPhone size={18} /> {contact.phone}
            </a>
          </div>
          {isLocal && (
            <p className="mt-6 flex items-start gap-2 text-sm text-white/80">
              <IconMapPin size={18} className="mt-0.5 shrink-0" />
              <span>
                {contact.address}{' '}
                <a href={contact.mapHref} target="_blank" rel="noopener noreferrer" className="inline-block py-1 font-semibold text-white underline">
                  Get directions<span className="sr-only"> in Google Maps (opens in a new tab)</span>
                </a>
              </span>
            </p>
          )}
        </div>
      </section>

      <Section tone="white">
        <div className="prose-hrri max-w-3xl">
          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((b) => (
                <p key={b.slice(0, 40)}>{b}</p>
              ))}
              {s.bullets?.length ? (
                <ul className="!list-none !pl-0" role="list">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <IconCheck size={18} className="mt-1 shrink-0 text-brand-700" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          {page.sources?.length ? (
            <section>
              <SourceList sources={page.sources} />
            </section>
          ) : null}
        </div>
      </Section>

      {programmes.length > 0 && (
        <Section id="programmes" tone="tint">
          <SectionHeading id="programmes-title" title="Programmes available" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {programmes.map((p) => (
              <li key={p.code}>
                <ProgrammeCard p={p} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {page.type === 'hub' && page.categorySlug && (
        <Section tone="white">
          <SectionHeading id="explore-title" title="Explore more" />
          <ul className="grid max-w-4xl gap-3 sm:grid-cols-2" role="list">
            <li>
              <Link className="text-brand-700 underline" href={publicPath(`/training/${page.categorySlug}`)}>
                All {CATEGORIES.find((c) => c.slug === page.categorySlug)?.shortName ?? ''} programmes and certifications
              </Link>
            </li>
            <li>
              <Link className="text-brand-700 underline" href={punePath(page.categorySlug)}>
                {CATEGORIES.find((c) => c.slug === page.categorySlug)?.shortName ?? ''} training in Pune (Baner classroom)
              </Link>
            </li>
            <li>
              <Link className="text-brand-700 underline" href="/online-training">
                Live online practical training
              </Link>
            </li>
            <li>
              <Link className="text-brand-700 underline" href="/free-student-tools/career-path-finder">
                Free career path finder
              </Link>
            </li>
            {PILLAR_PAGES.filter((o) => o.path !== page.path).map((o) => (
              <li key={o.path}>
                <Link className="text-brand-700 underline" href={o.path}>
                  {o.seo.h1}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="white">
          <SectionHeading id="related-title" title="Related pages" />
          <ul className="grid max-w-4xl gap-3 sm:grid-cols-2" role="list">
            {related.map((o) => (
              <li key={o.path}>
                <Link className="text-brand-700 underline" href={o.path}>
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {page.faqs.length > 0 && (
        <Section id="faq">
          <SectionHeading id="faq-title" eyebrow="FAQ" title="Common questions" />
          <div className="max-w-3xl">
            <FaqList faqs={page.faqs} />
          </div>
        </Section>
      )}

      <Section id="enquire" tone="dark">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="enquire-title" dark eyebrow="Free counselling" title="Ask about batches, fees and the right programme" />
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm type="counselling" ctaLocation={`landing${page.path.replace(/\//g, '_')}`} programmeOptions={programmes.map((p) => p.title)} submitLabel="Request a call back" dark />
          </div>
        </div>
      </Section>
    </>
  );
}
