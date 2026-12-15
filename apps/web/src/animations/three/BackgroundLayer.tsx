'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { detectTier, type MotionTier } from '../config/device';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Three.js + React Three Fiber are only downloaded after the page has loaded, never on the server.
const BackgroundScene = dynamic(() => import('./BackgroundScene'), { ssr: false });

/** Portal, admin and transactional screens never get the sculpture. */
const EXCLUDED = /^\/(dashboard|admin|counsellor|trainer|checkout|login|register|forgot-password|reset-password|verify-email)(\/|$)/;

const LIVE = 'c3d-live';

/**
 * Hosts the single WebGL canvas for "The Career Journey". The canvas is mounted only on pages that mark
 * sections with `data-stage`, only after the page has loaded, and only on devices that can run it. Everywhere
 * else (reduced motion, no WebGL, Save-Data, low memory, slow frames) the server-rendered still illustration in
 * the hero (JourneyStill) and the designed section surfaces stand on their own.
 */
export function BackgroundLayer() {
  const pathname = usePathname() ?? '/';
  const reduced = useReducedMotion();
  const [tier, setTier] = useState<MotionTier | null>(null);
  const [hasStages, setHasStages] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const excluded = EXCLUDED.test(pathname);

  // Does this route declare any stage sections?
  useEffect(() => {
    const check = () => setHasStages(!!document.querySelector('#main [data-stage]'));
    check();
    const id = window.setTimeout(check, 400);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    if (excluded || tier || !hasStages) return;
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
      // Phones and tablets fetch the 3D bundle on the first interaction, so it never competes with first load.
      if (t === 'mobile' || t === 'tablet') INPUT.forEach((e) => window.addEventListener(e, onInput, { once: true, passive: true }));
      else setTier(t);
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    // After the load event (LCP image, fonts) and a quiet main thread. The server-rendered still of the sculpture
    // holds the hero until then, so a later start costs nothing visually but keeps parsing and shader compilation
    // away from first-load interactivity.
    const schedule = () => (ric ? ric(go, { timeout: 2500 }) : window.setTimeout(go, 1200));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      cancelled = true;
      stopWaiting();
      window.removeEventListener('load', schedule);
    };
  }, [excluded, tier, hasStages]);

  const degrade = useCallback(() => {
    document.documentElement.classList.remove(LIVE);
    setTier('static');
  }, []);
  const live = useCallback(() => document.documentElement.classList.add(LIVE), []);

  const mode: MotionTier | null = !tier ? null : reduced ? 'static' : tier;
  const active = !excluded && hasStages && mode && mode !== 'static';

  useEffect(() => {
    if (!active) document.documentElement.classList.remove(LIVE);
  }, [active]);

  if (!active) return null;

  return (
    <div ref={layer} className={`bg3d bg3d-${mode}`} aria-hidden="true">
      <BackgroundScene tier={mode} routeKey={pathname} layerRef={layer} onDegrade={degrade} onLive={live} />
    </div>
  );
}
