'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { READINESS_SKILLS, scoreReadiness } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { buttonClass } from '../ui/Button';

const SCALE = ['Not yet', 'A little', 'Somewhat', 'Mostly', 'Confidently'];

export function ReadinessAssessment() {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ReturnType<typeof scoreReadiness> | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const groups = [...new Set(READINESS_SKILLS.map((s) => s.group))];
  const answered = Object.keys(ratings).length;

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setResult(scoreReadiness(ratings));
          requestAnimationFrame(() => resultRef.current?.focus());
          track('tool_complete', { tool: 'industry_readiness' });
        }}
        className="space-y-8"
      >
        {groups.map((g) => (
          <section key={g} aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="text-2xl">
              {g}
            </h2>
            <div className="mt-4 space-y-4">
              {READINESS_SKILLS.filter((s) => s.group === g).map((s) => (
                <fieldset key={s.id} className="rounded-xl border border-line bg-white p-4">
                  <legend className="px-1 font-medium text-ink">{s.label}</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SCALE.map((label, i) => (
                      <label key={label} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 ${ratings[s.id] === i + 1 ? 'border-brand-700 bg-brand-700 text-white' : 'border-[#7c847e] hover:border-brand-700'}`}>
                        <input type="radio" name={s.id} className="sr-only" checked={ratings[s.id] === i + 1} onChange={() => setRatings({ ...ratings, [s.id]: i + 1 })} />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </section>
        ))}
        <p className="text-sm text-ink-muted">
          {answered} of {READINESS_SKILLS.length} answered. Unanswered items count as “Not yet”.
        </p>
        <button type="submit" className={buttonClass('primary', 'lg')}>
          See my readiness
        </button>
      </form>
      <div className="mt-10">
        {result && (
          <div className="card p-6">
            <h2 ref={resultRef} tabIndex={-1} className="text-3xl">
              {result.band}: {result.overall}%
            </h2>
            <ul className="mt-5 space-y-3">
              {result.byGroup.map((g) => (
                <li key={g.group}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{g.group}</span>
                    <span>{g.percent}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-tint">
                    <div className="h-2 rounded-full bg-brand-700" style={{ width: `${g.percent}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-ink-soft">
              Focus first on: <strong>{result.focus.join(' and ')}</strong>. Practical training builds field knowledge and real tasks you can discuss in interviews.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/training" className={buttonClass('primary')}>
                Explore practical training
              </Link>
              <Link href="/counselling" className={buttonClass('secondary')}>
                Talk to a counsellor
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
