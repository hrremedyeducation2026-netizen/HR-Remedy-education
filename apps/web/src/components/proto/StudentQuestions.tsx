'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

type Q = { q: string; a?: string; to?: string; cta?: string };
export const STUDENT_QUESTIONS: Q[] = [
  { q: 'Which practical training is right for me?', to: '/free-student-tools/career-path-finder', cta: 'Find your career path' },
  { q: 'Am I ready for industry work?', to: '/free-student-tools/industry-readiness', cta: 'Check your industry readiness' },
  { q: 'How do I prepare for interviews?', to: '/free-student-tools/mock-interview', cta: 'Practise a mock interview' },
  { q: 'Is my resume ready for recruiters?', to: '/free-student-tools/resume-checker', cta: 'Check your resume' },
  { q: 'Which skills do employers expect?', to: '/free-student-tools/skill-gap', cta: 'Analyse your skill gap' },
  { q: 'Can I handle a real workplace task?', to: '/free-student-tools/workplace-challenge', cta: 'Try a workplace challenge' },
  { q: 'What could my career path look like?', to: '/free-student-tools/career-roadmap', cta: 'Build a career roadmap' },
  {
    q: 'How is practical training different from theory classes?',
    a: 'You practise with the same formats used at work, such as payroll sheets, campaign dashboards, ledgers and trial documents, and complete projects you can discuss in interviews.',
    to: '/training-methodology',
    cta: 'See the training methodology',
  },
  {
    q: 'Who teaches the practical training?',
    a: 'Each programme brings together industry professionals across ten areas of expertise, so every subject is taught by someone who practises it at work.',
    to: '/industry-expert-trainers',
    cta: 'Meet the expert model',
  },
  {
    q: 'Will I get placement support?',
    a: 'Yes. HR Remedy India supports learners with CV preparation, interview guidance and job references through its recruitment network. Placement is not guaranteed.',
    to: '/placements',
    cta: 'How placement support works',
  },
  {
    q: 'Do I need work experience to join?',
    a: 'Most practical training is designed for students, fresh graduates and career changers. A counsellor can confirm the eligibility for the programme you choose.',
  },
  {
    q: 'Can I learn online?',
    a: 'Many programmes run as classroom training and as live online sessions. Confirm the current mode with a counsellor.',
  },
  {
    q: 'How long does the training take?',
    a: 'Duration depends on the programme and format. The training desk shares the current duration and schedule when you enquire.',
  },
  {
    q: 'What are the training fees?',
    a: 'Fees depend on the programme, batch and format. Contact the training desk for current training fees.',
    to: '/contact',
    cta: 'Contact the training desk',
  },
  { q: 'Which companies have your learners worked with?', to: '/industry-connections', cta: 'See our industry connections' },
  {
    q: 'Can I talk to someone before I decide?',
    a: 'Yes. Book a free counselling session and talk through your options.',
    to: '/counselling',
    cta: 'Talk to a Counsellor',
  },
];

export function StudentQuestions({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState<number | null>(null);
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className="section sq" aria-labelledby={`${uid}-h`}>
      <div className="wrap">
        <span className="eyebrow">Questions every student has</span>
        <H id={`${uid}-h`}>Questions Every Student Has</H>
        <p className="lede">Pick a question. Some open a free tool, others answer right here.</p>
        <ul className="sq-grid">
          {STUDENT_QUESTIONS.map((x, i) => (
            <li key={x.q} className={`sq-card${open === i ? ' open' : ''}`}>
              {x.a ? (
                <>
                  <H3>
                    <button type="button" aria-expanded={open === i} aria-controls={`${uid}-a${i}`} onClick={() => setOpen(open === i ? null : i)}>
                      <span>{x.q}</span>
                      <ChevronDown size={18} aria-hidden />
                    </button>
                  </H3>
                  <div id={`${uid}-a${i}`} hidden={open !== i} className="sq-a">
                    <p>{x.a}</p>
                    {x.to && (
                      <Link href={x.to}>
                        {x.cta}
                        <ArrowRight size={14} aria-hidden />
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <H3>
                  <Link href={x.to!}>
                    <span>{x.q}</span>
                    <span className="sq-cta">
                      {x.cta}
                      <ArrowRight size={14} aria-hidden />
                    </span>
                  </Link>
                </H3>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
