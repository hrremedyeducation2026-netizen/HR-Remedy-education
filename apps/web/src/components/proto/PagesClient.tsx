'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ProgrammeView } from '@/lib/data';
import { useContact, useSharedCopy, useSiteContent } from '@/components/cms/SiteContent';
import { useCompanies } from '@/components/cms/useCompanies';
import { useFamily } from '@/components/cms/useFamily';
import { AREA_LABEL, CLIENT_QUOTES, STUDENT_VIDEOS } from '@/lib/proto/content';
import { applySpecialisation } from '@/lib/proto/family-copy';
import { EXPERTS_COPY } from '@/lib/proto/shared-copy';
import { INDUSTRIES, REL_FILTERS, REL_LABEL, industryLabel, type Company } from '@/lib/proto/legacy';
import { ACHIEVEMENTS, CERTIFICATIONS } from '@/lib/proto/legacy-content';
import { SPECIALISATIONS, type Specialisation } from '@/lib/proto/placements';
import { categoryHref, FAMILY_TO_CAT_SLUG } from '@/lib/proto/routes';
import { CATEGORIES, catById } from '@/lib/proto/site';
import { toast } from '@/lib/proto/store';
import type { FamilyId } from '@/lib/proto/types';
import { MethodBridge } from './Bridge';
import { EnquiryForm } from './EnquiryForm';
import { LegacyStatistics, RecognitionGallery, StudentSuccess } from './Legacy';
import { CompanyLogo, IndustryLogoShowcase } from './LogoShowcase';
import { LogoStrip } from './LogoStrip';
import { ToolGrid } from './ToolGrid';
import { fillTokens } from '@/lib/cms/visual/resolve';
import type { ImageValue } from '@/lib/cms/visual/spec';
import type { SocialAccount } from '@/lib/social';
import { SocialLinks } from '@/components/layout/SocialLinks';
import { SuccessStoriesCta } from '@/components/home/SuccessStoriesCta';
import type { ClaimOverride } from '@/lib/proto/stats';
import { Accordion, Crumbs, DemoNote, Empty, Modal, PageHero, Photo, Tabs, Verify } from './ui';
import { VideoCard } from './VideoCard';

/* ───────────────────────── Placements ───────────────────────── */
/** Section copy of a page from the visual CMS: copy[section][field] (defaults in lib/cms/visual/templates.ts). */
export type PageFields = Record<string, Record<string, any>>;
type LinkCopy = { label: string; href: string };

/** Placement information per training area, with the CMS wording applied. */
function useSpecialisations(): Specialisation[] {
  const copy = useSiteContent()?.copy;
  return useMemo(() => SPECIALISATIONS.map((x) => applySpecialisation(x, copy?.[`fam-${x.id}`])), [copy]);
}
const useVideos = () => useSiteContent()?.videos ?? STUDENT_VIDEOS;

