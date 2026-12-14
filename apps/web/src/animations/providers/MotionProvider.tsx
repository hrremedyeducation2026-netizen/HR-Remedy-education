'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { animate } from 'motion';
import { BEZIER, DURATION } from '../config/motionTokens';
import { isFinePointer, isMobileWidth } from '../config/device';
import { setLenis } from '../lib/smoothScroll';
import { initHeroParallax, initScrollReveals } from '../reveal/scrollReveal';
import { initTilt } from '../interactions/tilt';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

/**
 * One place that owns site-wide motion:
 *  - Lenis smooth scrolling (desktop mouse/trackpad only; native scrolling on touch, keyboard and reduced motion)
 *  - GSAP ScrollTrigger reveals, rebuilt for every route and fully reverted on change
 *  - Framer Motion page transition on client-side navigation (never on the first, server-rendered paint)
 */
export function MotionProvider() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const lastPath = useRef<string | null>(null);

  // Smooth scrolling.
  useEffect(() => {
    if (reduced || !isFinePointer()) return;
    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => !!node.closest?.('.drawer, .modal, .lb, .mega, [data-lenis-prevent]'),
    });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  // 3D card tilt: one delegated listener for every page (fine pointers only).
  useEffect(() => (reduced ? undefined : initTilt()), [reduced]);

  // Reveals + page transition, per route.
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const navigated = lastPath.current !== null && lastPath.current !== pathname;
    lastPath.current = pathname;

    if (navigated && !reduced) {
      // Page transition: fast fade of the new page (opacity only, so fixed/sticky children never shift).
      // Header and footer stay still; in-page anchors use native jumps so focus follows the link.
      animate(main, { opacity: [0, 1] }, { duration: DURATION.page, ease: BEZIER.out }).then(() => main.style.removeProperty('opacity'));
    }
    if (reduced) return;

    let cleanups: (() => void)[] = [];
    // Wait two frames so the new route has painted and Next has restored/reset the scroll position.
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        cleanups = [initScrollReveals(main, { mobile: isMobileWidth() })];
        if (!isMobileWidth()) cleanups.push(initHeroParallax(main));
        ScrollTrigger.refresh();
      }),
    );
    return () => {
      cancelAnimationFrame(id);
      cleanups.forEach((c) => c());
    };
  }, [pathname, reduced]);

  // Fonts and late images change section heights: keep trigger positions accurate.
  useEffect(() => {
    let t = 0;
    const refresh = () => {
      clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', refresh);
    };
  }, []);

  return null;
}
