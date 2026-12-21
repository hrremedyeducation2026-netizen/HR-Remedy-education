/** Flat-vector drawing kit for the course thumbnails. Every function returns an SVG fragment; no text, no faces. */
export type Ctx = { bg: string; bg2: string; hi: string; acc: string };
export const W = '#F8FAFC';
export const G = '#CBD5E1';
export const M = '#94A3B8';
export const D = '#1E293B';

const n = (v: number) => Math.round(v * 10) / 10;
export const g = (t: string, body: string) => `<g transform="${t}">${body}</g>`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
export const circ = (cx: number, cy: number, r: number, fill: string, extra = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
export const path = (d: string, fill = 'none', stroke = 'none', sw = 0, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, sw = 6, extra = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${extra}/>`;

export const card = (x: number, y: number, w: number, h: number, fill = W, r = 18) => rect(x, y, w, h, fill, r, 'filter="url(#sh)"');
export const lines = (x: number, y: number, w: number, k: number, color = G, gap = 20, h = 9) =>
  Array.from({ length: k }, (_, i) => rect(x, y + i * gap, w * (i === k - 1 ? 0.6 : i % 2 ? 0.85 : 1), h, color, h / 2)).join('');
export const person = (cx: number, cy: number, s: number, fill: string, head = '#E2E8F0') =>
  circ(cx, cy - s * 0.32, s * 0.2, head) + path(`M${cx - s * 0.42} ${cy + s * 0.5} Q${cx - s * 0.42} ${cy - s * 0.02} ${cx} ${cy - s * 0.02} Q${cx + s * 0.42} ${cy - s * 0.02} ${cx + s * 0.42} ${cy + s * 0.5} Z`, fill);
export const coin = (cx: number, cy: number, r: number, fill: string) => circ(cx, cy, r, fill, 'filter="url(#sh)"') + circ(cx, cy, r * 0.72, 'none', `stroke="${W}" stroke-opacity=".7" stroke-width="${r * 0.1}"`) + rect(cx - r * 0.08, cy - r * 0.38, r * 0.16, r * 0.76, W, r * 0.08);
export const tick = (cx: number, cy: number, r: number, fill: string) => circ(cx, cy, r, fill) + path(`M${cx - r * 0.45} ${cy} L${cx - r * 0.1} ${cy + r * 0.35} L${cx + r * 0.5} ${cy - r * 0.35}`, 'none', W, r * 0.2);
export const barChart = (x: number, y: number, w: number, h: number, vals: number[], fills: string[]) => {
  const bw = w / (vals.length * 1.5 - 0.5);
  return vals.map((v, i) => rect(x + i * bw * 1.5, y + h - h * v, bw, h * v, fills[i % fills.length], bw * 0.18)).join('') + line(x - 8, y + h + 6, x + w + 8, y + h + 6, M, 4);
};
export const lineChart = (x: number, y: number, w: number, h: number, pts: number[], stroke: string, sw = 7) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${n(x + (w * i) / (pts.length - 1))} ${n(y + h - h * p)}`).join(' ');
  return path(d, 'none', stroke, sw) + pts.map((p, i) => circ(x + (w * i) / (pts.length - 1), y + h - h * p, sw * 0.9, W, `stroke="${stroke}" stroke-width="${sw * 0.5}"`)).join('');
};
export const pie = (cx: number, cy: number, r: number, fr: number[], fills: string[]) => {
  let a = -Math.PI / 2;
  return fr.map((f, i) => { const b = a + f * Math.PI * 2; const p = path(`M${cx} ${cy} L${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))} A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${n(cx + r * Math.cos(b))} ${n(cy + r * Math.sin(b))} Z`, fills[i % fills.length]); a = b; return p; }).join('');
};
export const gear = (cx: number, cy: number, r: number, fill: string, teeth = 8) => {
  const t = Array.from({ length: teeth }, (_, i) => g(`rotate(${(360 / teeth) * i} ${cx} ${cy})`, rect(cx - r * 0.14, cy - r * 1.18, r * 0.28, r * 0.4, fill, 3))).join('');
  return t + circ(cx, cy, r, fill) + circ(cx, cy, r * 0.42, 'rgba(0,0,0,.22)');
};
export const arrow = (x1: number, y1: number, x2: number, y2: number, color: string, sw = 8) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = sw * 2.4;
  return line(x1, y1, x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6, color, sw) + path(`M${n(x2)} ${n(y2)} L${n(x2 - h * Math.cos(a - 0.5))} ${n(y2 - h * Math.sin(a - 0.5))} L${n(x2 - h * Math.cos(a + 0.5))} ${n(y2 - h * Math.sin(a + 0.5))} Z`, color);
};
export const cloud = (cx: number, cy: number, s: number, fill: string) =>
  `<g fill="${fill}">${circ(cx - s * 0.5, cy + s * 0.1, s * 0.3, fill)}${circ(cx - s * 0.1, cy - s * 0.15, s * 0.42, fill)}${circ(cx + s * 0.38, cy, s * 0.34, fill)}${rect(cx - s * 0.5, cy + s * 0.1, s * 1.02, s * 0.3, fill, s * 0.15)}</g>`;
