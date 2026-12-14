import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DISTANCE, DURATION, EASE, REVEAL_START, STAGGER } from '../config/motionTokens';

/**
 * Progressive-enhancement scroll reveals for every public page.
 *
 * Rules that keep content safe:
 *  - The server HTML is always fully visible. Initial (hidden) states are applied here, in the
 *    browser, and ONLY to elements that are still below the fold when this runs.
 *  - Every tween clears its inline styles on completion, so settled content is exactly the approved design.
 *  - Elements that already own a CSS animation or transform (logo marquees, statistics, tilt cards
 *    while hovered, the hero) are excluded so two engines never animate the same property.
 *  - Returns a cleanup that reverts everything (route change, reduced-motion toggle).
 */

// Containers whose direct children are revealed as a staggered group.
const GROUPS = [
  '.grid',
  '.sq-grid',
  '.spec-chips',
  '.tl-grid',
  '.acc',
  '.aw-grid',
  '.gal-grid',
  '.area-grid',
  '.pathway',
  '.ready-band',
  '.ex-body',
  '.tick-list',
  '.htl-rail ol',
  '.htl-full',
  '[data-reveal-group]',
].join(',');

// Never touch these (own animation, interactive state, or overlays).
const EXCLUDE = '.hero, .lmq, .lstats, .hero-proof, .modal, .drawer, .lb, [data-no-reveal], .reveal, [aria-hidden="true"], .mega, .dd';

const TEXT_BLOCKS = [
  '.section-head > p',
  '.lshow-head > p',
  '.lede',
  'h2:not([data-split]) + p',
  'h2:not([data-split]) + p.muted',
  '.cpath-intro p',
  '.bridge2-intro p',
].join(',');

