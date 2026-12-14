/**
 * "The journey from learning to career" — data for the 3D knowledge network.
 *
 * The homepage is divided into 11 scenes (see SCENE_PARAMS). Each scene has its own arrangement of the
 * same set of nodes; scrolling blends node positions, camera pose, connection density and colour
 * between neighbouring scenes, so the background travels continuously through space and reverses
 * exactly when the visitor scrolls back up.
 */

export type Vec3 = [number, number, number];

export interface SceneParams {
  /** Camera position and look-at target. */
  cam: Vec3;
  look: Vec3;
  /** 0–1: how many of the possible connections are drawn. */
  conn: number;
  /** Node and line opacity multipliers. */
  nodeA: number;
  lineA: number;
  /** 0–1: share of nodes tinted with the brand's warm gold. */
  warm: number;
  /** Whole-network rotation around Y (radians). */
  rotY: number;
  /** Canvas opacity. */
  opacity: number;
  /** Visibility of the wireframe "knowledge structure" and its orbit. */
  wire: number;
  /** Draw progress (0–1) of the career pathway ribbon and the heritage timeline ribbon. */
  ribA: number;
  ribB: number;
}

const P = (cam: Vec3, look: Vec3, o: Omit<SceneParams, 'cam' | 'look'>): SceneParams => ({ cam, look, ...o });

// prettier-ignore
export const SCENE_PARAMS: SceneParams[] = [
  /* 00 hero        */ P([0, 0, 16], [0, 0, 0],        { conn: 0.34, nodeA: 0.8,  lineA: 0.45, warm: 0.12, rotY: 0,     opacity: 1,    wire: 1,   ribA: 0,   ribB: 0 }),
  /* 01 statistics  */ P([0.6, -0.2, 14.5], [1.2, -0.2, 0], { conn: 0.92, nodeA: 1, lineA: 0.75, warm: 0.15, rotY: 0.18, opacity: 1,  wire: 0.55, ribA: 0,  ribB: 0 }),
  /* 02 industry    */ P([0, 0.5, 17], [0, 0, -1],     { conn: 0.72, nodeA: 0.85, lineA: 0.6, warm: 0.08, rotY: 0,     opacity: 0.9,  wire: 0.1, ribA: 0,   ribB: 0 }),
  /* 03 explorer    */ P([0, 0.8, 16], [0, 0, -1.5],   { conn: 0.55, nodeA: 0.9, lineA: 0.55, warm: 0.1,  rotY: -0.12, opacity: 0.85, wire: 0,   ribA: 0,   ribB: 0 }),
  /* 04 career path */ P([-1.8, 1.2, 13], [1, 0, -10], { conn: 0.6,  nodeA: 0.9, lineA: 0.55, warm: 0.18, rotY: 0.08,  opacity: 0.9,  wire: 0,   ribA: 1,   ribB: 0 }),
  /* 05 readiness   */ P([0.5, 0, 14], [0, 0, -2],     { conn: 0.95, nodeA: 0.9, lineA: 0.6,  warm: 0.2,  rotY: 0,     opacity: 0.85, wire: 0,   ribA: 0.6, ribB: 0 }),
  /* 06 placements  */ P([0, 0, 16], [0, 0, -1],       { conn: 0.85, nodeA: 0.9, lineA: 0.6,  warm: 0.22, rotY: 0.1,   opacity: 0.85, wire: 0,   ribA: 0,   ribB: 0 }),
  /* 07 methodology */ P([7, 2.5, 13], [0, 0, -4],     { conn: 0.65, nodeA: 0.85, lineA: 0.55, warm: 0.2, rotY: -0.3,  opacity: 0.85, wire: 0.45, ribA: 0,  ribB: 0 }),
  /* 08 people      */ P([0, 0, 16], [0, 0, -2],       { conn: 0.3,  nodeA: 0.65, lineA: 0.35, warm: 0.85, rotY: 0,    opacity: 0.75, wire: 0,   ribA: 0,   ribB: 0 }),
  /* 09 heritage    */ P([0, 0.6, 15], [0, 0, -2],     { conn: 0.7,  nodeA: 0.8, lineA: 0.5,  warm: 0.55, rotY: 0,     opacity: 0.8,  wire: 0,   ribA: 0,   ribB: 1 }),
  /* 10 counselling */ P([0, 0, 18], [0, 0, -6],       { conn: 0.2,  nodeA: 0.5, lineA: 0.25, warm: 0.3,  rotY: 0,     opacity: 0.3,  wire: 0,   ribA: 0,   ribB: 0.2 }),
];

