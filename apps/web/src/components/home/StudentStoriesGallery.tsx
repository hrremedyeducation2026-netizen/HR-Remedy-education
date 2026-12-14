'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { SuccessStory, Testimonial } from '@hrri/content';
import { IconClose } from '../ui/icons';

const REVIEW_GALLERY = [
  { src: '/media/testimonials/hr-review-1.webp', alt: 'Learner review screenshot shared on HR Remedy India website' },
  { src: '/media/testimonials/hr-review-2.webp', alt: 'Learner feedback screenshot shared on HR Remedy India website' },
  { src: '/media/testimonials/hr-review-3.webp', alt: 'Learner testimonial screenshot shared on HR Remedy India website' },
];

export function StudentStoriesGallery({ testimonials, stories }: { testimonials: Testimonial[]; stories: SuccessStory[] }) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  return (
    <>
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.slice(0, 6).map((t) => (
          <li key={t.slug} className="card flex flex-col p-6">
            <blockquote className="flex-1 leading-relaxed text-ink-soft">
              <p className="line-clamp-6">“{t.quote}”</p>
            </blockquote>
            <div className="mt-4 border-t border-line pt-3">
              <p className="font-semibold text-ink">{t.name}</p>
              {t.programme && <p className="text-xs text-ink-muted">{t.programme}</p>}
            </div>
          </li>
        ))}
      </ul>

      {/* Featured learner portraits + review gallery */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <p className="eyebrow">Featured Learners</p>
          <h3 className="mt-1 text-xl">Learners featured on our review page</h3>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stories.map((s) => (
              <li key={s.slug} className="flex flex-col items-center rounded-xl border border-line/70 bg-paper p-3 text-center">
                <Image src={s.photo} alt={s.name} width={80} height={80} loading="lazy" className="size-16 rounded-full object-cover" />
                <span className="mt-2 text-xs font-semibold text-ink">{s.name}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 lg:col-span-5">
          <p className="eyebrow">Verified Reviews</p>
          <h3 className="mt-1 text-xl">Screenshots from hrremedyindia.com</h3>
          <p className="mt-1 text-xs text-ink-muted">Click any review card to view full size.</p>
          <ul className="mt-4 grid grid-cols-3 gap-3">
            {REVIEW_GALLERY.map((r, i) => (
              <li key={r.src}>
                <button
                  type="button"
                  onClick={() => setLightbox(r)}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-tint focus-visible:ring-2 focus-visible:ring-brand-700"
                >
                  <Image src={r.src} alt={r.alt} width={320} height={240} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <span className="sr-only">Open review {i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Learner review preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/80 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-2xl rounded-2xl bg-white p-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close image preview"
              className="absolute -top-3 -right-3 inline-flex size-9 items-center justify-center rounded-full bg-brand-800 text-white shadow-lg hover:bg-brand-900"
            >
              <IconClose size={18} />
            </button>
            <Image src={lightbox.src} alt={lightbox.alt} width={960} height={720} className="max-h-[80vh] w-auto rounded-xl object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
