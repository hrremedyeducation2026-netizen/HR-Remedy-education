'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { prefersReduced } from '@/hooks/useReducedMotion';
import type { AreaStat } from '@/lib/proto/stats';
import { CountUp } from './Legacy';

type State = 'static' | 'armed' | 'in';

/**
 * "Programmes in each training area": one row per area, with a bar sized by its share of the largest area
 * and a number that counts up. The server renders full bars and final numbers; with motion allowed the bars
 * grow and the numbers count once, when the panel scrolls into view. Each row links to its training area.
 */
export function AreaBreakdown({ areas }: { areas: AreaStat[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>('static');
  const max = Math.max(1, ...areas.map((a) => a.count));
  const total = areas.reduce((n, a) => n + a.count, 0);

  useEffect(() => {
    const el = box.current;
    if (!el || prefersReduced() || !('IntersectionObserver' in window)) return;
    const raf = requestAnimationFrame(() => setState('armed'));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setState('in');
      },
      // Any part of the panel above the bottom 15% of the viewport: works however tall the panel is (zoom, 320px).
      { threshold: 0, rootMargin: '0px 0px -15% 0px' },
    );
    io.observe(el);
    // Keyboard users and print never find empty bars.
    const reveal = () => {
      io.disconnect();
      setState('in');
    };
    el.addEventListener('focusin', reveal);
    window.addEventListener('beforeprint', reveal);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('focusin', reveal);
      window.removeEventListener('beforeprint', reveal);
    };
  }, []);

  return (
    <div className="areas" data-state={state} ref={box}>
      <div className="areas-head">
        <h3 id="areas-h">Programmes in each training area</h3>
        <p>
          <b>{total}</b> published programmes across <b>{areas.length}</b> areas
        </p>
      </div>
      <ul className="areas-list" role="list" aria-labelledby="areas-h">
        {areas.map((a, i) => (
          <li key={a.slug} style={{ ['--i' as string]: i, ['--p' as string]: a.count / max, ['--c' as string]: a.accent }}>
            <Link href={publicPath(`/training/${a.slug}`)}>
              <span className="areas-name">
                <i className="areas-dot" aria-hidden="true" />
                {a.name}
              </span>
              <span className="areas-n">
                <CountUp value={a.count} run={state === 'in'} delay={0.2 + i * 0.09} />
                <span className="sr-only">
                  {', '}
                  {a.count} {a.count === 1 ? 'programme' : 'programmes'}
                </span>
              </span>
              <span className="areas-bar" aria-hidden="true">
                <i />
              </span>
              <ArrowRight size={16} className="areas-arr" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
