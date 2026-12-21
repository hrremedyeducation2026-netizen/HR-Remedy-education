'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AREA_LABEL, type Video } from '@/lib/proto/content';
import { prefersReduced } from '@/hooks/useReducedMotion';
import { VideoCard } from './VideoCard';

const ORDER: Video['area'][] = ['hr', 'cr', 'dm'];

function Row({ area, videos }: { area: Video['area']; videos: Video[] }) {
  const strip = useRef<HTMLUListElement>(null);
  const label = AREA_LABEL[area] ?? String(area);
  const go = (dir: -1 | 1) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: prefersReduced() ? 'auto' : 'smooth' });
  };
  return (
    <section className="vrow" aria-label={`${label} student stories`}>
      <div className="vrow-head">
        <h3>{label}</h3>
        <span className="vrow-count">{videos.length} videos</span>
        {videos.length > 3 && (
          <div className="vrow-nav">
            <button type="button" className="btn btn-soft btn-sm" onClick={() => go(-1)} aria-label={`Previous ${label} videos`}>
              <ChevronLeft size={18} aria-hidden />
            </button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => go(1)} aria-label={`Next ${label} videos`}>
              <ChevronRight size={18} aria-hidden />
            </button>
          </div>
        )}
      </div>
      {/* Scrollable region: focusable so keyboard users can scroll it with the arrow keys. */}
      <ul className="vrow-strip" ref={strip} tabIndex={0} aria-label={`${label} videos, scroll sideways for more`}>
        {videos.map((v) => (
          <li key={v.id}>
            <VideoCard v={v} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Student success videos as independently scrollable rows, one per training area (three cards across on desktop). */
export function VideoRows({ videos }: { videos: Video[] }) {
  const areas = [...ORDER, ...Array.from(new Set(videos.map((v) => v.area))).filter((a) => !ORDER.includes(a))];
  return (
    <div className="vrows">
      {areas
        .map((a) => [a, videos.filter((v) => v.area === a)] as const)
        .filter(([, list]) => list.length > 0)
        .map(([a, list]) => (
          <Row key={a} area={a} videos={list} />
        ))}
    </div>
  );
}