export function initScrollReveals(root: HTMLElement, opts: { mobile: boolean }): () => void {
  const d = opts.mobile ? DISTANCE.mobile : DISTANCE.desktop;
  const fold = window.innerHeight * 0.92;
  const used = new WeakSet<Element>();

  const eligible = (el: Element) => {
    if (used.has(el) || el.closest(EXCLUDE)) return false;
    // Already on screen (or above it) when we start → leave it exactly as rendered.
    if (el.getBoundingClientRect().top < fold) return false;
    // Skip invisible nodes (display:none panels, collapsed accordions).
    if ((el as HTMLElement).offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
    return true;
  };
  const claim = <T extends Element>(list: Iterable<T>) => {
    const out: T[] = [];
    for (const el of list) {
      if (eligible(el)) {
        used.add(el);
        out.push(el);
      }
    }
    return out;
  };
  const q = (sel: string) => root.querySelectorAll(sel);

  const ctx = gsap.context(() => {
    // 1. Split headings: words rise out of their masks.
    for (const h of claim(q('[data-split="scroll"]'))) {
      const words = h.querySelectorAll('.ah-i');
      h.classList.add('ah-armed');
      gsap.from(words, {
        yPercent: 108,
        opacity: 0,
        duration: DURATION.text,
        ease: EASE.outStrong,
        stagger: STAGGER.words,
        clearProps: 'transform,opacity',
        onComplete: () => h.classList.remove('ah-armed'),
        scrollTrigger: { trigger: h, start: REVEAL_START, once: true },
      });
    }

    // 2. Eyebrows: short slide + fade.
    for (const el of claim(q('.eyebrow'))) {
      gsap.from(el, {
        x: -d.eyebrow,
        opacity: 0,
        duration: 0.6,
        ease: EASE.out,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
      });
    }

    // 3. Plain section headings.
    for (const el of claim(q('h2:not([data-split]), .section-head h3, .lgroup'))) {
      if (el.closest(GROUPS)) continue;
      gsap.from(el, {
        y: d.text,
        opacity: 0,
        duration: DURATION.text,
        ease: EASE.out,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
      });
    }

    // 4. Intro paragraphs follow their heading.
    for (const el of claim(q(TEXT_BLOCKS))) {
      gsap.from(el, {
        y: d.text * 0.6,
        opacity: 0,
        duration: DURATION.text,
        delay: 0.12,
        ease: EASE.out,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
      });
    }

    // 5. Photographs: rise + settle the image scale inside its fixed frame (no crop change at rest).
    for (const fig of claim(q('.ph, .disc-photo, .lead-photo, .lead1-photo'))) {
      const img = fig.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 90%', once: true } });
      tl.from(fig, { y: d.image, opacity: 0, duration: DURATION.image * 0.8, ease: EASE.out, clearProps: 'transform,opacity' }, 0);
      if (img) tl.from(img, { scale: 1.08, duration: DURATION.image, ease: EASE.expo, clearProps: 'transform' }, 0);
    }

    // 6. Card / list groups: natural stagger per row, batched so a fast scroll reveals together.
    const items: HTMLElement[] = [];
    for (const g of q(GROUPS)) {
      if (g.closest(EXCLUDE)) continue;
      items.push(...claim(Array.from(g.children) as HTMLElement[]));
    }
    if (items.length) {
      // Cards swing in on their left edge (a restrained version of a page-turn), small lists simply rise.
      const flip = (el: HTMLElement) => !opts.mobile && el.offsetWidth > 180 && el.offsetHeight > 90;
      gsap.set(items, {
        y: d.card,
        opacity: 0,
        transition: 'none',
        rotationY: (_i: number, el: HTMLElement) => (flip(el) ? -24 : 0),
        rotationX: (_i: number, el: HTMLElement) => (flip(el) ? 6 : 0),
        transformPerspective: 1000,
        transformOrigin: '0% 50%',
      });
      ScrollTrigger.batch(items, {
        start: REVEAL_START,
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            rotationY: 0,
            rotationX: 0,
            duration: DURATION.card * 1.25,
            ease: EASE.out,
            stagger: STAGGER.items,
            overwrite: true,
            clearProps: 'transform,opacity,transition,transformOrigin',
          }),
      });
    }

    // 7. Stand-alone call-to-action buttons at the end of a section.
    for (const el of claim(q('.wrap > .btn, .wrap > div > .btn:last-child, .lshow-foot > .btn'))) {
      gsap.from(el, {
        y: 14,
        opacity: 0,
        duration: 0.6,
        ease: EASE.out,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      });
    }

    // 7b. Heritage timeline: the rail draws from left to right and each milestone steps in after it.
    for (const rail of q('.htl-rail')) {
      const lis = claim(Array.from(rail.children) as HTMLElement[]);
      if (!lis.length) continue;
      const tl = gsap.timeline({ scrollTrigger: { trigger: rail, start: 'top 85%', once: true } });
      tl.from(lis, { clipPath: 'inset(0 100% 0 0)', duration: 0.7, ease: 'power2.inOut', stagger: 0.18, clearProps: 'clipPath' });
      tl.from(lis, { y: 18, opacity: 0, duration: 0.5, ease: EASE.out, stagger: 0.18, clearProps: 'transform,opacity' }, 0.25);
    }

    // 8. Remaining cards that are not inside a group (single feature cards, forms).
    for (const el of claim(q('.wrap > .card, .cp-home-grid > .card, .enquire-grid > .card'))) {
      gsap.from(el, {
        y: d.card,
        opacity: 0,
        duration: DURATION.card,
        ease: EASE.out,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
      });
    }
  }, root);

  // Keyboard / screen-reader focus must never land on something still invisible: finish its reveal now.
  const onFocus = (e: FocusEvent) => {
    for (let el = e.target as Element | null; el && el !== root; el = el.parentElement) {
      if (!used.has(el)) continue;
      // Batched items have no tween until they enter view, so finish any tween and then force the final state.
      gsap.getTweensOf(el).forEach((t) => t.progress(1).kill());
      gsap.set(el, { clearProps: 'transform,opacity,transition' });
    }
  };
  // Printing shows everything exactly as designed.
  const onPrint = () => ctx.revert();
  root.addEventListener('focusin', onFocus);
  window.addEventListener('beforeprint', onPrint);

  // Jumping past a trigger (anchor link, fast scroll, refresh mid-page) still fires onEnter, so nothing
  // stays hidden; ctx.revert() removes every inline style if motion is switched off.
  return () => {
    root.removeEventListener('focusin', onFocus);
    window.removeEventListener('beforeprint', onPrint);
    ctx.revert();
  };
}

/** Restrained parallax for the hero photo collage (desktop only). */
export function initHeroParallax(root: HTMLElement): () => void {
  const hero = root.querySelector<HTMLElement>('.hero');
  if (!hero) return () => {};
  let ctx: gsap.Context | null = null;
  let cancelled = false;
  // Wait for the CSS entrance (mo-* keyframes) to finish: GSAP folds any in-flight translate/scale/rotate
  // into its own transform, which would freeze the photos and seal mid-entrance.
  const entrance = hero
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('mo-'))
    .map((a) => a.finished.catch(() => undefined));
  Promise.all(entrance).then(() => {
    if (cancelled) return;
    ctx = gsap.context(() => {
      const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to('.hero-ph1', { y: -24, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-ph2', { y: -56, ease: 'none', scrollTrigger: st });
      gsap.to('.seal', { y: -80, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-art .hb', { y: 36, ease: 'none', scrollTrigger: st });
      // The hero copy tips back into depth as the visitor scrolls away (and returns when scrolling up).
      gsap.to('.hero-copy', {
        rotationX: 16,
        z: -140,
        opacity: 0.35,
        transformPerspective: 1100,
        transformOrigin: '50% 100%',
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 15%', scrub: 0.5 },
      });
    }, hero);
  });
  return () => {
    cancelled = true;
    ctx?.revert();
  };
}
