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
    const go = () => !cancelled && setTier(detectTier());
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    // Wait for the page (LCP image, fonts) before fetching the 3D bundle.
    const schedule = () => (ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
    };
  }, [excluded, tier]);

  const degrade = useCallback(() => setTier('static'), []);

  if (excluded || !tier) return null;
  const mode: MotionTier = reduced ? 'static' : tier;

  return (
    <div ref={layer} className={`bg3d bg3d-${mode}`} aria-hidden="true">
      {mode === 'static' ? <StaticFallback /> : <BackgroundScene tier={mode} routeKey={pathname} layerRef={layer} onDegrade={degrade} />}
    </div>
  );
}
