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
import { AREA_LABEL, CLIENT_QUOTES, STUDENT_VIDEOS } from '@/lib/proto/content';
import { COMPANIES, COUNTS, INDUSTRIES, REL_FILTERS, REL_LABEL, industryLabel, type Company } from '@/lib/proto/legacy';
import { ACHIEVEMENTS, CERTIFICATIONS } from '@/lib/proto/legacy-content';
import { STAGES, STAGE_EXAMPLES } from '@/lib/proto/methodology';
import { SPECIALISATIONS, specBySlug, type Specialisation } from '@/lib/proto/placements';
import { categoryHref, FAMILY_TO_CAT_SLUG } from '@/lib/proto/routes';
import { CATEGORIES, COMPANY, catById } from '@/lib/proto/site';
import { toast } from '@/lib/proto/store';
import type { FamilyId } from '@/lib/proto/types';
import { MethodBridge } from './Bridge';
import { EnquiryForm } from './EnquiryForm';
import { LegacyStatistics, RecognitionGallery, StudentSuccess } from './Legacy';
import { CompanyLogo, IndustryLogoShowcase } from './LogoShowcase';
import { LogoStrip } from './LogoStrip';
import { EXPERT_COPY } from './People';
import { ToolGrid } from './ToolGrid';
import { Accordion, Crumbs, DemoNote, Empty, Modal, PageHero, Photo, Tabs, Verify } from './ui';
import { VideoCard } from './VideoCard';

/* ───────────────────────── Placements ───────────────────────── */
const PLACEMENT_FAQ = [
  {
    q: 'Does HR Remedy India guarantee a job?',
    a: 'No. HR Remedy India supports learners with CV preparation, interview guidance and job references through its recruitment network. Outcomes depend on the learner, the employer and the job market.',
  },
  {
    q: 'What placement support do I get?',
    a: 'CV preparation, mock interviews, guidance on presenting your practical work, and references to suitable openings where they exist in the recruitment network.',
  },
  {
    q: 'Do the companies shown recruit from a specific training area?',
    a: 'No. The logos show organisations HR Remedy India listed as clients or as places where its learners have worked. They do not mean a company recruits for a particular training area.',
  },
  {
    q: 'Can I get support if I am switching careers?',
    a: 'Yes. Talk to a placement counsellor about your background and the roles you are aiming for.',
  },
  {
    q: 'Where are placement statistics?',
    a: 'Placement figures will be published only once HR Remedy India verifies them. Unverified percentages and salary packages are not shown.',
  },
];

function TechExplorer({ spec }: { spec: Specialisation }) {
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
            <li>CV preparation focused on {spec.label} roles, with your projects presented clearly</li>
            <li>Mock interviews on the topics employers ask about</li>
            <li>Guidance on GitHub, portfolio and project presentation</li>
            <li>References to suitable openings where they exist. Placement support is not a job guarantee.</li>
          </ul>
        )}
      </div>
    </div>
  );
}

