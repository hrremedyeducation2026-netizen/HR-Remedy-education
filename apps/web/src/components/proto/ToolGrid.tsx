'use client';

import Link from 'next/link';
import { ArrowRight, ClipboardCheck, Compass, FileText, Gauge, Map as MapIcon, Mic, Target, type LucideIcon } from 'lucide-react';
import { useSharedCopy } from '@/components/cms/SiteContent';
import { TOOL_CARDS_COPY } from '@/lib/proto/shared-copy';

const ICONS: Record<string, LucideIcon> = {
  'career-path-finder': Compass,
  'industry-readiness': Gauge,
  'resume-checker': FileText,
  'mock-interview': Mic,
  'skill-gap': Target,
  'career-roadmap': MapIcon,
  'workplace-challenge': ClipboardCheck,
};

export function ToolGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const { items } = useSharedCopy('tool-cards', TOOL_CARDS_COPY);
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <ul className="tool-grid">
      {items.map(({ slug, title, text }) => {
        // A card can only open a tool that exists; an unknown address is not rendered as a broken link.
        const I = ICONS[slug];
        return I ? (
          <li key={slug}>
            <Link href={`/free-student-tools/${slug}`} className="tool-card">
              <I size={22} aria-hidden />
              <H data-no-reveal={headingLevel === 2 || undefined}>{title}</H>
              <span className="small muted">{text}</span>
              <span className="tc-go" aria-hidden>
                Open <ArrowRight size={14} />
              </span>
            </Link>
          </li>
        ) : null;
      })}
    </ul>
  );
}
