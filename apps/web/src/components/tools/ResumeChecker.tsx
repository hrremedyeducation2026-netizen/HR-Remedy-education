'use client';

import { useId, useRef, useState } from 'react';
import { checkResume, RESUME_ROLE_KEYWORDS } from '@hrri/content/tools';
import { track } from '@/lib/analytics';
import { buttonClass } from '../ui/Button';
import { IconCheck, IconInfo } from '../ui/icons';

/** Privacy: the resume text never leaves the browser. Only plain-text (.txt) files are read; PDFs/DOCX must be pasted. */
export function ResumeChecker() {
  const id = useId();
  const [text, setText] = useState('');
  const [role, setRole] = useState('');
  const [fileMsg, setFileMsg] = useState('');
  const [result, setResult] = useState<ReturnType<typeof checkResume> | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim().length < 50) {
            setFileMsg('Paste at least a few lines of your resume first.');
            return;
          }
          setResult(checkResume(text, RESUME_ROLE_KEYWORDS[role] ?? []));
          requestAnimationFrame(() => resultRef.current?.focus());
          track('tool_complete', { tool: 'resume_checker' });
        }}
        className="space-y-4"
      >
        <p className="rounded-xl bg-brand-50 p-4 text-sm text-brand-900">Your resume stays on this device. Nothing is uploaded or stored.</p>
        <div>
          <label htmlFor={`${id}-role`} className="label">
            Target role (optional)
          </label>
          <select id={`${id}-role`} value={role} onChange={(e) => setRole(e.target.value)} className="field">
            <option value="">General check</option>
            {Object.keys(RESUME_ROLE_KEYWORDS).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-text`} className="label">
            Paste your resume text
          </label>
          <textarea id={`${id}-text`} value={text} onChange={(e) => setText(e.target.value)} rows={14} className="field font-mono text-sm" aria-describedby={`${id}-msg`} />
        </div>
        <div>
          <label htmlFor={`${id}-file`} className="label">
            Or open a .txt file
          </label>
          <input
            id={`${id}-file`}
            type="file"
            accept=".txt,text/plain"
            className="block text-sm"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 200_000 || !/\.txt$/i.test(f.name)) {
                setFileMsg('Please use a .txt file under 200 KB, or paste the text.');
                return;
              }
              setText(await f.text());
              setFileMsg(`Loaded ${f.name}.`);
            }}
          />
        </div>
        <p id={`${id}-msg`} role="status" className="text-sm text-ink-muted">
          {fileMsg}
        </p>
        <button type="submit" className={buttonClass('primary', 'lg')}>
          Check my resume
        </button>
      </form>
      <div>
        {result && (
          <div className="card p-6">
            <h2 ref={resultRef} tabIndex={-1} className="text-3xl">Score: {result.score}/100</h2>
            <p className="mt-1 text-sm text-ink-muted">A transparent checklist, not an applicant-tracking-system prediction.</p>
            <ul className="mt-5 space-y-3">
              {result.checks.map((c) => (
                <li key={c.id} className="flex gap-3">
                  {c.passed ? <IconCheck className="mt-0.5 shrink-0 text-brand-700" /> : <IconInfo className="mt-0.5 shrink-0 text-accent" />}
                  <span>
                    <span className="font-medium">
                      {c.label}
                      <span className="sr-only">{c.passed ? ': passed' : ': needs work'}</span>
                    </span>
                    {!c.passed && <span className="block text-sm text-ink-soft">{c.tip}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