export const SCENE_COUNT = SCENE_PARAMS.length;

/** Deterministic PRNG so the network looks identical on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gauss = (r: () => number) => {
  const u = Math.max(1e-6, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
};

/** Career pathway curve (also used for the pathway ribbon). */
export function careerPath(t: number): Vec3 {
  return [6 * Math.sin(t * 2.4) - 1, -1.6 + 2.4 * Math.sin(t * 1.7), 4 - t * 26];
}

/** Heritage timeline curve k (0..2) at x. */
export function heritageCurve(k: number, x: number): Vec3 {
  return [x, 1.6 * Math.sin(x * 0.32 + k * 1.3) + (k - 1) * 1.7, -2 - k * 1.6];
}

type Gen = (i: number, n: number, r: () => number) => Vec3;

const GENERATORS: Gen[] = [
  // 00 hero: a floating cloud around the photo collage (right-hand side).
  (_i, _n, r) => {
    const th = r() * Math.PI * 2;
    const ph = Math.acos(2 * r() - 1);
    const rad = 2.2 + r() * 2.7;
    return [6.3 + rad * Math.sin(ph) * Math.cos(th), 0.2 + rad * 0.85 * Math.sin(ph) * Math.sin(th), rad * 0.7 * Math.cos(ph) - 1];
  },
  // 01 statistics: nodes gather onto an even sphere and connect.
  (i, n) => {
    const y = 1 - (i / (n - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    return [3.6 + Math.cos(th) * rr * 3.6, -0.4 + y * 3.6, Math.sin(th) * rr * 3.6 - 1];
  },
  // 02 industry connections: the network widens into a horizontal band.
  (_i, _n, r) => [-13 + r() * 26, gauss(r) * 1.5, -5 + r() * 6.5],
  // 03 training explorer: organised clusters (one per training family).
  (i, _n, r) => {
    const c = i % 6;
    const cx = -10 + c * 4;
    const cy = c % 2 ? 1.8 : -1.6;
    const cz = c % 2 ? -2.5 : 0;
    return [cx + gauss(r) * 0.9, cy + gauss(r) * 0.8, cz + gauss(r) * 0.7];
  },
  // 04 career path finder: nodes line up along a pathway that recedes into depth.
  (i, n, r) => {
    const t = i / n;
    const [x, y, z] = careerPath(t);
    const a = r() * Math.PI * 2;
    const rad = 0.25 + r() * 0.7;
    return [x + Math.cos(a) * rad, y + Math.sin(a) * rad, z + gauss(r) * 0.4];
  },
  // 05 industry readiness: progress rows, aligned and evenly spaced.
  (i, n, r) => {
    const rows = 5;
    const row = i % rows;
    const k = Math.floor(i / rows);
    const per = Math.ceil(n / rows);
    return [-10 + (k / Math.max(1, per - 1)) * 20, -3.2 + row * 1.6, -1.5 + (r() - 0.5) * 0.3];
  },
  // 06 placements: knowledge → training → opportunity columns, with bridging nodes.
  (i, _n, r) => {
    const g = i % 7;
    if (g === 6) return [-3.5 + (r() > 0.5 ? 7 : 0), -3 + r() * 6, -1 + r() * 0.6];
    const col = g % 3;
    return [-7 + col * 7 + gauss(r) * 0.35, -4 + r() * 8, -1 + gauss(r) * 0.6];
  },
  // 07 methodology: four layered planes, one per learning stage.
  (i, _n, r) => {
    const layer = i % 4;
    return [-5.5 + r() * 11, -3 + r() * 6, 2 - layer * 4];
  },
  // 08 trainers & success stories: sparse, pushed to the margins so photographs lead.
  (_i, _n, r) => {
    const side = r() > 0.5 ? 1 : -1;
    return [side * (9 + r() * 5), -6 + r() * 12, -6 + r() * 6];
  },
  // 09 heritage: flowing timeline curves.
  (i, n) => {
    const k = i % 3;
    const x = -14 + ((Math.floor(i / 3) * 3) / n) * 28;
    return heritageCurve(k, x);
  },
  // 10 counselling & footer: the network simplifies into a quiet distant cloud.
  (_i, _n, r) => [gauss(r) * 2, gauss(r) * 1.4, -8 + gauss(r) * 1.5],
];

export interface NetworkData {
  n: number;
  layouts: Float32Array[];
  pairs: Uint16Array;
  /** Per-node: base colour index, gold affinity, size, morph delay, idle phase. */
  palette: Uint8Array;
  goldAff: Float32Array;
  size: Float32Array;
  delay: Float32Array;
  phase: Float32Array;
  /** Per-pair: connection threshold (lines appear as `conn` passes it). */
  threshold: Float32Array;
}

export function buildNetwork(n: number): NetworkData {
  const layouts = GENERATORS.map((g, s) => {
    const r = rng(1007 + s * 97);
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = g(i, n, r);
      a[i * 3] = x;
      a[i * 3 + 1] = y;
      a[i * 3 + 2] = z;
    }
    return a;
  });

  // Union of each layout's 3 nearest neighbours → a fixed set of line pairs that look natural in every scene.
  const set = new Set<number>();
  const K = 3;
  for (const L of layouts) {
    for (let i = 0; i < n; i++) {
      const best: [number, number][] = [];
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const dx = L[i * 3] - L[j * 3];
        const dy = L[i * 3 + 1] - L[j * 3 + 1];
        const dz = L[i * 3 + 2] - L[j * 3 + 2];
        const d = dx * dx + dy * dy + dz * dz;
        if (best.length < K) {
          best.push([d, j]);
          best.sort((p, q) => p[0] - q[0]);
        } else if (d < best[K - 1][0]) {
          best[K - 1] = [d, j];
          best.sort((p, q) => p[0] - q[0]);
        }
      }
      for (const [, j] of best) set.add(i < j ? i * 65536 + j : j * 65536 + i);
    }
  }
  const pairList = [...set].slice(0, 2400);
  const pairs = new Uint16Array(pairList.length * 2);
  pairList.forEach((p, k) => {
    pairs[k * 2] = Math.floor(p / 65536);
    pairs[k * 2 + 1] = p % 65536;
  });

  const r = rng(42);
  const palette = new Uint8Array(n);
  const goldAff = new Float32Array(n);
  const size = new Float32Array(n);
  const delay = new Float32Array(n);
  const phase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = r();
    palette[i] = p < 0.42 ? 0 : p < 0.72 ? 1 : p < 0.9 ? 2 : 3;
    goldAff[i] = r();
    size[i] = 0.06 + r() * 0.055 + (r() > 0.94 ? 0.05 : 0);
    delay[i] = r() * 0.35;
    phase[i] = r() * Math.PI * 2;
  }
  const threshold = new Float32Array(pairList.length);
  for (let k = 0; k < threshold.length; k++) threshold[k] = r();

  return { n, layouts, pairs, palette, goldAff, size, delay, phase, threshold };
}

/** Brand colour system (linear-ish sRGB 0–1): green, emerald, mint, light neutral, warm gold. */
export const COLORS = {
  nodes: [
    [0.031, 0.475, 0.337], // #087956 brand green
    [0.075, 0.569, 0.416], // #13916a emerald
    [0.494, 0.749, 0.624], // #7ebf9f muted mint
    [0.62, 0.68, 0.64], // #9eada3 neutral
  ] as Vec3[],
  gold: [0.788, 0.627, 0.388] as Vec3, // #c9a063
  line: [0.043, 0.42, 0.31] as Vec3, // #0b6b4f
  lineWarm: [0.722, 0.565, 0.306] as Vec3, // #b8904e
};

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