export const folder = (x: number, y: number, w: number, h: number, fill: string) => path(`M${x} ${y + 14} Q${x} ${y} ${x + 14} ${y} H${x + w * 0.38} L${x + w * 0.46} ${y + 16} H${x + w - 14} Q${x + w} ${y + 16} ${x + w} ${y + 30} V${y + h - 14} Q${x + w} ${y + h} ${x + w - 14} ${y + h} H${x + 14} Q${x} ${y + h} ${x} ${y + h - 14} Z`, fill, 'none', 0, 'filter="url(#sh)"');
export const doc = (x: number, y: number, w: number, h: number, fill = W, k = 4, lc = G) => card(x, y, w, h, fill, 14) + lines(x + w * 0.14, y + h * 0.16, w * 0.72, k, lc, Math.min(24, (h * 0.68) / k), 9);
export const cap = (cx: number, cy: number, s: number, fill: string) =>
  path(`M${cx} ${cy - s * 0.3} L${cx + s * 0.62} ${cy} L${cx} ${cy + s * 0.3} L${cx - s * 0.62} ${cy} Z`, fill, 'none', 0, 'filter="url(#sh)"') + path(`M${cx - s * 0.34} ${cy + s * 0.12} V${cy + s * 0.38} Q${cx} ${cy + s * 0.6} ${cx + s * 0.34} ${cy + s * 0.38} V${cy + s * 0.12} L${cx} ${cy + s * 0.28} Z`, fill) + line(cx + s * 0.62, cy, cx + s * 0.62, cy + s * 0.35, fill, s * 0.05) + circ(cx + s * 0.62, cy + s * 0.38, s * 0.06, fill);
export const magnifier = (cx: number, cy: number, r: number, stroke: string) => circ(cx, cy, r, 'rgba(255,255,255,.18)', `stroke="${stroke}" stroke-width="${r * 0.22}"`) + line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.5, cy + r * 1.5, stroke, r * 0.3);
export const flask = (cx: number, cy: number, s: number, liquid: string) =>
  path(`M${cx - s * 0.12} ${cy - s * 0.5} H${cx + s * 0.12} V${cy - s * 0.1} L${cx + s * 0.42} ${cy + s * 0.4} Q${cx + s * 0.48} ${cy + s * 0.5} ${cx + s * 0.36} ${cy + s * 0.5} H${cx - s * 0.36} Q${cx - s * 0.48} ${cy + s * 0.5} ${cx - s * 0.42} ${cy + s * 0.4} L${cx - s * 0.12} ${cy - s * 0.1} Z`, 'rgba(255,255,255,.22)', W, s * 0.04) + path(`M${cx - s * 0.27} ${cy + s * 0.15} H${cx + s * 0.27} L${cx + s * 0.42} ${cy + s * 0.4} Q${cx + s * 0.48} ${cy + s * 0.5} ${cx + s * 0.36} ${cy + s * 0.5} H${cx - s * 0.36} Q${cx - s * 0.48} ${cy + s * 0.5} ${cx - s * 0.42} ${cy + s * 0.4} Z`, liquid);
