'use client';
/* eslint-disable react-hooks/immutability -- three.js objects and the shared frame state are mutated inside
   useFrame by design, so nothing re-renders in React per frame. */

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MILESTONES, NUMERIC_KEYS, PALETTE, PLATE, type Pose, type Quality } from './continuumConfig';
import { PlateGeometry } from './plateGeometry';
import type { Rect } from './stageRegions';
import { clamp01, smooth } from './sceneData';

/** Shared, mutable per-frame state written by the scheduler and read by the scene. */
export type SceneState = {
  /** Continuous scene coordinate 0 … MILESTONES.length-1, from real section positions. */
  s: number;
  /** Page progress 0–1 (drives the steady rotation while scrolling). */
  t: number;
  /** Damped scroll velocity, -1 … 1. */
  v: number;
  /** 0–1 fade as the footer arrives. */
  fade: number;
  /** Damped pointer, -1 … 1. */
  px: number;
  py: number;
  /** Seconds of idle time (advances only on tiers with idle motion). */
  time: number;
  /** 0–1 one-off build-in after the canvas appears. */
  intro: number;
  /** Layer opacity requested for the current frame. */
  opacity: number;
  /** Viewport rectangles the sculpture may be drawn into (see stageRegions.ts). */
  rects: Rect[];
  /** Phones: vertical centre (-1 … 1) of the content area the sculpture is anchored to, NaN if none. */
  anchor: number;
  /** Wide viewports: horizontal centre (-1 … 1) of the anchoring element, NaN if none. */
  anchorX: number;
};

const LAST = MILESTONES.length - 1;
const DEG = Math.PI / 180;

function sph([az, el, d]: [number, number, number], t: [number, number, number]) {
  return new THREE.Vector3(t[0] + d * Math.cos(el * DEG) * Math.sin(az * DEG), t[1] + d * Math.sin(el * DEG), t[2] + d * Math.cos(el * DEG) * Math.cos(az * DEG));
}
// Camera journey: one smooth Catmull-Rom path through every milestone's camera position, and one for the target.
const CAM_PATH = new THREE.CatmullRomCurve3(MILESTONES.map((m) => sph(m.cam, m.target)), false, 'centripetal');
const TARGET_PATH = new THREE.CatmullRomCurve3(MILESTONES.map((m) => new THREE.Vector3(...m.target)), false, 'centripetal');

function poseAt(s: number, out: Pose, narrow: boolean) {
  const i0 = Math.max(0, Math.min(LAST, Math.floor(s)));
  const i1 = Math.min(LAST, i0 + 1);
  const f = smooth(clamp01(s - i0));
  const a = MILESTONES[i0];
  const b = MILESTONES[i1];
  for (const k of NUMERIC_KEYS) out[k] = a[k] + (b[k] - a[k]) * f;
  const sa = narrow ? a.screenNarrow : a.screen;
  const sb = narrow ? b.screenNarrow : b.screen;
  out.screen[0] = sa[0] + (sb[0] - sa[0]) * f;
  out.screen[1] = sa[1] + (sb[1] - sa[1]) * f;
  return out;
}

type Group = 'midnight' | 'emerald' | 'sage' | 'top';
const groupOf = (i: number, n: number): Group => {
  const f = i / (n - 1);
  return f >= 1 ? 'top' : f < 0.27 ? 'midnight' : f < 0.56 ? 'emerald' : 'sage';
};

