'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { AREA_LABEL, type Video } from '@/lib/proto/content';
import titles from '@/lib/proto/data/video-titles.json';
import { useTrap } from './ui';

/** Real YouTube titles (scripts/youtube/fetch-titles.ts). A video without one falls back to the area label; nothing is invented. */
const TITLES = titles as Record<string, { title: string | null; display?: string }>;

/** Thumbnails taller than wide (phone recordings) are framed, never cropped or stretched. */
const PORTRAIT = new Set(['cr-5']);

function VideoDialog({ v, label, onClose }: { v: Video; label: string; onClose: () => void }) {
  const ref = useTrap(true, onClose);
  const id = useId();
  // While a video plays, the 3D background recedes and holds still (read by animations/three/BackgroundScene).
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-video-playing', '');
    return () => html.removeAttribute('data-video-playing');
  }, []);
  return createPortal(
    <div className="vmodal-wrap">
      <div className="vmodal-scrim" onClick={onClose} />
      <div className="vmodal" role="dialog" aria-modal="true" aria-labelledby={id} aria-describedby={`${id}-hint`} ref={ref} tabIndex={-1}>
        <div className="vmodal-h">
          <h2 id={id}>{label}</h2>
          <button type="button" className="vmodal-x" onClick={onClose} aria-label="Close video" data-autofocus>
            <X size={22} aria-hidden />
          </button>
        </div>
        {/* The iframe exists only while the dialog is open: closing it removes the player and stops playback. */}
        <div className="vmodal-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <p className="vmodal-hint" id={`${id}-hint`}>
          Press Esc to close. If the keyboard is inside the player, press Shift+Tab to reach the Close button.
        </p>
        <p className="vmodal-link">
          <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
            Watch on YouTube<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </div>,
    document.body,
  );
}

export function VideoCard({ v }: { v: Video }) {
  const [open, setOpen] = useState(false);
  const area = AREA_LABEL[v.area] ?? (String(v.area) || 'Practical training');
  // `display` replaces a YouTube title that carries an unverified placement claim; the original stays in the JSON.
  const title = TITLES[v.id]?.display ?? TITLES[v.id]?.title ?? null;
  const label = title ?? `${area} student testimonial ${v.n}`;
  const portrait = PORTRAIT.has(`${v.area}-${v.n}`);
  return (
    <figure className={`video-card vc-${v.area}`}>
      {/* The name starts with the visible area tag so speech users can say what they see (WCAG 2.5.3). */}
      <button type="button" className={`vc-thumb ${portrait ? 'is-portrait' : ''}`} onClick={() => setOpen(true)} aria-label={`${area}: play video, ${label} (opens a player, loads YouTube)`}>
        {portrait && <img className="vc-blur" src={v.thumb} alt="" aria-hidden loading="lazy" />}
        {v.thumb && <img className="vc-img" src={v.thumb} alt="" width={720} height={405} loading="lazy" decoding="async" />}
        <span className="vc-shade" aria-hidden />
        <span className="vc-playbtn" aria-hidden>
          <Play size={28} fill="currentColor" />
        </span>
        <span className="vc-tag" aria-hidden>
          {area}
        </span>
      </button>
      <figcaption>
        <b className="vc-title">{title ?? `${area} learner`}</b>
        <span>{area} · video testimonial</span>
      </figcaption>
      {open && <VideoDialog v={v} label={label} onClose={() => setOpen(false)} />}
    </figure>
  );
}
