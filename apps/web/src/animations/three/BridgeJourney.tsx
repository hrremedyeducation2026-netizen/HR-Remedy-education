'use client';
/* eslint-disable react-hooks/immutability -- three.js objects and the shared frame state are mutated inside
   useFrame by design, so nothing re-renders in React per frame. */

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_COUNT, clamp01, smooth } from './sceneData';

/** Shared, mutable per-frame state written by the scheduler and read by the scene. */
export type SceneState = {
  /** Continuous scene coordinate 0 … SCENE_COUNT-1, derived from real section positions. */
  s: number;
  /** 0–1 fade as the footer arrives. */
  fade: number;
  /** Damped pointer, -1 … 1. */
  px: number;
  py: number;
  /** Seconds of idle animation time (only advances on tiers with idle motion). */
  time: number;
  idle: boolean;
  /** Layer opacity requested by the scene for the current frame. */
  opacity: number;
  /** 0–1 one-off build-in of the bridge after the canvas appears. */
  intro: number;
};

type Quality = { particles: number; tube: number; trails: boolean; narrow: boolean };

/* "A perfect bridge": HR Remedy India's own line, built as the journey from learning to employment.
   Left bank: campus blocks (learning). Deck: the training journey, one milestone ring per homepage section.
   Right bank: corporate towers (employment) that rise as the visitor reaches placements. */
const W = 14; // half span of the bridge
const H = 5.2; // arch height
const Z = 1.45; // arch plane offset either side of the deck
const LAST = SCENE_COUNT - 1;

const COL = {
  gold: 0xe0a024,
  goldLight: 0xf5b83d,
  emerald: 0x00875f,
  forest: 0x064e3b,
  teal: 0x14b8a6,
  turquoise: 0x2dd4bf,
  mint: 0x9fe3c7,
  white: 0xffffff,
};
/** Category colours (HR, Digital Marketing, Clinical Research, Pharma, Data Science, Entrepreneurship). */
const CAT = [0x047857, 0x7c3aed, 0x0369a1, 0x0f766e, 0x4338ca, 0xd97706];

const archY = (x: number) => H * (1 - (x / W) ** 2);
/** Deck x-position of a scene coordinate. */
const deckX = (s: number) => -W + 0.8 + ((2 * W - 1.6) * s) / LAST;
/** How visible the layer should be in each scene: strong at the hero and dark bands, calmer behind reading. */
const OPACITY = [1, 0.95, 0.92, 0.95, 0.92, 0.9, 0.92, 1, 0.88, 0.92, 0.88];

