import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

export const DIR = path.resolve('apps/web/public/assets/course-thumbs');
export const MAP_FILE = 'packages/content/data/course-thumbnails.json';
export type Entry = { file: string; alt: string; ready: boolean };
export const readMap = () => JSON.parse(readFileSync(MAP_FILE, 'utf8')) as Record<string, Entry>;

/** 16x16 difference hash of the picture (256 bits). Two crops or recolours of one drawing land close together. */
async function dhash(f: string) {
  const px = await sharp(f).greyscale().resize(17, 16, { fit: 'fill' }).raw().toBuffer();
  const bits: number[] = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) bits.push(px[y * 17 + x] > px[y * 17 + x + 1] ? 1 : 0);
  return bits;
}
const dist = (a: number[], b: number[]) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
export const MIN_DISTANCE = 40; // of 256 bits; unrelated drawings are far above this

export type Result = { key: string; problems: string[] };
/** Checks every delivered file. A key is "good" when it has no problems; missing files are reported separately. */
export async function checkAll() {
  const map = readMap();
  const results: Result[] = [];
  const missing: string[] = [];
  const hashes = new Map<string, string>();
  const dh = new Map<string, number[]>();
  for (const [key, v] of Object.entries(map)) {
    const problems: string[] = [];
    const f = path.join(DIR, v.file);
    if (!existsSync(f)) { missing.push(key); if (v.ready) problems.push('marked ready but the file is missing'); results.push({ key, problems }); continue; }
    const buf = readFileSync(f);
    if (buf.subarray(8, 12).toString() !== 'WEBP') problems.push('not a WebP file');
    if (statSync(f).size > 120 * 1024) problems.push('larger than 120 KB');
    if (!v.alt || v.alt.length < 20) problems.push('alt text missing or too short');
    try {
      const m = await sharp(f).metadata();
      if (m.width !== 1280 || m.height !== 720) problems.push(`size ${m.width}x${m.height}, expected 1280x720`);
      dh.set(key, await dhash(f));
    } catch { problems.push('unreadable image'); }
    const h = createHash('sha256').update(buf).digest('hex');
    if (hashes.has(h)) problems.push(`byte-identical to ${hashes.get(h)}`);
    hashes.set(h, key);
    results.push({ key, problems });
  }
  const keys = [...dh.keys()];
  let closest = { d: 999, a: '', b: '' };
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
    const d = dist(dh.get(keys[i])!, dh.get(keys[j])!);
    if (d < closest.d) closest = { d, a: keys[i], b: keys[j] };
    if (d < MIN_DISTANCE) for (const k of [keys[i], keys[j]]) results.find((r) => r.key === k)!.problems.push(`looks like ${k === keys[i] ? keys[j] : keys[i]} (hash distance ${d})`);
  }
  return { map, results, missing, closest, delivered: keys.length };
}
