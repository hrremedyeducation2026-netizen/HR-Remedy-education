'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { AREA_LABEL, type Video } from '@/lib/proto/content';

export function VideoCard({ v }: { v: Video }) {
  const [play, setPlay] = useState(false);
  const label = `${AREA_LABEL[v.area]} student testimonial ${v.n}`;
  return (
    <figure className="video-card">
      <div className="vc-frame">
        {play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <button type="button" className="vc-play" onClick={() => setPlay(true)} aria-label={`Play video: ${label} (loads YouTube)`}>
            <img src={v.thumb} alt="" width={720} height={405} loading="lazy" />
            <span className="vc-btn" aria-hidden>
              <Play size={26} fill="currentColor" />
            </span>
          </button>
        )}
      </div>
      <figcaption>
        <b>{AREA_LABEL[v.area]} learner</b>
        <span className="xs muted">Video testimonial · from hrremedyindia.com</span>
      </figcaption>
    </figure>
  );
}
