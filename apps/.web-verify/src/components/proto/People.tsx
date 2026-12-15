'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { ArrowRight, BadgeCheck, Layers, Users } from 'lucide-react';
import { EXPERTISE, skillsOf } from '@/lib/proto/expertise';
import { HISTORY } from '@/lib/proto/legacy-content';
import { STAGE_EXAMPLES } from '@/lib/proto/methodology';
import { SPECIALISATIONS, skillItems } from '@/lib/proto/placements';
import { SkillPill } from '@/components/ui/SkillPill';
import { categoryHref } from '@/lib/proto/routes';
import { CATEGORIES, catById } from '@/lib/proto/site';
import { EXPERT_INTRO, TRAINER_PROFILE, experienceLabel } from '@/lib/proto/trainers';
import type { FamilyId } from '@/lib/proto/types';
import { useMedia } from './Bridge';
import { ToolLogos } from './ToolLogos';
import { Tabs } from './ui';

export const EXPERT_COPY = EXPERT_INTRO.body;

const ORDER: FamilyId[] = ['hr', 'dm', 'fin', 'scm', 'mkt', 'ops', 'hcm', 'ib', 'cr', 'pharma', 'it', 'ai', 'cloud', 'ds', 'ent'];
const FAMS = ORDER.map((id) => CATEGORIES.find((c) => c.id === id)!).filter(Boolean);

export function ExpertHighlights({ fam }: { fam: FamilyId }) {
  const exp = experienceLabel(fam);
  return (
    <ul className="xh" role="list">
      <li>
        <Users size={20} aria-hidden />
        <b>10 Industry Experts</b>
        <span>Per practical training programme</span>
      </li>
      <li>
        <BadgeCheck size={20} aria-hidden />
        <b>{exp.big}</b>
        <span>{exp.small}</span>
      </li>
      <li>
        <Layers size={20} aria-hidden />
        <b>Specialised Module Experts</b>
        <span>Dedicated expertise across practical skills</span>
      </li>
    </ul>
  );
}