export const pill = (cx: number, cy: number, w: number, h: number, ang: number, c1: string, c2: string) =>
  g(`rotate(${ang} ${cx} ${cy})`, rect(cx - w / 2, cy - h / 2, w / 2, h, c1, h / 2) + rect(cx, cy - h / 2, w / 2, h, c2, h / 2) + rect(cx - h / 2, cy - h / 2, h, h, c1, 0).replace(/rect /, 'rect style="display:none" '));
export const capsule = (cx: number, cy: number, w: number, h: number, ang: number, c1: string, c2: string) =>
  g(`rotate(${ang} ${cx} ${cy})`, `<clipPath id="cp${Math.abs(Math.round(cx * 7 + cy))}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath><g clip-path="url(#cp${Math.abs(Math.round(cx * 7 + cy))})">${rect(cx - w / 2, cy - h / 2, w / 2, h, c1)}${rect(cx, cy - h / 2, w / 2, h, c2)}</g>`);
export const server = (x: number, y: number, w: number, h: number, acc: string) =>
  [0, 1, 2].map((i) => card(x, y + (i * h) / 3.1, w, h / 3.6, '#E2E8F0', 10) + circ(x + 18, y + (i * h) / 3.1 + h / 7.2, 6, i === 1 ? acc : '#22C55E') + rect(x + 36, y + (i * h) / 3.1 + h / 7.2 - 4, w * 0.5, 8, G, 4)).join('');
export const chip = (cx: number, cy: number, s: number, fill: string, acc: string) => {
  const pins = Array.from({ length: 5 }, (_, i) => { const o = -s * 0.28 + i * s * 0.14; return rect(cx + o - 4, cy - s * 0.52, 8, s * 0.16, M, 3) + rect(cx + o - 4, cy + s * 0.36, 8, s * 0.16, M, 3) + rect(cx - s * 0.52, cy + o - 4, s * 0.16, 8, M, 3) + rect(cx + s * 0.36, cy + o - 4, s * 0.16, 8, M, 3); }).join('');
  return pins + rect(cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, fill, s * 0.1, 'filter="url(#sh)"') + rect(cx - s * 0.22, cy - s * 0.22, s * 0.44, s * 0.44, acc, s * 0.06);
};
export const globe = (cx: number, cy: number, r: number, fill: string, stroke: string) =>
  circ(cx, cy, r, fill) + `<g fill="none" stroke="${stroke}" stroke-width="${r * 0.05}" stroke-opacity=".8"><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.42}" ry="${r}"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.36}"/><line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}"/><circle cx="${cx}" cy="${cy}" r="${r}"/></g>`;
