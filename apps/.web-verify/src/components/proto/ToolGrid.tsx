import Link from 'next/link';
import { ArrowRight, ClipboardCheck, FileText, Gauge, Map as MapIcon, Mic, Target } from 'lucide-react';

export const TOOLS = [
  { to: '/free-student-tools/industry-readiness', t: 'Industry Readiness Assessment', d: 'Scenario questions and a readiness score.', I: Gauge },
  { to: '/free-student-tools/resume-checker', t: 'Resume Readiness Checker', d: 'Check structure and content, privately in your browser.', I: FileText },
  { to: '/free-student-tools/mock-interview', t: 'Mock Interview', d: 'Practise questions for 14 career areas, including IT, AI and cloud.', I: Mic },
  { to: '/free-student-tools/skill-gap', t: 'Skill Gap Analyser', d: 'See which skills to build for a role.', I: Target },
  { to: '/free-student-tools/career-roadmap', t: 'Career Roadmap Generator', d: 'An illustrative step-by-step plan.', I: MapIcon },
  { to: '/free-student-tools/workplace-challenge', t: 'Can You Handle a Real Workplace Task?', d: 'Short challenges from real jobs.', I: ClipboardCheck },
];

export function ToolGrid({ headingLevel = 3 }: { headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as 'h3' | 'h4';
  return (
    <ul className="tool-grid">
      {TOOLS.map(({ to, t, d, I }) => (
        <li key={to}>
          <Link href={to} className="tool-card">
            <I size={22} aria-hidden />
            <H>{t}</H>
            <span className="small muted">{d}</span>
            <span className="tc-go" aria-hidden>
              Open <ArrowRight size={14} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
