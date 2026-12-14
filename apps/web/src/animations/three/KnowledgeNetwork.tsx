'use client';
/* eslint-disable react-hooks/immutability -- React Three Fiber scenes
   mutate three.js objects and a shared frame-state object imperatively inside useFrame / rAF callbacks by design,
   so no React re-render happens per frame. */

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  COLORS,
  SCENE_COUNT,
  SCENE_PARAMS,
  buildNetwork,
  careerPath,
  clamp01,
  heritageCurve,
  smooth,
  type SceneParams,
} from './sceneData';

export interface SceneState {
  /** Damped scene coordinate (0 … SCENE_COUNT-1). */
  s: number;
  /** Footer fade (0–1). */
  fade: number;
  /** Damped pointer (-1 … 1). */
  px: number;
  py: number;
  /** Seconds, advanced only while idle motion is allowed. */
  time: number;
  idle: boolean;
  /** Written back so the layer can set CSS opacity without React state. */
  opacity: number;
}

const POINT_VERT = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / max(0.5, -mv.z);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`;
const POINT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.3, d) * vAlpha;
    if (a < 0.01) discard;
    vec3 col = mix(vColor, vec3(1.0), smoothstep(0.2, 0.0, d) * 0.18);
    gl_FragColor = vec4(col, a);
  }
`;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Blend two scene parameter sets. */
function blend(a: SceneParams, b: SceneParams, t: number, out: SceneParams) {
  for (const k of ['conn', 'nodeA', 'lineA', 'warm', 'rotY', 'opacity', 'wire', 'ribA', 'ribB'] as const) out[k] = lerp(a[k], b[k], t);
  for (let i = 0; i < 3; i++) {
    out.cam[i] = lerp(a.cam[i], b.cam[i], t);
    out.look[i] = lerp(a.look[i], b.look[i], t);
  }
}

