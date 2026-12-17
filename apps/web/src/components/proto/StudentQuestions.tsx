'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useSharedCopy } from '@/components/cms/SiteContent';
import { QUESTIONS_COPY } from '@/lib/proto/shared-copy';

export function StudentQuestions({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const uid = useId().replace(/:/g, '');
  const c = useSharedCopy('questions', QUESTIONS_COPY);
  const [open, setOpen] = useState<number | null>(null);
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const H3 = (headingLevel === 2 ? 'h3' : 'h4') as 'h3' | 'h4';
  return (
    <section className="section sq" aria-labelledby={`${uid}-h`}>
      <div className="wrap">
        <span className="eyebrow">{c.eyebrow}</span>
        <H id={`${uid}-h`}>{c.heading}</H>
        <p className="lede">{c.lede}</p>
        <ul className="sq-grid">
          {c.items.map((x, i) => (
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
                    {x.link.href && (
                      <Link href={x.link.href}>
                        {x.link.label}
                        <ArrowRight size={14} aria-hidden />
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <H3>
                  <Link href={x.link.href || '/contact'}>
                    <span>{x.q}</span>
                    <span className="sq-cta">
                      {x.link.label}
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
