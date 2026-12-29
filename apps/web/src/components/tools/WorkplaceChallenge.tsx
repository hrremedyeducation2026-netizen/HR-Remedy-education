'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useState } from 'react';
import { FAMILY_LABELS, WORKPLACE_CHALLENGES } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { IconCheck, IconInfo } from '../ui/icons';

export function WorkplaceChallenge() {
  const [picked, setPicked] = useState<Record<string, number>>({});
  return (
    <ol className="space-y-8">
      {WORKPLACE_CHALLENGES.map((c) => {
        const choice = picked[c.id];
        const opt = choice !== undefined ? c.options[choice] : undefined;
        return (
          <li key={c.id} className="card p-6">
            <p className="eyebrow">{FAMILY_LABELS[c.family]}</p>
            <h2 className="mt-2 text-2xl">{c.title}</h2>
            <p className="mt-3 text-ink-soft">{c.scenario}</p>
            <fieldset className="mt-5">
              <legend className="sr-only">Choose your answer for {c.title}</legend>
              <div className="space-y-2">
                {c.options.map((o, i) => (
                  <label key={o.label} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${choice === i ? (o.correct ? 'border-brand-700 bg-brand-50' : 'border-accent bg-orange-50') : 'border-[#7c847e]/50 bg-white hover:border-brand-700'}`}>
                    <input
                      type="radio"
                      name={c.id}
                      className="mt-0.5 size-5 accent-brand-700"
                      checked={choice === i}
                      onChange={() => {
                        setPicked({ ...picked, [c.id]: i });
                        track('tool_complete', { tool: 'workplace_challenge', challenge: c.id, correct: o.correct });
                      }}
                    />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div role="status" aria-live="polite">
              {opt && (
                <p className={`mt-4 flex gap-2 rounded-xl p-4 ${opt.correct ? 'bg-brand-50 text-brand-900' : 'bg-orange-50 text-ink'}`}>
                  {opt.correct ? <IconCheck className="mt-0.5 shrink-0 text-brand-700" /> : <IconInfo className="mt-0.5 shrink-0 text-accent" />}
                  <span>
                    <strong>{opt.correct ? 'Good call. ' : 'Not quite. '}</strong>
                    {opt.why}
                  </span>
                </p>
              )}
            </div>
            {opt && (
              <Link href={publicPath(`/training/${c.family}`)} className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">
                Practise tasks like this in {FAMILY_LABELS[c.family]} training
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
