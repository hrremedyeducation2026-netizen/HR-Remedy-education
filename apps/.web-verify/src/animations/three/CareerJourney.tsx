'use client';
/* eslint-disable react-hooks/immutability -- three.js objects and the shared frame state are mutated inside
   useFrame by design, so nothing re-renders in React per frame. */

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHAPTERS, EXTENT, NUMERIC_KEYS, type Pose, type Quality } from './journeyConfig';
import { buildJourney, type Frame } from './journeyObjects';
import type { Rect } from './stageRegions';
import { clamp01, smooth } from './sceneData';

/** Shared, mutable per-frame state written by the scheduler (BackgroundScene.tsx) and read by the scene. */
export type SceneState = {
  /** Continuous scene coordinate 0 … CHAPTERS.length-1, from real section positions. */
  s: number;
  /** Page progress 0–1 (drives the globe turn, the skill orbit and the travelling light). */
  t: number;
  /** Damped scroll velocity, -1 … 1. */
  v: number;
  /** 0–1 fade as the footer arrives. */
  fade: number;
  /** Damped pointer, -1 … 1. */
  px: number;
  py: number;
  /** Kept for the scheduler's idle clock (no tier uses idle motion). */
  time: number;
  /** 0–1 one-off settle-in after the canvas appears (< 1 s). */
  intro: number;
  /** Layer opacity requested for the current frame. */
  opacity: number;
  /** 0–1: a student-success video is playing; the scene recedes. */
  hush: number;
  /** Viewport rectangles the scene may be drawn into (see stageRegions.ts). */
  rects: Rect[];
  /** Vertical centre (-1 … 1) of the anchoring element, NaN if none. */
  anchor: number;
  /** Horizontal centre (-1 … 1) of the anchoring element, NaN if none (wide viewports only). */
  anchorX: number;
  /** Anchor size in CSS pixels (0 if none). */
  anchorW: number;
  anchorH: number;
};

const LAST = CHAPTERS.length - 1;
const DEG = Math.PI / 180;
const FOV = 34;
const REF_DIST = 11;

function sph([az, el, d]: [number, number, number], t: [number, number, number]) {
  return new THREE.Vector3(t[0] + d * Math.cos(el * DEG) * Math.sin(az * DEG), t[1] + d * Math.sin(el * DEG), t[2] + d * Math.cos(el * DEG) * Math.cos(az * DEG));
}
// Camera journey: one smooth curve through every chapter's camera position, and one for the look-at point.
const CAM_PATH = new THREE.CatmullRomCurve3(CHAPTERS.map((c) => sph(c.cam, c.target)), false, 'centripetal');
const TARGET_PATH = new THREE.CatmullRomCurve3(CHAPTERS.map((c) => new THREE.Vector3(...c.target)), false, 'centripetal');

function poseAt(s: number, out: Pose, narrow: boolean) {
  const i0 = Math.max(0, Math.min(LAST, Math.floor(s)));
  const i1 = Math.min(LAST, i0 + 1);
  const f = smooth(clamp01(s - i0));
  const a = CHAPTERS[i0];
  const b = CHAPTERS[i1];
  for (const k of NUMERIC_KEYS) out[k] = a[k] + (b[k] - a[k]) * f;
  const sa = narrow ? a.screenNarrow : a.screen;
  const sb = narrow ? b.screenNarrow : b.screen;
  out.screen[0] = sa[0] + (sb[0] - sa[0]) * f;
  out.screen[1] = sa[1] + (sb[1] - sa[1]) * f;
  return out;
}

export function CareerJourney({ state, quality }: { state: SceneState; quality: Quality }) {
  const { camera, size, gl, scene: three } = useThree();
  const journey = useMemo(() => buildJourney(quality), [quality]);
  const pose = useMemo<Pose>(() => ({ ...CHAPTERS[0], screen: [...CHAPTERS[0].screen] as [number, number] }), []);
  const cam = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);
  const frame = useMemo<Frame>(() => ({ pose, t: 0, v: 0, intro: 0, camera }), [pose, camera]);

  // Studio reflections for the metal and satin finishes (generated once on the GPU, no network request).
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    three.environment = env;
    three.environmentIntensity = 0.55;
    return () => {
      three.environment = null;
      env.dispose();
      pmrem.dispose();
      room.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
      });
    };
  }, [gl, three]);

  useEffect(() => () => journey.dispose(), [journey]);

  // Priority 1: this callback renders the frame itself (clipped to the stage rectangles).
  useFrame(() => {
    const { s, t, v, px, py } = state;
    const W = size.width;
    const H = size.height;
    const narrow = W / Math.max(1, H) < 0.9;
    poseAt(s, pose, narrow);
    // Anchored stages: the pose's screen position is an offset from the anchoring element, so the scene
    // scrolls with the content it belongs to instead of staying fixed while text passes over it.
    if (!Number.isNaN(state.anchor)) pose.screen[1] += state.anchor;
    if (!narrow && !Number.isNaN(state.anchorX)) pose.screen[0] += state.anchorX;

    frame.t = t;
    frame.v = v;
    frame.intro = state.intro;
    journey.update(frame);

    // Size: a share of the viewport height (dolly-ins still read as moving closer), limited by the anchor
    // width on wide screens and by the anchor box / screen width on phones.
    const ppu = H / (2 * REF_DIST * Math.tan((FOV / 2) * DEG));
    let px0 = pose.size * H;
    if (narrow) {
      if (state.anchorH > 0) px0 = state.anchorH * 0.92;
      px0 = Math.min(px0, (W * 0.96 * EXTENT.h) / EXTENT.w);
    } else if (state.anchorW > 0) {
      // Within the anchor's width (times the chapter's spill) and at most 1.25× its height, so the
      // composition stays in the negative space it was given instead of growing behind copy.
      px0 = Math.min(px0, (state.anchorW * pose.spill * EXTENT.h) / EXTENT.w, state.anchorH * 1.25);
    }
    journey.root.scale.setScalar(px0 / (EXTENT.h * ppu));

    // Camera on the journey curve, with a small pointer parallax on desktop and tablet.
    const u = clamp01(s / LAST);
    CAM_PATH.getPoint(u, cam.p);
    TARGET_PATH.getPoint(u, cam.t);
    const sc = journey.root.scale.x;
    const c = camera as THREE.PerspectiveCamera;
    // The look-at point scales with the composition; the camera keeps its authored offset from it, so the
    // root scale sets the on-screen size and a closer chapter camera reads as a dolly-in.
    cam.p.sub(cam.t);
    cam.t.multiplyScalar(sc);
    c.position.set(cam.t.x + cam.p.x + px * 0.45, cam.t.y + cam.p.y - py * 0.3, cam.t.z + cam.p.z);
    c.lookAt(cam.t);
    // Screen placement without changing perspective: shift the view window.
    c.setViewOffset(W, H, -pose.screen[0] * W * 0.5, pose.screen[1] * H * 0.5, W, H);

    state.opacity = pose.presence * (narrow ? 0.9 : 1) * (0.25 + 0.75 * state.fade) * (1 - 0.6 * state.hush) * clamp01(state.intro * 4);

    gl.setScissorTest(false);
    gl.clear(true, true, false);
    if (!state.rects.length) return;
    gl.setScissorTest(true);
    for (const rc of state.rects) {
      gl.setScissor(rc.x, H - rc.y - rc.h, rc.w, rc.h);
      gl.render(three, camera);
    }
    gl.setScissorTest(false);
  }, 1);

  return <primitive object={journey.world} />;
}