function build(q: Quality) {
  const n = q.plates;
  const world = new THREE.Group();
  const root = new THREE.Group();
  world.add(root);

  const plate = new PlateGeometryHolder(q, false);
  const edge = new PlateGeometryHolder(q, true);

  // MATERIAL 01 emerald: deep, satin. 02 midnight: matte structure. 03 champagne: restrained metal. 04 sage: soft support.
  const mats = {
    midnight: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide, envMapIntensity: 0.5 }),
    emerald: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.22, side: THREE.DoubleSide, envMapIntensity: 0.9 }),
    sage: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.6 }),
    top: new THREE.MeshStandardMaterial({ color: PALETTE.champagne, roughness: 0.32, metalness: 0.6, side: THREE.DoubleSide, envMapIntensity: 1.2 }),
    edge: new THREE.MeshStandardMaterial({ color: PALETTE.champagneLight, roughness: 0.28, metalness: 0.9, side: THREE.DoubleSide, envMapIntensity: 1.1 }),
  };

  const members: Record<Group, number[]> = { midnight: [], emerald: [], sage: [], top: [] };
  for (let i = 0; i < n; i++) members[groupOf(i, n)].push(i);

  const shades: Record<Exclude<Group, 'top'>, readonly string[]> = { midnight: PALETTE.midnight, emerald: PALETTE.emerald, sage: PALETTE.sage };
  const meshes = (Object.keys(members) as Group[]).map((g) => {
    const ids = members[g];
    const mesh = new THREE.InstancedMesh(plate.geo.geometry, mats[g], Math.max(1, ids.length));
    mesh.count = ids.length;
    mesh.castShadow = mesh.receiveShadow = q.shadows > 0;
    mesh.frustumCulled = false;
    if (g !== 'top') {
      const c = new THREE.Color();
      ids.forEach((_, k) => mesh.setColorAt(k, c.set(shades[g][Math.min(shades[g].length - 1, Math.round((k / Math.max(1, ids.length - 1)) * (shades[g].length - 1)))])));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    root.add(mesh);
    return { mesh, ids };
  });
  const edges = new THREE.InstancedMesh(edge.geo.geometry, mats.edge, n);
  edges.castShadow = q.shadows > 0;
  edges.frustumCulled = false;
  root.add(edges);

  // The pathway: a fine champagne line through the leading corner of every step.
  const SAMPLES = 160;
  const linePos = new Float32Array(SAMPLES * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: PALETTE.champagneLight, transparent: true, opacity: 0.75, depthWrite: false });
  const line = new THREE.Line(lineGeo, lineMat);
  line.frustumCulled = false;
  root.add(line);
  const pathPts = Array.from({ length: n }, () => new THREE.Vector3());
  const path = new THREE.CatmullRomCurve3(pathPts, false, 'centripetal');

  // Light: cool sky/ground fill, a warm key from upper left (casts the step-on-step shadows), a rim from behind.
  const hemi = new THREE.HemisphereLight(0xd4e8de, 0x0b3025, 0.4);
  const key = new THREE.DirectionalLight(0xfff3e2, 2.6);
  key.position.set(-5, 9, 7);
  const rim = new THREE.DirectionalLight(PALETTE.rimWarm, 1.8);
  rim.position.set(7, 3.5, -8);
  if (q.shadows > 0) {
    key.castShadow = true;
    key.shadow.mapSize.set(q.shadows, q.shadows);
    const c = key.shadow.camera;
    c.left = c.bottom = -5;
    c.right = c.top = 5;
    c.near = 1;
    c.far = 30;
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.03;
  }
  world.add(hemi, key, key.target, rim);

  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const corner = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const rc = (PLATE.ri + PLATE.ro) / 2;
  const matrices = Array.from({ length: n }, () => new THREE.Matrix4());
  let lastShape = -1;

  const layout = (p: Pose, intro: number, time: number, v: number) => {
    const curl = p.curl;
    if (Math.abs(curl - lastShape) > 0.0015) {
      plate.update(curl);
      edge.update(curl);
      lastShape = curl;
    }
    const k = p.straight;
    for (let i = 0; i < n; i++) {
      const m = i - (n - 1) / 2;
      // Build-in: each plate rises into place from the base, one after another.
      const pi = smooth(clamp01(intro * 1.7 - (i / n) * 0.7));
      const breathe = Math.sin(time * 0.45 + i * 0.6) * 0.02 * p.motion;
      const twist = p.twist + v * 0.08;
      const sep = p.separate * (i % 2 ? 1 : -0.6);
      const y = m * p.rise * (1 + 0.5 * p.separate) - (1 - pi) * 1.4;
      // Spiral: plates pivot about the axis. Straight: plates stand side by side along x.
      pos.set(m * p.step * k, y, (rc + sep * 0.5) * k);
      const ang = Math.PI / 2 + m * twist * (1 - 0.7 * k) + breathe + sep * 0.25 * (1 - k);
      quat.setFromAxisAngle(yAxis, ang);
      if (k < 1 && p.separate > 0) pos.addScaledVector(radial.set(Math.cos(ang), 0, -Math.sin(ang)), sep * 0.35 * (1 - k));
      const sc = 0.55 + 0.45 * pi;
      scl.set(sc, sc, sc);
      matrices[i].compose(pos, quat, scl);
    }
    for (const { mesh, ids } of meshes) {
      ids.forEach((i, j) => mesh.setMatrixAt(j, matrices[i]));
      mesh.instanceMatrix.needsUpdate = true;
    }
    for (let i = 0; i < n; i++) {
      edges.setMatrixAt(i, matrices[i]);
      // Leading outer corner of the step, just above its edge strip.
      corner.set(PLATE.ro * Math.cos(PLATE.span / 2), curl + PLATE.h / 2 + 0.05, PLATE.ro * Math.sin(PLATE.span / 2)).applyMatrix4(matrices[i]);
      pathPts[i].copy(corner);
    }
    edges.instanceMatrix.needsUpdate = true;
    for (let j = 0; j < SAMPLES; j++) {
      path.getPoint(j / (SAMPLES - 1), corner);
      linePos.set([corner.x, corner.y, corner.z], j * 3);
    }
    lineGeo.attributes.position.needsUpdate = true;
    lineMat.opacity = 0.75 * clamp01(intro * 1.5 - 0.5);
  };

  const dispose = () => {
    plate.geo.dispose();
    edge.geo.dispose();
    lineGeo.dispose();
    lineMat.dispose();
    Object.values(mats).forEach((m) => m.dispose());
    meshes.forEach(({ mesh }) => mesh.dispose());
    edges.dispose();
    key.shadow.map?.dispose();
  };

  return { world, root, layout, key, rim, hemi, dispose };
}

