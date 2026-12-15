import { MILESTONES, PALETTE, PLATE } from './continuumConfig';

/**
 * Server-rendered still of "The Career Continuum": the hero pose of the 3D sculpture, projected and flat-shaded
 * into SVG at build time (no three.js, no client JavaScript). It is the hero's first frame while the WebGL scene
 * loads, and the permanent illustration for reduced motion, devices without WebGL and low-power devices.
 * Hidden (cross-faded) once the live canvas has rendered, see `html.c3d-live` in styles/continuum.css.
 */

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h: string, k: number) => `rgb(${hex(h).map((c) => Math.round(Math.min(255, c * k))).join(' ')})`;

function buildStill() {
  const m = MILESTONES[0];
  const N = 11;
  const SEG = 14;
  const { ri, ro, span, h } = PLATE;
  const curl = m.curl;
  const DEG = Math.PI / 180;
  const [az, el, d] = m.cam;
  const cam: V = [d * Math.cos(el * DEG) * Math.sin(az * DEG), d * Math.sin(el * DEG) + m.target[1], d * Math.cos(el * DEG) * Math.cos(az * DEG)];
  const f = norm(sub([0, m.target[1], 0], cam));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const F = 900;
  const proj = (p: V): [number, number, number] => {
    const q = sub(p, cam);
    const z = dot(q, f);
    return [(dot(q, r) / z) * F, (-dot(q, u) / z) * F, z];
  };
  const light = norm([-5, 9, 7]);
  const rim = norm([7, 3.5, -8]);

  const colours = [...PALETTE.midnight, ...PALETTE.emerald, ...PALETTE.sage.slice(0, 4), PALETTE.champagne];
  const faces: { pts: [number, number][]; depth: number; fill: string; edge?: boolean }[] = [];
  const corners: [number, number][] = [];
  const lift = (rad: number) => curl * ((rad - ri) / (ro - ri)) ** 2;

  for (let i = 0; i < N; i++) {
    const mi = i - (N - 1) / 2;
    const ang = Math.PI / 2 + mi * m.twist;
    const y0 = mi * m.rise;
    const W = (a: number, rad: number, yy: number): V => {
      const x = rad * Math.cos(a);
      const z = rad * Math.sin(a);
      return [x * Math.cos(ang) + z * Math.sin(ang), y0 + yy, -x * Math.sin(ang) + z * Math.cos(ang)];
    };
    const arc = (rad: number, yy: (r: number) => number) =>
      Array.from({ length: SEG + 1 }, (_, k) => W(-span / 2 + (span * k) / SEG, rad, yy(rad)));
    const topO = arc(ro, (x) => lift(x) + h / 2);
    const topI = arc(ri, (x) => lift(x) + h / 2);
    const botO = arc(ro, (x) => lift(x) - h / 2);
    const botI = arc(ri, (x) => lift(x) - h / 2);
    const base = colours[i];
    const add = (poly: V[], edge = false) => {
      const n = norm(cross(sub(poly[1], poly[0]), sub(poly[poly.length - 1], poly[0])));
      const c = poly.reduce<V>((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length, a[2] + p[2] / poly.length], [0, 0, 0]);
      const toCam = norm(sub(cam, c));
      const nn: V = dot(n, toCam) < 0 ? [-n[0], -n[1], -n[2]] : n;
      const k = 0.42 + 0.7 * Math.max(0, dot(nn, light)) + 0.35 * Math.max(0, dot(nn, rim));
      const pp = poly.map(proj);
      faces.push({ pts: pp.map(([x, y]) => [x, y]), depth: pp.reduce((a, p) => a + p[2], 0) / pp.length, fill: edge ? shade(PALETTE.champagneLight, 0.6 + 0.5 * k) : shade(base, k), edge });
    };
    add([...topO, ...topI.slice().reverse()]);
    add([...topO, ...botO.slice().reverse()]);
    add([...topI, ...botI.slice().reverse()]);
    add([topO[0], topI[0], botI[0], botO[0]]);
    add([topO[SEG], topI[SEG], botI[SEG], botO[SEG]]);
    // Champagne edge strip along the outer top edge.
    const stripIn = arc(ro - 0.06, (x) => lift(x) + h / 2 + 0.014);
    const stripOut = arc(ro + 0.014, (x) => lift(x) + h / 2 + 0.014);
    add([...stripOut, ...stripIn.slice().reverse()], true);
    const p = proj(W(span / 2, ro, lift(ro) + h / 2 + 0.05));
    corners.push([p[0], p[1]]);
  }
  faces.sort((a, b) => b.depth - a.depth);
  const all = faces.flatMap((fc) => fc.pts);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const pad = 24;
  const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2].map((v) => Math.round(v));
  const fmt = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return { faces: faces.map((fc) => ({ d: fmt(fc.pts), fill: fc.fill })), path: fmt(corners), box: box.join(' ') };
}

const STILL = buildStill();

export function ContinuumStill() {
  return (
    <svg className="c3d-still" viewBox={STILL.box} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g strokeLinejoin="round">
        {STILL.faces.map((f, i) => (
          <polygon key={i} points={f.d} fill={f.fill} stroke={f.fill} strokeWidth="0.6" />
        ))}
      </g>
      <polyline points={STILL.path} fill="none" stroke={PALETTE.champagneLight} strokeOpacity=".75" strokeWidth="1.4" />
    </svg>
  );
}
