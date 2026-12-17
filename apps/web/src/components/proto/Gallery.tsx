'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { lockScroll } from '@/animations/lib/smoothScroll';
import { PHOTOS } from '@/lib/proto/site';

/** A photo from the site set (by name) or the media library (by address). */
export interface GalleryPhoto {
  image: { src: string; alt: string; caption: string; decorative?: boolean };
}
const url = (p: GalleryPhoto, size: 640 | 1200) => (/^[a-z0-9-]+$/.test(p.image.src) ? `/assets/images/${p.image.src}-${size}.webp` : p.image.src);
const altOf = (p: GalleryPhoto) => p.image.alt || PHOTOS[p.image.src]?.alt || '';
const nameOf = (p: GalleryPhoto) => p.image.caption || altOf(p) || 'Photo';

export function Lightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const n = photos.length;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % n);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n);
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button')];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1]?.focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    document.addEventListener('keydown', k);
    const ov = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const release = lockScroll();
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = ov;
      release();
      prev?.focus?.();
    };
  }, [index, n, onClose, onIndex]);
  if (typeof document === 'undefined') return null;
  const p = photos[index];
  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${n}: ${nameOf(p)}`}
      ref={ref}
      onPointerDown={(e) => {
        start.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (start.current !== null) {
          const dx = e.clientX - start.current;
          if (Math.abs(dx) > 50) onIndex(dx < 0 ? (index + 1) % n : (index - 1 + n) % n);
        }
        start.current = null;
      }}
    >
      <button type="button" className="lb-x icon-btn" onClick={onClose} aria-label="Close photo" data-autofocus>
        <X size={22} />
      </button>
      <button type="button" className="lb-nav prev icon-btn" onClick={() => onIndex((index - 1 + n) % n)} aria-label="Previous photo">
        <ChevronLeft size={28} />
      </button>
      <figure key={index}>
        <img src={url(p, 1200)} alt={altOf(p)} width={1200} height={900} draggable={false} />
        <figcaption>
          <span>{p.image.caption}</span>
          <span>
            {index + 1} / {n}
          </span>
        </figcaption>
      </figure>
      <button type="button" className="lb-nav next icon-btn" onClick={() => onIndex((index + 1) % n)} aria-label="Next photo">
        <ChevronRight size={28} />
      </button>
    </div>,
    document.body,
  );
}

export function Gallery({ photos: all, layout = 'grid' }: { photos: GalleryPhoto[]; layout?: 'grid' | 'mosaic' }) {
  const photos = all.filter((p) => p.image.src);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className={`gallery ${layout}`}>
        {photos.map((p, i) => (
          <li key={p.image.src}>
            <button type="button" className="gal-btn" onClick={() => setOpen(i)} aria-label={`Open photo: ${nameOf(p)}`}>
              <img
                src={url(p, 640)}
                srcSet={url(p, 640) === url(p, 1200) ? undefined : `${url(p, 640)} 640w, ${url(p, 1200)} 1200w`}
                sizes="(max-width: 640px) 100vw, 400px"
                alt=""
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
              />
              <span className="gal-cap" aria-hidden>
                {nameOf(p)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </>
  );
}
