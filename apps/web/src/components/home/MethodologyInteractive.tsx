'use client';

import { useState } from 'react';

const STEPS = [
  {
    step: '01',
    title: 'Understand the Concept',
    summary: 'Every topic begins with how organisations actually use it at work, so terminology and rules make practical sense.',
    examples: [
      { area: 'Human Resources', detail: 'How CTC components, PF, ESIC, and labour compliances connect in an employee lifecycle.' },
      { area: 'Digital Marketing', detail: 'How search intent, landing pages, and ad auctions drive measurable enquiries.' },
      { area: 'Clinical Research', detail: 'ICH-GCP principles and how clinical trial protocols protect participant safety.' },
    ],
  },
  {
    step: '02',
    title: 'Practise on Real Formats',
    summary: 'Trainers demonstrate and guide you through the exact spreadsheets, portals, dashboards, and SOP formats used on the job.',
    examples: [
      { area: 'Human Resources', detail: 'Run mock payroll registers in Excel, draft appointment letters, and build Boolean sourcing strings.' },
      { area: 'Digital Marketing', detail: 'Structure keyword sheets, write Google & Meta ad variations, and inspect analytics funnels.' },
      { area: 'Clinical Research', detail: 'Review Case Report Forms (CRFs), ICSR safety narratives, and MedDRA/ICD coding exercises.' },
    ],
  },
  {
    step: '03',
    title: 'Complete a Project',
    summary: 'Consolidate what you learnt into a realistic end-to-end project you can walk interviewers through with confidence.',
    examples: [
      { area: 'Human Resources', detail: 'End-to-end monthly payroll reconciliation with statutory working and HR dashboard.' },
      { area: 'Digital Marketing', detail: 'Full-funnel campaign plan covering SEO audit, content calendar, and paid media budget.' },
      { area: 'Clinical Research', detail: 'Simulated trial documentation and pharmacovigilance case assessment dossier.' },
    ],
  },
  {
    step: '04',
    title: 'Prepare for the Role',
    summary: 'Turn your practical work into a clear CV and practise answering technical and scenario questions in mock interviews.',
    examples: [
      { area: 'Human Resources', detail: 'CV review highlighting practical HR tasks + mock HR generalist and payroll interview rounds.' },
      { area: 'Digital Marketing', detail: 'Portfolio presentation + campaign metrics walkthrough for agency and in-house interviews.' },
      { area: 'Clinical Research', detail: 'Interview drills on GCP, trial phases, CDM queries, and drug-safety reporting timelines.' },
    ],
  },
];

export function MethodologyInteractive() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <ol className="space-y-3 lg:col-span-5" aria-label="Training methodology steps">
        {STEPS.map((s, idx) => {
          const active = idx === activeIndex;
          return (
            <li key={s.step}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setActiveIndex(idx)}
                className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${active ? 'border-gold-300 bg-white/12 shadow-lg' : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10'}`}
              >
                <span className={`font-serif text-2xl ${active ? 'text-gold-300' : 'text-white/60'}`}>{s.step}</span>
                <div>
                  <span className="block font-serif text-xl text-white">{s.title}</span>
                  <span className="mt-1 block text-sm text-white/75">{s.summary}</span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="rounded-2xl border border-white/15 bg-brand-950/60 p-6 sm:p-8 lg:col-span-7">
        <p className="eyebrow text-gold-300">Step {current.step} in practice</p>
        <h3 className="mt-2 font-serif text-3xl text-white">{current.title}</h3>
        <p className="mt-3 text-base leading-relaxed text-white/85">{current.summary}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {current.examples.map((ex) => (
            <div key={ex.area} className="rounded-xl border border-white/12 bg-white/5 p-4">
              <p className="text-xs font-semibold tracking-wide text-gold-300 uppercase">{ex.area}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{ex.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
