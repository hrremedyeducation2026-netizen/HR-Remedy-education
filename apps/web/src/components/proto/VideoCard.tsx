'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { AREA_LABEL, type Video } from '@/lib/proto/content';
import { useTrap } from './ui';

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
      <div className="vmodal" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} tabIndex={-1}>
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
      </div>
    </div>,
    document.body,
  );
}

export function VideoCard({ v }: { v: Video }) {
  const [open, setOpen] = useState(false);
  const area = AREA_LABEL[v.area] ?? (String(v.area) || 'Practical training');
  const label = `${area} student testimonial ${v.n}`;
  const portrait = PORTRAIT.has(`${v.area}-${v.n}`);
  return (
    <figure className={`video-card vc-${v.area}`}>
      <button type="button" className={`vc-thumb ${portrait ? 'is-portrait' : ''}`} onClick={() => setOpen(true)} aria-label={`Play video: ${label} (opens a player, loads YouTube)`}>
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
        <b>{area} learner</b>
        <span>Video testimonial · from hrremedyindia.com</span>
      </figcaption>
      {open && <VideoDialog v={v} label={label} onClose={() => setOpen(false)} />}
    </figure>
  );
}
