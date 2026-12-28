'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { ArrowRight, BadgeCheck, Layers, Users } from 'lucide-react';
import { useSharedCopy } from '@/components/cms/SiteContent';
import { useFamily } from '@/components/cms/useFamily';
import { skillId } from '@/lib/proto/placements';
import { DIRECTOR_COPY, EXPERTS_COPY, FOUNDER_COPY } from '@/lib/proto/shared-copy';
import { photo as photoPath } from '@/lib/site';
import { SkillPill } from '@/components/ui/SkillPill';
import { categoryHref } from '@/lib/proto/routes';
import { CATEGORIES, catById } from '@/lib/proto/site';
import type { FamilyId } from '@/lib/proto/types';
import { useMedia } from './Bridge';
import { ToolLogos } from './ToolLogos';
import { Tabs } from './ui';

const ORDER: FamilyId[] = ['hr', 'dm', 'fin', 'scm', 'mkt', 'ops', 'hcm', 'ib', 'cr', 'pharma', 'it', 'ai', 'cloud', 'ds', 'ent'];
const FAMS = ORDER.map((id) => CATEGORIES.find((c) => c.id === id)!).filter(Boolean);

export function ExpertHighlights({ fam }: { fam: FamilyId }) {
  const c = useSharedCopy('experts', EXPERTS_COPY);
  const { experience } = useFamily(fam);
  // A range is shown only once management has confirmed it (the field is empty until then).
  const exp = experience ? { big: `${experience} Years`, small: 'Relevant industry experience' } : { big: 'Experienced', small: 'Industry professionals' };
  return (
    <ul className="xh" role="list">
      <li>
        <Users size={20} aria-hidden />
        <b>{c.countTitle}</b>
        <span>{c.countText}</span>
      </li>
      <li>
        <BadgeCheck size={20} aria-hidden />
        <b>{exp.big}</b>
        <span>{exp.small}</span>
      </li>
      <li>
        <Layers size={20} aria-hidden />
        <b>{c.modulesTitle}</b>
        <span>{c.modulesText}</span>
      </li>
    </ul>
  );
}