function basic(color: number, opacity = 1, extra: THREE.MeshBasicMaterialParameters = {}) {
  return new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, ...extra });
}
function lines(color: number, opacity: number) {
  return new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
}
function segs(pts: number[], mat: THREE.LineBasicMaterial) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(g, mat);
}
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(q: Quality) {
  const root = new THREE.Group();
  const bridge = new THREE.Group();
  root.add(bridge);

  // Twin arches (drawn in on first appearance).
  const archGeos: THREE.TubeGeometry[] = [];
  for (const z of [-Z, Z]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const x = -W + (2 * W * i) / 48;
      pts.push(new THREE.Vector3(x, archY(x), z));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), q.tube, 0.1, 8, false);
    archGeos.push(geo);
    bridge.add(new THREE.Mesh(geo, basic(COL.gold)));
  }

  // Hangers from arch to deck, and arch-to-arch bracing.
  const hang: number[] = [];
  const brace: number[] = [];
  for (let i = -7; i <= 7; i++) {
    const x = (i * W) / 7.6;
    const y = archY(x);
    if (y < 0.25) continue;
    for (const z of [-Z, Z]) hang.push(x, 0.08, z, x, y, z);
    if (i % 2 === 0) brace.push(x, y, -Z, x, y, Z);
  }
  const hangers = segs(hang, lines(COL.emerald, 0.7));
  bridge.add(hangers);
  bridge.add(segs(brace, lines(COL.gold, 0.45)));

  // Deck: translucent slab with turquoise edges and cross beams.
  const deckGeo = new THREE.BoxGeometry(2 * W, 0.16, 3.2);
  const deck = new THREE.Mesh(deckGeo, basic(COL.emerald, 0.16));
  bridge.add(deck);
  bridge.add(new THREE.LineSegments(new THREE.EdgesGeometry(deckGeo), lines(COL.teal, 0.9)));
  const cross: number[] = [];
  for (let i = -13; i <= 13; i++) cross.push(i * 1.05, 0.09, -1.6, i * 1.05, 0.09, 1.6);
  bridge.add(segs(cross, lines(COL.emerald, 0.28)));

  // Banks: a learner's start point and the employment destination.
  const startOrb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), basic(COL.white));
  startOrb.position.set(-W, 0.2, 0);
  const endOrb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), basic(COL.goldLight));
  endOrb.position.set(W, 0.2, 0);
  const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 8, 56), basic(COL.gold));
  endRing.position.set(W, 0.2, 0);
  bridge.add(startOrb, endOrb, endRing);

  // One milestone ring per homepage section; they light up once passed.
  const ringGeo = new THREE.TorusGeometry(0.55, 0.04, 8, 48);
  const coreGeo = new THREE.SphereGeometry(0.12, 12, 10);
  const milestones = Array.from({ length: SCENE_COUNT }, (_, k) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(ringGeo, basic(COL.emerald, 0.5));
    const core = new THREE.Mesh(coreGeo, basic(COL.goldLight, 0.5));
    g.add(ring, core);
    g.position.set(deckX(k), 0.78, 0);
    bridge.add(g);
    return { g, ring, core };
  });

  // "You are here": rides the deck with scroll.
  const runner = new THREE.Group();
  runner.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), basic(COL.white)));
  runner.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), basic(COL.turquoise, 0.28)));
  bridge.add(runner);

  // Light trails crossing the deck (desktop idle motion).
  const trails = q.trails
    ? Array.from({ length: 5 }, (_, k) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), basic(k % 2 ? COL.turquoise : COL.goldLight));
        bridge.add(m);
        return m;
      })
    : [];

  // Training explorer: the path branches into the six training areas.
  const branches = CAT.map((color, i) => {
    const x0 = deckX(3);
    // Fan out behind the bridge (away from the camera), each path at its own height.
    const a = (i / (CAT.length - 1)) * 2 - 1; // -1 … 1
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, 0.1, -1.4),
      new THREE.Vector3(x0 + 1.5 + i * 0.4, 0.6 + a * 0.5, -3.5),
      new THREE.Vector3(x0 + 4 + i * 1.1, 1.4 + a * 2.2, -8 - i * 0.6),
      new THREE.Vector3(x0 + 7 + i * 1.8, 2.2 + a * 4.2, -14 - i * 1.4),
    ]);
    const geo = new THREE.TubeGeometry(curve, 80, 0.055, 6, false);
    const mesh = new THREE.Mesh(geo, basic(color, 0.95));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), basic(color));
    tip.position.copy(curve.getPoint(1));
    bridge.add(mesh, tip);
    return { geo, mesh, tip, count: geo.index ? geo.index.count : 0 };
  });

  // Left bank: low campus blocks. Right bank: corporate towers that rise near placements.
  const towers: { g: THREE.Group; delay: number; corporate: boolean }[] = [];
  const tower = (x: number, z: number, w: number, h: number, edge: number, fill: number, fillA: number, corporate: boolean, delay: number) => {
    const geo = new THREE.BoxGeometry(w, h, w);
    geo.translate(0, h / 2, 0);
    const g = new THREE.Group();
    g.position.set(x, -0.1, z);
    g.add(new THREE.Mesh(geo, basic(fill, fillA)));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lines(edge, corporate ? 0.5 : 0.75)));
    root.add(g);
    towers.push({ g, delay, corporate });
  };
  for (let i = 0; i < 9; i++) tower(-W - 3 - i * 1.9, ((i % 3) - 1) * 3.2, 1.3, 0.6 + ((i * 7) % 5) * 0.4, COL.teal, COL.mint, 0.22, false, i * 0.05);
  for (let i = 0; i < 12; i++) {
    const h = 2.6 + ((i * 5) % 7) * 1.1 + i * 0.25;
    tower(W + 3 + i * 1.8, ((i % 3) - 1) * 3.4, 1.4, h, i % 3 === 0 ? COL.gold : COL.emerald, COL.forest, 0.045, true, i * 0.07);
  }

  // Achievement crystal above the destination.
  const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), basic(COL.gold, 0.55, { wireframe: true }));
  crystal.position.set(W, 7, 0);
  root.add(crystal);

  // Floor grid (water / ground plane) for depth.
  const grid = new THREE.GridHelper(96, 64, COL.emerald, COL.emerald);
  grid.position.y = -2.6;
  const gm = grid.material as THREE.Material;
  gm.transparent = true;
  gm.opacity = 0.13;
  gm.depthWrite = false;
  root.add(grid);

  // Atmosphere: soft emerald / mint / gold dust.
  const r = rng(7);
  const pos = new Float32Array(q.particles * 3);
  const col = new Float32Array(q.particles * 3);
  const palette = [new THREE.Color(COL.emerald), new THREE.Color(COL.teal), new THREE.Color(COL.goldLight), new THREE.Color(COL.mint)];
  for (let i = 0; i < q.particles; i++) {
    pos[i * 3] = (r() - 0.5) * 76;
    pos[i * 3 + 1] = r() * 20 - 3;
    pos[i * 3 + 2] = (r() - 0.5) * 40 - 6;
    const c = palette[Math.floor(r() * palette.length)];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false }));
  root.add(dust);

  return { root, bridge, archGeos, hangers, deck, milestones, runner, trails, branches, towers, crystal, endRing, dust };
}