export function PlacementsClient({
  initialArea,
  programmes,
  categories,
}: {
  initialArea?: string;
  programmes: ProgrammeView[];
  categories: { slug: string; name: string }[];
}) {
  const [slug, setSlug] = useState(() => (initialArea && specBySlug(initialArea)?.slug) || SPECIALISATIONS[0].slug);
  const spec = specBySlug(slug) ?? SPECIALISATIONS[0];
  const cat = catById(spec.id);
  const catSlug = FAMILY_TO_CAT_SLUG[spec.id];
  const recProgs = catSlug ? programmes.filter((p) => p.categorySlug === catSlug).slice(0, 4) : [];
  const vids = STUDENT_VIDEOS.filter((v) => v.area === spec.id);

  return (
    <>
      <Crumbs items={[{ label: 'Placements' }]} />
      <PageHero
        eyebrow="Placements"
        title="From practical training to your first role"
        lede="HR Remedy India also runs a recruitment business, so learners get practical help preparing for work. Placement support is not a job guarantee."
      >
        <div className="row" style={{ marginTop: 20 }}>
          <Link className="btn btn-lg" href="/free-student-tools/industry-readiness">
            Check My Readiness
          </Link>
          <Link className="btn btn-lg btn-soft" href="/training">
            Explore Practical Training
          </Link>
          <a className="btn btn-lg btn-ghost" href="#pl-form">
            Talk to a Placement Counsellor
          </a>
        </div>
      </PageHero>
      <section className="section-tight" aria-label="HR Remedy India in figures">
        <div className="wrap">
          <LegacyStatistics programmeCount={programmes.length} categoryCount={categories.length} />
        </div>
      </section>
      <IndustryLogoShowcase />
      <section className="section-tight" aria-labelledby="pl-where">
        <div className="wrap">
          <h2 id="pl-where">Where our learners have worked</h2>
          <p className="muted">Organisations shown under “Our Students are working with” on HR Remedy India’s website.</p>
          <LogoStrip
            filter={(c) => c.relationships.includes('alumni-employer')}
            max={24}
            title="Organisations where learners have worked"
            to="/industry-connections?rel=alumni-employer"
          />
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="pl-corp">
        <div className="wrap">
          <h2 id="pl-corp">Corporate relationships</h2>
          <p className="muted">Organisations listed as clients of HR Remedy India’s recruitment and HR services, and what some of them said.</p>
          <LogoStrip filter={(c) => c.relationships.includes('client')} max={18} title="Listed clients" to="/industry-connections?rel=client" />
          <div className="grid g3" style={{ marginTop: 24 }}>
            {CLIENT_QUOTES.slice(0, 3).map((q) => (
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
      </section>
      <section className="section" aria-labelledby="pl-spec-h" id="specialisations">
        <div className="wrap">
          <h2 id="pl-spec-h">Placement support by specialisation</h2>
          <nav aria-label="Placement specialisations" className="spec-nav">
            <ul>
              {SPECIALISATIONS.map((s, i) => (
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
              Career opportunities, skills and preparation for {spec.label} roles.
            </p>
            <div className="spec-grid">
              <div>
                <h3>Example roles</h3>
                <ul className="tick-list">
                  {spec.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Skills employers look for</h3>
                <ul className="tick-list">
                  {spec.skills.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Typical responsibilities</h3>
                <ul className="tick-list">
                  {spec.duties.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Common interview topics</h3>
                <ul className="tick-list">
                  {spec.interview.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
            {spec.tech && <TechExplorer key={spec.slug} spec={spec} />}
            {recProgs.length > 0 && (
              <>
                <h3>Recommended practical training</h3>
                <ul className="spec-courses">
                  {recProgs.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/training/${p.categorySlug}/${p.slug}`}>{p.title}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3>Support you receive</h3>
            <p>
              CV preparation focused on {spec.label.toLowerCase()} roles, mock interviews on the topics above, guidance on presenting your practical
              projects, and references to suitable openings where they exist.
            </p>
            {vids.length > 0 && (
              <>
                <h3>Student stories from {AREA_LABEL[spec.id as 'hr' | 'cr' | 'dm']}</h3>
                <div className="grid g3">
                  {vids.slice(0, 3).map((v) => (
                    <VideoCard key={v.id} v={v} />
                  ))}
                </div>
              </>
            )}
            <h3>Organisations in related industries from our network</h3>
            <p className="xs muted">
              Selected by industry ({spec.industries.join(', ')}) from HR Remedy India’s listed clients and alumni employers. This does not mean these
              organisations hire for {spec.label} or recruit from HR Remedy India.
            </p>
            <LogoStrip
              filter={(c) => spec.industries.includes(c.industry)}
              max={12}
              title={`Organisations in ${spec.industries.join(', ')}`}
              to={`/industry-connections?q=${encodeURIComponent(spec.industries[0])}`}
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
          <h3 style={{ marginTop: 40 }}>Career opportunities across all areas</h3>
          <ul className="career-overview">
            {SPECIALISATIONS.map((s) => (
              <li key={s.slug} style={{ ['--fam' as string]: catById(s.id).color }}>
                <b>{s.label}</b>
                <span className="small">{s.roles.slice(0, 3).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="pl-prep">
        <div className="wrap">
          <h2 id="pl-prep">How we prepare you</h2>
          <ol className="pathway">
            {[
              ['Practical skills', 'Complete projects with the formats used at work.'],
              ['CV preparation', 'Present what you practised in a clear, role-focused CV.'],
              ['Interview preparation', 'Mock interviews on the topics employers ask about.'],
              ['Job references', 'Where suitable openings exist in the recruitment network.'],
              ['Follow-up', 'Guidance as you apply.'],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className="pw-n">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section" aria-labelledby="pl-stories">
        <div className="wrap">
          <h2 id="pl-stories">Student success stories</h2>
          <div className="grid g3">
            {STUDENT_VIDEOS.slice(0, 3).map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
          <h3 style={{ marginTop: 28 }}>Students featured on our testimonials page</h3>
          <StudentSuccess />
          <Link className="btn btn-ghost" href="/student-success-stories">
            All Student Success Stories
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="pl-int">
        <div className="wrap">
          <h2 id="pl-int">Interview preparation, a preview</h2>
          <p>A sample question from each area. Practise full sets in the free Mock Interview tool.</p>
          <ul className="int-demo">
            {SPECIALISATIONS.map((s) => (
              <li key={s.slug}>
                <b>{s.label}</b>
                <span>“{s.interview[0]}”: how would you explain this?</span>
              </li>
            ))}
          </ul>
          <Link className="btn" href="/free-student-tools/mock-interview">
            Start a mock interview
          </Link>
        </div>
      </section>
      <section className="section" aria-labelledby="pl-tools">
        <div className="wrap">
          <h2 id="pl-tools">Free Student Tools</h2>
          <ToolGrid />
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="pl-faq">
        <div className="wrap-narrow">
          <h2 id="pl-faq">Placement FAQs</h2>
          <Accordion items={PLACEMENT_FAQ.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
        </div>
      </section>
      <section className="section" aria-labelledby="pl-form-h" id="pl-form">
        <div className="wrap enquire-grid">
          <div>
            <h2 id="pl-form-h">Placement counselling</h2>
            <p className="lede">Tell us your background and the role you want. A counsellor will explain how placement support works for you.</p>
            <DemoNote>Demonstration form: nothing is sent.</DemoNote>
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
export function StoriesClient() {
  const name = useId();
  const [area, setArea] = useState<'all' | 'hr' | 'cr' | 'dm'>('all');
  const [kind, setKind] = useState<'all' | 'video' | 'pictured'>('all');
  const vids = STUDENT_VIDEOS.filter((v) => area === 'all' || v.area === area);
  const featured = STUDENT_VIDEOS[0];
  return (
    <>
      <Crumbs items={[{ label: 'Student Success Stories' }]} />
      <PageHero
        eyebrow="Student Success Stories"
        title="Student Success Stories"
        lede={`${STUDENT_VIDEOS.length} video stories published by HR Remedy India, and students featured on its testimonials page.`}
      />
      <section className="section-tight" aria-labelledby="st-feat">
        <div className="wrap stories-feat">
          <div>
            <span className="eyebrow">Featured story</span>
            <h2 id="st-feat">Hear it from a learner</h2>
            <p>Learners talk about their practical training and what came next, in their own words.</p>
          </div>
          <VideoCard v={featured} />
        </div>
      </section>
      <section className="section-tight" aria-labelledby="st-all">
        <div className="wrap">
          <h2 id="st-all">All stories</h2>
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
              <h3>Video stories</h3>
              <div className="grid g3">
                {vids.map((v) => (
                  <VideoCard key={v.id} v={v} />
                ))}
              </div>
            </>
          )}
          {kind !== 'video' && (
            <>
              <h3 style={{ marginTop: 32 }}>Students featured on our testimonials page</h3>
              <StudentSuccess />
            </>
          )}
          <div className="paper card-pad" style={{ marginTop: 32 }}>
            <h3 style={{ marginTop: 0 }}>Written stories</h3>
            <p className="small" style={{ margin: 0 }}>
              Written stories will be added once learners approve their wording. None have been written on their behalf. Are you a past learner?{' '}
              <Link href="/contact">Share your story with us</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Training Methodology ───────────────────────── */
export function MethodologyClient() {
  const uid = useId().replace(/:/g, '');
  const [stage, setStage] = useState(0);
  const [fam, setFam] = useState<FamilyId>('hr');
  const cat = catById(fam);
  return (
    <>
      <Crumbs items={[{ label: 'About Us', to: '/about' }, { label: 'Training Methodology' }]} />
      <PageHero
        eyebrow="Training Methodology"
        title="How practical training works"
        lede="Eight stages take you from understanding a concept to doing the work confidently. Choose a stage and a training area to see an example."
      />
      <section className="section-tight" aria-labelledby={`${uid}-h`} style={{ ['--fam' as string]: cat.color }}>
        <div className="wrap">
          <h2 id={`${uid}-h`} className="sr-only">
            The eight stages
          </h2>
          <fieldset className="chip-radios">
            <legend className="small" style={{ fontWeight: 600 }}>
              Show examples from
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
                <p style={{ margin: 0 }}>{STAGE_EXAMPLES[fam][stage]}</p>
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
          <Photo name="classroom-batch" caption />
          <div>
            <h2>Learn from industry experts</h2>
            <p>{EXPERT_COPY}</p>
            <Link className="btn" href="/industry-expert-trainers">
              Our Industry Expert Trainers
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Certifications gallery + zoom viewer ───────────────────────── */
type Doc = { id: string; type: 'award' | 'registration' | 'sample'; title: string; thumb: string; full: string; w: number; h: number; status: string; alt: string };
const DOCS: Doc[] = [
  {
    id: 'aw1',
    type: 'award',
    title: 'Awards & recognition panel (part 1)',
    thumb: '/assets/legacy/awards/award-doc-1-thumb.webp',
    full: '/assets/legacy/awards/award-doc-1.webp',
    w: 1400,
    h: 1981,
    status: 'Historical awards, 2010–2024, as published on hrremedyindia.com',
    alt: 'Awards and recognitions panel from HR Remedy India’s website, part 1, listing awards with their logos and years.',
  },
  {
    id: 'aw2',
    type: 'award',
    title: 'Awards & recognition panel (part 2)',
    thumb: '/assets/legacy/awards/award-doc-2-thumb.webp',
    full: '/assets/legacy/awards/award-doc-2.webp',
    w: 1400,
    h: 1981,
    status: 'Historical awards, as published on hrremedyindia.com',
    alt: 'Awards and recognitions panel from HR Remedy India’s website, part 2.',
  },
  ...CERTIFICATIONS.map(
    (c): Doc => ({
      id: c.id,
      type: 'registration',
      title: c.title,
      thumb: c.mark,
      full: c.mark,
      w: 400,
      h: 200,
      status: `${c.publicLabel}. ${c.missing}`,
      alt: `${c.title} mark as shown on HR Remedy India’s website`,
    }),
  ),
];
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

export function CertsClient() {
  const name = useId();
  const [type, setType] = useState<string>('all');
  const [open, setOpen] = useState<Doc | null>(null);
  const [cert, setCert] = useState(false);
  const list = useMemo(() => DOCS.filter((d) => type === 'all' || d.type === type), [type]);
  return (
    <>
      <Crumbs items={[{ label: 'About Us', to: '/about' }, { label: 'Certifications & awards' }]} />
      <PageHero
        eyebrow="Certifications & awards"
        title="Certifications, awards and recognition"
        lede="Original award documents and registration marks from HR Remedy India’s website, and the certificate learners receive. Select any item to view and zoom."
      />
      <section className="section-tight" aria-labelledby="cg-h">
        <div className="wrap">
          <h2 id="cg-h">Gallery</h2>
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
                  <span className="xs muted">{d.type === 'award' ? 'Historical award document' : 'Mark only, pending verification'}</span>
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
          <DemoNote>
            Award documents are reproduced exactly as published; none have been recreated or edited. Awards are historical and are shown with their
            year. Registration marks are shown as they appear on the website; certificate numbers and validity must be supplied before they are
            presented as current.
          </DemoNote>
        </div>
      </section>
      <section className="section band-paper" aria-labelledby="aw-h">
        <div className="wrap">
          <h2 id="aw-h">All {ACHIEVEMENTS.awards.length} awards, by year</h2>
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

function CompanyDetailPanel({ c, onClose }: { c: Company | null; onClose: () => void }) {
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
          <h3 className="small" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>
            Evidence
          </h3>
          <ul className="small">
            {c.evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          {c.notes.length > 0 && (
            <ul className="xs muted">
              {c.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <p className="xs muted">
            The type of service and whether the relationship is current are not stated on the original site. Management confirmation is pending.
          </p>
          <a className="small" href={c.originalUrl} target="_blank" rel="noopener noreferrer">
            Original logo file
            <ExternalLink size={12} aria-hidden />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>
      )}
    </Modal>
  );
}

export function IndustryClient({ initialQ = '', initialRel = 'all' }: { initialQ?: string; initialRel?: string }) {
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
    return COMPANIES.filter(
      (c) =>
        (!t || c.name.toLowerCase().includes(t) || c.industry.toLowerCase().includes(t)) &&
        (!ind || c.industry === ind) &&
        (rel === 'all' || c.relationships.includes(rel as Company['relationships'][number])),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, ind, rel]);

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
        eyebrow="Our industry connections"
        title="A legacy built across industries"
        lede={`${COUNTS.all} organisations from HR Remedy India’s own website: ${COUNTS.clients} listed as clients, and ${COUNTS.alumni} named as places where learners have worked. Some organisations are on both lists.`}
      />
      <section className="section-tight">
        <div className="wrap">
          <div className="cd-filters">
            <div role="search" className="cd-search">
              <label htmlFor="cd-q" className="small" style={{ fontWeight: 600 }}>
                Search by company name
              </label>
              <div style={{ position: 'relative', marginTop: 6 }}>
                <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-500)' }} aria-hidden />
                <input
                  ref={qRef}
                  id="cd-q"
                  type="search"
                  className="input"
                  style={{ paddingLeft: 42 }}
                  placeholder="e.g. Infosys, bank, pharma"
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
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {industryLabel(i)} ({COMPANIES.filter((c) => c.industry === i).length})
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
            <h2 style={{ fontSize: '1.3rem' }}>How these relationships are described</h2>
            <ul className="small">
              <li>
                <b>Listed client</b>: shown under “We are serving our clients from 19+ years” on HR Remedy India’s website. The site does not say
                which service each client used, or whether the relationship is current.
              </li>
              <li>
                <b>Learners worked here</b>: shown under “Our Students are working with” on the original Home page. It does not mean the company
                recruits from any particular practical training programme.
              </li>
              <li>Company names and logos belong to their owners. Showing them does not imply endorsement, partnership or guaranteed employment.</li>
              <li>Some logos are from older brand identities and are kept as they appeared on the original site.</li>
            </ul>
            <Link href="/placements" className="btn btn-ghost btn-sm">
              How placement assistance works
            </Link>
          </div>
        </div>
      </section>
      <CompanyDetailPanel c={open} onClose={() => setOpen(null)} />
    </>
  );
}

/* ───────────────────────── Contact Page ───────────────────────── */
export function ContactClient({
  programmes,
  categories,
}: {
  programmes: ProgrammeView[];
  categories: { slug: string; name: string }[];
}) {
  const [wa, setWa] = useState(false);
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
      <PageHero eyebrow="Contact us" title="Talk to the training desk" lede="Call, email, visit our office or send an enquiry." />
      <section className="section-tight">
        <div className="wrap contact-grid">
          <div className="stack">
            <div className="card card-pad contact-card">
              <Phone size={20} aria-hidden />
              <div>
                <h2>Phone</h2>
                <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
              </div>
              <button type="button" className="icon-btn" onClick={() => copy(COMPANY.phone)} aria-label="Copy phone number">
                <Copy size={16} />
              </button>
            </div>
            <div className="card card-pad contact-card">
              <Mail size={20} aria-hidden />
              <div>
                <h2>Email</h2>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </div>
              <button type="button" className="icon-btn" onClick={() => copy(COMPANY.email)} aria-label="Copy email address">
                <Copy size={16} />
              </button>
            </div>
            <div className="card card-pad contact-card">
              <MapPin size={20} aria-hidden />
              <div>
                <h2>Location</h2>
                <p style={{ margin: 0 }}>{COMPANY.address}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.mapQuery)}`}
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
            <div className="card card-pad contact-card">
              <Clock size={20} aria-hidden />
              <div>
                <h2>Hours</h2>
                <p style={{ margin: 0 }}>
                  Monday to Saturday <Verify>Confirm hours</Verify>
                </p>
              </div>
            </div>
            <button type="button" className="btn btn-soft" onClick={() => setWa(true)}>
              <MessageCircle size={18} />
              WhatsApp message preview
            </button>
          </div>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.4rem' }}>Send an enquiry</h2>
            <EnquiryForm source="Contact page" programmes={programmes} categories={categories} />
          </div>
        </div>
      </section>
      <section className="section band-paper">
        <div className="wrap">
          <h2>Our office</h2>
          <div className="map-card">
            <MapPin size={28} aria-hidden />
            <p>
              <b>3rd Floor, Unity Commercial</b>
              <br />
              Main Road, Baner, Pune 411045
            </p>
            <p className="xs muted">An interactive map is not embedded in the preview to avoid loading third-party trackers. The link above opens Google Maps.</p>
          </div>
        </div>
      </section>
      <Modal open={wa} onClose={() => setWa(false)} title="WhatsApp message preview" eyebrow="Simulation">
        <div className="wa-bubble">
          <p>Hello HR Remedy India, I would like to know about your training programmes and the next batch. Please call me back.</p>
          <span className="xs">Preview · not sent</span>
        </div>
        <DemoNote>In the live website this button would open WhatsApp with the message above. Nothing is sent from the prototype.</DemoNote>
        <button
          type="button"
          className="btn btn-soft"
          onClick={() => copy('Hello HR Remedy India, I would like to know about your training programmes and the next batch. Please call me back.')}
        >
          Copy message
        </button>
      </Modal>
    </>
  );
}
