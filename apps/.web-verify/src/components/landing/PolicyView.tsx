import { notFound } from 'next/navigation';
import { getPolicy } from '@hrri/content';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import { Section } from '../ui/Section';
import { IconInfo } from '../ui/icons';
import { buildMetadata } from '@/lib/seo';

/** Policies stay noindex and show a review notice until management/legal approve them in the CMS. */
export function policyMetadata(slug: string) {
  const p = getPolicy(slug);
  return p ? buildMetadata({ title: p.title, description: p.description, path: `/${slug}`, noindex: !p.reviewed }) : {};
}

export function PolicyView({ slug }: { slug: string }) {
  const p = getPolicy(slug);
  if (!p) notFound();
  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: p.title, path: `/${slug}` }]} />
        <h1 className="mt-5 text-4xl">{p.title}</h1>
        {!p.reviewed && (
          <p className="mt-5 flex gap-3 rounded-xl border-2 border-gold-700/40 bg-gold-300/30 p-4 text-sm text-ink">
            <IconInfo className="mt-0.5 shrink-0 text-gold-700" />
            <span>
              <strong>Draft for review.</strong> This policy is being reviewed by HR Remedy India management. For questions, contact the training desk.
            </span>
          </p>
        )}
        <div className="prose-hrri mt-8">
          {p.sections.map((s, i) => (
            <section key={s.heading} aria-labelledby={`policy-s${i}`}>
              <h2 id={`policy-s${i}`}>{s.heading}</h2>
              {s.paragraphs.map((x) => (
                <p key={x.slice(0, 40)}>{x}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Section>
  );
}
