/**
 * Builds the course-to-thumbnail mapping and the artwork brief for the illustrator.
 *   npx tsx scripts/course-thumbnails/build-spec.ts
 * Keeps any "ready" flag already set in packages/content/data/course-thumbnails.json. Never marks an image ready:
 * run scripts/course-thumbnails/verify.ts after the WebP files are in apps/web/public/assets/course-thumbs/.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { PROGRAMMES } from '../../packages/content/src/index';
import { CONCEPTS } from './concepts';

const MAP = 'packages/content/data/course-thumbnails.json';
const prev: Record<string, { ready?: boolean }> = existsSync(MAP) ? JSON.parse(readFileSync(MAP, 'utf8')) : {};

const PALETTE: Record<string, [string, string]> = {
  hr: ['Navy #14213D and warm orange #F28C28', 'people, interviews, payroll sheets, org charts'],
  'digital-marketing': ['Purple #5B2A86 and coral #FF6B57', 'ads, search results, social feeds, analytics charts'],
  'clinical-research': ['Teal #0E7C86 and deep navy #12263F', 'trial protocols, lab glassware, patient-visit forms, data tables'],
  pharmaceutical: ['Crimson #B3263E and slate #2B3A4A', 'medicine packs, sales call, factory line, quality check'],
  'data-science': ['Electric blue #1D4ED8 and violet #7C3AED', 'charts, notebooks, neural-net nodes, dashboards'],
  entrepreneurship: ['Amber #F59E0B and charcoal #1F2937', 'storefront, pitch deck, rocket or growth arrow, business plan'],
  finance: ['Emerald #047857 and navy #0B1F3A', 'ledgers, balance sheet, budget chart, calculator'],
  'supply-chain-management': ['Orange #EA580C and steel blue #1E3A5F', 'warehouse, trucks, route map, inventory shelves'],
  marketing: ['Magenta #BE185D and indigo #312E81', 'campaign board, audience personas, brand mark'],
  'operations-management': ['Teal #0F766E and graphite #27272A', 'process flow, dashboard, production line'],
  'healthcare-management': ['Sky #0284C7 and white with red cross accent #DC2626', 'hospital front desk, staff roster, patient flow'],
  'international-business': ['Navy #1E3A8A and gold #D4A017', 'globe, shipping container, trade documents'],
  'information-technology': ['Cyan #0891B2 and midnight #0F172A', 'code window, servers, network diagram'],
  'artificial-intelligence': ['Violet #6D28D9 and lime #84CC16', 'neural network, chip, chat interface'],
  'cloud-technology': ['Blue #2563EB and sky #38BDF8', 'cloud shapes, servers, data flow arrows'],
};

const out: Record<string, { file: string; alt: string; ready: boolean }> = {};
const rows = [['course', 'programme key', 'status', 'file', 'size', 'base palette', 'accent colour', 'unique concept', 'composition', 'category motifs', 'subject brief', 'alt text', 'generation prompt']];
const seen = new Set<string>();
for (const p of PROGRAMMES) {
  const key = `${p.categorySlug}/${p.slug}`;
  const file = `${p.categorySlug}-${p.slug}.webp`;
  if (seen.has(file)) throw new Error(`Duplicate thumbnail filename ${file}`);
  seen.add(file);
  const c = CONCEPTS[key];
  if (!c) throw new Error(`No illustration concept for ${key}: add it to scripts/course-thumbnails/concepts.ts`);
  out[key] = { file, alt: c.alt, ready: prev[key]?.ready === true };
  const [pal, motif] = PALETTE[p.categorySlug] ?? ['Navy and orange', p.title];
  const brief = `${p.summary} Key topics: ${p.modules.slice(0, 4).map((m) => (typeof m === 'string' ? m : (m as { title?: string }).title ?? '')).filter(Boolean).join('; ') || p.shortTitle}`;
  const prompt = `Flat 2D vector illustration, 16:9, modern educational style, no text or logos, no real people or faces. Subject: ${c.concept}. Composition: ${c.comp}. Colours: ${pal} with ${c.accent} as the accent. Clean shapes, soft shadows, generous negative space.`;
  rows.push([p.title, key, p.status, file, '1280x720 WebP, max 120 KB', pal, c.accent, c.concept, c.comp, motif, brief, c.alt, prompt]);
}
writeFileSync(MAP, JSON.stringify(out, null, 2) + '\n');
const q = (v: string) => `"${v.replace(/"/g, '""')}"`;
writeFileSync('docs/course-thumbnails/brief.csv', rows.map((r) => r.map(q).join(',')).join('\n') + '\n');
console.log(`${Object.keys(out).length} thumbnails mapped, ${Object.values(out).filter((v) => v.ready).length} ready`);