export function ExpertModel({ headingLevel = 2, initial = 'hr', compact }: { headingLevel?: 2 | 3; initial?: FamilyId; compact?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const [fam, setFam] = useState<FamilyId>(initial);
  const [mod, setMod] = useState(0);
  const narrow = useMedia('(max-width: 899px)');
  const selectFam = (next: FamilyId) => {
    setFam(next);
    setMod(0);
  };

  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  const H4 = (headingLevel === 2 ? 'h4' : 'h5') as 'h4' | 'h5';
  const cat = catById(fam);
  const prof = TRAINER_PROFILE[fam];
  const mods = EXPERTISE[fam];
  const spec = SPECIALISATIONS.find((s) => s.id === fam);
  const m = mods[Math.min(mod, mods.length - 1)];
  const acts = STAGE_EXAMPLES[fam];

  const panel = (
    <div className="xp-panel" key={fam}>
      <p className="xp-kicker">{spec?.label ?? cat.short}</p>
      <H3 className="xp-title">{prof.heading}</H3>
      <p className="xp-body">{prof.body}</p>
      <div className="xp-cols">
        <div>
          <H4>Professional responsibilities</H4>
          <ul className="tick-list">
            {(spec?.duties ?? []).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <H4>Practical skills</H4>
          <ul className="chip-list">
            {skillItems(spec, 10).map((k) => (
              <SkillPill key={k.id} variant={k.featured ? 'featured' : 'default'}>
                {k.label}
              </SkillPill>
            ))}
          </ul>
        </div>
        <div>
          <H4>Practical learning activities</H4>
          <ul className="tick-list">
            {[acts[2], acts[3], acts[4]].map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
      {!compact && (
        <div className="xm">
          <H4 className="xm-h">{EXPERT_INTRO.modulesHeading}</H4>
          <p className="small muted xm-lede">{EXPERT_INTRO.modulesBody}</p>
          <div className="xm-grid">
            <Tabs
              label={`Specialised training modules in ${spec?.label ?? cat.short}`}
              idPrefix={`${uid}-m-`}
              orientation="vertical"
              className="xm-list"
              value={String(mod)}
              onChange={(v) => setMod(Number(v))}
              tabs={mods.map((e, k) => ({
                id: String(k),
                label: (
                  <>
                    <span className="xm-n" aria-hidden>
                      {String(k + 1).padStart(2, '0')}
                    </span>
                    {e.t}
                    {fam === 'hr' || fam === 'it' || fam === 'ai' || fam === 'cloud' ? ' Specialist' : ''}
                  </>
                ),
              }))}
            />
            <div id={`${uid}-m-panel-${mod}`} role="tabpanel" aria-labelledby={`${uid}-m-tab-${mod}`} tabIndex={0} className="xm-detail">
              <p className="xs muted" style={{ margin: 0 }}>
                Specialised training module {mod + 1} of {mods.length}
              </p>
              <p className="xm-dt">{m.t}</p>
              <dl className="xm-dl">
                <div>
                  <dt>Professional expertise</dt>
                  <dd>{m.apply}</dd>
                </div>
                <div>
                  <dt>What students practise</dt>
                  <dd>{m.learn}</dd>
                </div>
                <div>
                  <dt>Practical skills</dt>
                  <dd>
                    <ul className="chip-list">
                      {skillsOf(m).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>Practical activities</dt>
                  <dd>
                    <ul className="tick-list">
                      {(m.activities ?? [m.activity]).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>Tools used</dt>
                  <dd>{m.tools}</dd>
                </div>
                <div>
                  <dt>Career relevance</dt>
                  <dd>{m.career}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
      {compact && (
        <p className="small">
          <b>Specialised training modules:</b> {mods.map((e) => e.t).join(' · ')}
        </p>
      )}
      <ToolLogos key={fam} fam={fam} headingLevel={(headingLevel + 2) as 4} />
      <div className="row xp-actions">
        <Link className="btn" href={`/counselling?area=${fam}`}>
          Enquire about {cat.short} training
          <ArrowRight size={16} className="arr" aria-hidden />
        </Link>
        {compact ? (
          <Link className="btn btn-ghost" href={`/industry-expert-trainers?area=${fam}`}>
            See all specialist modules
          </Link>
        ) : (
          <Link className="btn btn-ghost" href={categoryHref(cat.id)}>
            Explore {cat.short} training
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <section className="section experts" aria-labelledby={`${uid}-h`} style={{ ['--fam' as string]: cat.color }}>
      <div className="wrap">
        <div className="experts-head">
          <div>
            <span className="eyebrow">Our Industry Expert Trainers</span>
            <H id={`${uid}-h`}>{EXPERT_INTRO.heading}</H>
          </div>
          <p>{EXPERT_INTRO.body}</p>
        </div>
        <ExpertHighlights fam={fam} />
        {narrow ? (
          <div className="xp-mobile">
            <label htmlFor={`${uid}-sel`} className="small" style={{ fontWeight: 600 }}>
              Choose a training area
            </label>
            <select id={`${uid}-sel`} className="input" value={fam} onChange={(e) => selectFam(e.target.value as FamilyId)}>
              {FAMS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.short}
                </option>
              ))}
            </select>
            <div className="xp-card">{panel}</div>
          </div>
        ) : (
          <div className="xp-grid">
            <Tabs
              label="Training areas"
              idPrefix={`${uid}-`}
              orientation="vertical"
              className="xp-tabs"
              value={fam}
              onChange={(v) => selectFam(v as FamilyId)}
              tabs={FAMS.map((c) => ({
                id: c.id,
                label: (
                  <>
                    <span className="xp-dot" style={{ background: c.color }} aria-hidden />
                    {c.short}
                  </>
                ),
              }))}
            />
            <div className="xp-card" role="tabpanel" id={`${uid}-panel-${fam}`} aria-labelledby={`${uid}-tab-${fam}`} tabIndex={0}>
              {panel}
            </div>
          </div>
        )}
        <p className="xs muted" style={{ marginTop: 16 }}>
          Expertise areas describe the kind of professionals who support each programme. Individual trainer names, photographs and personal credentials
          are not published. Experience ranges are shown only where management has confirmed them.
        </p>
      </div>
    </section>
  );
}

const F = HISTORY.founder;

export function Leadership({ headingLevel = 2, short }: { headingLevel?: 2 | 3; short?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className={short ? 'lead1 short' : 'section lead1'} aria-labelledby={`${uid}-h`}>
      <div className={short ? 'lead1-in' : 'wrap lead1-in'}>
        <figure className="lead1-ph">
          <img src={F.photo} alt={`${F.name}, ${F.role}, HR Remedy India`} width={480} height={600} loading="lazy" decoding="async" />
        </figure>
        <div className="lead1-copy">
          <span className="eyebrow">Leadership</span>
          <H id={`${uid}-h`} className="lead1-h">Leadership behind HR Remedy India</H>
          <H3 className="lead1-name">
            Sachin Sir <span>· {F.name}</span>
          </H3>
          <p className="lead1-role">{F.role}, HR Remedy India</p>
          <p>{F.summary}</p>
          {!short && (
            <>
              <p>
                Under his leadership, HR Remedy India has grown since 2007 from an HR consulting and recruitment firm in Pune into a company that also
                trains students and professionals in the practical work it does every day.
              </p>
              <blockquote className="lead1-vision">
                <span className="xs">Company vision, as condensed from the original About page</span>To emerge as a global leader in HR consulting,
                training and outsourcing, renowned for innovation and excellence.
              </blockquote>
              <p className="xs muted">{F.note} An approved personal leadership message has not been supplied, so none is shown.</p>
            </>
          )}
          <Link className="btn btn-ghost btn-sm" href={short ? '/leadership' : '/about'}>
            {short ? 'About our leadership' : 'Read our story'}
            <ArrowRight size={16} className="arr" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

const TD_AREAS = [
  'Training strategy',
  'Practical training development',
  'Training quality',
  'Industry expert coordination',
  'Student development',
  'Career readiness',
  'Learning methodology',
];

export function TrainingDirector({ headingLevel = 2, short }: { headingLevel?: 2 | 3; short?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className={short ? 'lead2 short' : 'section lead2'} aria-labelledby={`${uid}-h`}>
      <div className={short ? 'lead2-in' : 'wrap lead2-in'}>
        <div className="lead2-copy">
          <span className="eyebrow">Director of Training Business</span>
          <H id={`${uid}-h`}>Leading practical training at HR Remedy India Education</H>
          <H3 className="lead1-name">Shalini Ma’am</H3>
          <p className="lead1-role">Director of Training Business</p>
          <p>Responsible for the training business of HR Remedy India Education, with a focus on:</p>
          <ul className="chip-list">
            {TD_AREAS.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="xs muted">Full name, approved photograph and the exact scope of responsibilities are awaiting management confirmation.</p>
        </div>
        <div className="lead2-ph" aria-hidden="true">
          <span>S</span>
          <small>Photograph to be supplied</small>
        </div>
      </div>
    </section>
  );
}

export function Directors({ headingLevel = 2, short }: { headingLevel?: 2 | 3; short?: boolean }) {
  return (
    <>
      <Leadership headingLevel={headingLevel} short={short} />
      {!short && <TrainingDirector headingLevel={headingLevel} />}
    </>
  );
}
