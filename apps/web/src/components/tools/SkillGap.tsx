'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { analyseSkillGap, buildRoadmap, ROLE_SKILLS } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { buttonClass } from '../ui/Button';

/** Shared UI for the Skill Gap Analyser and the Career Roadmap Generator. */
export function SkillGap({ mode }: { mode: 'gap' | 'roadmap' }) {
  const id = useId();
  const roles = Object.keys(ROLE_SKILLS);
  const [role, setRole] = useState(roles[0]);
  const [have, setHave] = useState<string[]>([]);
  const [hours, setHours] = useState(10);
  const [shown, setShown] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const skills = ROLE_SKILLS[role]?.skills ?? [];
  const gap = analyseSkillGap(role, have);
  const roadmap = buildRoadmap(role, have, hours);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShown(true);
          requestAnimationFrame(() => resultRef.current?.focus());
          track('tool_complete', { tool: mode === 'gap' ? 'skill_gap' : 'career_roadmap', role });
        }}
        className="space-y-6"
      >
        <div>
          <label htmlFor={`${id}-role`} className="label">
            Target role
          </label>
          <select
            id={`${id}-role`}
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setHave([]);
              setShown(false);
            }}
            className="field"
          >
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="label">Skills you already have</legend>
          <div className="space-y-2">
            {skills.map((s) => (
              <label key={s.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-white p-3">
                <input type="checkbox" className="mt-0.5 size-5 accent-brand-700" checked={have.includes(s.id)} onChange={(e) => setHave(e.target.checked ? [...have, s.id] : have.filter((x) => x !== s.id))} />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {mode === 'roadmap' && (
          <div>
            <label htmlFor={`${id}-hours`} className="label">
              Hours per week you can study: {hours}
            </label>
            <input id={`${id}-hours`} type="range" min={3} max={30} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-brand-700" />
          </div>
        )}
        <button type="submit" className={buttonClass('primary', 'lg')}>
          {mode === 'gap' ? 'Analyse my skill gap' : 'Build my roadmap'}
        </button>
      </form>
      <div>
        {shown && mode === 'gap' && (
          <div className="card p-6">
            <h2 ref={resultRef} tabIndex={-1} className="text-3xl">You cover {gap.coverage}% of the core skills</h2>
            {gap.gaps.length ? (
              <>
                <p className="mt-3 text-ink-soft">Priority gaps, most important first:</p>
                <ol className="mt-3 list-decimal space-y-2 pl-6">
                  {gap.gaps.map((g) => (
                    <li key={g.id}>
                      {g.label}
                      {g.programme && (
                        <>
                          {' '}
                          —{' '}
                          <Link href={publicPath(`/training/${g.programme}`)} className="text-brand-700 underline">
                            related training
                          </Link>
                        </>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="mt-3 text-ink-soft">You have every core skill listed. Focus on a portfolio project and interview practice.</p>
            )}
          </div>
        )}
        {shown && mode === 'roadmap' && (
          <div className="card p-6">
            <h2 ref={resultRef} tabIndex={-1} className="text-3xl">About {roadmap.totalWeeks} weeks to job-ready</h2>
            <p className="mt-1 text-sm text-ink-muted">An estimate at {hours} hours a week. Actual pace varies.</p>
            <ol className="mt-5 space-y-3 border-l-2 border-brand-100 pl-5">
              {roadmap.steps.map((s) => (
                <li key={s.skill}>
                  <p className="text-sm font-semibold text-brand-700">
                    Week {s.from}
                    {s.to > s.from ? `–${s.to}` : ''}
                  </p>
                  <p>{s.skill}</p>
                  {s.programme && (
                    <Link href={publicPath(`/training/${s.programme}`)} className="text-sm text-brand-700 underline">
                      Related practical training
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
        {shown && (
          <Link href="/counselling" className={buttonClass('secondary', 'md', 'mt-6')}>
            Get a personalised plan from a counsellor
          </Link>
        )}
      </div>
    </div>
  );
}