export function ExpertModel({ headingLevel = 2, initial = 'hr', compact, slug }: { headingLevel?: 2 | 3; initial?: FamilyId; compact?: boolean; slug?: string }) {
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
  const c = useSharedCopy('experts', EXPERTS_COPY);
  const prof = useFamily(fam);
  const mods = prof.modules;
  const m = mods[Math.min(mod, mods.length - 1)];
  const acts = prof.stages;

  const panel = (
    <div className="xp-panel" key={fam}>
      <p className="xp-kicker">{prof.label || cat.short}</p>
      <H3 className="xp-title">{prof.heading}</H3>
      <p className="xp-body">{prof.body}</p>
      <div className="xp-cols">
        <div>
          <H4>Professional responsibilities</H4>
          <ul className="tick-list">
            {prof.duties.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <H4>Practical skills</H4>
          <ul className="chip-list" role="list">
            {prof.skills.slice(0, 10).map((k) => (
              <SkillPill key={skillId(k)}>{k}</SkillPill>
            ))}
          </ul>
        </div>
        <div>
          <H4>Practical learning activities</H4>
          <ul className="tick-list">
            {[acts[2], acts[3], acts[4]].filter(Boolean).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
      {!compact && (
        <div className="xm">
          <H4 className="xm-h">{c.modulesHeading}</H4>
          <p className="small muted xm-lede">{c.modulesBody}</p>
          <div className="xm-grid">
            <Tabs
              label={`Specialised training modules in ${prof.label || cat.short}`}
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
                {m.apply ? (
                  <div>
                    <dt>Professional expertise</dt>
                    <dd>{m.apply}</dd>
                  </div>
                ) : null}
                {m.learn ? (
                  <div>
                    <dt>What students practise</dt>
                    <dd>{m.learn}</dd>
                  </div>
                ) : null}
                {m.skills.length ? (
                  <div>
                    <dt>Practical skills</dt>
                    <dd>
                      <ul className="chip-list" role="list">
                        {m.skills.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ) : null}
                {m.activities.length ? (
                  <div>
                    <dt>Practical activities</dt>
                    <dd>
                      <ul className="tick-list">
                        {m.activities.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ) : null}
                {m.tools ? (
                  <div>
                    <dt>Tools used</dt>
                    <dd>{m.tools}</dd>
                  </div>
                ) : null}
                {m.career ? (
                  <div>
                    <dt>Career relevance</dt>
                    <dd>{m.career}</dd>
                  </div>
                ) : null}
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
      <ToolLogos key={fam} fam={fam} slug={slug} headingLevel={(headingLevel + 2) as 4} />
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
            <span className="eyebrow">{c.eyebrow}</span>
            <H id={`${uid}-h`}>{c.heading}</H>
          </div>
          <p>{c.body}</p>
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
          {c.note}
        </p>
      </div>
    </section>
  );
}

/** A library image URL, or a named site photo. */
const src = (v: string) => (/^[a-z0-9-]+$/.test(v) ? photoPath(v) : v);

export function Leadership({ headingLevel = 2, short }: { headingLevel?: 2 | 3; short?: boolean }) {
  const F = useSharedCopy('founder', FOUNDER_COPY);
  const uid = useId().replace(/:/g, '');
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className={short ? 'lead1 short' : 'section lead1'} aria-labelledby={`${uid}-h`}>
      <div className={short ? 'lead1-in' : 'wrap lead1-in'}>
        <figure className="lead1-ph">
          <img src={src(F.photo.src || FOUNDER_COPY.photo.src)} alt={F.photo.decorative ? '' : F.photo.alt || `${F.name}, ${F.role}, HR Remedy India`} style={{ objectPosition: `${F.photo.focalX}% ${F.photo.focalY}%` }} width={480} height={600} loading="lazy" decoding="async" />
        </figure>
        <div className="lead1-copy">
          <span className="eyebrow">{F.eyebrow}</span>
          <H id={`${uid}-h`} className="lead1-h">{F.heading}</H>
          <H3 className="lead1-name">
            {F.knownAs ? (
              <>
                {F.knownAs} <span>· {F.name}</span>
              </>
            ) : (
              F.name
            )}
          </H3>
          <p className="lead1-role">{F.role}, HR Remedy India</p>
          <p>{F.summary}</p>
          {!short && (
            <>
              {F.growth && <p>{F.growth}</p>}
              {F.vision && (
                <blockquote className="lead1-vision">
                  <span className="xs">{F.visionLabel}</span>
                  {F.vision}
                </blockquote>
              )}
              {F.note && <p className="xs muted">{F.note}</p>}
            </>
          )}
          <Link className="btn btn-ghost btn-sm" href={short ? '/leadership' : '/about'}>
            {short ? F.shortButton : F.button}
            <ArrowRight size={16} className="arr" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function TrainingDirector({ headingLevel = 2, short }: { headingLevel?: 2 | 3; short?: boolean }) {
  const D = useSharedCopy('director', DIRECTOR_COPY);
  const uid = useId().replace(/:/g, '');
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className={short ? 'lead2 short' : 'section lead2'} aria-labelledby={`${uid}-h`}>
      <div className={short ? 'lead2-in' : 'wrap lead2-in'}>
        <div className="lead2-copy">
          <span className="eyebrow">{D.eyebrow}</span>
          <H id={`${uid}-h`}>{D.heading}</H>
          <H3 className="lead1-name">{D.name}</H3>
          <p className="lead1-role">{D.role}</p>
          <p>{D.intro}</p>
          <ul className="chip-list" role="list">
            {D.areas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          {D.note && <p className="xs muted">{D.note}</p>}
        </div>
        {D.photo.src ? (
          <figure className="lead1-ph">
            <img src={src(D.photo.src)} alt={D.photo.decorative ? '' : D.photo.alt || `${D.name}, ${D.role}`} width={480} height={600} loading="lazy" decoding="async" style={{ objectPosition: `${D.photo.focalX}% ${D.photo.focalY}%` }} />
          </figure>
        ) : (
          <div className="lead2-ph" aria-hidden="true">
            <span>{D.initial}</span>
            {D.photoNote && <small>{D.photoNote}</small>}
          </div>
        )}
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
