'use client';

import { useEffect, useRef, useState } from 'react';
import { Modal, Photo } from './ui';
import { PHOTOS } from '@/lib/proto/site';
import type { GalleryImage } from '@hrri/shared';

type Item = { key: string; alt: string; image?: { src: string; alt: string; decorative: boolean; caption: string; focalX: number; focalY: number } };
/** Site photo names (built-in gallery) or CMS images (media-library URLs or photo names, with their own text). */
function normalise(list: (string | GalleryImage)[]): Item[] {
  return list.flatMap((g, i): Item[] => {
    if (typeof g === 'string') return PHOTOS[g] ? [{ key: g, alt: PHOTOS[g].alt }] : [];
    if (!g?.src || (!g.src.includes('/') && !PHOTOS[g.src])) return [];
    const alt = g.decorative ? '' : g.alt || (g.src.includes('/') ? '' : PHOTOS[g.src].alt);
    return [{ key: `${g.src}-${i}`, alt, image: { src: g.src, alt, decorative: Boolean(g.decorative), caption: g.caption ?? '', focalX: g.focalX ?? 50, focalY: g.focalY ?? 50 } }];
  });
}

/**
 * The original training photos for a course, separate from its card thumbnail. Each photo opens larger in an
 * accessible dialog (focus trap, Escape to close) with previous/next buttons.
 */
export function CourseGallery({ names, title }: { names: (string | GalleryImage)[]; title: string }) {
  const photos = normalise(names);
  const [open, setOpen] = useState<number | null>(null);
  const at = open ?? 0;
  const count = photos.length;
  const step = (d: number) => setOpen((at + d + count) % count);
  // Phone: a horizontal swipe of 40 px or more on the enlarged photo moves to the next or previous one.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }),
    onTouchEnd: (e: React.TouchEvent) => {
      const t = touch.current;
      touch.current = null;
      if (!t || count < 2) return;
      const dx = e.changedTouches[0].clientX - t.x;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - t.y)) step(dx < 0 ? 1 : -1);
    },
  };
  // Arrow keys step through the photos while the dialog is open (Escape and Tab are handled by the dialog itself).
  useEffect(() => {
    if (open === null || count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      setOpen((i) => (((i ?? 0) + (e.key === 'ArrowRight' ? 1 : -1)) + count) % count);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, count]);
  if (!photos.length) return null;
  return (
    <>
      <ul className="gal-grid" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))' }}>
        {photos.map((n, i) => (
          <li key={n.key}>
            <button type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" aria-label={`Open photo ${i + 1} of ${photos.length}${n.alt ? `: ${n.alt}` : ''}`} className="gal-btn">
              <Photo name={n.key} image={n.image} sizes="(max-width: 640px) 100vw, 260px" />
            </button>
          </li>
        ))}
      </ul>
      <Modal open={open !== null} onClose={() => setOpen(null)} title={`${title}: photo ${at + 1} of ${photos.length}`} wide>
        {open !== null && (
          <>
            <div {...swipe} style={{ touchAction: 'pan-y' }}>
              <Photo name={photos[at].key} image={photos[at].image} sizes="(max-width: 960px) 100vw, 900px" caption />
            </div>
            <p className="sr-only" role="status" aria-live="polite">
              Photo {at + 1} of {photos.length}
            </p>
            {photos.length > 1 && (
              <div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => step(-1)}>
                  Previous photo
                </button>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => step(1)}>
                  Next photo
                </button>
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
