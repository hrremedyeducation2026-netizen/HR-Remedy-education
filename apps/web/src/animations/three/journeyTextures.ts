/**
 * Canvas-drawn textures for the Career Journey scene: generated once on the client, no network requests.
 * The laptop screens use simple, bold shapes (no small text) so they stay legible at their rendered size.
 * Decorative only: nothing drawn here carries information that is not also in the page's HTML.
 */
import * as THREE from 'three';
import { PALETTE } from './journeyConfig';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function screenBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#12303b');
  g.addColorStop(1, '#0b2027');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Window bar.
  ctx.fillStyle = 'rgba(184, 210, 194, .1)';
  ctx.fillRect(0, 0, w, 34);
  ['#ee987d', '#e4cf9f', '#61d7c4'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(22 + i * 22, 17, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/** Screen 0: an illuminated open book. */
function drawBook(ctx: CanvasRenderingContext2D, w: number, h: number) {
  screenBase(ctx, w, h);
  const cx = w / 2;
  const cy = h / 2 + 22;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210);
  glow.addColorStop(0, 'rgba(255, 229, 163, .35)');
  glow.addColorStop(1, 'rgba(255, 229, 163, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const bw = 150;
  const bh = 110;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh / 2 + 12);
    ctx.quadraticCurveTo(cx + s * bw * 0.5, cy - bh / 2 - 14, cx + s * bw, cy - bh / 2);
    ctx.lineTo(cx + s * bw, cy + bh / 2);
    ctx.quadraticCurveTo(cx + s * bw * 0.5, cy + bh / 2 - 18, cx, cy + bh / 2 + 6);
    ctx.closePath();
    ctx.stroke();
    // Lines of text on each page.
    ctx.save();
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.55;
    for (let k = 0; k < 3; k++) {
      const y = cy - bh / 2 + 26 + k * 24;
      ctx.beginPath();
      ctx.moveTo(cx + s * 26, y);
      ctx.lineTo(cx + s * (bw - 26), y - 6);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - bh / 2 + 12);
  ctx.lineTo(cx, cy + bh / 2 + 6);
  ctx.stroke();
}

/** Screen 1: a professional learning dashboard: progress ring, module bars, a rising line. */
function drawDashboard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  screenBase(ctx, w, h);
  // Side rail.
  ctx.fillStyle = 'rgba(184, 210, 194, .08)';
  ctx.fillRect(0, 34, 70, h - 34);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === 1 ? PALETTE.gold : 'rgba(184, 210, 194, .35)';
    rr(ctx, 20, 64 + i * 46, 30, 30, 8);
    ctx.fill();
  }
  // Progress ring.
  const cx = 170;
  const cy = 150;
  ctx.lineWidth = 20;
  ctx.strokeStyle = 'rgba(184, 210, 194, .18)';
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldLight;
  rr(ctx, cx - 26, cy - 9, 52, 18, 9);
  ctx.fill();
  // Module bars.
  const bars = [0.92, 0.7, 0.55];
  bars.forEach((p, i) => {
    const y = 100 + i * 40;
    ctx.fillStyle = 'rgba(184, 210, 194, .16)';
    rr(ctx, 270, y, 210, 16, 8);
    ctx.fill();
    ctx.fillStyle = i === 0 ? PALETTE.gold : PALETTE.malachite;
    rr(ctx, 270, y, 210 * p, 16, 8);
    ctx.fill();
  });
  // Rising line chart.
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const pts = [[100, 290], [170, 270], [240, 278], [310, 246], [380, 236], [470, 200]];
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldLight;
  ctx.beginPath();
  ctx.arc(470, 200, 10, 0, Math.PI * 2);
  ctx.fill();
}