export const phone = (x: number, y: number, w: number, h: number, inner = '') => rect(x, y, w, h, '#0F172A', w * 0.14, 'filter="url(#sh)"') + rect(x + w * 0.06, y + h * 0.04, w * 0.88, h * 0.92, W, w * 0.1) + inner;
export const laptop = (x: number, y: number, w: number, h: number, inner = '') => rect(x, y, w, h, '#0F172A', 14, 'filter="url(#sh)"') + rect(x + 10, y + 10, w - 20, h - 20, W, 8) + inner + path(`M${x - 28} ${y + h + 4} H${x + w + 28} L${x + w + 8} ${y + h + 22} H${x - 8} Z`, '#CBD5E1');
export const bubble = (x: number, y: number, w: number, h: number, fill: string, left = true) => rect(x, y, w, h, fill, h * 0.28, 'filter="url(#sh)"') + path(left ? `M${x + w * 0.14} ${y + h - 2} L${x + w * 0.06} ${y + h + h * 0.26} L${x + w * 0.3} ${y + h - 2} Z` : `M${x + w * 0.86} ${y + h - 2} L${x + w * 0.94} ${y + h + h * 0.26} L${x + w * 0.7} ${y + h - 2} Z`, fill);
export const spark = (cx: number, cy: number, s: number, fill: string) => path(`M${cx} ${cy - s} Q${cx + s * 0.12} ${cy - s * 0.12} ${cx + s} ${cy} Q${cx + s * 0.12} ${cy + s * 0.12} ${cx} ${cy + s} Q${cx - s * 0.12} ${cy + s * 0.12} ${cx - s} ${cy} Q${cx - s * 0.12} ${cy - s * 0.12} ${cx} ${cy - s} Z`, fill);
export const calendar = (x: number, y: number, w: number, h: number, acc: string, cols = 5, rows = 3, mark: number[] = []) => {
  const cw = (w - 36) / cols, ch = (h - 76) / rows;
  const cells = Array.from({ length: cols * rows }, (_, i) => rect(x + 18 + (i % cols) * cw + 3, y + 62 + Math.floor(i / cols) * ch + 3, cw - 6, ch - 6, mark.includes(i) ? acc : '#E2E8F0', 8)).join('');
  return card(x, y, w, h, W, 18) + rect(x, y, w, 46, acc, 18) + rect(x, y + 28, w, 18, acc) + cells;
};
export const truck = (x: number, y: number, s: number, fill: string, hi: string) =>
  rect(x, y, s * 0.62, s * 0.4, fill, 8, 'filter="url(#sh)"') + path(`M${x + s * 0.66} ${y + s * 0.1} H${x + s * 0.86} L${x + s} ${y + s * 0.26} V${y + s * 0.4} H${x + s * 0.66} Z`, hi) + circ(x + s * 0.18, y + s * 0.42, s * 0.08, D) + circ(x + s * 0.78, y + s * 0.42, s * 0.08, D) + circ(x + s * 0.18, y + s * 0.42, s * 0.03, G) + circ(x + s * 0.78, y + s * 0.42, s * 0.03, G);
export const factory = (x: number, y: number, w: number, h: number, fill: string, hi: string) =>
  rect(x + w * 0.62, y, w * 0.12, h * 0.5, hi, 4) + rect(x + w * 0.82, y + h * 0.1, w * 0.1, h * 0.4, hi, 4) + path(`M${x} ${y + h} V${y + h * 0.45} L${x + w * 0.25} ${y + h * 0.65} V${y + h * 0.45} L${x + w * 0.5} ${y + h * 0.65} V${y + h * 0.45} L${x + w * 0.72} ${y + h * 0.6} V${y + h * 0.5} H${x + w} V${y + h} Z`, fill, 'none', 0, 'filter="url(#sh)"') + [0, 1, 2].map((i) => rect(x + w * (0.12 + i * 0.28), y + h * 0.78, w * 0.14, h * 0.14, G, 3)).join('');
export const shop = (x: number, y: number, w: number, h: number, fill: string, awn: string) =>
  rect(x, y + h * 0.28, w, h * 0.72, fill, 10, 'filter="url(#sh)"') + Array.from({ length: 6 }, (_, i) => rect(x + (w / 6) * i, y, w / 6 + 1, h * 0.3, i % 2 ? W : awn, 0)).join('') + rect(x + w * 0.12, y + h * 0.5, w * 0.34, h * 0.5, '#E2E8F0', 6) + rect(x + w * 0.58, y + h * 0.52, w * 0.28, h * 0.3, G, 6);
