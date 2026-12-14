'use client';

import Link from 'next/link';
import { IconArrowRight } from '../ui/icons';

const QUESTIONS = [
  {
    q: 'Which practical training is right for me?',
    a: 'Answer eight quick questions about your education, interests, and preferred type of work to see which training families fit best.',
    ctaLabel: 'Open Career Path Finder',
    href: '/free-student-tools/career-path-finder',
  },
  {
    q: 'Am I ready for industry work right now?',
    a: 'Score yourself across twelve workplace readiness indicators — from domain knowledge and tools to interview confidence — and see what to improve first.',
    ctaLabel: 'Check Industry Readiness',
    href: '/free-student-tools/industry-readiness',
  },
  {
    q: 'Is my resume ready for recruiters?',
    a: 'Run an instant checklist against your resume privately in your browser. Nothing is uploaded to any server.',
    ctaLabel: 'Open Resume Checker',
    href: '/free-student-tools/resume-checker',
  },
  {
    q: 'How do I prepare for role-specific interviews?',
    a: 'Practise realistic interview questions with a timer for HR, Digital Marketing, Clinical Research, Pharma, and Data roles.',
    ctaLabel: 'Practise Mock Interview',
    href: '/free-student-tools/mock-interview',
  },
  {
    q: 'Which skills do employers expect for my target role?',
    a: 'Compare your current background with a target job role to get a clear, prioritised skill-gap and weekly learning roadmap.',
    ctaLabel: 'Analyse Skill Gap',
    href: '/free-student-tools/skill-gap',
  },
  {
    q: 'Can I handle a real workplace task before enrolling?',
    a: 'Try a realistic mini workplace challenge — such as fixing a payroll discrepancy, reviewing an ad brief, or checking a safety case.',
    ctaLabel: 'Try Workplace Challenge',
    href: '/free-student-tools/workplace-challenge',
  },
];

export function QuestionsAndTools() {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {QUESTIONS.map((item, i) => (
        <details key={item.q} className="group p-5" {...(i === 0 ? { open: true } : {})}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-medium text-ink [&::-webkit-details-marker]:hidden sm:text-xl">
            <span>{item.q}</span>
            <span aria-hidden="true" className="text-xl text-brand-700 transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{item.a}</p>
            <Link href={item.href} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
              {item.ctaLabel} <IconArrowRight size={15} />
            </Link>
          </div>
        </details>
      ))}
    </div>
  );
}
