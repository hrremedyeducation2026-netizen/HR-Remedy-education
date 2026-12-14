'use client';
/* eslint-disable react-hooks/immutability, react-hooks/refs -- React Three Fiber scenes
   mutate three.js objects and a shared frame-state object imperatively inside useFrame / rAF callbacks by design,
   so no React re-render happens per frame. */

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { KnowledgeNetwork, type SceneState } from './KnowledgeNetwork';
import { ScrollMapper } from './scrollMapper';
import type { MotionTier } from '../config/device';

const TIER = {
  desktop: { nodes: 150, dpr: 1.5, aa: true, idle: true, pointer: true, strength: 1 },
  tablet: { nodes: 100, dpr: 1.25, aa: true, idle: false, pointer: false, strength: 0.8 },
  // On phones the text runs full-width over the network, so it is kept faint.
  mobile: { nodes: 64, dpr: 1, aa: false, idle: false, pointer: false, strength: 0.5 },
} as const;

type Props = {
  tier: Exclude<MotionTier, 'static'>;
  /** Bumped by the layer on route changes so section markers are measured again. */
  routeKey: string;
  layerRef: React.RefObject<HTMLDivElement | null>;
  onDegrade: () => void;
};

/**
 * Schedules frames: renders while the scene is moving (scroll, pointer, damping) and, on desktop,
 * a throttled 30 fps idle drift. Stops entirely when the tab is hidden, when the footer has faded
 * the canvas out, or when the scene has settled and idle motion is off.
 */
function Scheduler({ state, tier, routeKey, layerRef, onDegrade }: Props & { state: SceneState }) {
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

      const moving = Math.abs(ds) > 0.0005 || Math.abs(dpx) + Math.abs(dpy) > 0.001 || Math.abs(fade - state.fade) > 0.002;
      const visible = state.fade * 1 > 0.01;
      let render = false;
      if (visible && moving) render = true;
      else if (visible && cfg.idle && now - lastIdle > 33) render = true;
      if (render) {
        if (cfg.idle) state.time += dt;
        lastIdle = now;
        invalidate();
        if (layerRef.current) layerRef.current.style.opacity = String(state.opacity * cfg.strength);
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
  }, [mapper, state, cfg, invalidate, gl, layerRef, onDegrade]);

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
  const state = useRef<SceneState>({ s: 0, fade: 1, px: 0, py: 0, time: 0, idle: cfg.idle, opacity: 0 }).current;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, Math.min(cfg.dpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
      gl={{ antialias: cfg.aa, alpha: true, powerPreference: 'low-power', stencil: false, depth: false, preserveDrawingBuffer: false }}
      camera={{ fov: 42, near: 0.1, far: 120, position: [0, 0, 16] }}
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
      <KnowledgeNetwork count={cfg.nodes} state={state} maxLen={props.tier === 'mobile' ? 3.8 : 3.4} />
    </Canvas>
  );
}
