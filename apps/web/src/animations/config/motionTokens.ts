/**
 * Central motion language for HR Remedy India Education.
 * Every GSAP / Framer Motion / CSS-driven animation reads its timing from here so the whole site
 * moves with one voice. CSS mirrors these values as custom properties in styles/motion.css.
 */

export const DURATION = {
  micro: 0.2, // hover / focus feedback
  button: 0.26,
  dropdown: 0.28,
  card: 0.65,
  text: 0.8,
  image: 1.0,
  counter: 1.7,
  page: 0.32,
} as const;

export const STAGGER = {
  words: 0.045,
  items: 0.08,
  section: 0.1,
} as const;

/** Vertical travel (px) for reveals. Mobile uses the reduced set. */
export const DISTANCE = {
  desktop: { text: 28, card: 32, image: 24, eyebrow: 16 },
  mobile: { text: 16, card: 18, image: 12, eyebrow: 10 },
} as const;

export const EASE = {
  out: 'power3.out',
  outStrong: 'power4.out',
  expo: 'expo.out',
  inOut: 'sine.inOut',
  soft: 'power2.out',
} as const;

/** Framer Motion equivalents (cubic-bezier) of the GSAP eases above. */
export const BEZIER = {
  out: [0.215, 0.61, 0.355, 1] as [number, number, number, number],
  expo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  inOut: [0.37, 0, 0.63, 1] as [number, number, number, number],
};

/** ScrollTrigger start position for entrance reveals. */
export const REVEAL_START = 'top 88%';

export const BREAKPOINTS = { mobile: 768, desktop: 1200 } as const;
