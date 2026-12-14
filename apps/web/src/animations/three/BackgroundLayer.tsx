'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { detectTier, type MotionTier } from '../config/device';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { StaticFallback } from './StaticFallback';

// Three.js + React Three Fiber are only downloaded after the page is idle, never on the server.
const BackgroundScene = dynamic(() => import('./BackgroundScene'), { ssr: false });

/** Portal, admin and transactional screens keep a plain background. */
const EXCLUDED = /^\/(dashboard|admin|counsellor|trainer|checkout|login|register|forgot-password|reset-password|verify-email)(\/|$)/;

export function BackgroundLayer() {
  const pathname = usePathname() ?? '/';
  const reduced = useReducedMotion();
  const [tier, setTier] = useState<MotionTier | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const excluded = EXCLUDED.test(pathname);

  useEffect(() => {
    if (excluded || tier) return;
    let cancelled = false;
    const INPUT = ['scroll', 'pointerdown', 'touchstart', 'keydown'] as const;
    const stopWaiting = () => INPUT.forEach((t) => window.removeEventListener(t, onInput));
    const onInput = () => {
      stopWaiting();
      if (!cancelled) setTier(detectTier());
    };
    const go = () => {
      if (cancelled) return;
      const t = detectTier();
      // Phones and tablets: fetch the 3D bundle on the first scroll/touch, so it never competes with
      // first load on a slow CPU (the hero is fully designed without it).
      if (t === 'mobile' || t === 'tablet') INPUT.forEach((e) => window.addEventListener(e, onInput, { once: true, passive: true }));
      else setTier(t);
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    // Wait for the page (LCP image, fonts) before fetching the 3D bundle.
    const schedule = () => (ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      cancelled = true;
      stopWaiting();
      window.removeEventListener('load', schedule);
    };
  }, [excluded, tier]);

  const degrade = useCallback(() => setTier('static'), []);

  if (excluded || !tier) return null;
  const mode: MotionTier = reduced ? 'static' : tier;

  return (
    <div ref={layer} className={`bg3d bg3d-${mode}`} aria-hidden="true">
      {mode === 'static' ? <StaticFallback /> : <BackgroundScene tier={mode} routeKey={pathname} layerRef={layer} onDegrade={degrade} subtle={pathname !== '/'} />}
    </div>
  );
}
