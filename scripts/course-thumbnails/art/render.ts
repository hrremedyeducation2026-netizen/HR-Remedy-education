/**
 * Renders the 53 course thumbnails (flat vector, 1280x720 WebP) into apps/web/public/assets/course-thumbs/.
 *   npx tsx scripts/course-thumbnails/art/render.ts [key ...]      (no keys = all)
 * It writes files only. It never sets "ready": run verify.ts, then mark-ready.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { CONCEPTS } from '../concepts';
import { sh, rect, circ, type Ctx } from './kit';
import { A } from './scenes-a';
import { B } from './scenes-b';
import { C } from './scenes-c';

const SCENES = { ...A, ...B, ...C };
const OUT = path.resolve('apps/web/public/assets/course-thumbs');
const map = JSON.parse(readFileSync('packages/content/data/course-thumbnails.json', 'utf8')) as Record<string, { file: string }>;

/** Category base colours: bg (dark) and hi (highlight). */
const BASE: Record<string, [string, string]> = {
  hr: ['#14213D', '#F28C28'], 'digital-marketing': ['#4A2270', '#FF6B57'], 'clinical-research': ['#0F2A47', '#14A3AE'], pharmaceutical: ['#2B3A4A', '#E04460'],
  'data-science': ['#1E3A8A', '#8B5CF6'], entrepreneurship: ['#1F2937', '#F59E0B'], finance: ['#0B2B26', '#10B981'], 'supply-chain-management': ['#1E3A5F', '#F97316'],
  marketing: ['#312E81', '#EC4899'], 'operations-management': ['#18322F', '#14B8A6'], 'healthcare-management': ['#0C4A6E', '#38BDF8'], 'international-business': ['#1E3A8A', '#D4A017'],
  'information-technology': ['#0F172A', '#06B6D4'], 'artificial-intelligence': ['#2E1065', '#A3E635'], 'cloud-technology': ['#1D4ED8', '#7DD3FC'],
};
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const seed = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

export function svgFor(key: string): string {
  const cat = key.split('/')[0];
  const [bg, hi] = BASE[cat] ?? ['#14213D', '#F28C28'];
  const acc = CONCEPTS[key].accent.match(/#[0-9A-Fa-f]{6}/)![0];
  const c: Ctx = { bg, bg2: mix(bg, hi, 0.2), hi, acc };
  const s = seed(key);
  // Background: gradient, then two soft shapes whose position and size come from the key, so each course has its own backdrop.
  const bgShapes = [0, 1, 2].map((i) => circ(100 + ((s >> (i * 4)) % 1080), 60 + ((s >> (i * 3 + 1)) % 600), 150 + ((s >> (i + 2)) % 170), i === 0 ? hi : acc, `fill-opacity="${0.06 + i * 0.02}"`)).join('');
  const grid = Array.from({ length: 6 }, (_, i) => rect(((s >> i) % 40) + i * 220, 0, 2, 720, '#fff', 0, 'fill-opacity=".04"')).join('');
  const scene = SCENES[key];
  if (!scene) throw new Error(`No scene for ${key}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">${sh(c)}<rect width="1280" height="720" fill="url(#bgg)"/>${bgShapes}${grid}<g>${scene(c)}</g></svg>`;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  for (const [key, v] of Object.entries(map)) {
    if (only.length && !only.includes(key)) continue;
    const svg = svgFor(key);
    let q = 82, buf = await sharp(Buffer.from(svg)).webp({ quality: q, effort: 5 }).toBuffer();
    while (buf.length > 115 * 1024 && q > 40) { q -= 6; buf = await sharp(Buffer.from(svg)).webp({ quality: q, effort: 5 }).toBuffer(); }
    writeFileSync(path.join(OUT, v.file), buf);
    console.log(v.file, Math.round(buf.length / 1024) + ' KB q' + q);
  }
}
if (process.argv[1]?.endsWith('render.ts')) void main();
