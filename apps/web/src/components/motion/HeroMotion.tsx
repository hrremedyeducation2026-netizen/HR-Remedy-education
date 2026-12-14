'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Progressive hero entrance animation using GSAP.
 * Content is visible immediately on initial SSR HTML; animation only enhances motion when permitted.
 */
export function HeroMotion({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const { gsap } = await import('gsap');
      if (cancelled) return;
      ctx = gsap.context(() => {
        const items = el.querySelectorAll('[data-hero-animate]');
        if (!items.length) return;
        gsap.from(items, {
          y: 16,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }, el);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
