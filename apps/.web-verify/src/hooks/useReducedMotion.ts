import { useSyncExternalStore } from 'react';

/** True when the OS asks for reduced motion OR the site's own motion toggle is set to "reduce".
 *  JS-driven animations (Web Animations API, count-ups) must check this: the CSS reduced-motion rule does not stop them. */
export function prefersReduced(): boolean {
  if (typeof window === 'undefined') return true;
  return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
}

function subscribe(cb: () => void) {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    mq.removeEventListener('change', cb);
    mo.disconnect();
  };
}

/** Hydration-safe: the server (and the hydration pass) render the reduced, static variant; the client
 *  then switches to the live value without a mismatch. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReduced, () => true);
}