/** Plate or champagne edge-strip geometry for the current curl. */
class PlateGeometryHolder {
  readonly geo: PlateGeometry;
  constructor(
    q: Quality,
    private readonly isEdge: boolean,
  ) {
    this.geo = new PlateGeometry(q.segA, isEdge ? 1 : q.segR);
    this.update(0.15);
  }
  update(curl: number) {
    const { ri, ro, span, h } = PLATE;
    this.geo.update(
      this.isEdge
        ? { ri: ro - 0.055, ro: ro + 0.012, span: span + 0.004, h: 0.026, curl, li: ri, lo: ro, y0: h / 2 + 0.011 }
        : { ri, ro, span, h, curl, li: ri, lo: ro },
    );
  }
}

const cool = new THREE.Color(PALETTE.rimCool);
const warm = new THREE.Color(PALETTE.rimWarm);

export function CareerContinuum({ state, quality }: { state: SceneState; quality: Quality }) {
  const { camera, size, gl, scene: three } = useThree();
  const sculpture = useMemo(() => build(quality), [quality]);
  const pose = useMemo<Pose>(() => ({ ...MILESTONES[0], screen: [...MILESTONES[0].screen] as [number, number] }), []);
  const cam = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);

  // Studio reflections for the satin and metal finishes (generated once on the GPU, no network request).
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    three.environment = env;
    three.environmentIntensity = 0.5;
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

  useEffect(() => () => sculpture.dispose(), [sculpture]);

  // Priority 1: this callback renders the frame itself (clipped to the stage rectangles).
  useFrame(() => {
    const { s, t, v, time, px, py } = state;
    const aspect = size.width / Math.max(1, size.height);
    const narrow = aspect < 0.9;
    poseAt(s, pose, narrow);
    // Anchored stages: the pose's screen y is an offset from the anchoring element, so the sculpture scrolls with it.
    if (!Number.isNaN(state.anchor)) pose.screen[1] += state.anchor;
    if (!narrow && !Number.isNaN(state.anchorX)) pose.screen[0] += state.anchorX;
    const intro = state.intro;
    sculpture.layout(pose, intro, time, v);

    // Whole sculpture: pose rotation, plus a steady turn tied to page progress so every scroll moves it.
    const r = sculpture.root;
    r.rotation.set(pose.tilt + py * 0.03, pose.spin + t * 1.4 + (1 - smooth(intro)) * -0.9 + time * 0.02 * pose.motion, 0);
    // Narrower desktop/tablet aspect ratios have less room beside the copy column.
    const fit = narrow ? 0.6 : Math.min(1.08, Math.max(0.74, 0.62 + (aspect - 1) * 0.62));
    r.scale.setScalar(pose.scale * fit);

    // Lighting follows the storyboard: warmer champagne rim towards achievement sections.
    sculpture.key.intensity = pose.key;
    sculpture.rim.color.copy(cool).lerp(warm, pose.warm);
    sculpture.rim.intensity = 1.2 + pose.warm * 1.2;

    // Camera on the Catmull-Rom journey, with a small pointer parallax on desktop.
    const u = Math.min(1, Math.max(0, s / LAST));
    CAM_PATH.getPoint(u, cam.p);
    TARGET_PATH.getPoint(u, cam.t);
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(cam.p.x + px * 0.7, cam.p.y - py * 0.45, cam.p.z);
    c.lookAt(cam.t);
    // Screen placement without changing perspective: shift the view window.
    const W = size.width;
    const H = size.height;
    c.setViewOffset(W, H, -pose.screen[0] * W * 0.5, pose.screen[1] * H * 0.5, W, H);

    state.opacity = pose.presence * (narrow ? 0.62 : 1) * (0.25 + 0.75 * state.fade) * clamp01(intro * 3);

    // Draw only inside the stage rectangles.
    gl.setScissorTest(false);
    gl.clear(true, true, false);
    if (!state.rects.length) return;
    gl.shadowMap.needsUpdate = true;
    gl.setScissorTest(true);
    for (const rc of state.rects) {
      gl.setScissor(rc.x, H - rc.y - rc.h, rc.w, rc.h);
      gl.render(three, camera);
    }
    gl.setScissorTest(false);
  }, 1);

  return <primitive object={sculpture.world} />;
}