export const ship = (x: number, y: number, w: number, fill: string, cols: string[]) => {
  const cs = cols.map((c, i) => rect(x + w * 0.14 + (i % 4) * w * 0.17, y - Math.floor(i / 4) * w * 0.1 - w * 0.1, w * 0.15, w * 0.09, c, 3)).join('');
  return cs + path(`M${x} ${y} H${x + w} L${x + w * 0.88} ${y + w * 0.14} H${x + w * 0.1} Z`, fill, 'none', 0, 'filter="url(#sh)"') + rect(x + w * 0.74, y - w * 0.22, w * 0.14, w * 0.2, W, 4);
};
export const target = (cx: number, cy: number, r: number, c1: string, c2: string) => circ(cx, cy, r, W) + circ(cx, cy, r * 0.72, c1) + circ(cx, cy, r * 0.46, W) + circ(cx, cy, r * 0.24, c2);
export const flag = (x: number, y: number, h: number, fill: string) => line(x, y, x, y + h, W, 6) + path(`M${x} ${y} H${x + h * 0.55} L${x + h * 0.42} ${y + h * 0.17} L${x + h * 0.55} ${y + h * 0.34} H${x}`, fill);
export const bulb = (cx: number, cy: number, s: number, fill: string) => circ(cx, cy, s * 0.42, fill) + rect(cx - s * 0.2, cy + s * 0.34, s * 0.4, s * 0.22, G, 5) + rect(cx - s * 0.14, cy + s * 0.58, s * 0.28, s * 0.08, M, 4) + path(`M${cx - s * 0.12} ${cy + s * 0.1} L${cx} ${cy - s * 0.1} L${cx + s * 0.12} ${cy + s * 0.1}`, 'none', W, s * 0.05);
export const shield = (cx: number, cy: number, s: number, fill: string) => path(`M${cx} ${cy - s * 0.5} L${cx + s * 0.4} ${cy - s * 0.32} V${cy + s * 0.05} Q${cx + s * 0.4} ${cy + s * 0.34} ${cx} ${cy + s * 0.52} Q${cx - s * 0.4} ${cy + s * 0.34} ${cx - s * 0.4} ${cy + s * 0.05} V${cy - s * 0.32} Z`, fill, 'none', 0, 'filter="url(#sh)"');
export const warn = (cx: number, cy: number, s: number, fill: string) => path(`M${cx} ${cy - s * 0.5} L${cx + s * 0.55} ${cy + s * 0.42} H${cx - s * 0.55} Z`, fill, 'none', 0, 'filter="url(#sh)"') + rect(cx - s * 0.04, cy - s * 0.16, s * 0.08, s * 0.32, W, s * 0.04) + circ(cx, cy + s * 0.28, s * 0.05, W);
export const pin = (cx: number, cy: number, s: number, fill: string) => path(`M${cx} ${cy + s * 0.5} C${cx - s * 0.5} ${cy} ${cx - s * 0.4} ${cy - s * 0.5} ${cx} ${cy - s * 0.5} C${cx + s * 0.4} ${cy - s * 0.5} ${cx + s * 0.5} ${cy} ${cx} ${cy + s * 0.5} Z`, fill) + circ(cx, cy - s * 0.1, s * 0.14, W);
export const nodes = (x: number, y: number, w: number, h: number, layers: number[], c1: string, c2: string, glow = -1) => {
  const pts = layers.map((k, li) => Array.from({ length: k }, (_, i) => [x + (w * li) / (layers.length - 1), y + (h * (i + 0.5)) / k] as const));
  let s = '';
  pts.forEach((L, li) => { if (li) L.forEach((p) => pts[li - 1].forEach((q) => (s += line(q[0], q[1], p[0], p[1], 'rgba(255,255,255,.28)', 2)))); });
  pts.forEach((L, li) => L.forEach((p) => (s += circ(p[0], p[1], 15, li === glow ? c2 : c1, 'stroke="#fff" stroke-opacity=".8" stroke-width="3"'))));
  return s;
};
export const stamp = (cx: number, cy: number, s: number, fill: string) => rect(cx - s * 0.12, cy - s * 0.5, s * 0.24, s * 0.4, fill, 8) + rect(cx - s * 0.36, cy - s * 0.12, s * 0.72, s * 0.18, fill, 8) + rect(cx - s * 0.46, cy + s * 0.1, s * 0.92, s * 0.1, G, 5);
export const scaleBal = (cx: number, cy: number, w: number, left: string, right: string) =>
  rect(cx - 7, cy - w * 0.3, 14, w * 0.62, W, 7) + rect(cx - w * 0.2, cy + w * 0.3, w * 0.4, 14, W, 7) + line(cx - w * 0.5, cy - w * 0.26, cx + w * 0.5, cy - w * 0.26, W, 10) + [-1, 1].map((d) => line(cx + d * w * 0.5, cy - w * 0.26, cx + d * w * 0.5, cy + w * 0.06, W, 4) + path(`M${cx + d * w * 0.5 - w * 0.2} ${cy + w * 0.06} H${cx + d * w * 0.5 + w * 0.2} Q${cx + d * w * 0.5} ${cy + w * 0.3} ${cx + d * w * 0.5 - w * 0.2} ${cy + w * 0.06} Z`, d < 0 ? left : right)).join('');
