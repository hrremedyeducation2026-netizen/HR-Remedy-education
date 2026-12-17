'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

export const HERO_ART = { width: 1402, height: 1122 } as const;
export const HERO_ART_DEFAULT = {
  src: '/images/home/practical-training-hero.webp',
  alt: 'Learners practising recruitment, business processes and digital skills with experienced industry trainers.',
};

/**
 * Homepage hero illustration (approved artwork, background matted to alpha so it sits on the ivory hero).
 * Motion is deliberately small: the artwork drifts up a few pixels and gains a soft light as the hero
 * scrolls away. Transforms only, desktop only, scrubbed by one ScrollTrigger; nothing runs with reduced
 * motion. The flat image is never warped or split into fake 3D layers.
 */
export function HeroArtwork({ src, alt }: { src?: string; alt?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !root.current) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1100px)', () => {
        const section = root.current!.closest('section') ?? root.current!;
        gsap.to(root.current!.querySelector('.rh-art-img'), {
          yPercent: -3,
          scale: 1.015,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
        gsap.to(root.current!.querySelector('.rh-art-light'), {
          opacity: 0.9,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'center top', scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <div ref={root} className="rh-art-inner">
      <span className="rh-art-light" aria-hidden="true" />
      <Image
        className="rh-art-img"
        src={src || HERO_ART_DEFAULT.src}
        alt={alt ?? HERO_ART_DEFAULT.alt}
        width={HERO_ART.width}
        height={HERO_ART.height}
        sizes="(max-width: 1099px) 100vw, 50vw"
        preload
        fetchPriority="high"
      />
    </div>
  );
}
