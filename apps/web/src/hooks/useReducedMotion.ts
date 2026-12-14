import { useEffect, useState } from 'react';

/** True when the OS asks for reduced motion OR the site's own motion toggle is set to "reduce".
 *  JS-driven animations (Web Animations API, count-ups) must check this: the CSS reduced-motion rule does not stop them. */
export function prefersReduced(): boolean {
  if (typeof window === 'undefined') return true;
  return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
}

export function useReducedMotion(): boolean {
  const [r, setR] = useState(prefersReduced);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setR(prefersReduced());
    mq.addEventListener('change', f);
    const mo = new MutationObserver(f);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    return () => { mq.removeEventListener('change', f); mo.disconnect(); };
  }, []);
  return r;
}
