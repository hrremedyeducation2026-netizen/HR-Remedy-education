import Link from 'next/link';
import { Fragment } from 'react';
import { Building2, Users } from 'lucide-react';
import { BRAND } from '@hrri/shared';
import { LegacyStatistics } from '@/components/proto/Legacy';
import { getClaims } from '@/lib/claims';
import { Leadership, TrainingDirector } from '@/components/proto/People';
import { Crumbs, Photo } from '@/components/proto/ui';
import { JsonLd } from '@/components/seo/JsonLd';
import { getCatalogue } from '@/lib/data';
import { buildMetadata, organizationJsonLd } from '@/lib/seo';
import { getPageCopy } from '@/lib/cms/visual/server';
import { CmsBlock } from '@/components/cms/CmsBlocks';

export const metadata = buildMetadata({
  title: 'About HR Remedy India',
  description: `HR Remedy India Pvt Ltd: HR consulting, recruitment, payroll outsourcing and practical training since ${BRAND.foundingYear}.`,
  path: '/about',
});

const btn = (l: { label: string; href: string }, cls: string, icon?: React.ReactNode) =>
  l.label && l.href ? (
    <Link className={cls} href={l.href}>
      {icon}
      {l.label}
    </Link>
  ) : null;

export default async function AboutPage() {
  const [{ programmes, categories }, L, claims] = await Promise.all([getCatalogue(), getPageCopy('about'), getClaims()]);
  const c = L.copy;
  const SECTIONS: Record<string, () => React.ReactNode> = {
    hero: () => (
      <header className="about-hero">
        <div className="wrap about-grid">
          <div>
            {c.hero.eyebrow ? <span className="eyebrow">{c.hero.eyebrow}</span> : null}
            <h1>{c.hero.title}</h1>
            {c.hero.lede ? <p className="lede">{c.hero.lede}</p> : null}
            <div className="row">
              {btn(c.hero.primary, 'btn')}
              {btn(c.hero.secondary, 'btn btn-ghost')}
            </div>
          </div>
          <Photo name="learners-office-group" image={c.hero.photo} eager caption sizes="(max-width: 960px) 100vw, 520px" />
        </div>
      </header>
    ),
    why: () => (
      <section className="section anchor-target" id="why-hr-remedy-india" aria-labelledby="why-h">
        <div className="wrap">
          <h2 id="why-h" style={{ marginTop: 0 }}>{c.why.heading}</h2>
        </div>
        <div className="wrap grid g3 about-cards">
          {(c.why.cards as { label: string; text: string }[]).map((x, i) => (
            <div key={i} className="card card-pad">
              <span className="eyebrow">{x.label}</span>
              <p style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem', lineHeight: 1.35 }}>{x.text}</p>
            </div>
          ))}
        </div>
        {c.why.note ? (
          <p className="wrap xs muted" style={{ marginTop: 12 }}>
            {c.why.note}
          </p>
        ) : null}
      </section>
    ),
    'two-sides': () => (
      <section className="section band-paper">
        <div className="wrap about-split">
          <div>
            {c['two-sides'].eyebrow ? <span className="eyebrow">{c['two-sides'].eyebrow}</span> : null}
            <h2>{c['two-sides'].heading}</h2>
            {c['two-sides'].body ? <p>{c['two-sides'].body}</p> : null}
            <div className="row">
              {btn(c['two-sides'].primary, 'btn btn-soft', <Users size={16} />)}
              {btn(c['two-sides'].secondary, 'btn btn-soft', <Building2 size={16} />)}
            </div>
          </div>
          <ul className="facts-list">
            {(c['two-sides'].facts as { value: string; label: string }[]).map((f, i) => (
              <li key={i}>
                <b>{f.value}</b>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    numbers: () => (
      <section className="section" aria-labelledby="ab-ach">
        <div className="wrap">
          <h2 id="ab-ach">{c.numbers.heading}</h2>
          <LegacyStatistics programmeCount={programmes.length} categoryCount={categories.length} claims={claims} />
          <div className="row" style={{ marginTop: 24 }}>
            {btn(c.numbers.primary, 'btn btn-soft')}
            {btn(c.numbers.secondary, 'btn btn-ghost')}
          </div>
        </div>
      </section>
    ),
    leadership: () => <Leadership />,
    director: () => (
      <div className="band-paper">
        <TrainingDirector />
      </div>
    ),
  };
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Crumbs items={[{ label: 'About Us' }]} />
      {L.visible.map((b) => <Fragment key={b.id}>{b.type ? <CmsBlock block={b} /> : SECTIONS[b.id]?.()}</Fragment>)}
    </>
  );
}
