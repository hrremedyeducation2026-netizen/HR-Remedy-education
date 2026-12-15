/**
 * Geometry, materials and per-frame updates for each object of "The Career Journey" (see journeyConfig.ts).
 * Everything is built once per quality tier; per frame only transforms, uniforms and a few material values
 * change, and no vectors, colours or matrices are allocated in the update functions.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, type Pose, type Quality } from './journeyConfig';
import { SKILL_ICONS, blobTexture, glowTexture, iconTexture, keyboardTexture, screenTextures } from './journeyTextures';
import { clamp01, smooth } from './sceneData';

/** Values every object reads each frame. */
export type Frame = { pose: Pose; t: number; v: number; intro: number; camera: THREE.Camera };

const col = (h: string) => new THREE.Color(h);
const settle = (intro: number, k: number) => smooth(clamp01(intro * 1.5 - k * 0.1));

// ─────────────────────────────── shared materials ───────────────────────────────
function materials() {
  return {
    foundation: new THREE.MeshStandardMaterial({ color: '#16262e', metalness: 0.78, roughness: 0.32, envMapIntensity: 0.8 }),
    foundationLow: new THREE.MeshStandardMaterial({ color: '#0e1b21', metalness: 0.7, roughness: 0.42, envMapIntensity: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d6b878', metalness: 0.92, roughness: 0.26, envMapIntensity: 1.25 }),
    goldDeep: new THREE.MeshStandardMaterial({ color: PALETTE.goldDeep, metalness: 0.9, roughness: 0.34, envMapIntensity: 1.1 }),
    graphite: new THREE.MeshStandardMaterial({ color: '#33434b', metalness: 0.86, roughness: 0.3, envMapIntensity: 1.1 }),
    midnight: new THREE.MeshStandardMaterial({ color: '#17283a', metalness: 0.2, roughness: 0.5, envMapIntensity: 0.7 }),
    midnightUnder: new THREE.MeshStandardMaterial({ color: '#070f14', metalness: 0.1, roughness: 0.8 }),
    cyanLine: new THREE.MeshBasicMaterial({ color: PALETTE.cyan, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }),
  };
}
type Mats = ReturnType<typeof materials>;

// ─────────────────────────────── connection path shader ───────────────────────────────
/**
 * A thin tube whose drawn length (uDraw) and travelling highlight (uHead) are driven by scroll. Soft edges
 * come from the view angle; additive, depth-tested (the globe and objects occlude it), no bloom pass.
 */
function pathMaterial(color: string, base: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: col(color) },
      uDraw: { value: 0 },
      uHead: { value: 0 },
      uLen: { value: 0.16 },
      uBase: { value: base },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vFacing;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFacing = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uDraw, uHead, uLen, uBase, uOpacity;
      varying vec2 vUv; varying float vFacing;
      void main() {
        float u = vUv.x;
        if (u > uDraw) discard;
        float d = uHead - u; if (d < 0.0) d += 1.0;
        float trail = smoothstep(uLen, 0.0, d);
        float tip = smoothstep(0.035, 0.0, abs(uDraw - u)) * step(uDraw, 0.999);
        float a = (uBase + trail * 1.1 + tip * 0.9) * pow(vFacing, 0.7) * uOpacity;
        gl_FragColor = vec4(uColor * (0.7 + trail * 0.8 + tip * 0.6), a);
      }`,
  });
}

// ─────────────────────────────── 1. foundation ───────────────────────────────
function foundation(m: Mats, q: Quality, glow: THREE.Texture) {
  const g = new THREE.Group();
  const seg = q.segments * 2;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.06, 0.2, seg), m.foundation);
  top.position.y = -0.1;
  const low = new THREE.Mesh(new THREE.CylinderGeometry(3.36, 3.42, 0.14, seg), m.foundationLow);
  low.position.y = -0.27;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.02, 8, seg * 2), m.gold);
  rim.rotation.x = Math.PI / 2;
  const innerMat = new THREE.MeshBasicMaterial({ color: PALETTE.gold, transparent: true, opacity: 0.45, depthWrite: false });
  const inner = new THREE.Mesh(new THREE.RingGeometry(2.14, 2.17, seg * 2), innerMat);
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.003;
  const cyan = new THREE.Mesh(new THREE.TorusGeometry(3.37, 0.012, 6, seg * 2), m.cyanLine);
  cyan.rotation.x = Math.PI / 2;
  cyan.position.y = -0.2;
  // Soft cyan light pooled under the foundation (no real-time reflections).
  const poolMat = new THREE.MeshBasicMaterial({ map: glow, color: PALETTE.teal, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.5), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.36;
  g.add(pool, low, top, rim, inner, cyan);
  return { group: g };
}

// ─────────────────────────────── 2. digital globe ───────────────────────────────
const CITIES: [number, number][] = [
  [18.52, 73.86], // Pune (home)
  [19.08, 72.88], // Mumbai
  [28.61, 77.21], // Delhi
  [12.97, 77.59], // Bengaluru
  [25.2, 55.27], // Dubai
  [1.35, 103.82], // Singapore
  [51.5, -0.13], // London
  [40.71, -74.0], // New York
];
function latLon(lat: number, lon: number, r: number, out = new THREE.Vector3()) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const th = ((lon + 180) * Math.PI) / 180;
  return out.set(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

function globe(q: Quality, glow: THREE.Texture) {
  const R = 1.3;
  const outer = new THREE.Group();
  outer.position.set(0.25, 2.45, -1.4);
  outer.rotation.set(0.18, 0, -0.32); // axial tilt
  const spin = new THREE.Group();
  outer.add(spin);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(R, q.segments, q.segments * 0.75),
    new THREE.MeshStandardMaterial({ color: '#0d3a36', metalness: 0.25, roughness: 0.5, envMapIntensity: 0.7, emissive: '#06251f', emissiveIntensity: 0.6 }),
  );
  spin.add(sphere);

  // Fine dotted surface (Fibonacci lattice).
  const n = q.globeDots;
  const pos = new Float32Array(n * 3);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const a = ga * i;
    pos.set([Math.cos(a) * rr * R * 1.008, y * R * 1.008, Math.sin(a) * rr * R * 1.008], i * 3);
  }
  const dotsGeo = new THREE.BufferGeometry();
  dotsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dotsMat = new THREE.PointsMaterial({ color: PALETTE.cyan, map: glow, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true });
  spin.add(new THREE.Points(dotsGeo, dotsMat));

  // Latitude and longitude lines.
  const lines: number[] = [];
  const seg = 72;
  const p = new THREE.Vector3();
  const pq = new THREE.Vector3();
  for (const lat of [-60, -30, 0, 30, 60]) {
    for (let k = 0; k < seg; k++) {
      latLon(lat, (k / seg) * 360, R * 1.004, p);
      latLon(lat, ((k + 1) / seg) * 360, R * 1.004, pq);
      lines.push(p.x, p.y, p.z, pq.x, pq.y, pq.z);
    }
  }
  for (let lon = 0; lon < 360; lon += 30) {
    for (let k = 0; k < seg / 2; k++) {
      latLon(-90 + (k / (seg / 2)) * 180, lon, R * 1.004, p);
      latLon(-90 + ((k + 1) / (seg / 2)) * 180, lon, R * 1.004, pq);
      lines.push(p.x, p.y, p.z, pq.x, pq.y, pq.z);
    }
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const gridMat = new THREE.LineBasicMaterial({ color: PALETTE.teal, transparent: true, opacity: 0.2, depthWrite: false });
  spin.add(new THREE.LineSegments(gridGeo, gridMat));

  // Connection points (real city positions) and arcs from Pune.
  const cityPos = new Float32Array(CITIES.length * 3);
  CITIES.forEach(([la, lo], i) => {
    latLon(la, lo, R * 1.02, p);
    cityPos.set([p.x, p.y, p.z], i * 3);
  });
  const cityGeo = new THREE.BufferGeometry();
  cityGeo.setAttribute('position', new THREE.BufferAttribute(cityPos, 3));
  const cityMat = new THREE.PointsMaterial({ color: PALETTE.goldLight, map: glow, size: 0.22, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  spin.add(new THREE.Points(cityGeo, cityMat));

  const arcMat = pathMaterial(PALETTE.goldLight, 0.35);
  arcMat.uniforms.uLen.value = 0.35;
  const home = latLon(CITIES[0][0], CITIES[0][1], 1);
  const arcs: THREE.Mesh[] = [];
  for (const [la, lo] of CITIES.slice(4)) {
    const to = latLon(la, lo, 1);
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 24; k++) {
      const f = k / 24;
      const v = new THREE.Vector3().copy(home).lerp(to, f).normalize();
      pts.push(v.multiplyScalar(R * (1.02 + Math.sin(f * Math.PI) * 0.28)));
    }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 5), arcMat);
    arcs.push(m);
    spin.add(m);
  }

  // Atmospheric edge light (view-space fresnel, back faces, additive).
  const atmoMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: col(PALETTE.teal) }, uPower: { value: 0.42 } },
    vertexShader: /* glsl */ `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uPower; varying vec3 vN; void main(){ float i = pow(0.66 - dot(vN, vec3(0.0,0.0,1.0)), 4.0) * 1.6; gl_FragColor = vec4(uColor, clamp(i, 0.0, 1.0) * uPower); }`,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.1, q.segments, q.segments * 0.75), atmoMat);
  outer.add(atmo);

  const update = ({ pose, t, intro }: Frame) => {
    spin.rotation.y = Math.PI - 0.35 + pose.globe + t * 2.6;
    arcMat.uniforms.uDraw.value = clamp01(pose.path * 1.1) * settle(intro, 2);
    arcMat.uniforms.uHead.value = (t * 3 + 0.2) % 1;
    outer.position.y = 2.45 + (1 - settle(intro, 0)) * 0.3;
  };
  return { group: outer, update };
}

// ─────────────────────────────── 3. graduation cap ───────────────────────────────
function cap(m: Mats, q: Quality) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const board = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.06, 1.32, 2, 0.015), m.midnight);
  const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.53, 0.44, q.segments, 1, false), [m.midnight, m.midnight, m.midnightUnder]);
  skull.position.y = -0.24;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, 0.05, q.segments, 1, true), m.goldDeep);
  band.position.y = -0.44;
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), m.gold);
  button.position.y = 0.05;
  // Cord across the board to a corner, then a hanging tassel on a pivot (swings with scroll velocity).
  const cordGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0.35, 0.045, 0.35), new THREE.Vector3(0.62, 0.035, 0.62), new THREE.Vector3(0.66, 0.0, 0.66)]),
    24, 0.013, 6,
  );
  const cord = new THREE.Mesh(cordGeo, m.gold);
  const pivot = new THREE.Group();
  pivot.position.set(0.66, 0, 0.66);
  const hang = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.34, 6), m.gold);
  hang.position.y = -0.17;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), m.gold);
  knot.position.y = -0.34;
  const tuft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.075, 0.26, 14), m.gold);
  tuft.position.y = -0.48;
  pivot.add(hang, knot, tuft);
  body.add(board, skull, band, button, cord, pivot);
  body.rotation.y = 0.55;

  let swing = 0;
  const update = ({ pose, t, v, intro }: Frame) => {
    const f = smooth(pose.cap);
    const lift = smooth(pose.capLift);
    g.position.set(-1.95 + 0.6 * f - 0.2 * lift, 2.55 + 0.75 * lift - 0.1 * f + (1 - settle(intro, 3)) * 0.4, 0.1 + 0.55 * f - 0.9 * lift);
    g.scale.setScalar(1 + 0.32 * f);
    g.rotation.set(0.32 - 0.12 * f, t * 1.1, -0.14 + 0.06 * f);
    // Tassel: a small damped response to scroll velocity (v is already damped), never a bounce.
    swing += (-v * 0.55 - swing) * 0.25;
    pivot.rotation.set(swing * 0.6, 0, swing);
  };
  return { group: g, update };
}

// ─────────────────────────────── 4. learning laptop ───────────────────────────────
function laptop(m: Mats, q: Quality) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.07, 1.36, 2, 0.03), m.graphite);
  base.position.y = 0.035;
  g.add(base);
  const disposables: { dispose(): void }[] = [];
  if (q.keyboard) {
    const kb = keyboardTexture();
    const kbMat = new THREE.MeshStandardMaterial({ map: kb, metalness: 0.3, roughness: 0.6 });
    disposables.push(kb, kbMat);
    const keys = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.24), kbMat);
    keys.rotation.x = -Math.PI / 2;
    keys.position.set(0, 0.0715, 0.02);
    g.add(keys);
  }
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.72, 16), m.graphite);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.075, -0.66);
  const lid = new THREE.Group();
  lid.position.set(0, 0.075, -0.66);
  const shell = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.3, 0.05, 2, 0.02), m.graphite);
  shell.position.set(0, 0.66, -0.025);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.24), new THREE.MeshStandardMaterial({ color: '#081217', roughness: 0.4, metalness: 0.2 }));
  bezel.position.set(0, 0.66, 0.0015);
  lid.add(shell, bezel);
  const tex = screenTextures();
  const screens = tex.map((tx, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: i === 0 ? 1 : 0, depthWrite: false });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.15), mat);
    s.position.set(0, 0.67, 0.003 + i * 0.0008);
    s.renderOrder = 2 + i;
    lid.add(s);
    disposables.push(tx);
    return mat;
  });
  g.add(hinge, lid);

  const update = ({ pose, intro }: Frame) => {
    const f = smooth(pose.laptop);
    g.position.set(-0.85 + 0.3 * f, (1 - settle(intro, 1)) * -0.2, 0.75 + 0.35 * f);
    g.rotation.y = 0.42 - 0.12 * f;
    g.scale.setScalar(1 + 0.16 * f);
    lid.rotation.x = -0.24 + 0.05 * f;
    // Screen content: cross-fade between neighbouring modes; brighter when the laptop leads.
    const mode = pose.screenMode;
    const bright = (0.55 + 0.45 * f) * settle(intro, 1);
    screens.forEach((mat, i) => {
      const w = clamp01(1 - Math.abs(mode - i));
      mat.opacity = w;
      mat.color.setScalar(bright);
    });
  };
  return { group: g, update, disposables };
}

// ─────────────────────────────── 5. books ───────────────────────────────
function books(m: Mats) {
  const g = new THREE.Group();
  const pages = new THREE.MeshStandardMaterial({ color: '#efe7d3', roughness: 0.85, metalness: 0 });
  const covers = [PALETTE.bottle, '#1d3b4c', '#0f4a38'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.15, envMapIntensity: 0.7 }));
  const dims: [number, number, number, number][] = [
    [1.18, 0.18, 0.84, 0],
    [1.06, 0.16, 0.78, 0.14],
    [0.98, 0.15, 0.72, -0.1],
  ];
  let y = 0;
  dims.forEach(([w, h, d, r], i) => {
    const b = new THREE.Group();
    const board = new THREE.BoxGeometry(w, 0.026, d);
    const lo = new THREE.Mesh(board, covers[i]);
    lo.position.y = 0.013;
    const hi = new THREE.Mesh(board, covers[i]);
    hi.position.y = h - 0.013;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.035, h, d), covers[i]);
    spine.position.set(-w / 2 + 0.0175, h / 2, 0);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.05, d - 0.05), pages);
    pg.position.set(0.0, h / 2, 0);
    const stripGeo = new THREE.BoxGeometry(0.006, 0.014, d * 0.94);
    const s1 = new THREE.Mesh(stripGeo, m.gold);
    s1.position.set(-w / 2 - 0.002, h * 0.3, 0);
    const s2 = new THREE.Mesh(stripGeo, m.gold);
    s2.position.set(-w / 2 - 0.002, h * 0.7, 0);
    b.add(lo, hi, spine, pg, s1, s2);
    b.position.y = y;
    b.rotation.y = r;
    y += h;
    g.add(b);
  });
  const update = ({ pose, intro }: Frame) => {
    const f = smooth(pose.books);
    g.position.set(1.8 - 0.35 * f, (1 - settle(intro, 2)) * -0.2, 0.8 + 0.2 * f);
    g.rotation.y = -0.35 - 0.25 * f;
  };
  return { group: g, update, top: y, disposables: [pages, ...covers] };
}

// ─────────────────────────────── 6. knowledge bulb ───────────────────────────────
function bulb(m: Mats, q: Quality, glow: THREE.Texture) {
  const g = new THREE.Group();
  const prof: THREE.Vector2[] = [new THREE.Vector2(0.001, 0.64)];
  for (let k = 1; k <= 14; k++) {
    const th = (k / 14) * (Math.PI * 0.74);
    prof.push(new THREE.Vector2(0.31 * Math.sin(th), 0.33 + 0.31 * Math.cos(th)));
  }
  prof.push(new THREE.Vector2(0.15, 0.06), new THREE.Vector2(0.135, 0.0));
  const glassMat = new THREE.MeshStandardMaterial({ color: '#fff1c9', transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0, emissive: '#ffd890', emissiveIntensity: 0.3, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, q.segments), glassMat);
  glass.renderOrder = 3;
  const baseGeo = new THREE.CylinderGeometry(0.135, 0.12, 0.17, q.segments);
  const base = new THREE.Mesh(baseGeo, m.goldDeep);
  base.position.y = -0.085;
  const ridgeGeo = new THREE.TorusGeometry(0.135, 0.011, 6, q.segments);
  for (const y of [-0.035, -0.08, -0.125]) {
    const r = new THREE.Mesh(ridgeGeo, m.gold);
    r.rotation.x = Math.PI / 2;
    r.position.y = y;
    g.add(r);
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.07, 16), m.graphite);
  tip.rotation.x = Math.PI;
  tip.position.y = -0.205;
  // Filament: a short coil between two supports.
  const coil: THREE.Vector3[] = [];
  for (let k = 0; k <= 60; k++) {
    const f = k / 60;
    coil.push(new THREE.Vector3(-0.1 + f * 0.2, 0.34 + Math.sin(f * Math.PI * 10) * 0.025, Math.cos(f * Math.PI * 10) * 0.025));
  }
  const filMat = new THREE.MeshBasicMaterial({ color: PALETTE.goldReflection, toneMapped: false });
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 80, 0.008, 5), filMat);
  const supGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.32, 5);
  const s1 = new THREE.Mesh(supGeo, m.gold);
  s1.position.set(-0.1, 0.18, 0);
  const s2 = new THREE.Mesh(supGeo, m.gold);
  s2.position.set(0.1, 0.18, 0);
  const haloMat = new THREE.SpriteMaterial({ map: glow, color: '#ffd38a', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(1.5);
  halo.position.y = 0.34;
  const light = new THREE.PointLight('#ffd59a', 2, 5, 2);
  light.position.y = 0.34;
  g.add(base, tip, fil, s1, s2, glass, halo, light);

  const warmDim = new THREE.Color('#8a6a3a');
  const warmHot = new THREE.Color(PALETTE.goldReflection);
  const update = ({ pose, t, intro }: Frame) => {
    const b = clamp01(pose.bulb) * settle(intro, 4);
    g.position.set(2.05, 1.5 + (1 - settle(intro, 4)) * 0.3, 0.45);
    g.rotation.set(0.08, t * 0.8, -0.1);
    glassMat.emissiveIntensity = 0.15 + b * 0.75;
    filMat.color.copy(warmDim).lerp(warmHot, b).multiplyScalar(0.6 + b * 1.2);
    haloMat.opacity = 0.12 + b * 0.5;
    light.intensity = b * 5;
  };
  return { group: g, update, disposables: [glassMat, filMat, haloMat] };
}

// ─────────────────────────────── 7. career growth chart ───────────────────────────────
function chart(m: Mats) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.06, 0.55, 2, 0.02), m.graphite);
  plate.position.y = 0.03;
  g.add(plate);
  const H = [0.45, 0.72, 0.98, 1.32];
  const shades = ['#155c45', '#1a6b51', '#26775c', PALETTE.malachite];
  const barGeo = new THREE.BoxGeometry(0.26, 1, 0.26);
  const capGeo = new THREE.BoxGeometry(0.27, 0.022, 0.27);
  const barMats = shades.map((c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.35, roughness: 0.38, envMapIntensity: 0.9 }));
  const bars = H.map((_, i) => {
    const bar = new THREE.Mesh(barGeo, barMats[i]);
    const top = new THREE.Mesh(capGeo, m.gold);
    const x = -0.6 + i * 0.4;
    bar.position.x = top.position.x = x;
    g.add(bar, top);
    return { bar, top };
  });
  const linePts = H.map((h, i) => new THREE.Vector3(-0.6 + i * 0.4, 0.06 + h + 0.2, 0.2));
  linePts.unshift(new THREE.Vector3(-0.85, 0.42, 0.2));
  linePts.push(new THREE.Vector3(0.78, 0.06 + H[3] + 0.42, 0.2));
  const curve = new THREE.CatmullRomCurve3(linePts);
  const lineGeo = new THREE.TubeGeometry(curve, 80, 0.02, 6);
  const line = new THREE.Mesh(lineGeo, m.gold);
  const count = lineGeo.index!.count;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 16), m.gold);
  const end = curve.getPoint(1);
  head.position.copy(end);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1).normalize());
  g.add(line, head);

  const update = ({ pose, intro }: Frame) => {
    const c = clamp01(pose.chart) * settle(intro, 3);
    bars.forEach(({ bar, top }, i) => {
      const k = smooth(clamp01(c * 1.45 - i * 0.15));
      const h = Math.max(0.02, H[i] * k);
      bar.scale.y = h;
      bar.position.y = 0.06 + h / 2;
      top.position.y = 0.06 + h + 0.011;
    });
    const drawn = smooth(clamp01((c - 0.35) / 0.65));
    lineGeo.setDrawRange(0, Math.floor((count * drawn) / 3) * 3);
    head.visible = drawn > 0.97;
    g.position.set(1.55, 0, -1.3);
    g.rotation.y = -0.5;
    g.scale.setScalar(0.92 + 0.16 * smooth(pose.chart));
  };
  return { group: g, update, disposables: barMats };
}

// ─────────────────────────────── 8. skill plates + 9. connection paths ───────────────────────────────
const ORBIT = (() => {
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * 3.05, 1.55 + Math.sin(a + 0.9) * 0.6, Math.sin(a) * 2.15));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
})();

function skills(m: Mats, q: Quality) {
  const g = new THREE.Group();
  // Payroll (index 1) is the featured skill: the same metallic gold as "Payroll in Excel" on the page.
  const list = SKILL_ICONS.slice(0, q.icons);
  const plateGeo = new RoundedBoxGeometry(0.5, 0.5, 0.06, 2, 0.05);
  const faceGeo = new THREE.PlaneGeometry(0.48, 0.48);
  const disposables: { dispose(): void }[] = [plateGeo, faceGeo];
  const plates = list.map((ic, i) => {
    const featured = ic.id === 'payroll';
    const tex = iconTexture(ic.paths, featured);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    disposables.push(tex, faceMat);
    const p = new THREE.Group();
    const box = new THREE.Mesh(plateGeo, featured ? m.gold : m.midnight);
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = 0.032;
    p.add(box, face);
    g.add(p);
    return { p, faceMat, offset: i / list.length };
  });
  const tmp = new THREE.Vector3();
  const update = ({ pose, t, intro, camera }: Frame) => {
    const f = smooth(pose.icons) * settle(intro, 4);
    for (const { p, faceMat, offset } of plates) {
      // Controlled travel along the orbit, tied to page progress (reverses exactly on upward scroll).
      ORBIT.getPointAt((offset + t * 0.85 + 0.08) % 1, tmp);
      p.position.copy(tmp);
      p.quaternion.copy(camera.quaternion);
      p.scale.setScalar(0.45 + 0.55 * f);
      faceMat.color.setScalar(0.55 + 0.45 * f);
    }
  };
  return { group: g, update, disposables };
}

function paths(q: Quality) {
  const g = new THREE.Group();
  const defs: { pts: [number, number, number][]; color: string; base: number; closed?: boolean; kind: 'cyan' | 'gold' | 'orbit' }[] = [
    // Learning → global opportunity: from the laptop screen over to the globe.
    { kind: 'cyan', color: PALETTE.cyan, base: 0.28, pts: [[-0.75, 1.45, 0.35], [-1.55, 2.4, 0.55], [-1.45, 3.45, -0.15], [-0.75, 3.55, -0.95], [-0.45, 3.15, -1.25]] },
    // The career path, in gold: knowledge (books and bulb) → growth (chart) → achievement (cap).
    { kind: 'gold', color: PALETTE.goldLight, base: 0.3, pts: [[1.85, 0.62, 1.05], [2.75, 1.25, 0.55], [2.55, 2.05, -0.75], [1.35, 3.85, -0.15], [-0.4, 4.05, 0.45], [-1.55, 3.35, 0.3], [-1.85, 2.75, 0.12]] },
    { kind: 'orbit', color: PALETTE.cyan, base: 0.18, closed: true, pts: [] },
  ];
  const meshes = defs.slice(0, q.paths).map((d) => {
    const curve = d.kind === 'orbit' ? ORBIT : new THREE.CatmullRomCurve3(d.pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const mat = pathMaterial(d.color, d.base);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, q.curveSeg, d.kind === 'gold' ? 0.016 : 0.012, 6, !!d.closed), mat);
    g.add(mesh);
    return { mat, kind: d.kind };
  });
  const update = ({ pose, t, intro }: Frame) => {
    const k = settle(intro, 1);
    for (const { mat, kind } of meshes) {
      const u = mat.uniforms;
      if (kind === 'gold') {
        // The gold path grows with the journey; its bright tip leads.
        u.uDraw.value = Math.max(0.04, clamp01(pose.gold)) * k;
        u.uHead.value = u.uDraw.value;
        u.uLen.value = 0.22;
      } else if (kind === 'cyan') {
        u.uDraw.value = Math.max(0.08, clamp01(pose.path)) * k;
        u.uHead.value = ((t * 2.4) % 1) * u.uDraw.value;
      } else {
        u.uDraw.value = 1;
        u.uHead.value = (t * 0.85 + 0.08 + 0.04) % 1;
        u.uLen.value = 0.12;
        u.uOpacity.value = (0.35 + 0.65 * smooth(pose.icons)) * k;
      }
    }
  };
  return { group: g, update };
}

// ─────────────────────────────── contact shadows ───────────────────────────────
function shadows(blob: THREE.Texture) {
  const mat = new THREE.MeshBasicMaterial({ map: blob, color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false });
  const geo = new THREE.PlaneGeometry(1, 1);
  const make = (w: number, d: number, o = 1) => {
    const s = new THREE.Mesh(geo, o === 1 ? mat : mat.clone());
    if (o !== 1) (s.material as THREE.MeshBasicMaterial).opacity = 0.6 * o;
    s.rotation.x = -Math.PI / 2;
    s.scale.set(w, d, 1);
    s.position.y = 0.004;
    return s;
  };
  return { make };
}

// ─────────────────────────────── assembly ───────────────────────────────
export function buildJourney(q: Quality) {
  const world = new THREE.Group();
  const root = new THREE.Group();
  world.add(root);
  const m = materials();
  const glow = glowTexture();
  const blob = blobTexture();

  const parts = {
    foundation: foundation(m, q, glow),
    globe: globe(q, glow),
    cap: cap(m, q),
    laptop: laptop(m, q),
    books: books(m),
    bulb: bulb(m, q, glow),
    chart: chart(m),
    skills: skills(m, q),
    paths: paths(q),
  };
  for (const p of Object.values(parts)) root.add(p.group);

  const sh = shadows(blob);
  const lapShadow = sh.make(2.6, 1.9);
  const bookShadow = sh.make(1.7, 1.3);
  const chartShadow = sh.make(2.1, 0.9);
  const capShadow = sh.make(1.6, 1.6, 0.35);
  root.add(lapShadow, bookShadow, chartShadow, capShadow);

  // Light: cool sky / deep green ground, a warm ivory key from the upper left, a rim from behind that
  // turns from cyan to champagne as the journey reaches achievement.
  const hemi = new THREE.HemisphereLight('#cdeee8', '#0b3025', 0.55);
  const key = new THREE.DirectionalLight('#fff1dc', 2.3);
  key.position.set(-4, 7, 6);
  const rim = new THREE.DirectionalLight(PALETTE.cyan, 1.6);
  rim.position.set(5, 3.5, -6);
  world.add(hemi, key, rim);
  const cool = new THREE.Color(PALETTE.cyan);
  const warm = new THREE.Color('#ffd9a0');

  const update = (f: Frame) => {
    for (const p of Object.values(parts)) if ('update' in p) p.update(f);
    // Shadows follow their objects.
    const L = parts.laptop.group;
    lapShadow.position.set(L.position.x, 0.004, L.position.z);
    lapShadow.rotation.z = L.rotation.y;
    lapShadow.scale.set(2.6 * L.scale.x, 1.9 * L.scale.x, 1);
    const B = parts.books.group;
    bookShadow.position.set(B.position.x, 0.004, B.position.z);
    bookShadow.rotation.z = B.rotation.y;
    const Ch = parts.chart.group;
    chartShadow.position.set(Ch.position.x, 0.004, Ch.position.z);
    chartShadow.rotation.z = Ch.rotation.y;
    const Cp = parts.cap.group;
    capShadow.position.set(Cp.position.x, 0.004, Cp.position.z);
    const w = clamp01(f.pose.warm);
    rim.color.copy(cool).lerp(warm, w);
    rim.intensity = 1.4 + w * 1.4;
    key.intensity = 2.1 + 0.4 * w;
  };

  const dispose = () => {
    const seen = new Set<{ dispose(): void }>();
    world.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) seen.add(mesh.geometry);
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => seen.add(x));
      else if (mat) seen.add(mat);
    });
    Object.values(m).forEach((x) => seen.add(x));
    for (const p of Object.values(parts)) if ('disposables' in p) (p.disposables as { dispose(): void }[]).forEach((x) => seen.add(x));
    seen.add(glow);
    seen.add(blob);
    seen.forEach((x) => x.dispose());
  };

  return { world, root, update, dispose };
}
