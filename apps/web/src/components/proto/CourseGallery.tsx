'use client';

import { useEffect, useState } from 'react';
import { Modal, Photo } from './ui';
import { PHOTOS } from '@/lib/proto/site';

/**
 * The original training photos for a course, separate from its card thumbnail. Each photo opens larger in an
 * accessible dialog (focus trap, Escape to close) with previous/next buttons.
 */
export function CourseGallery({ names, title }: { names: string[]; title: string }) {
  const photos = names.filter((n) => PHOTOS[n]);
  const [open, setOpen] = useState<number | null>(null);
  const at = open ?? 0;
  const count = photos.length;
  const step = (d: number) => setOpen((at + d + count) % count);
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
          <li key={n}>
            <button type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" aria-label={`Open photo ${i + 1} of ${photos.length}: ${PHOTOS[n].alt}`} style={{ all: 'unset', cursor: 'zoom-in', display: 'block', width: '100%' }}>
              <Photo name={n} sizes="(max-width: 640px) 100vw, 260px" />
            </button>
          </li>
        ))}
      </ul>
      <Modal open={open !== null} onClose={() => setOpen(null)} title={`${title}: photo ${at + 1} of ${photos.length}`} wide>
        {open !== null && (
          <>
            <Photo name={photos[at]} sizes="(max-width: 960px) 100vw, 900px" caption />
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
