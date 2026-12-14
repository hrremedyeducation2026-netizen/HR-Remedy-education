/**
 * Pointer-responsive 3D card tilt for the whole site, from one delegated listener.
 *
 * The pointer position over a card becomes CSS variables (--rx, --ry, --mx, --my); `styles/enhance.css`
 * turns them into a perspective transform, a lift and a moving highlight. No React state, no per-card
 * listeners, nothing on touch-only devices or with reduced motion. Leaving a card lets CSS ease it back.
 */
export const TILT_SELECTOR = [
  '.course-card',
  '.tool-card',
  '.sq-card',
  '.xp-card',
  '.video-card',
  '.lstats > div',
  '.tl-tile',
  '.ach-card',
  '.dir-card',
  '.post-card',
  '.trainer-card',
  '.cg-card',
  '.res-card',
  '.event-card',
  '.up-card',
  '.paths li',
  '.hero-proof > div',
  '[data-tilt]',
].join(', ');

/** Large media cards tilt less, so video and photos stay comfortable to look at. */
const SOFT = '.video-card, .lstats > div, .hero-proof > div, .paths li';

const MAX_Y = 7; // degrees, horizontal pointer → rotateY
const MAX_X = 6; // degrees, vertical pointer → rotateX

function reduced() {
  return document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initTilt(): () => void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const html = document.documentElement;
  html.classList.add('tilt-on');

  let el: HTMLElement | null = null;
  let raf = 0;
  let x = 0;
  let y = 0;

  const release = () => {
    if (!el) return;
    el.classList.remove('is-tilting');
    for (const p of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(p);
    el = null;
  };
  const paint = () => {
    raf = 0;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (x - r.left) / r.width)) - 0.5;
    const ny = Math.min(1, Math.max(0, (y - r.top) / r.height)) - 0.5;
    const k = el.matches(SOFT) ? 0.45 : 1;
    el.style.setProperty('--ry', `${(nx * 2 * MAX_Y * k).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-ny * 2 * MAX_X * k).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${((ny + 0.5) * 100).toFixed(1)}%`);
  };

  const over = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const t = (e.target as Element).closest<HTMLElement>(TILT_SELECTOR);
    if (t === el) return;
    release();
    if (!t || t.closest('form, [role="dialog"]')) return;
    el = t;
    el.classList.add('is-tilting');
  };
  const move = (e: PointerEvent) => {
    if (!el) return;
    x = e.clientX;
    y = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const out = (e: PointerEvent) => {
    if (el && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) release();
  };

  document.addEventListener('pointerover', over, { passive: true });
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerout', out, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    release();
    html.classList.remove('tilt-on');
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerout', out);
  };
}