export const conveyor = (x: number, y: number, w: number, fill: string) => rect(x, y, w, 26, fill, 13, 'filter="url(#sh)"') + Array.from({ length: Math.floor(w / 46) }, (_, i) => circ(x + 23 + i * 46, y + 13, 6, '#0F172A', 'fill-opacity=".35"')).join('');
export const stairs = (x: number, y: number, w: number, h: number, k: number, fill: string, hi: string) => Array.from({ length: k }, (_, i) => rect(x + (w / k) * i, y + h - (h / k) * (i + 1), w / k + 2, (h / k) * (i + 1), i === k - 1 ? hi : fill, 6, 'filter="url(#sh)"')).join('');
export const isoBoard = (cx: number, cy: number, s: number, c1: string, c2: string, k = 4) => {
  const cells = Array.from({ length: k * k }, (_, i) => rect((i % k) * s, Math.floor(i / k) * s, s, s, (i + Math.floor(i / k)) % 2 ? c1 : c2)).join('');
  return g(`translate(${cx} ${cy}) scale(1 .55) rotate(45) translate(${(-k * s) / 2} ${(-k * s) / 2})`, cells);
};
export const mic = (cx: number, cy: number, s: number, fill: string) => rect(cx - s * 0.14, cy - s * 0.4, s * 0.28, s * 0.5, fill, s * 0.14) + path(`M${cx - s * 0.26} ${cy + s * 0.02} Q${cx - s * 0.26} ${cy + s * 0.3} ${cx} ${cy + s * 0.3} Q${cx + s * 0.26} ${cy + s * 0.3} ${cx + s * 0.26} ${cy + s * 0.02}`, 'none', fill, s * 0.05) + line(cx, cy + s * 0.3, cx, cy + s * 0.46, fill, s * 0.05);
export const scope = (cx: number, cy: number, s: number, fill: string) => rect(cx - s * 0.08, cy - s * 0.46, s * 0.16, s * 0.5, fill, 6, `transform="rotate(25 ${cx} ${cy})"`) + path(`M${cx - s * 0.26} ${cy + s * 0.36} H${cx + s * 0.3}`, 'none', fill, s * 0.1) + path(`M${cx - s * 0.2} ${cy + s * 0.04} Q${cx - s * 0.3} ${cy + s * 0.3} ${cx + s * 0.04} ${cy + s * 0.32}`, 'none', fill, s * 0.07);
export const ribbon = (cx: number, cy: number, s: number, fill: string) => path(`M${cx - s * 0.18} ${cy + s * 0.1} L${cx - s * 0.3} ${cy + s * 0.5} L${cx} ${cy + s * 0.38} L${cx + s * 0.3} ${cy + s * 0.5} L${cx + s * 0.18} ${cy + s * 0.1} Z`, fill) + circ(cx, cy - s * 0.1, s * 0.3, fill) + circ(cx, cy - s * 0.1, s * 0.18, 'none', `stroke="${W}" stroke-width="${s * 0.04}"`);
export const sh = (c: Ctx) => `<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".28"/></filter><linearGradient id="bgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>`;
