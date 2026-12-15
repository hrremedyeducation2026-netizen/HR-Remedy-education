'use client';

import { useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { PaperVariant } from './paperArt';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Build = (tl: gsap.core.Timeline) => void;

/**
 * Dash draw-on for pathLength=1 strokes (the static markup shows them complete). autoRound is off: CSSPlugin rounds
 * px values by default, which would snap a 0-1 dash offset straight from hidden to drawn.
 */
const draw = (tl: gsap.core.Timeline, sel: string, at: gsap.Position, vars: gsap.TweenVars = {}) =>
  tl.fromTo(sel, { strokeDasharray: '1 1', strokeDashoffset: 1, autoRound: false }, { strokeDashoffset: 0, duration: 0.25, autoRound: false, ...vars }, at);

/**
 * One motion per physical form. Every timeline ends on the pose the server rendered, so reduced motion and no-JS
 * visitors see the same composed illustration. Durations are relative: the timeline is scrubbed by scroll.
 */
const MOTIONS: Record<PaperVariant, Build> = {
  trophy: (tl) => {
    tl.from('.pa-base', { y: 14, opacity: 0, duration: 0.25 })
      .from('.pa-stem', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.15 }, '-=0.05')
      .from('.pa-sideL', { rotation: -10, svgOrigin: '80 96', opacity: 0, duration: 0.28 }, '-=0.02')
      .from('.pa-sideR', { rotation: 10, svgOrigin: '80 96', opacity: 0, duration: 0.28 }, '<')
      .from('.pa-rim', { opacity: 0, duration: 0.2 }, '<')
      .from(['.pa-cup-in', '.pa-handles', '.pa-mark'], { opacity: 0, scale: 0.75, transformOrigin: '50% 50%', duration: 0.2 }, '-=0.12')
      .fromTo('.pa-shine', { strokeDashoffset: 0.3, autoRound: false }, { strokeDashoffset: -1, autoRound: false, duration: 0.35 });
  },
  portfolio: (tl) => {
    tl.from('.pa-flap', { scaleY: 1.7, svgOrigin: '84 125', duration: 0.35 })
      .from('.pa-sheet2', { y: 6, duration: 0.3 }, '-=0.2')
      .from('.pa-page', { y: 12, rotation: 4, svgOrigin: '84 112', duration: 0.35 }, '<')
      .from('.pa-page-bars path', { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.05, duration: 0.15 }, '-=0.1');
  },
  certificate: (tl) => {
    tl.from('.pa-rollB', { y: -74, duration: 0.4 })
      .from('.pa-sheet', { scaleY: 0.08, svgOrigin: '85 30', duration: 0.4 }, '<')
      .from('.pa-seal', { scale: 0, rotation: -30, svgOrigin: '110 96', duration: 0.25, ease: 'back.out(1.5)' })
      .fromTo('.pa-glint', { x: 0 }, { x: 210, duration: 0.35 });
  },
  question: (tl) => {
    tl.from('.pa-curl-g', { rotation: -8, svgOrigin: '80 104', duration: 0.5 }, 0);
    draw(tl, '.pa-curl, .pa-curl-in', 0, { duration: 0.45 });
    draw(tl, '.pa-curl-edge', 0.1, { duration: 0.45 });
    tl.from('.pa-dot', { y: -14, opacity: 0, duration: 0.2 }, '-=0.1');
  },
  envelope: (tl) => {
    tl.from('.pa-flapOpen', { scaleY: 0, svgOrigin: '85 66', duration: 0.3 }).from('.pa-letter', { y: 34, duration: 0.4 }, '-=0.05');
  },
  briefcase: (tl) => {
    tl.from('.pa-case', { y: 16, duration: 0.35 })
      .from('.pa-clasp', { rotation: -28, svgOrigin: '80 76', duration: 0.2 })
      .from('.pa-lid', { y: 3, duration: 0.15 })
      .from('.pa-docs', { y: 22, duration: 0.35 }, '<');
  },
  resume: (tl) => {
    tl.from('.pa-cv', { x: -30, rotation: -8, svgOrigin: '66 120', opacity: 0, duration: 0.35 })
      .from('.pa-check', { x: 20, opacity: 0, duration: 0.3 }, '<0.05');
    draw(tl, '.pa-tick', '>', { stagger: 0.08, duration: 0.15 });
    tl.from('.pa-clip', { y: -14, opacity: 0, duration: 0.2 });
  },
  megaphone: (tl) => {
    tl.from('.pa-mega', { rotation: -14, svgOrigin: '40 92', duration: 0.35 }).from('.pa-card', { y: 10, opacity: 0, duration: 0.25 }, '<0.1');
    draw(tl, '.pa-wave', '>', { stagger: 0.12 });
  },
  spreadsheet: (tl) => {
    tl.from('.pa-sheet', { scaleY: 0.2, svgOrigin: '86 120', opacity: 0, duration: 0.3 }).from('.pa-bar', {
      scaleY: 0,
      transformOrigin: '50% 100%',
      stagger: 0.07,
      duration: 0.2,
    });
    draw(tl, '.pa-traj', '>', { duration: 0.3 });
    tl.from('.pa-traj-tip', { opacity: 0, duration: 0.05 });
  },
  microscope: (tl) => {
    tl.from('.pa-scope', { rotation: -7, svgOrigin: '76 140', duration: 0.4 })
      .from('.pa-tube', { y: -12, duration: 0.3 }, '<0.1')
      .fromTo('.pa-light', { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 0.9, scale: 1, duration: 0.2 });
  },
  parcel: (tl) => {
    tl.from('.pa-parcel', { x: -34, y: 7.5, duration: 0.4 });
    draw(tl, '.pa-arrow', '>', { stagger: 0.1 });
  },
  cloud: (tl) => {
    tl.from('.pa-cloud', { scale: 0.88, y: 8, transformOrigin: '50% 100%', opacity: 0, duration: 0.35 });
    draw(tl, '.pa-link', '>', { stagger: 0.05, duration: 0.2 });
    tl.from('.pa-node', { scale: 0, transformOrigin: '50% 50%', stagger: 0.04, duration: 0.15 }, '-=0.2');
  },
};

/**
 * Scroll-linked assembly for a paper accent: plays as the accent enters (top 92% → top 48% of the viewport), reverses
 * when scrolling back and rests in its composed pose. Nothing runs offscreen or between scroll updates; reduced motion
 * keeps the static pose.
 */
export function PaperMotion({ variant, className, children }: { variant: PaperVariant; className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced || !root.current) return;
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: root.current, start: 'top 92%', end: 'top 48%', scrub: 0.5 },
      });
      tl.from('.pa-svg', { y: 18, duration: 0.4, ease: 'power1.out' }, 0).from('.pa-shadow', { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.3 }, 0);
      MOTIONS[variant](tl);
    },
    { scope: root, dependencies: [reduced, variant], revertOnUpdate: true },
  );
  return (
    <div ref={root} className={className} data-variant={variant} aria-hidden="true">
      {children}
    </div>
  );
}
