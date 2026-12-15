'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PHOTOS } from '@/lib/proto/site';
import { lockScroll } from '@/animations/lib/smoothScroll';

export function Lightbox({
  names,
  index,
  onClose,
  onIndex,
}: {
  names: string[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const n = names.length;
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
  const p = PHOTOS[names[index]] ?? PHOTOS['classroom-batch'];
  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${n}: ${p.caption}`}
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
        <img src={`/assets/images/${names[index]}-1200.webp`} alt={p.alt} width={1200} height={900} draggable={false} />
        <figcaption>
          <span>{p.caption}</span>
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

export function Gallery({ names, layout = 'grid' }: { names: string[]; layout?: 'grid' | 'mosaic' }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className={`gallery ${layout}`}>
        {names.map((n, i) => (
          <li key={n}>
            <button type="button" className="gal-btn" onClick={() => setOpen(i)} aria-label={`Open photo: ${PHOTOS[n]?.caption ?? n}`}>
              <img
                src={`/assets/images/${n}-640.webp`}
                srcSet={`/assets/images/${n}-640.webp 640w, /assets/images/${n}-1200.webp 1200w`}
                sizes="(max-width: 640px) 100vw, 400px"
                alt=""
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
              />
              <span className="gal-cap" aria-hidden>
                {PHOTOS[n]?.caption ?? n}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox names={names} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </>
  );
}
