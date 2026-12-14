/**
 * One-off import of authentic image assets from the approved prototype (download approved by the
 * project owner on 2026-12-14). Writes files to apps/web/public/media and records every asset in
 * docs/ASSET-INVENTORY.csv with permission status "pending confirmation".
 *
 *   node scripts/media/import-prototype-assets.mjs
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const BASE = 'https://hr-remedy-final-prototype.vercel.app/assets/';
const OUT = path.join(ROOT, 'apps/web/public/media');

const PHOTOS = ['learners-with-certificates', 'classroom-batch', 'learners-office-group', 'batch-group-office', 'workshop-venue-group', 'batch-group-selfie'];
const SIZES = [1600, 1200, 640];

const orgs = JSON.parse(await readFile(path.join(ROOT, 'packages/content/data/organizations.json'), 'utf8'));
const stories = JSON.parse(await readFile(path.join(ROOT, 'packages/content/data/success-stories.json'), 'utf8'));

const jobs = [{ src: 'logos/hr-remedy-logo-transparent.png', dest: 'brand/hr-remedy-logo.png', category: 'brand', usage: 'Header, footer, structured data logo' }];
for (const p of PHOTOS)
  for (const s of SIZES) jobs.push({ src: `images/${p}-${s}.webp`, dest: `photos/${p}-${s}.webp`, category: 'photo', usage: 'Hero, category and programme imagery', optional: true });
for (const i of [1, 2, 3]) jobs.push({ src: `images/testimonials/hr-review-${i}.webp`, dest: `testimonials/hr-review-${i}.webp`, category: 'testimonial', usage: 'Testimonial screenshots' });
for (const s of stories) jobs.push({ src: `legacy/student-success/${s.slug}.webp`, dest: `students/${s.slug}.webp`, category: 'student', usage: 'Student success stories' });
jobs.push({ src: 'legacy/leadership/sachin-patle.webp', dest: 'leadership/sachin-patle.webp', category: 'leadership', usage: 'Leadership section (pending approval)' });
for (const o of orgs) {
  const folder = o.relationship === 'historical_client' ? 'clients' : 'alumni-employers';
  jobs.push({ src: `legacy/${folder}/${o.slug}.webp`, dest: `logos/${folder}/${o.slug}.webp`, category: o.relationship, usage: 'Organisation directory and curated logo strip', org: o.name });
}

const rows = [['asset_id', 'category', 'organisation', 'local_path', 'original_url', 'source', 'permission_status', 'bytes', 'sha256', 'usage']];
let ok = 0, missing = 0;
for (const j of jobs) {
  const url = BASE + j.src;
  const res = await fetch(url);
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || type.includes('text/html')) {
    if (!j.optional) console.warn('missing', url, res.status);
    missing++;
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const dest = path.join(OUT, j.dest);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  const sha = createHash('sha256').update(buf).digest('hex');
  rows.push([path.basename(j.dest, path.extname(j.dest)), j.category, j.org ?? '', `/media/${j.dest}`, url, 'Approved prototype (originally hrremedyindia.com)', 'pending confirmation', String(buf.length), sha, j.usage]);
  ok++;
}
const csv = rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
await writeFile(path.join(ROOT, 'docs/ASSET-INVENTORY.csv'), csv + '\n');
console.log(`downloaded ${ok}, skipped ${missing}`);