/** Screen 2: an Excel-style payroll grid with a highlighted column. */
function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  screenBase(ctx, w, h);
  const x0 = 24;
  const y0 = 54;
  // Formula bar.
  ctx.fillStyle = 'rgba(184, 210, 194, .14)';
  rr(ctx, x0, y0, w - 48, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.malachite;
  rr(ctx, x0 + 6, y0 + 6, 36, 14, 4);
  ctx.fill();
  const cols = 5;
  const rows = 6;
  const gx = x0;
  const gy = y0 + 40;
  const cw = (w - 48) / cols;
  const ch = (h - gy - 20) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = gx + c * cw;
      const y = gy + r * ch;
      if (r === 0) ctx.fillStyle = PALETTE.bottle;
      else if (c === 3) ctx.fillStyle = 'rgba(200, 169, 107, .55)';
      else ctx.fillStyle = r % 2 ? 'rgba(234, 240, 235, .1)' : 'rgba(234, 240, 235, .05)';
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      if (r > 0) {
        ctx.fillStyle = c === 3 ? '#102f26' : 'rgba(234, 240, 235, .5)';
        rr(ctx, x + 10, y + ch / 2 - 5, cw * (c === 0 ? 0.6 : 0.42 + ((r * 7 + c * 3) % 5) * 0.06), 10, 5);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(245, 241, 231, .85)';
        rr(ctx, x + 10, y + ch / 2 - 5, cw * 0.5, 10, 5);
        ctx.fill();
      }
    }
  }
  // Total row outline in gold.
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 4;
  ctx.strokeRect(gx + 3 * cw + 2, gy + 2, cw - 4, rows * ch - 4);
}

export function screenTextures() {
  return [drawBook, drawDashboard, drawGrid].map((draw) => {
    const { c, ctx } = canvas(512, 320);
    draw(ctx, 512, 320);
    return toTexture(c);
  });
}

export function keyboardTexture() {
  const { c, ctx } = canvas(512, 340);
  ctx.fillStyle = '#1c2a31';
  ctx.fillRect(0, 0, 512, 340);
  const rows = 5;
  const cols = 13;
  const kw = 470 / cols;
  const kh = 190 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      ctx.fillStyle = '#0f191e';
      rr(ctx, 21 + k * kw + 2, 18 + r * kh + 2, kw - 4, kh - 4, 4);
      ctx.fill();
    }
  }
  // Space bar and trackpad.
  ctx.fillStyle = '#0f191e';
  rr(ctx, 21 + kw * 4, 18 + 5 * kh - 4, kw * 5, kh * 0.6, 4);
  ctx.fill();
  ctx.fillStyle = '#243540';
  rr(ctx, 176, 236, 160, 88, 10);
  ctx.fill();
  return toTexture(c);
}

/**
 * Professional skill icons (Lucide, ISC licence: users, user-search, sheet, message-circle, chart-line,
 * award), stroked in champagne gold on a rounded midnight plate with a fine gold keyline.
 */
export const SKILL_ICONS: { id: string; paths: string[] }[] = [
  { id: 'human-resources', paths: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M13 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0'] },
  { id: 'payroll', paths: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M3 9h18', 'M3 15h18', 'M9 9v12', 'M15 9v12'] },
  { id: 'recruitment', paths: ['M14 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0', 'M10.3 15H7a4 4 0 0 0-4 4v2', 'M20 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0', 'm21 21-1.9-1.9'] },
  { id: 'analytics', paths: ['M3 3v16a2 2 0 0 0 2 2h16', 'm19 9-5 5-4-4-3 3'] },
  { id: 'communication', paths: ['M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719'] },
  { id: 'certification', paths: ['m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526', 'M18 8a6 6 0 1 1-12 0a6 6 0 1 1 12 0'] },
];

export function iconTexture(paths: string[], featured: boolean) {
  const S = 256;
  const { c, ctx } = canvas(S, S);
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, featured ? '#e7c77f' : '#1d3b4c');
  g.addColorStop(0.45, featured ? '#fff0bc' : '#152d3a');
  g.addColorStop(1, featured ? '#c9a359' : '#0f2330');
  ctx.fillStyle = g;
  rr(ctx, 6, 6, S - 12, S - 12, 48);
  ctx.fill();
  ctx.strokeStyle = featured ? '#a77b32' : 'rgba(228, 207, 159, .7)';
  ctx.lineWidth = 5;
  rr(ctx, 8, 8, S - 16, S - 16, 46);
  ctx.stroke();
  ctx.save();
  ctx.translate(S * 0.2, S * 0.2);
  ctx.scale((S * 0.6) / 24, (S * 0.6) / 24);
  ctx.strokeStyle = featured ? '#102f26' : PALETTE.goldLight;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const d of paths) ctx.stroke(new Path2D(d));
  ctx.restore();
  return toTexture(c);
}

/** Soft contact shadow (alpha only). */
export function blobTexture() {
  const { c, ctx } = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,.75)');
  g.addColorStop(0.55, 'rgba(0,0,0,.3)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(c, false);
}

/** Soft round glow for light sources and connection points. */
export function glowTexture() {
  const { c, ctx } = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(c, false);
}