export function BridgeJourney({ state, quality }: { state: SceneState; quality: Quality }) {
  const { camera, size } = useThree();
  const scene = useMemo(() => build(quality), [quality]);
  const look = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const root = scene.root;
    return () => {
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
    };
  }, [scene]);

  useFrame(() => {
    const { s, time, px, py } = state;
    const p = clamp01(s / LAST);
    const intro = smooth(state.intro);
    const narrow = quality.narrow || size.width / size.height < 0.9;

    // Bridge builds in: arches draw from the learner's bank, hangers and deck fade up.
    for (const g of scene.archGeos) {
      const n = g.index ? g.index.count : 0;
      g.setDrawRange(0, Math.floor((n * intro) / 3) * 3);
    }
    (scene.hangers.material as THREE.LineBasicMaterial).opacity = 0.7 * clamp01(intro * 1.4 - 0.3);
    (scene.deck.material as THREE.MeshBasicMaterial).opacity = 0.16 * intro;

    // Milestones: passed ones glow gold and grow; the next one pulses gently.
    scene.milestones.forEach(({ g, ring, core }, k) => {
      const passed = smooth(clamp01((s - k + 0.6) / 0.6));
      const rm = ring.material as THREE.MeshBasicMaterial;
      rm.color.setHex(passed > 0.5 ? COL.gold : COL.emerald);
      rm.opacity = 0.45 + passed * 0.55;
      (core.material as THREE.MeshBasicMaterial).opacity = 0.35 + passed * 0.65;
      const pulse = Math.abs(s - k) < 0.6 ? 1 + Math.sin(time * 3) * 0.06 : 1;
      g.scale.setScalar((0.85 + passed * 0.35) * pulse * (0.4 + intro * 0.6));
      ring.rotation.y = passed * Math.PI;
    });

    // The visitor's position on the bridge.
    const rx = deckX(s);
    scene.runner.position.set(rx, 0.42 + Math.sin(time * 2.2) * 0.06, 0);
    scene.trails.forEach((m, k) => {
      const t = (time * 0.05 + k * 0.2) % 1;
      m.position.set(-W + 2 * W * t, 0.3, k % 2 ? -0.75 : 0.75);
    });

    // Branching training paths grow in around the explorer and stay, thinner, afterwards.
    const grow = smooth(clamp01((s - 2.1) / 1.3));
    scene.branches.forEach(({ geo, tip, count }, i) => {
      const g = smooth(clamp01(grow * 1.25 - i * 0.05));
      geo.setDrawRange(0, Math.floor((count * g) / 3) * 3);
      tip.scale.setScalar(Math.max(0.001, g));
    });

    // Banks: campus visible from the start; corporate towers rise from career path to placements.
    const rise = clamp01((s - 4.2) / 2.4);
    for (const { g, delay, corporate } of scene.towers) {
      const k = corporate ? smooth(clamp01((rise - delay) / 0.45)) : smooth(clamp01(intro * 1.3 - delay));
      g.scale.y = Math.max(0.001, k);
    }

    scene.crystal.rotation.set(time * 0.35, time * 0.5, 0);
    scene.crystal.position.y = 7 + Math.sin(time) * 0.4;
    scene.endRing.rotation.set(time * 0.4, time * 0.8, 0);
    scene.dust.rotation.y = time * 0.01 + p * 0.25;

    // Camera crosses the bridge with scroll; the pointer adds parallax depth.
    const cx = deckX(s) * 0.9;
    const heroLift = 1.6 * (1 - smooth(clamp01(s / 1.2)));
    camera.position.set(cx + px * 1.3, 3.8 + heroLift - p * 0.9 - py * 0.8 + (narrow ? 1.2 : 0), (narrow ? 25 : 19) - p * (narrow ? 5 : 5));
    look.set(cx + 5, 1.7, 0);
    camera.lookAt(look);
    // On wide screens the hero copy sits on the left: frame the bridge to the right, easing back to centre.
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width / size.height > 1.15;
    const offset = wide ? -(2.5 + 7.5 * (1 - smooth(clamp01(s / 1.3)))) : 0;
    if (Math.abs(cam.filmOffset - offset) > 0.01) {
      cam.filmOffset = offset;
      cam.updateProjectionMatrix();
    }
    scene.root.rotation.y = px * 0.035;

    // Layer opacity for this scene (scheduler applies it to the DOM layer).
    const i0 = Math.floor(s);
    const f = s - i0;
    const o = OPACITY[Math.min(LAST, i0)] + (OPACITY[Math.min(LAST, i0 + 1)] - OPACITY[Math.min(LAST, i0)]) * f;
    state.opacity = o * (0.35 + 0.65 * state.fade) * clamp01(state.intro * 2);
  });

  return <primitive object={scene.root} />;
}
