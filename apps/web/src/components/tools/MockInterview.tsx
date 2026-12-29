'use client';

import { useEffect, useId, useState } from 'react';
import { INTERVIEW_BANKS } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { buttonClass } from '../ui/Button';

export function MockInterview() {
  const id = useId();
  const roles = Object.keys(INTERVIEW_BANKS);
  const [role, setRole] = useState(roles[0]);
  const [i, setI] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const bank = INTERVIEW_BANKS[role] ?? [];
  const q = bank[i];

  // Announce only start, stop and the 60 s / 90 s marks — never every second.
  const spoken = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} minute${s >= 120 ? 's' : ''} ${s % 60} seconds` : `${s} seconds`);
  const timerNote = running ? (seconds === 60 ? 'One minute.' : seconds === 90 ? '90 seconds — time to wrap up.' : seconds < 2 ? 'Timer started.' : '') : seconds ? `Timer stopped at ${spoken(seconds)}.` : '';

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const next = () => {
    setRunning(false);
    setSeconds(0);
    setShowTip(false);
    if (i < bank.length - 1) setI(i + 1);
    else {
      setI(0);
      track('tool_complete', { tool: 'mock_interview', role });
    }
  };

  return (
    <div className="max-w-2xl">
      <label htmlFor={`${id}-role`} className="label">
        Interview for
      </label>
      <select
        id={`${id}-role`}
        value={role}
        onChange={(e) => {
          setRole(e.target.value);
          setI(0);
          setSeconds(0);
          setRunning(false);
          setShowTip(false);
        }}
        className="field max-w-xs"
      >
        {roles.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      {q && (
        <div className="card mt-6 p-6">
          <p className="text-sm font-semibold text-ink-muted">
            Question {i + 1} of {bank.length}
          </p>
          <h2 className="mt-2 text-2xl" aria-live="polite">
            {q.q}
          </h2>
          <p className="mt-4 text-sm text-ink-soft">Answer out loud. Aim for 60–90 seconds.</p>
          <p role="timer" aria-atomic="true" className="mt-3 font-mono text-3xl text-brand-700">
            <span className="sr-only">Elapsed time </span>
            {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
          </p>
          <p role="status" className="sr-only">
            {timerNote}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className={buttonClass('primary')} onClick={() => setRunning((r) => !r)}>
              {running ? 'Stop timer' : seconds ? 'Resume timer' : 'Start answering'}
            </button>
            <button type="button" className={buttonClass('secondary')} aria-expanded={showTip} onClick={() => setShowTip((s) => !s)}>
              {showTip ? 'Hide tip' : 'Show what a good answer covers'}
            </button>
            <button type="button" className={buttonClass('ghost')} onClick={next}>
              Next question
            </button>
          </div>
          {showTip && <p className="mt-5 rounded-xl bg-tint p-4 text-ink-soft">{q.tip}</p>}
        </div>
      )}
    </div>
  );
}