function TechExplorer({ spec, support }: { spec: Specialisation; support: string[] }) {
  const t = spec.tech!;
  const uid = useId().replace(/:/g, '');
  const [tab, setTab] = useState('path');
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const tabs = [
    { id: 'path', label: 'Career Pathways' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Practical Projects' },
    { id: 'interview', label: 'Interview Preparation' },
    { id: 'challenge', label: 'Workplace Challenge' },
    { id: 'support', label: 'Placement Assistance' },
  ];
  const c = t.challenge;
  return (
    <div className="tx" id={`tx-${spec.slug}`}>
      <div className="row tx-actions">
        <button
          type="button"
          className="btn btn-soft btn-sm"
          onClick={() => {
            setTab('skills');
            requestAnimationFrame(() => document.getElementById(`${uid}-panel-skills`)?.focus());
          }}
        >
          Explore {t.short} Skills
        </button>
      </div>
      <Tabs label={`${spec.label} placement preparation`} idPrefix={`${uid}-`} value={tab} onChange={setTab} tabs={tabs} className="tx-tabs" />
      <div className="tx-panel" role="tabpanel" id={`${uid}-panel-${tab}`} aria-labelledby={`${uid}-tab-${tab}`} tabIndex={0} key={tab}>
        {tab === 'path' && (
          <ol className="tx-path">
            {t.pathways.map((p) => (
              <li key={p.stage}>
                <b>{p.stage}</b>
                <span>{p.roles}</span>
              </li>
            ))}
          </ol>
        )}
        {tab === 'skills' && (
          <div className="tx-skills">
            {t.skillGroups.map((g) => (
              <div key={g.name}>
                <h4>{g.name}</h4>
                <ul className="chip-list" role="list">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {tab === 'projects' && (
          <ul className="tick-list">
            {t.projects.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        {tab === 'interview' && (
          <>
            <ul className="tick-list">
              {spec.interview.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link className="btn btn-soft btn-sm" href={`/free-student-tools/mock-interview?area=${spec.id}`}>
              Practise a {t.short} mock interview
            </Link>
          </>
        )}
        {tab === 'challenge' && (
          <fieldset className="tx-ch">
            <legend>
              <b>{c.title}.</b> {c.brief}
            </legend>
            {c.options.map((o, i) => (
              <label
                key={o}
                className={`cp-opt${checked && i === c.correct ? ' is-right' : ''}${checked && pick === i && i !== c.correct ? ' is-wrong' : ''}`}
              >
                <input
                  type="radio"
                  name={`${uid}-ch`}
                  checked={pick === i}
                  onChange={() => {
                    setPick(i);
                    setChecked(false);
                  }}
                />
                <span>{o}</span>
                {checked && i === c.correct && (
                  <span className="ok-mark">
                    <span aria-hidden>✓</span>
                    <span className="sr-only"> (correct answer)</span>
                  </span>
                )}
              </label>
            ))}
            <div className="row">
              <button type="button" className="btn btn-sm" disabled={pick === null} onClick={() => setChecked(true)}>
                Check my answer
              </button>
            </div>
            <p role="status" className="small">
              {checked && pick !== null ? (
                <>
                  {pick === c.correct ? <b>Correct. </b> : <b>Not quite. </b>}
                  {c.explain}
                </>
              ) : (
                ''
              )}
            </p>
          </fieldset>
        )}
        {tab === 'support' && (
          <ul className="tick-list">
            {support.map((x) => (
              <li key={x}>{fillTokens(x, { area: spec.label })}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Page-heading copy from the visual CMS (lib/cms/visual/templates.ts). */
export interface HeroCopy {
  eyebrow: string;
  title: string;
  lede: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  tertiary?: { label: string; href: string };
}

export function PlacementsClient({
  initialArea,
  programmes,
  categories,
  copy: c,
  shown,
  claims,
}: {
  copy: PageFields;
  /** Section ids that are visible. */
  shown: string[];
  claims?: ClaimOverride[] | null;
  initialArea?: string;
  programmes: ProgrammeView[];
  categories: { slug: string; name: string }[];
}) {
  const hero = c.hero as HeroCopy;
  const on = (id: string) => shown.includes(id);
  const specs = useSpecialisations();
  const videos = useVideos();
  const quotes = useSiteContent()?.quotes ?? CLIENT_QUOTES;
  const [slug, setSlug] = useState(() => (initialArea && SPECIALISATIONS.find((x) => x.slug === initialArea)?.slug) || SPECIALISATIONS[0].slug);
  const spec = specs.find((x) => x.slug === slug) ?? specs[0];
  const fill = (v: string) => fillTokens(v, { area: spec.label, industries: spec.industries.join(', ') });
  const cat = catById(spec.id);
  const catSlug = FAMILY_TO_CAT_SLUG[spec.id];
  const recProgs = catSlug ? programmes.filter((p) => p.categorySlug === catSlug).slice(0, 4) : [];
  const vids = videos.filter((v) => v.area === spec.id);

  return (
    <>
      <Crumbs items={[{ label: 'Placements' }]} />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lede={hero.lede}
      >
        <div className="row" style={{ marginTop: 20 }}>
          {hero.primary?.label && hero.primary.href ? (
            <Link className="btn btn-lg" href={hero.primary.href}>
              {hero.primary.label}
            </Link>
          ) : null}
          {hero.secondary?.label && hero.secondary.href ? (
            <Link className="btn btn-lg btn-soft" href={hero.secondary.href}>
              {hero.secondary.label}
            </Link>
          ) : null}
          {hero.tertiary?.label && hero.tertiary.href ? (
            <a className="btn btn-lg btn-ghost" href={hero.tertiary.href}>
              {hero.tertiary.label}
            </a>
          ) : null}
        </div>
      </PageHero>
      {on('figures') && (
        <section className="section-tight" aria-label="HR Remedy India in figures">
          <div className="wrap">
            <LegacyStatistics programmeCount={programmes.length} categoryCount={categories.length} claims={claims} />
          </div>
        </section>
      )}
      {on('logos') && <IndustryLogoShowcase />}
      {on('where') && <section className="section-tight" aria-labelledby="pl-where">
        <div className="wrap">
          <h2 id="pl-where">{c.where.heading}</h2>
          {c.where.text && <p className="muted">{c.where.text}</p>}
          <LogoStrip
            filter={(c) => c.relationships.includes('alumni-employer')}
            max={24}
            title="Organisations where learners have worked"
            to="/industry-connections?rel=alumni-employer"
          />
        </div>
      </section>}
      {on('clients') && <section className="section band-paper" aria-labelledby="pl-corp">
        <div className="wrap">
          <h2 id="pl-corp">{c.clients.heading}</h2>
          {c.clients.text && <p className="muted">{c.clients.text}</p>}
          <LogoStrip filter={(c) => c.relationships.includes('client')} max={18} title="Listed clients" to="/industry-connections?rel=client" />
          <div className="grid g3" style={{ marginTop: 24 }}>
            {quotes.slice(0, 3).map((q) => (
              <figure key={q.name} className="quote-card card card-pad">
                <blockquote>“{q.text}”</blockquote>
                <figcaption>
                  <b>{q.name}</b>
                  <span className="xs muted"> · client testimonial, HR services</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>}
      <section className="section" aria-labelledby="pl-spec-h" id="specialisations">
        <div className="wrap">
          <h2 id="pl-spec-h">{c.support.heading}</h2>
          <nav aria-label="Placement specialisations" className="spec-nav">
            <ul>
              {specs.map((s, i) => (
                <li key={s.slug}>
                  <button
                    type="button"
                    onClick={() => setSlug(s.slug)}
                    className={s.slug === spec.slug ? 'on' : ''}
                    aria-current={s.slug === spec.slug ? 'page' : undefined}
                    style={{
                      ['--fam' as string]: catById(s.id).color,
                      display: 'inline-flex',
                      gap: 8,
                      alignItems: 'center',
                      minHeight: 40,
                      padding: '0 14px',
                      borderRadius: '999px',
                      border: `1px solid ${s.slug === spec.slug ? catById(s.id).color : 'var(--line-strong)'}`,
                      background: s.slug === spec.slug ? catById(s.id).color : 'var(--card)',
                      color: s.slug === spec.slug ? '#fff' : 'var(--ink-900)',
                      fontWeight: 500,
                      fontSize: '.92rem',
                    }}
                  >
                    <span aria-hidden style={{ fontWeight: 700, color: s.slug === spec.slug ? '#fff' : catById(s.id).color }}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <article className="spec-panel" style={{ ['--fam' as string]: cat.color }} aria-labelledby="spec-h">
            <h2 id="spec-h" tabIndex={-1}>
              {spec.label} Placements
            </h2>
            <p className="muted" style={{ marginTop: -4 }}>
              {fill(c.support.intro)}
            </p>
            <div className="spec-grid">
              {spec.roles.length ? (
                <div>
                  <h3>{c.support.rolesHeading}</h3>
                  <ul className="tick-list">
                    {spec.roles.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {spec.skills.length ? (
                <div>
                  <h3>{c.support.skillsHeading}</h3>
                  <ul className="tick-list">
                    {spec.skills.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {spec.duties.length ? (
                <div>
                  <h3>{c.support.dutiesHeading}</h3>
                  <ul className="tick-list">
                    {spec.duties.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {spec.interview.length ? (
                <div>
                  <h3>{c.support.interviewHeading}</h3>
                  <ul className="tick-list">
                    {spec.interview.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            {spec.tech && <TechExplorer key={spec.slug} spec={spec} support={c.support.techSupport} />}
            {recProgs.length > 0 && (
              <>
                <h3>{c.support.programmesHeading}</h3>
                <ul className="spec-courses">
                  {recProgs.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/training/${p.categorySlug}/${p.slug}`}>{p.title}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3>{c.support.supportHeading}</h3>
            <p>
              {fillTokens(c.support.supportText, { area: spec.label.toLowerCase() })}
            </p>
            {vids.length > 0 && (
              <>
                <h3>Student stories from {AREA_LABEL[spec.id as 'hr' | 'cr' | 'dm'] ?? spec.label}</h3>
                <div className="grid g3">
                  {vids.slice(0, 3).map((v) => (
                    <VideoCard key={v.id} v={v} />
                  ))}
                </div>
              </>
            )}
            <h3>{c.support.orgsHeading}</h3>
            <p className="xs muted">
              {fill(c.support.orgsNote)}
            </p>
            <LogoStrip
              filter={(c) => spec.industries.includes(c.industry)}
              max={12}
              title={`Organisations in ${spec.industries.join(', ')}`}
              to={`/industry-connections?q=${encodeURIComponent(spec.industries[0] ?? '')}`}
            />
            <div className="row" style={{ marginTop: 20 }}>
              {spec.tech ? (
                <>
                  <Link className="btn" href={`/free-student-tools/industry-readiness?area=${spec.id}`}>
                    Check My {spec.tech.short} Readiness
                  </Link>
                  <Link className="btn btn-soft" href={categoryHref(spec.id)}>
                    Explore Practical Training
                  </Link>
                  <a className="btn btn-ghost" href="#pl-form">
                    Talk to a Counsellor
                  </a>
                </>
              ) : (
                <>
                  <Link className="btn" href="/free-student-tools/industry-readiness">
                    Check My Readiness
                  </Link>
                  <a className="btn btn-soft" href="#pl-form">
                    Enquire about {spec.label} placement support
                  </a>
                </>
              )}
            </div>
          </article>
          <h3 style={{ marginTop: 40 }}>{c.support.allHeading}</h3>
          <ul className="career-overview">
            {specs.map((s) => (
              <li key={s.slug} style={{ ['--fam' as string]: catById(s.id).color }}>
                <b>{s.label}</b>
                <span className="small">{s.roles.slice(0, 3).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {on('prepare') && <section className="section band-paper" aria-labelledby="pl-prep">
        <div className="wrap">
          <h2 id="pl-prep">{c.prepare.heading}</h2>
          <ol className="pathway">
            {(c.prepare.steps as { title: string; text: string }[]).map(({ title: t, text: d }, i) => (
              <li key={t}>
                <span className="pw-n">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>}
      {on('stories') && <section className="section" aria-labelledby="pl-stories">
        <div className="wrap">
          <h2 id="pl-stories">{c.stories.heading}</h2>
          <div className="grid g3">
            {videos.slice(0, 3).map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
          {c.stories.subheading && <h3 style={{ marginTop: 28 }}>{c.stories.subheading}</h3>}
          <StudentSuccess />
          {c.stories.cta.label && c.stories.cta.href && (
            <Link className="btn btn-ghost" href={c.stories.cta.href}>
              {c.stories.cta.label}
              <ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </section>}
      {on('interview') && <section className="section band-paper" aria-labelledby="pl-int">
        <div className="wrap">
          <h2 id="pl-int">{c.interview.heading}</h2>
          {c.interview.text && <p>{c.interview.text}</p>}
          <ul className="int-demo">
            {specs.filter((s) => s.interview[0]).map((s) => (
              <li key={s.slug}>
                <b>{s.label}</b>
                <span>“{s.interview[0]}”: {c.interview.prompt}</span>
              </li>
            ))}
          </ul>
          {c.interview.cta.label && c.interview.cta.href && (
            <Link className="btn" href={c.interview.cta.href}>
              {c.interview.cta.label}
            </Link>
          )}
        </div>
      </section>}
      {on('tools') && <section className="section" aria-labelledby="pl-tools">
        <div className="wrap">
          <h2 id="pl-tools">{c.tools.heading}</h2>
          <ToolGrid />
        </div>
      </section>}
      {on('faq') && <section className="section band-paper" aria-labelledby="pl-faq">
        <div className="wrap-narrow">
          <h2 id="pl-faq">{c.faq.heading}</h2>
          <Accordion items={(c.faq.items as { q: string; a: string }[]).map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
        </div>
      </section>}
      <section className="section" aria-labelledby="pl-form-h" id="pl-form">
        <div className="wrap enquire-grid">
          <div>
            <h2 id="pl-form-h">{c.form.heading}</h2>
            {c.form.lede && <p className="lede">{c.form.lede}</p>}
          </div>
          <div className="card card-pad">
            <EnquiryForm compact source={`Placements page – ${spec.label}`} programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Student Success Stories ───────────────────────── */
export function StoriesClient({ copy: c }: { copy: PageFields }) {
  const hero = c.hero as HeroCopy;
  const videos = useVideos();
  const name = useId();
  const [area, setArea] = useState<'all' | 'hr' | 'cr' | 'dm'>('all');
  const [kind, setKind] = useState<'all' | 'video' | 'pictured'>('all');
  const vids = videos.filter((v) => area === 'all' || v.area === area);
  const featured = videos[0];
  return (
    <>
      <Crumbs items={[{ label: 'Student Success Stories' }]} />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lede={fillTokens(hero.lede, { videoCount: videos.length })}
      />
      <section className="section-tight" aria-labelledby="st-feat">
        <div className="wrap stories-feat">
          <div>
            {c.videos.eyebrow && <span className="eyebrow">{c.videos.eyebrow}</span>}
            <h2 id="st-feat">{c.videos.heading}</h2>
            {c.videos.text && <p>{c.videos.text}</p>}
          </div>
          <VideoCard v={featured} />
        </div>
      </section>
      <section className="section-tight" aria-labelledby="st-all">
        <div className="wrap">
          <h2 id="st-all">{c.list.heading}</h2>
          <div className="row" style={{ gap: 24, alignItems: 'start' }}>
            <fieldset className="chip-radios">
              <legend className="small" style={{ fontWeight: 600 }}>
                Type
              </legend>
              {(
                [
                  ['all', 'All stories'],
                  ['video', 'Video stories'],
                  ['pictured', 'Students pictured'],
                ] as const
              ).map(([k, l]) => (
                <label key={k} className="chip-radio">
                  <input type="radio" name={`${name}-k`} checked={kind === k} onChange={() => setKind(k)} />
                  <span>{l}</span>
                </label>
              ))}
            </fieldset>
            {kind !== 'pictured' && (
              <fieldset className="chip-radios">
                <legend className="small" style={{ fontWeight: 600 }}>
                  Training area
                </legend>
                {(['all', 'hr', 'cr', 'dm'] as const).map((a) => (
                  <label key={a} className="chip-radio">
                    <input type="radio" name={`${name}-a`} checked={area === a} onChange={() => setArea(a)} />
                    <span>{a === 'all' ? 'All areas' : AREA_LABEL[a]}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>
          <p className="sr-only" role="status">
            {kind === 'pictured' ? 'Showing students pictured' : `${vids.length} video stories`}
          </p>
          {kind !== 'pictured' && (
            <>
              <h3>{c.list.videosHeading}</h3>
              <div className="grid g3">
                {vids.map((v) => (
                  <VideoCard key={v.id} v={v} />
                ))}
              </div>
            </>
          )}
          {kind !== 'video' && (
            <>
              <h3 style={{ marginTop: 32 }}>{c.list.studentsHeading}</h3>
              <StudentSuccess />
            </>
          )}
          <SuccessStoriesCta />
          <div className="paper card-pad" style={{ marginTop: 32 }}>
            <h3 style={{ marginTop: 0 }}>{c.written.heading}</h3>
            <p className="small" style={{ margin: 0 }}>
              {c.written.text}{' '}
              {c.written.link.label && c.written.link.href && (
                <>
                  <Link href={c.written.link.href}>{c.written.link.label}</Link>.
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Training Methodology ───────────────────────── */
export function MethodologyClient({ copy: c }: { copy: PageFields }) {
  const hero = c.hero as HeroCopy;
  const STAGES = c.stages.items as { t: string; d: string }[];
  const experts = useSharedCopy('experts', EXPERTS_COPY);
  const uid = useId().replace(/:/g, '');
  const [stage, setStage] = useState(0);
  const [fam, setFam] = useState<FamilyId>('hr');
  const examples = useFamily(fam).stages;
  const cat = catById(fam);
  return (
    <>
      <Crumbs items={[{ label: 'About Us', to: '/about' }, { label: 'Training Methodology' }]} />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lede={hero.lede}
      />
      <section className="section-tight" aria-labelledby={`${uid}-h`} style={{ ['--fam' as string]: cat.color }}>
        <div className="wrap">
          <h2 id={`${uid}-h`} className="sr-only">
            {c.stages.heading}
          </h2>
          <fieldset className="chip-radios">
            <legend className="small" style={{ fontWeight: 600 }}>
              {c.stages.filterLabel}
            </legend>
            {CATEGORIES.map((c) => (
              <label key={c.id} className="chip-radio">
                <input type="radio" name={`${uid}-f`} checked={fam === c.id} onChange={() => setFam(c.id)} />
                <span>{c.short}</span>
              </label>
            ))}
          </fieldset>
          <div className="ex-grid">
            <Tabs
              label="Training methodology stages"
              idPrefix={`${uid}-`}
              orientation="vertical"
              className="ex-tabs"
              value={String(stage)}
              onChange={(v) => setStage(Number(v))}
              tabs={STAGES.map((s, k) => ({
                id: String(k),
                label: (
                  <>
                    <span className="ex-n" aria-hidden>
                      {k + 1}
                    </span>
                    {s.t}
                  </>
                ),
              }))}
            />
            <div className="ex-panel" role="tabpanel" id={`${uid}-panel-${stage}`} aria-labelledby={`${uid}-tab-${stage}`} tabIndex={0}>
              <p className="xs muted" style={{ margin: 0 }}>
                Stage {stage + 1} of 8
              </p>
              <h3 style={{ marginTop: 4 }}>{STAGES[stage].t}</h3>
              <p>{STAGES[stage].d}</p>
              <div className="m-example" style={{ background: cat.tint }}>
                <h4>Example from {cat.name}</h4>
                <p style={{ margin: 0 }}>{examples[stage]}</p>
              </div>
              <div className="row" style={{ marginTop: 16 }}>
                <button type="button" className="btn btn-soft btn-sm" disabled={stage === 0} onClick={() => setStage(stage - 1)}>
                  Previous stage
                </button>
                <button type="button" className="btn btn-soft btn-sm" disabled={stage === 7} onClick={() => setStage(stage + 1)}>
                  Next stage
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <MethodBridge />
      <section className="section band-paper">
        <div className="wrap grid g2" style={{ alignItems: 'center' }}>
          <Photo name="classroom-batch" image={c.experts.photo} caption />
          <div>
            <h2>{c.experts.heading}</h2>
            <p>{c.experts.text || experts.body}</p>
            {c.experts.cta.label && c.experts.cta.href && (
              <Link className="btn" href={c.experts.cta.href}>
                {c.experts.cta.label}
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Certifications gallery + zoom viewer ───────────────────────── */
type Doc = { id: string; type: 'award' | 'registration' | 'sample'; title: string; thumb: string; full: string; w: number; h: number; status: string; alt: string };
const CERT_TYPES = [
  ['all', 'All'],
  ['award', 'Awards'],
  ['registration', 'Registration marks'],
  ['sample', 'Learner certificate'],
] as const;

function ZoomViewer({ doc, onClose }: { doc: Doc | null; onClose: () => void }) {
  const [z, setZ] = useState(1);
  const [msg, setMsg] = useState('');
  const set = (n: number) => {
    const v = Math.max(1, Math.min(3, Math.round(n * 4) / 4));
    setZ(v);
    setMsg(`Zoom ${Math.round(v * 100)}%`);
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      set(z + 0.25);
    } else if (e.key === '-') {
      e.preventDefault();
      set(z - 0.25);
    } else if (e.key === '0') {
      e.preventDefault();
      set(1);
    }
  };
  return (
    <Modal open={!!doc} onClose={onClose} title={doc?.title ?? ''} eyebrow={doc ? CERT_TYPES.find((t) => t[0] === doc.type)![1] : ''} wide>
      {doc && (
        <div onKeyDown={key}>
          <div className="row zv-bar">
            <button type="button" className="btn btn-soft btn-sm" aria-disabled={z <= 1 || undefined} onClick={() => z > 1 && set(z - 0.25)}>
              <ZoomOut size={16} aria-hidden />
              Zoom out
            </button>
            <button type="button" className="btn btn-soft btn-sm" aria-disabled={z >= 3 || undefined} onClick={() => z < 3 && set(z + 0.25)}>
              <ZoomIn size={16} aria-hidden />
              Zoom in
            </button>
            <button type="button" className="btn btn-ghost btn-sm" aria-disabled={z === 1 || undefined} onClick={() => z !== 1 && set(1)}>
              <RotateCcw size={16} aria-hidden />
              Reset
            </button>
            <span className="small muted" role="status">
              {msg}
            </span>
          </div>
          <p className="xs muted">Keys: + zoom in, − zoom out, 0 reset. Scroll or drag inside the image area to pan.</p>
          <div className="zv-pan" tabIndex={0} aria-label="Image area, scrollable when zoomed">
            <img src={doc.full} alt={doc.alt} width={doc.w} height={doc.h} style={{ width: `${z * 100}%`, maxWidth: 'none', height: 'auto' }} />
          </div>
          <p className="small">
            <b>Status:</b> {doc.status}
          </p>
        </div>
      )}
    </Modal>
  );
}

export function CertsClient({ copy: c }: { copy: PageFields }) {
  const hero = c.hero as HeroCopy;
  const content = useSiteContent();
  const awards = content?.awards ?? ACHIEVEMENTS.awards;
  const certs = content?.certifications ?? CERTIFICATIONS;
  const documents = c.gallery.documents as { title: string; image: ImageValue; preview: ImageValue; status: string }[];
  const name = useId();
  const [type, setType] = useState<string>('all');
  const [open, setOpen] = useState<Doc | null>(null);
  const [cert, setCert] = useState(false);
  const list = useMemo(() => {
    const docs: Doc[] = [
      ...documents.filter((d) => d.image.src).map((d, i): Doc => ({ id: `aw${i + 1}`, type: 'award', title: d.title, thumb: d.preview.src || d.image.src, full: d.image.src, w: 1400, h: 1981, status: d.status, alt: d.image.alt || d.title })),
      ...certs.filter((x) => x.mark).map((x): Doc => ({ id: x.id, type: 'registration', title: x.title, thumb: x.mark, full: x.mark, w: 400, h: 200, status: [x.publicLabel, x.missing].filter(Boolean).join('. '), alt: `${x.title} mark as shown on HR Remedy India’s website` })),
    ];
    return docs.filter((d) => type === 'all' || d.type === type);
  }, [type, documents, certs]);
  return (
    <>
      <Crumbs items={[{ label: 'About Us', to: '/about' }, { label: 'Certifications & awards' }]} />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lede={hero.lede}
      />
      <section className="section-tight" aria-labelledby="cg-h">
        <div className="wrap">
          <h2 id="cg-h">{c.gallery.heading}</h2>
          <fieldset className="chip-radios">
            <legend className="small" style={{ fontWeight: 600 }}>
              Credential type
            </legend>
            {CERT_TYPES.map(([k, l]) => (
              <label key={k} className="chip-radio">
                <input type="radio" name={name} checked={type === k} onChange={() => setType(k)} />
                <span>{l}</span>
              </label>
            ))}
          </fieldset>
          <p className="sr-only" role="status">
            {type === 'sample' ? 1 : list.length} items
          </p>
          <ul className="cg-grid">
            {list.map((d) => (
              <li key={d.id}>
                <button type="button" className="cg-card" onClick={() => setOpen(d)}>
                  <span className="cg-img">
                    <img src={d.thumb} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="cg-t">{d.title}</span>
                  <span className="xs muted">{d.type === 'award' ? c.gallery.awardLabel : c.gallery.markLabel}</span>
                  <span className="sr-only">: view and zoom</span>
                </button>
              </li>
            ))}
            {(type === 'all' || type === 'sample') && (
              <li>
                <button type="button" className="cg-card" onClick={() => setCert(true)}>
                  <span className="cg-img cg-sample" aria-hidden>
                    <span>SAMPLE</span>
                  </span>
                  <span className="cg-t">Learner certificate (sample layout)</span>
                  <span className="xs muted">Illustrative only</span>
                </button>
              </li>
            )}
          </ul>
          {c.gallery.note && <DemoNote>{c.gallery.note}</DemoNote>}
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="aw-h">
        <div className="wrap">
          <h2 id="aw-h">{fillTokens(c.awards.heading, { awardCount: awards.length })}</h2>
          <RecognitionGallery />
        </div>
      </section>
      <ZoomViewer key={open?.id ?? 'none'} doc={open} onClose={() => setOpen(null)} />
      <Modal open={cert} onClose={() => setCert(false)} title="Sample certificate layout" eyebrow="Demonstration">
        <div className="cert" role="img" aria-label="Sample certificate layout, watermarked as a sample">
          <div className="cert-wm" aria-hidden>
            SAMPLE · NOT A REAL CERTIFICATE
          </div>
          <img src="/assets/logos/hr-remedy-logo-transparent.png" alt="" width={150} height={68} />
          <p className="serif-i">Certificate of completion</p>
          <h3>Learner name</h3>
          <h4>Practical training programme</h4>
        </div>
        <DemoNote>Illustrative only. The real certificate design was not published online and will be supplied by HR Remedy India.</DemoNote>
      </Modal>
    </>
  );
}

/* ───────────────────────── Industry Connections Directory ───────────────────────── */
const IND_PAGE = 36;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const firstLetter = (c: Company) => c.name.replace(/^[^A-Za-z]+/, '').charAt(0).toUpperCase();

function CompanyDetailPanel({ c, note, onClose }: { c: Company | null; note: string; onClose: () => void }) {
  return (
    <Modal open={!!c} onClose={onClose} title={c?.name ?? ''} eyebrow={c ? industryLabel(c.industry) : ''}>
      {c && (
        <div className="cdetail">
          <div className="cdetail-logo">
            <CompanyLogo c={c} scale={1.3} />
          </div>
          <h3 className="small" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>
            Relationship shown on HR Remedy India’s website
          </h3>
          <ul className="badges">
            {c.relationships.map((r) => (
              <li key={r} className="badge">
                {REL_LABEL[r]}
              </li>
            ))}
          </ul>
          {c.evidence.length > 0 && (
            <>
              <h3 className="small" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>
                Evidence
              </h3>
              <ul className="small">
                {c.evidence.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </>
          )}
          {c.notes.length > 0 && (
            <ul className="xs muted">
              {c.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          {note && <p className="xs muted">{note}</p>}
          {c.originalUrl && (
            <a className="small" href={c.originalUrl} target="_blank" rel="noopener noreferrer">
              Original logo file
              <ExternalLink size={12} aria-hidden />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
        </div>
      )}
    </Modal>
  );
}

export function IndustryClient({ initialQ = '', initialRel = 'all', copy }: { initialQ?: string; initialRel?: string; copy: PageFields }) {
  const hero = copy.hero as HeroCopy;
  const d = copy.directory;
  const { companies, counts } = useCompanies();
  const industries = useMemo(() => [...INDUSTRIES, ...new Set(companies.map((c) => c.industry).filter((i) => !INDUSTRIES.includes(i)))], [companies]);
  const [q, setQ] = useState(initialQ);
  const [letter, setLetter] = useState('');
  const [ind, setInd] = useState('');
  const [rel, setRel] = useState(initialRel);
  const [count, setCount] = useState(IND_PAGE);
  const [open, setOpen] = useState<Company | null>(null);
  const [said, setSaid] = useState('');
  const qRef = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const focusFrom = useRef<number | null>(null);

  const base = useMemo(() => {
    const t = q.trim().toLowerCase();
    return companies.filter(
      (c) =>
        (!t || c.name.toLowerCase().includes(t) || c.industry.toLowerCase().includes(t)) &&
        (!ind || c.industry === ind) &&
        (rel === 'all' || c.relationships.includes(rel as Company['relationships'][number])),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, ind, rel, companies]);

  const letters = useMemo(() => new Set(base.map(firstLetter)), [base]);
  const list = letter ? base.filter((c) => firstLetter(c) === letter) : base;
  const shown = list.slice(0, count);
  const filtered = !!(q || ind || rel !== 'all' || letter);

  useEffect(() => {
    const t = window.setTimeout(() => setSaid(`${Math.min(count, list.length)} of ${list.length} companies shown`), 500);
    return () => window.clearTimeout(t);
  }, [list.length, count]);

  useEffect(() => {
    if (focusFrom.current === null) return;
    const btn = grid.current?.querySelectorAll<HTMLButtonElement>('.cd-card')[focusFrom.current];
    focusFrom.current = null;
    btn?.focus();
  }, [count]);

  const clear = () => {
    setQ('');
    setInd('');
    setRel('all');
    setLetter('');
    setCount(IND_PAGE);
    qRef.current?.focus();
  };

  return (
    <>
      <Crumbs items={[{ label: 'About us', to: '/about' }, { label: 'Industry connections' }]} />
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        lede={fillTokens(hero.lede, { orgCount: counts.all, clientCount: counts.clients, alumniCount: counts.alumni })}
      />
      <section className="section-tight">
        <div className="wrap">
          <div className="cd-filters">
            <div role="search" className="cd-search">
              <label htmlFor="cd-q" className="small" style={{ fontWeight: 600 }}>
                {d.searchLabel}
              </label>
              <div style={{ position: 'relative', marginTop: 6 }}>
                <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-500)' }} aria-hidden />
                <input
                  ref={qRef}
                  id="cd-q"
                  type="search"
                  className="input"
                  style={{ paddingLeft: 42 }}
                  placeholder={d.placeholder}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setCount(IND_PAGE);
                  }}
                  autoComplete="off"
                />
              </div>
            </div>
            <div>
              <label htmlFor="cd-ind" className="small" style={{ fontWeight: 600 }}>
                Industry
              </label>
              <select
                id="cd-ind"
                className="input"
                style={{ marginTop: 6 }}
                value={ind}
                onChange={(e) => {
                  setInd(e.target.value);
                  setCount(IND_PAGE);
                }}
              >
                <option value="">All industries</option>
                {industries.map((i) => (
                  <option key={i} value={i}>
                    {industryLabel(i)} ({companies.filter((c) => c.industry === i).length})
                  </option>
                ))}
              </select>
            </div>
            <fieldset className="chip-radios cd-rel">
              <legend className="small" style={{ fontWeight: 600 }}>
                Relationship
              </legend>
              {REL_FILTERS.map((r) => (
                <label key={r.id} className="chip-radio">
                  <input
                    type="radio"
                    name="cd-rel"
                    value={r.id}
                    checked={rel === r.id}
                    onChange={() => {
                      setRel(r.id);
                      setCount(IND_PAGE);
                    }}
                  />
                  <span>{r.label}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <div className="cd-az" role="group" aria-label="Filter by first letter">
            <button type="button" aria-pressed={letter === ''} onClick={() => setLetter('')}>
              All
            </button>
            {LETTERS.map((l) => {
              const has = letters.has(l);
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={letter === l}
                  aria-disabled={!has || undefined}
                  onClick={() => has && setLetter(letter === l ? '' : l)}
                >
                  {l}
                </button>
              );
            })}
          </div>
          <div className="cd-bar">
            <p className="small" role="status" aria-live="polite">
              {said}
            </p>
            {filtered && (
              <button type="button" className="link-btn small" onClick={clear}>
                Clear filters
              </button>
            )}
          </div>
          {list.length === 0 ? (
            <Empty title="No companies match">
              <p>Try another name or industry.</p>
              <button type="button" className="btn btn-soft btn-sm" onClick={clear}>
                Clear filters
              </button>
            </Empty>
          ) : (
            <ul className="cd-grid" ref={grid}>
              {shown.map((c) => (
                <li key={c.id}>
                  <button type="button" className="cd-card" onClick={() => setOpen(c)} data-company={c.id}>
                    <span className="cd-logo">
                      <CompanyLogo c={c} decorative scale={0.95} />
                    </span>
                    <span className="cd-name">{c.name}</span>
                    <span className="cd-meta">{industryLabel(c.industry)}</span>
                    <span className="cd-rels">
                      {c.relationships
                        .filter((r) => r === 'client' || r === 'alumni-employer')
                        .map((r) => (
                          <span key={r} className={`badge ${r === 'client' ? 'badge-client' : ''}`}>
                            {r === 'client' ? 'Listed client' : 'Learners worked here'}
                          </span>
                        ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {shown.length < list.length ? (
            <div className="row" style={{ justifyContent: 'center', marginTop: 28 }}>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => {
                  focusFrom.current = count;
                  setCount(count + IND_PAGE);
                }}
              >
                Load {Math.min(IND_PAGE, list.length - shown.length)} more
              </button>
            </div>
          ) : list.length > IND_PAGE ? (
            <p className="small muted" style={{ textAlign: 'center', marginTop: 24 }}>
              All {list.length} companies shown.
            </p>
          ) : null}

          <div className="cd-note paper">
            <h2 style={{ fontSize: '1.3rem' }}>{copy.notes.heading}</h2>
            <ul className="small">
              {(copy.notes.items as { term: string; text: string }[]).map((n, i) => (
                <li key={i}>
                  {n.term && <b>{n.term}</b>}
                  {n.term && ': '}
                  {n.text}
                </li>
              ))}
            </ul>
            {copy.notes.cta.label && copy.notes.cta.href && (
              <Link href={copy.notes.cta.href} className="btn btn-ghost btn-sm">
                {copy.notes.cta.label}
              </Link>
            )}
          </div>
        </div>
      </section>
      <CompanyDetailPanel c={open} note={d.detailNote} onClose={() => setOpen(null)} />
    </>
  );
}

/* ───────────────────────── Contact Page ───────────────────────── */
export function ContactClient({
  programmes,
  categories,
  copy: c,
  social = [],
}: {
  copy: PageFields;
  social?: SocialAccount[];
  programmes: ProgrammeView[];
  categories: { slug: string; name: string }[];
}) {
  const hero = c.hero as HeroCopy;
  const d = c.details;
  const contact = useContact();
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t);
      toast('Copied', t);
    } catch {
      /* fallback */
    }
  };
  return (
    <>
      <Crumbs items={[{ label: 'Contact' }]} />
      <PageHero eyebrow={hero.eyebrow} title={hero.title} lede={hero.lede} />
      <section className="section-tight">
        <div className="wrap contact-grid">
          <div className="stack">
            <div className="card card-pad contact-card">
              <Phone size={20} aria-hidden />
              <div>
                <h2>{d.phoneHeading}</h2>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </div>
              <button type="button" className="icon-btn" onClick={() => copy(contact.phone)} aria-label="Copy phone number">
                <Copy size={16} />
              </button>
            </div>
            <div className="card card-pad contact-card">
              <Mail size={20} aria-hidden />
              <div>
                <h2>{d.emailHeading}</h2>
                <a href={contact.mailHref}>{contact.email}</a>
              </div>
              <button type="button" className="icon-btn" onClick={() => copy(contact.email)} aria-label="Copy email address">
                <Copy size={16} />
              </button>
            </div>
            <div className="card card-pad contact-card">
              <MapPin size={20} aria-hidden />
              <div>
                <h2>{d.addressHeading}</h2>
                <p style={{ margin: 0 }}>{contact.address}</p>
                <a
                  href={contact.mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small"
                >
                  Open in Google Maps
                  <ExternalLink size={12} aria-hidden />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
            {contact.hours && (
              <div className="card card-pad contact-card">
                <Clock size={20} aria-hidden />
                <div>
                  <h2>{d.hoursHeading}</h2>
                  <p style={{ margin: 0 }}>
                    {contact.hours} {!contact.hoursConfirmed && <Verify>Confirm hours</Verify>}
                  </p>
                </div>
              </div>
            )}
            <a className="btn btn-soft" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden />
              {d.whatsappLabel}<span className="sr-only"> (opens in a new tab)</span>
            </a>
            {social.length ? (
              <div className="card card-pad contact-card">
                <div>
                  <h2>{d.socialHeading}</h2>
                  <SocialLinks accounts={social} className="contact-social" />
                </div>
              </div>
            ) : null}
          </div>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.4rem' }}>{d.formHeading}</h2>
            <EnquiryForm source="Contact page" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
      <section className="section band-paper">
        <div className="wrap">
          <h2>{c.office.heading}</h2>
          <div className="map-card">
            <MapPin size={28} aria-hidden />
            <p>
              <b>{contact.street.split(', ').slice(0, 2).join(', ')}</b>
              <br />
              {[...contact.street.split(', ').slice(2), `${contact.city} ${contact.postalCode}`].join(', ')}
            </p>
            {c.office.note && <p className="xs muted">{c.office.note}</p>}
          </div>
        </div>
      </section>
    </>
  );
}