export function KnowledgeNetwork({ count, state, maxLen = 3.4 }: { count: number; state: SceneState; maxLen?: number }) {
  const { camera, size, viewport } = useThree();
  const data = useMemo(() => buildNetwork(count), [count]);
  const n = data.n;
  const pairCount = data.pairs.length / 2;

  const objects = useMemo(() => {
    // Nodes
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    pos.set(data.layouts[0]);
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(data.size, 1));
    pGeo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
    pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      uniforms: { uScale: { value: 1 } },
      transparent: true,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;

    // Connections (RGBA vertex colours → per-line fade).
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pairCount * 6), 3).setUsage(THREE.DynamicDrawUsage));
    lGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pairCount * 8), 4).setUsage(THREE.DynamicDrawUsage));
    const lMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    const lines = new THREE.LineSegments(lGeo, lMat);
    lines.frustumCulled = false;

    // Wireframe knowledge structure + orbit near the hero photographs.
    const wGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.7, 1));
    const wMat = new THREE.LineBasicMaterial({ color: new THREE.Color().setRGB(...COLORS.line), transparent: true, opacity: 0, depthWrite: false });
    const wire = new THREE.LineSegments(wGeo, wMat);
    wire.position.set(7.4, 2.4, -1.5);
    const oPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      oPts.push(new THREE.Vector3(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1));
    }
    const oGeo = new THREE.BufferGeometry().setFromPoints(oPts);
    const oMat = new THREE.LineBasicMaterial({ color: new THREE.Color().setRGB(...COLORS.gold), transparent: true, opacity: 0, depthWrite: false });
    const orbit = new THREE.Line(oGeo, oMat);
    orbit.position.copy(wire.position);
    orbit.rotation.set(1.15, 0.2, 0.35);

    // Ribbons: career pathway and heritage timeline (drawn progressively).
    const RIB = 220;
    const aPts: THREE.Vector3[] = [];
    for (let i = 0; i <= RIB; i++) aPts.push(new THREE.Vector3(...careerPath(i / RIB)));
    const ribA = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(aPts),
      new THREE.LineBasicMaterial({ color: new THREE.Color().setRGB(...COLORS.gold), transparent: true, opacity: 0, depthWrite: false }),
    );
    const per = 74; // points per heritage curve
    const bPts: THREE.Vector3[] = [];
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < per; i++) bPts.push(new THREE.Vector3(...heritageCurve(k, -14 + (i / (per - 1)) * 28)));
    }
    const ribB = new THREE.LineSegments(
      (() => {
        // Interleave the three polylines' segments so a partial draw range grows all curves together.
        const seg: THREE.Vector3[] = [];
        for (let i = 0; i < per - 1; i++) for (let k = 0; k < 3; k++) seg.push(bPts[k * per + i], bPts[k * per + i + 1]);
        return new THREE.BufferGeometry().setFromPoints(seg);
      })(),
      new THREE.LineBasicMaterial({ color: new THREE.Color().setRGB(...COLORS.lineWarm), transparent: true, opacity: 0, depthWrite: false }),
    );
    ribB.userData.total = ribB.geometry.attributes.position.count;
    ribA.userData.total = RIB + 1;

    const group = new THREE.Group();
    group.add(lines, points, wire, orbit, ribA, ribB);
    return { group, points, lines, wire, orbit, ribA, ribB, pos, pMat };
  }, [data, n, pairCount]);

  useEffect(() => {
    const o = objects;
    return () => {
      o.group.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose?.();
      });
    };
  }, [objects]);

  const tmp = useMemo(
    () => ({ params: { ...SCENE_PARAMS[0], cam: [0, 0, 0], look: [0, 0, 0] } as SceneParams, look: new THREE.Vector3(), camPos: new THREE.Vector3() }),
    [],
  );

  useFrame(() => {
    const { s, px, py, time, idle } = state;
    const i0 = Math.min(SCENE_COUNT - 1, Math.max(0, Math.floor(s)));
    const i1 = Math.min(SCENE_COUNT - 1, i0 + 1);
    const f = s - i0;
    const p = tmp.params;
    blend(SCENE_PARAMS[i0], SCENE_PARAMS[i1], smooth(clamp01(f)), p);

    // Narrow screens: compress the world horizontally so the composition still fits.
    const aspect = size.width / Math.max(1, size.height);
    const sx = Math.min(1, Math.max(0.36, aspect / 1.7));
    objects.group.scale.set(sx, 1, 1);
    objects.group.rotation.y = p.rotY + (idle ? Math.sin(time * 0.05) * 0.03 : 0);

    // Nodes: per-node staggered morph between the two layouts (+ gentle idle drift).
    const A = data.layouts[i0];
    const B = data.layouts[i1];
    const pos = objects.pos;
    const col = objects.points.geometry.attributes.aColor.array as Float32Array;
    const alp = objects.points.geometry.attributes.aAlpha.array as Float32Array;
    const drift = idle ? 0.09 : 0;
    // In the "people" scene only ~45% of nodes stay visible so photographs remain the focus.
    const sparse = Math.max(0, 1 - Math.abs(s - 8) / 1.2);
    // Full strength around the hero only; content sections get a quieter network behind text.
    const heroBoost = Math.max(0, 1 - s / 1.4);
    for (let k = 0; k < n; k++) {
      const t = smooth(clamp01((f - data.delay[k]) / 0.65));
      const ph = data.phase[k];
      const j = k * 3;
      pos[j] = lerp(A[j], B[j], t) + (drift ? Math.sin(time * 0.35 + ph) * drift : 0);
      pos[j + 1] = lerp(A[j + 1], B[j + 1], t) + (drift ? Math.cos(time * 0.3 + ph * 1.3) * drift : 0);
      pos[j + 2] = lerp(A[j + 2], B[j + 2], t);
      const base = COLORS.nodes[data.palette[k]];
      const g = data.goldAff[k] < p.warm ? 1 : 0;
      col[j] = lerp(base[0], COLORS.gold[0], g);
      col[j + 1] = lerp(base[1], COLORS.gold[1], g);
      col[j + 2] = lerp(base[2], COLORS.gold[2], g);
      alp[k] = p.nodeA * (data.goldAff[k] > 0.45 ? 1 - sparse : 1) * (0.55 + heroBoost * 0.3);
    }
    const pg = objects.points.geometry;
    pg.attributes.position.needsUpdate = true;
    pg.attributes.aColor.needsUpdate = true;
    pg.attributes.aAlpha.needsUpdate = true;

    // Connections: drawn when `conn` passes each pair's threshold, faded by length.
    const lp = objects.lines.geometry.attributes.position.array as Float32Array;
    const lc = objects.lines.geometry.attributes.color.array as Float32Array;
    const pr = data.pairs;
    const lr = lerp(COLORS.line[0], COLORS.lineWarm[0], p.warm * 0.7);
    const lgc = lerp(COLORS.line[1], COLORS.lineWarm[1], p.warm * 0.7);
    const lb = lerp(COLORS.line[2], COLORS.lineWarm[2], p.warm * 0.7);
    const max2 = maxLen * maxLen;
    for (let k = 0; k < pairCount; k++) {
      const a = pr[k * 2] * 3;
      const b = pr[k * 2 + 1] * 3;
      const o = k * 6;
      lp[o] = pos[a];
      lp[o + 1] = pos[a + 1];
      lp[o + 2] = pos[a + 2];
      lp[o + 3] = pos[b];
      lp[o + 4] = pos[b + 1];
      lp[o + 5] = pos[b + 2];
      const dx = pos[a] - pos[b];
      const dy = pos[a + 1] - pos[b + 1];
      const dz = pos[a + 2] - pos[b + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      const len = d2 < max2 ? 1 - smooth(clamp01((Math.sqrt(d2) / maxLen - 0.55) / 0.45)) : 0;
      const gate = smooth(clamp01((p.conn - data.threshold[k]) / 0.15 + 0.5));
      const alpha = len * gate * p.lineA * (0.26 + heroBoost * 0.14);
      const c = k * 8;
      lc[c] = lc[c + 4] = lr;
      lc[c + 1] = lc[c + 5] = lgc;
      lc[c + 2] = lc[c + 6] = lb;
      lc[c + 3] = lc[c + 7] = alpha;
    }
    objects.lines.geometry.attributes.position.needsUpdate = true;
    objects.lines.geometry.attributes.color.needsUpdate = true;

    // Wireframe + orbit, ribbons.
    (objects.wire.material as THREE.LineBasicMaterial).opacity = p.wire * 0.22;
    (objects.orbit.material as THREE.LineBasicMaterial).opacity = p.wire * 0.28;
    objects.wire.visible = objects.orbit.visible = p.wire > 0.01;
    objects.wire.rotation.set(s * 0.35 + time * 0.04, s * 0.5 + time * 0.06, 0);
    objects.orbit.rotation.z = 0.35 + s * 0.25;
    const ra = objects.ribA;
    ra.visible = p.ribA > 0.01;
    ra.geometry.setDrawRange(0, Math.floor(ra.userData.total * clamp01(p.ribA)));
    (ra.material as THREE.LineBasicMaterial).opacity = 0.35 * Math.min(1, p.ribA * 2);
    const rb = objects.ribB;
    rb.visible = p.ribB > 0.01;
    rb.geometry.setDrawRange(0, Math.floor((rb.userData.total * clamp01(p.ribB)) / 2) * 2);
    (rb.material as THREE.LineBasicMaterial).opacity = 0.32 * Math.min(1, p.ribB * 1.5);

    // Camera: keyframed pose + restrained pointer depth.
    tmp.camPos.set(p.cam[0] + px * 0.7, p.cam[1] - py * 0.45, p.cam[2]);
    camera.position.copy(tmp.camPos);
    tmp.look.set(p.look[0] * sx, p.look[1], p.look[2]);
    camera.lookAt(tmp.look);

    // Point size scale = pixels per world unit at distance 1.
    const persp = camera as THREE.PerspectiveCamera;
    objects.pMat.uniforms.uScale.value = (size.height * viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)));

    state.opacity = p.opacity * state.fade;
  });

  return <primitive object={objects.group} />;
}
