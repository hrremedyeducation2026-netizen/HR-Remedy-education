'use client';
/* eslint-disable react-hooks/immutability, react-hooks/refs -- React Three Fiber scenes
   mutate three.js objects and a shared frame-state object imperatively inside useFrame / rAF callbacks by design,
   so no React re-render happens per frame. */

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { BridgeJourney, type SceneState } from './BridgeJourney';
import { ScrollMapper } from './scrollMapper';
import type { MotionTier } from '../config/device';

const TIER = {
  desktop: { quality: { particles: 650, tube: 220, trails: true, narrow: false }, dpr: 1.5, aa: true, idle: true, pointer: true, strength: 1 },
  tablet: { quality: { particles: 380, tube: 160, trails: false, narrow: false }, dpr: 1.25, aa: true, idle: false, pointer: false, strength: 0.85 },
  // On phones the text runs full-width over the scene, so it is a little softer.
  mobile: { quality: { particles: 220, tube: 120, trails: false, narrow: true }, dpr: 1.5, aa: true, idle: false, pointer: false, strength: 0.7 },
} as const;

type Props = {
  tier: Exclude<MotionTier, 'static'>;
  /** Bumped by the layer on route changes so section markers are measured again. */
  routeKey: string;
  layerRef: React.RefObject<HTMLDivElement | null>;
  onDegrade: () => void;
  /** Inner pages: most sections have no tinted backdrop, so the journey is kept softer behind text. */
  subtle?: boolean;
};

/**
 * Schedules frames: renders while the scene is moving (scroll, pointer, damping) and, on desktop,
 * a throttled 30 fps idle drift. Stops entirely when the tab is hidden, when the footer has faded
 * the canvas out, or when the scene has settled and idle motion is off.
 */
function Scheduler({ state, tier, routeKey, layerRef, onDegrade, subtle }: Props & { state: SceneState }) {
  const { invalidate, gl } = useThree();
  const cfg = TIER[tier];
  const mapper = useMemo(() => new ScrollMapper(), []);

  useEffect(() => {
    let raf = 0;
    let running = false;
    let last = performance.now();
    let lastIdle = 0;
    let settledFor = 0;
    let tx = 0;
    let ty = 0;
    // Performance watchdog: rolling average of frame intervals while actively rendering.
    let samples = 0;
    let slowSum = 0;
    let dprDropped = false;

    const measure = () => mapper.measure();
    measure();
    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { s, fade } = mapper.read();
      const k = 1 - Math.exp(-dt * 3.2);
      const ds = s - state.s;
      state.s += ds * k;
      state.fade += (fade - state.fade) * (1 - Math.exp(-dt * 6));
      const dpx = tx - state.px;
      const dpy = ty - state.py;
      state.px += dpx * (1 - Math.exp(-dt * 2.5));
      state.py += dpy * (1 - Math.exp(-dt * 2.5));

      // One-off build-in of the bridge (runs on every tier, ~2.4 s).
      const building = state.intro < 1;
      if (building) state.intro = Math.min(1, state.intro + dt / 2.4);
      const moving = building || Math.abs(ds) > 0.0005 || Math.abs(dpx) + Math.abs(dpy) > 0.001 || Math.abs(fade - state.fade) > 0.002;
      const visible = state.fade * 1 > 0.01;
      let render = false;
      if (visible && moving) render = true;
      else if (visible && cfg.idle && now - lastIdle > 33) render = true;
      if (render) {
        if (cfg.idle) state.time += dt;
        lastIdle = now;
        invalidate();
        if (layerRef.current) layerRef.current.style.opacity = String(state.opacity * cfg.strength * (subtle ? 0.45 : 1));
        // Watchdog (only meaningful while frames are continuous).
        if (moving && dt > 0) {
          samples++;
          slowSum += dt;
          if (samples >= 90) {
            const avg = slowSum / samples;
            samples = 0;
            slowSum = 0;
            if (avg > 0.045) {
              if (!dprDropped) {
                dprDropped = true;
                gl.setPixelRatio(1);
              } else {
                onDegrade();
                return;
              }
            }
          }
        }
      }
      if (!visible && layerRef.current) layerRef.current.style.opacity = '0';

      settledFor = moving ? 0 : settledFor + dt;
      if (!cfg.idle && settledFor > 0.6) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const onScroll = () => start();
    const onPointer = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      start();
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
      } else start();
    };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => {
        measure();
        start();
      }, 150);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);

    window.addEventListener('scroll', onScroll, { passive: true });
    if (cfg.pointer) window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    // Snap to the current position on first paint (no sweep from the hero on a mid-page reload).
    state.s = mapper.read().s;
    state.fade = mapper.read().fade;
    start();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mapper, state, cfg, invalidate, gl, layerRef, onDegrade, subtle]);

  // Route change: re-measure the new page's sections after it has painted.
  useEffect(() => {
    const id1 = requestAnimationFrame(() => requestAnimationFrame(() => mapper.measure()));
    const id2 = window.setTimeout(() => mapper.measure(), 700);
    window.dispatchEvent(new Event('scroll'));
    return () => {
      cancelAnimationFrame(id1);
      clearTimeout(id2);
    };
  }, [routeKey, mapper]);

  return null;
}

export default function BackgroundScene(props: Props) {
  const cfg = TIER[props.tier];
  const state = useRef<SceneState>({ s: 0, fade: 1, px: 0, py: 0, time: 0, idle: cfg.idle, opacity: 0, intro: 0 }).current;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, Math.min(cfg.dpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
      gl={{ antialias: cfg.aa, alpha: true, powerPreference: 'default', stencil: false, depth: true, preserveDrawingBuffer: false }}
      camera={{ fov: 48, near: 0.1, far: 220, position: [-12, 3.5, 18] }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
      tabIndex={-1}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.domElement.setAttribute('role', 'presentation');
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          props.onDegrade();
        });
      }}
    >
      <Scheduler {...props} state={state} />
      <BridgeJourney state={state} quality={cfg.quality} />
    </Canvas>
  );
}
