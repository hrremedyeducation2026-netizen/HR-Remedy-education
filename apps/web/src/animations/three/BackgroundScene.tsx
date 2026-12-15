'use client';
/* eslint-disable react-hooks/immutability, react-hooks/refs -- React Three Fiber scenes
   mutate three.js objects and a shared frame-state object imperatively inside useFrame / rAF callbacks by design,
   so no React re-render happens per frame. */

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CareerJourney, type SceneState } from './CareerJourney';
import { QUALITY } from './journeyConfig';
import { ScrollMapper } from './scrollMapper';
import { StageRegions } from './stageRegions';
import type { MotionTier } from '../config/device';

type Props = {
  tier: Exclude<MotionTier, 'static'>;
  /** Bumped by the layer on route changes so sections are measured again. */
  routeKey: string;
  layerRef: React.RefObject<HTMLDivElement | null>;
  onDegrade: () => void;
  onLive: () => void;
};

/**
 * One render loop, driven by scroll / pointer / damping. It renders only while a stage section is on screen
 * and something is still moving (scroll, pointer, the short settle-in or damping), stops when the tab is
 * hidden, and degrades to the static illustration if frames stay slow after lowering the pixel ratio.
 */
function Scheduler({ state, tier, routeKey, layerRef, onDegrade, onLive }: Props & { state: SceneState }) {
  const { invalidate, gl, size } = useThree();
  const cfg = QUALITY[tier];
  const mapper = useMemo(() => new ScrollMapper(), []);
  const regions = useMemo(() => new StageRegions(), []);
  const sizeRef = useRef(size);
  sizeRef.current = size;

  useEffect(() => {
    let raf = 0;
    let running = false;
    let last = performance.now();
    let lastIdle = 0;
    let settledFor = 0;
    let tx = 0;
    let ty = 0;
    let lastY = window.scrollY;
    let vel = 0;
    let samples = 0;
    let slowSum = 0;
    let dprDropped = false;
    let announced = false;

    const measure = () => {
      mapper.measure();
      regions.measure();
    };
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
      const { s, fade, t } = mapper.read();
      // Scroll velocity (normalised), damped; fast flicks are clamped so the form never thrashes.
      const y = window.scrollY;
      const inst = dt > 0 ? Math.max(-1, Math.min(1, (y - lastY) / Math.max(1, window.innerHeight) / dt / 2.5)) : 0;
      lastY = y;
      vel += (inst - vel) * (1 - Math.exp(-dt * 4));
      const ds = s - state.s;
      state.s += ds * (1 - Math.exp(-dt * 3.4));
      const dtt = t - state.t;
      state.t += dtt * (1 - Math.exp(-dt * 3.4));
      state.v = vel;
      state.fade += (fade - state.fade) * (1 - Math.exp(-dt * 6));
      const dpx = tx - state.px;
      const dpy = ty - state.py;
      state.px += dpx * (1 - Math.exp(-dt * 2.6));
      state.py += dpy * (1 - Math.exp(-dt * 2.6));

      // Settle-in after the canvas appears: under a second, then the scene moves only with the visitor.
      const building = state.intro < 1;
      if (building) state.intro = Math.min(1, state.intro + dt / 0.85);
      // A student-success video is playing: the scene recedes and holds still (see VideoCard).
      const hushTarget = document.documentElement.hasAttribute('data-video-playing') ? 1 : 0;
      const dh = hushTarget - state.hush;
      state.hush += dh * (1 - Math.exp(-dt * 5));
      const rects = regions.update(sizeRef.current.width, sizeRef.current.height);
      state.rects = rects;
      // Anchor: follows its element closely (slightly damped, so stage changes glide instead of jumping).
      const a = regions.anchorY;
      const da = Number.isNaN(a) || Number.isNaN(state.anchor) ? 0 : a - state.anchor;
      state.anchor = Number.isNaN(a) ? NaN : Number.isNaN(state.anchor) ? a : state.anchor + da * (1 - Math.exp(-dt * 9));
      const ax = regions.anchorX;
      state.anchorX = Number.isNaN(ax) ? NaN : Number.isNaN(state.anchorX) ? ax : state.anchorX + (ax - state.anchorX) * (1 - Math.exp(-dt * 9));
      state.anchorW = regions.anchorW;
      state.anchorH = regions.anchorH;
      const visible = rects.length > 0;
      const moving = building || Math.abs(dh) > 0.004 || Math.abs(ds) > 0.0004 || Math.abs(dtt) > 0.00004 || Math.abs(vel) > 0.002 || Math.abs(da) > 0.002 || Math.abs(dpx) + Math.abs(dpy) > 0.001;

      let render = false;
      if (visible && moving) render = true;
      else if (visible && cfg.idle && now - lastIdle > 33) render = true;
      if (render) {
        lastIdle = now;
        invalidate();
        if (!announced) {
          announced = true;
          onLive();
        }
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
      if (layerRef.current) layerRef.current.style.opacity = visible ? String(state.opacity) : '0';
      // While a video plays, scroll velocity no longer animates the scene.
      if (state.hush > 0.5) state.v = 0;

      settledFor = moving ? 0 : settledFor + dt;
      if ((!cfg.idle || !visible) && settledFor > 0.6) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const onScroll = () => start();
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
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
    const first = mapper.read();
    state.s = first.s;
    state.t = first.t;
    state.fade = first.fade;
    start();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mapper, regions, state, cfg, invalidate, gl, layerRef, onDegrade, onLive]);

  // Route change: measure the new page's sections after it has painted.
  useEffect(() => {
    const id1 = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        mapper.measure();
        regions.measure();
      }),
    );
    const id2 = window.setTimeout(() => {
      mapper.measure();
      regions.measure();
      window.dispatchEvent(new Event('scroll'));
    }, 700);
    window.dispatchEvent(new Event('scroll'));
    return () => {
      cancelAnimationFrame(id1);
      clearTimeout(id2);
    };
  }, [routeKey, mapper, regions]);

  return null;
}

export default function BackgroundScene(props: Props) {
  const cfg = QUALITY[props.tier];
  const state = useRef<SceneState>({ s: 0, t: 0, v: 0, fade: 1, px: 0, py: 0, time: 0, intro: 0, opacity: 0, hush: 0, rects: [], anchor: NaN, anchorX: NaN, anchorW: 0, anchorH: 0 }).current;

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, Math.min(cfg.dpr, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
      gl={{ antialias: cfg.aa, alpha: true, powerPreference: 'high-performance', stencil: false, depth: true, preserveDrawingBuffer: false }}
      camera={{ fov: 34, near: 0.1, far: 80, position: [0, 2, 12] }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      aria-hidden="true"
      tabIndex={-1}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.autoClear = false;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.domElement.setAttribute('role', 'presentation');
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          props.onDegrade();
        });
      }}
    >
      <Scheduler {...props} state={state} />
      <CareerJourney state={state} quality={cfg} />
    </Canvas>
  );
}
