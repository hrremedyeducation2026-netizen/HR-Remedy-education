'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Progressive scroll reveal. Content renders fully visible (good for SEO, no-JS and reduced motion);
 * GSAP is imported on demand only when the element approaches the viewport and the user allows motion.
 */
export function Reveal({ children, className = '', stagger = false, as: As = 'div' }: { children: ReactNode; className?: string; stagger?: boolean; as?: 'div' | 'ul' | 'ol' | 'section' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const { gsap } = await import('gsap');
        if (cancelled) return;
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const targets = stagger ? Array.from(el.children) : [el];
          gsap.from(targets, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: stagger ? 0.08 : 0, clearProps: 'transform,opacity' });
        });
        ctx = mm;
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      ctx?.revert();
    };
  }, [stagger]);
  return (
    <As ref={ref as never} className={className}>
      {children}
    </As>
  );
}
