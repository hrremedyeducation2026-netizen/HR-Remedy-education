'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { CAREER_QUESTIONS, FAMILY_LABELS, scoreCareerPath } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { buttonClass } from '../ui/Button';

export function CareerPathFinder() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const q = CAREER_QUESTIONS[step];
  const focusHeading = () => requestAnimationFrame(() => headingRef.current?.focus());

  if (done) {
    const results = scoreCareerPath(answers).slice(0, 3);
    return (
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
          Your best-fit training areas
        </h2>
        <p className="mt-2 text-ink-soft">Based on your answers. This is a self-reflection aid, not a psychometric test — a counsellor can help you go further.</p>
        <ol className="mt-6 space-y-4">
          {results.map((r, i) => (
            <li key={r.family} className="card p-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xl">
                  {i + 1}. {FAMILY_LABELS[r.family]}
                </h3>
                <span className="font-semibold text-brand-700">{r.percent}% match</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-tint" role="presentation">
                <div className="h-2 rounded-full bg-brand-700" style={{ width: `${r.percent}%` }} />
              </div>
              {r.reasons.length > 0 && <p className="mt-3 text-sm text-ink-soft">Because: {r.reasons.slice(0, 3).join('; ')}</p>}
              <Link href={publicPath(`/training/${r.family}`)} className="mt-3 inline-block text-sm font-semibold text-brand-700 underline">
                Explore {FAMILY_LABELS[r.family]} training
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/counselling" className={buttonClass('primary')}>
            Discuss my results with a counsellor
          </Link>
          <button
            type="button"
            className={buttonClass('secondary')}
            onClick={() => {
              setAnswers({});
              setStep(0);
              setDone(false);
              focusHeading();
            }}
          >
            Start again
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (answers[q.id] === undefined) {
          (e.currentTarget.querySelector('input[type=radio]') as HTMLInputElement | null)?.focus();
          return;
        }
        if (step < CAREER_QUESTIONS.length - 1) setStep(step + 1);
        else {
          setDone(true);
          track('tool_complete', { tool: 'career_path_finder' });
        }
        focusHeading();
      }}
    >
      <p className="text-sm font-semibold text-ink-muted">
        Question {step + 1} of {CAREER_QUESTIONS.length}
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-tint" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={CAREER_QUESTIONS.length} aria-valuenow={step + 1}>
        <div className="h-1.5 rounded-full bg-brand-700 transition-all" style={{ width: `${((step + 1) / CAREER_QUESTIONS.length) * 100}%` }} />
      </div>
      <fieldset className="mt-6">
        <legend>
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none">
            {q.text}
          </h2>
        </legend>
        <div className="mt-5 space-y-3">
          {q.options.map((o, i) => (
            <label key={o.label} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${answers[q.id] === i ? 'border-brand-700 bg-brand-50' : 'border-[#7c847e] bg-white hover:border-brand-700'}`}>
              <input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} className="size-5 accent-brand-700" />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <button type="button" className={buttonClass('secondary')} onClick={() => (setStep(step - 1), focusHeading())}>
            Back
          </button>
        )}
        <button type="submit" className={buttonClass('primary')} aria-disabled={answers[q.id] === undefined} aria-describedby={answers[q.id] === undefined ? 'cpf-hint' : undefined}>
          {step < CAREER_QUESTIONS.length - 1 ? 'Next question' : 'See my results'}
        </button>
      </div>
      {answers[q.id] === undefined && <p id="cpf-hint" className="mt-3 text-sm text-ink-muted">Choose an answer to continue.</p>}
    </form>
  );
}
