/**
 * Repeatable CMS content importer.
 *
 *   npx tsx scripts/cms/import-content.ts                      # dry run, offline (no network)
 *   npx tsx scripts/cms/import-content.ts --target local       # dry run against local Supabase (reads only)
 *   npx tsx scripts/cms/import-content.ts --target local --apply
 *   npx tsx scripts/cms/import-content.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo
 *   add --kind=landing_page to import one content kind only (organisations are then skipped),
 *   and --published-only to leave draft rows out
 *   and --json <file> to write the published rows for tests/e2e/cms/fake-supabase.mjs (offline)
 *
 * - Source: the repository content currently rendered by the public site (@hrri/content and
 *   apps/web/src/lib/proto). Editorial content only: no credentials, test data or QA files.
 * - Every row has a stable source_key. Existing keys are skipped, never overwritten, so a
 *   re-run creates no duplicates and never replaces newer CMS edits.
 * - Each batch is imported in one database transaction (public.cms_import_batch).
 * - Uses SUPABASE_SECRET_KEY: this is a trusted operator script, not part of the website.
 */
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { ARTICLES, CATEGORIES, HOME_FAQS, LANDING_PAGES, ORGANIZATIONS, PROGRAMMES, SUCCESS_STORIES, TESTIMONIALS } from '@hrri/content';
import { BRAND } from '@hrri/shared';
import { CLIENT_QUOTES, GENERAL_FAQS, STUDENT_VIDEOS } from '../../apps/web/src/lib/proto/content';
import achievements from '../../apps/web/src/lib/proto/data/achievements.json';
import certifications from '../../apps/web/src/lib/proto/data/certifications.json';
import { HOME_PAGE_DEFAULT, validateDocument, type ContentKind } from '../../apps/web/src/lib/cms/kinds';

const REMOTE_REF = 'kfruedjtlailujooriyo';
const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const target = opt('target') as 'local' | 'remote' | undefined;
const apply = flag('apply');
const onlyKind = opt('kind') as ContentKind | undefined;

interface Item {
  kind: ContentKind;
  source_key: string;
  slug: string;
  path?: string | null;
  parent_source_key?: string;
  sort_order: number;
  featured: boolean;
  status: 'draft' | 'published';
  published_at?: string;
  data: Record<string, unknown>;
}

const slugify = (s: string, max = 80) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/, '') || 'item';
const strip = <T extends Record<string, unknown>>(o: T, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
const at = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}/.test(d) ? new Date(`${d.slice(0, 10)}T00:00:00Z`).toISOString() : undefined);

function build(): { items: Item[]; orgs: any[] } {
  const items: Item[] = [];
  const used = new Set<string>();
  const uniq = (kind: string, slug: string) => {
    let s = slug;
    let n = 2;
    while (used.has(`${kind}:${s}`)) s = `${slug.slice(0, 74)}-${n++}`;
    used.add(`${kind}:${s}`);
    return s;
  };

  for (const c of CATEGORIES) {
    items.push({ kind: 'category', source_key: `category:${c.slug}`, slug: uniq('category', c.slug), path: `/training/${c.slug}`, sort_order: c.order, featured: false, status: c.status === 'published' ? 'published' : 'draft', data: { ...strip(c as any, ['status', 'order']), sortOrder: c.order, featured: false } });
  }
  const perCat = new Map<string, number>();
  for (const p of PROGRAMMES) {
    const n = (perCat.get(p.categorySlug) ?? 0) + 1;
    perCat.set(p.categorySlug, n);
    used.add(`programme:${p.categorySlug}/${p.slug}`);
    items.push({
      kind: 'programme',
      source_key: `programme:${p.categorySlug}/${p.slug}`,
      slug: p.slug,
      path: `/training/${p.categorySlug}/${p.slug}`,
      parent_source_key: `category:${p.categorySlug}`,
      sort_order: n * 10,
      featured: p.featured,
      status: p.status === 'published' ? 'published' : 'draft',
      published_at: at(p.updatedAt),
      data: { ...strip(p as any, ['status', 'categorySlug', 'updatedAt']), sortOrder: n * 10, featured: p.featured },
    });
  }
  LANDING_PAGES.forEach((l, i) => items.push({ kind: 'landing_page', source_key: `landing:${l.path}`, slug: uniq('landing_page', slugify(l.path)), path: l.path, sort_order: i * 10, featured: false, status: l.status === 'published' ? 'published' : 'draft', published_at: at(l.updatedAt), data: { ...strip(l as any, ['status', 'updatedAt']), slug: slugify(l.path), sortOrder: i * 10, featured: false } }));
  ARTICLES.forEach((a, i) => items.push({ kind: 'article', source_key: `article:${a.slug}`, slug: uniq('article', a.slug), path: `/blog/${a.slug}`, sort_order: i * 10, featured: false, status: a.status === 'published' ? 'published' : 'draft', published_at: at(a.updatedAt), data: { ...strip(a as any, ['status', 'updatedAt']), sortOrder: i * 10, featured: false } }));

  const faq = (group: string, q: string, a: string, i: number) => {
    const slug = uniq('faq', slugify(q));
    items.push({ kind: 'faq', source_key: `faq:${group}:${slugify(q)}`, slug, sort_order: i * 10, featured: false, status: 'published', data: { slug, sortOrder: i * 10, featured: false, question: q, answer: a, group } });
  };
  HOME_FAQS.forEach((f, i) => faq('home', f.q, f.a, i));
  GENERAL_FAQS.forEach((f, i) => faq('general', f.q, f.a, i));

  TESTIMONIALS.forEach((t: any, i) => {
    const slug = uniq('testimonial', slugify(`student-${t.name}`));
    items.push({ kind: 'testimonial', source_key: `testimonial:student:${slugify(t.name)}`, slug, sort_order: i * 10, featured: false, status: 'published', data: { slug, sortOrder: i * 10, featured: false, name: t.name, text: t.text ?? t.quote ?? '', context: 'student', approved: true, sourceUrl: '' } });
  });
  CLIENT_QUOTES.forEach((t, i) => {
    const slug = uniq('testimonial', slugify(`client-${t.name}`));
    items.push({ kind: 'testimonial', source_key: `testimonial:client:${slugify(t.name)}`, slug, sort_order: 1000 + i * 10, featured: false, status: 'published', data: { slug, sortOrder: 1000 + i * 10, featured: false, name: t.name, text: t.text, context: 'client', approved: true, sourceUrl: t.source } });
  });

  STUDENT_VIDEOS.forEach((v, i) => {
    const slug = uniq('success_story', `video-${v.area}-${v.n}`);
    items.push({ kind: 'success_story', source_key: `video:${v.id}`, slug, sort_order: i * 10, featured: v.n === 1, status: 'published', data: { slug, sortOrder: i * 10, featured: v.n === 1, name: '', area: v.area, youtubeId: v.id, poster: v.thumb, photo: '', course: null, role: null, employer: null, sourceUrl: '' } });
  });
  SUCCESS_STORIES.forEach((s: any, i) => {
    const slug = uniq('success_story', `student-${s.slug}`);
    items.push({ kind: 'success_story', source_key: `student:${s.slug}`, slug, sort_order: 1000 + i * 10, featured: false, status: 'published', data: { slug, sortOrder: 1000 + i * 10, featured: false, name: s.name, area: '', youtubeId: '', poster: '', photo: s.photo ?? '', course: s.course ?? null, role: s.role ?? null, employer: s.employer ?? null, sourceUrl: s.source ?? '' } });
  });

  (certifications as any[]).forEach((c, i) => {
    const slug = uniq('certification', slugify(c.id));
    items.push({ kind: 'certification', source_key: `certification:${c.id}`, slug, sort_order: i * 10, featured: false, status: 'published', data: { slug, sortOrder: i * 10, featured: false, title: c.title, publicLabel: c.publicLabel ?? '', mark: c.mark ?? '', status: c.status ?? 'mark-only', sourceUrl: c.originalUrl ?? '' } });
  });
  ((achievements as any).awards as any[]).forEach((a, i) => {
    const slug = uniq('award', slugify(`${a.id}-${a.title}`));
    items.push({ kind: 'award', source_key: `award:${a.id}`, slug, sort_order: i * 10, featured: false, status: 'published', data: { slug, sortOrder: i * 10, featured: false, title: a.title, year: String(a.year ?? ''), description: [a.issuer, a.area].filter(Boolean).join(' · '), image: '', sourceUrl: '' } });
  });

  items.push({ kind: 'page', source_key: 'page:/', slug: 'home', path: '/', sort_order: 0, featured: false, status: 'published', data: HOME_PAGE_DEFAULT as any });

  const setting = (slug: string, name: string, values: Record<string, string>, i: number) => items.push({ kind: 'setting', source_key: `setting:${slug}`, slug, sort_order: i, featured: false, status: 'published', data: { slug, sortOrder: i, featured: false, name, values } });
  setting('contact', 'Contact details', { phoneDisplay: BRAND.phoneDisplay, phoneE164: BRAND.phoneE164, email: BRAND.email, address: Object.values((BRAND as any).address ?? {}).filter((v) => typeof v === 'string').join(', ') }, 10);
  setting('social', 'Social links', { youtube: 'https://www.youtube.com/@hrremedyindia2046' }, 20);
  setting('counselling', 'Counselling links', { counsellingPath: '/counselling', whatsappNumber: BRAND.phoneE164 }, 30);
  // Empty until a verified combined playlist exists: the public "More videos" link stays hidden.
  setting('videos', 'Student videos', { playlistUrl: '', hrPlaylistUrl: 'https://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8', crPlaylistUrl: 'https://www.youtube.com/playlist?list=PLAtQthWXKvxnuw7GE58z8VHmU-hwPGWjs' }, 40);

  const relMap: Record<string, string> = { historical_client: 'client', learner_employer: 'employer' };
  const orgs = ORGANIZATIONS.map((o: any, i: number) => ({ source_key: `org:${o.slug}`, slug: slugify(o.slug, 140), name: o.name, logo_url: o.logo, status: 'published', featured: i < 24, sort_order: i * 10, relationships: [relMap[o.relationship] ?? 'client'] }));
  return { items, orgs };
}

function report(items: Item[], orgs: any[]) {
  const byKind: Record<string, { total: number; published: number; draft: number }> = {};
  const invalid: string[] = [];
  const conflicts: string[] = [];
  const refs: string[] = [];
  const keys = new Set<string>();
  const paths = new Map<string, string>();
  const programmeSlugs = new Set(items.filter((i) => i.kind === 'programme').map((i) => i.slug));
  for (const i of items) {
    byKind[i.kind] ??= { total: 0, published: 0, draft: 0 };
    byKind[i.kind].total++;
    byKind[i.kind][i.status]++;
    if (keys.has(i.source_key)) conflicts.push(`duplicate source key ${i.source_key}`);
    keys.add(i.source_key);
    if (i.path && i.status === 'published') {
      const k = i.path.toLowerCase();
      if (paths.has(k)) conflicts.push(`path ${i.path} used by ${paths.get(k)} and ${i.source_key}`);
      paths.set(k, i.source_key);
    }
    const v = validateDocument(i.kind, i.data);
    if (!v.ok) invalid.push(`${i.source_key}: ${Object.entries(v.errors).slice(0, 3).map(([k, m]) => `${k} ${m}`).join('; ')}`);
    if (i.parent_source_key && !keys.has(i.parent_source_key) && !items.some((x) => x.source_key === i.parent_source_key)) refs.push(`${i.source_key} → missing parent ${i.parent_source_key}`);
    for (const r of ((i.data.relatedSlugs as string[]) ?? []).concat((i.data.programmeSlugs as string[]) ?? [])) if (!programmeSlugs.has(r.split('/').pop()!)) refs.push(`${i.source_key} → unknown programme "${r}"`);
  }
  const orgSlugs = new Set<string>();
  for (const o of orgs) {
    if (orgSlugs.has(o.slug)) conflicts.push(`duplicate organisation slug ${o.slug}`);
    orgSlugs.add(o.slug);
  }
  // Public routes whose copy is still rendered from code (documented in the coverage matrix).
  const unmapped = ['/about', '/leadership', '/training-methodology', '/industry-connections', '/industry-expert-trainers', '/placements', '/gallery', '/contact (layout copy)', '/privacy-policy', '/terms', '/refund-policy', '/cancellation-policy', '/grievance', '/free-student-tools/*'];
  return { byKind, organisations: orgs.length, invalid, conflicts, refs, unmapped };
}

function loadEnv(file: string) {
  const out: Record<string, string> = {};
  for (const line of readFileSync(resolve(file), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

async function main() {
  const built = build();
  const items = built.items.filter((i) => (!onlyKind || i.kind === onlyKind) && (!flag('published-only') || i.status === 'published'));
  const orgs = onlyKind ? [] : built.orgs;
  const r = report(items, orgs);
  console.log(`\nCMS import ${apply ? 'APPLY' : 'DRY RUN'}${target ? ` → ${target}` : ' (offline)'}`);
  console.table(r.byKind);
  console.log(`organisations: ${r.organisations}`);
  console.log(`invalid documents: ${r.invalid.length}`);
  r.invalid.slice(0, 20).forEach((x) => console.log(`  ✗ ${x}`));
  console.log(`conflicts: ${r.conflicts.length}`);
  r.conflicts.forEach((x) => console.log(`  ! ${x}`));
  console.log(`invalid references: ${r.refs.length}`);
  r.refs.slice(0, 20).forEach((x) => console.log(`  ? ${x}`));
  console.log(`routes still rendered from code (not imported): ${r.unmapped.join(', ')}`);
  const json = opt('json');
  if (json) {
    const ids = new Map(items.map((i) => [i.source_key, randomUUID() as string]));
    writeFileSync(json, JSON.stringify(items.filter((i) => i.status === 'published').map(({ data, parent_source_key, ...i }) => ({ ...i, id: ids.get(i.source_key), parent_id: parent_source_key ? ids.get(parent_source_key) : null, published: data }))));
  }
  if (!target) return;
  if (r.conflicts.length) {
    console.error('\nRefusing to continue: fix conflicts first.');
    process.exit(1);
  }

  const env = loadEnv(target === 'local' ? '.env.localstack' : '.env');
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (target === 'remote') {
    if (!url?.includes(REMOTE_REF)) throw new Error('The .env Supabase URL is not the expected project.');
    if (apply && opt('confirm-remote') !== REMOTE_REF) throw new Error(`Remote writes need --confirm-remote=${REMOTE_REF}`);
  } else if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url ?? '')) throw new Error('.env.localstack must point at the local Supabase stack.');
  const db = createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

  const { data: existing, error } = await db.from('content_entries').select('source_key');
  if (error) throw new Error(`Cannot read target: ${error.message}`);
  const have = new Set((existing ?? []).map((e) => e.source_key));
  const todo = items.filter((i) => !have.has(i.source_key));
  console.log(`\ntarget already has ${have.size} imported rows; ${todo.length} new, ${items.length - todo.length} kept as they are (never overwritten)`);
  todo.forEach((i) => console.log(`  + ${i.kind} ${i.source_key} (${i.status})`));
  // Only rows that would be inserted must be valid: a row the target already holds is never overwritten.
  const badNew = r.invalid.filter((x) => todo.some((i) => x.startsWith(`${i.source_key}:`)));
  if (badNew.length) {
    console.error('\nRefusing to continue: fix the invalid documents that would be inserted first.');
    process.exit(1);
  }
  if (!apply) return;

  // Parents first (categories), then everything else, in transactional batches.
  const order = (i: Item) => (i.kind === 'category' ? 0 : 1);
  const sorted = todo.sort((a, b) => order(a) - order(b));
  let inserted = 0;
  for (let i = 0; i < sorted.length; i += 50) {
    const batch = sorted.slice(i, i + 50);
    const { data, error: e } = await db.rpc('cms_import_batch', { p_items: batch });
    if (e) throw new Error(`Batch ${i / 50 + 1} rolled back: ${e.message}`);
    inserted += (data as any).inserted;
  }
  let orgInserted = 0;
  for (let i = 0; i < orgs.length; i += 200) {
    const { data, error: e } = await db.rpc('org_import_batch', { p_items: orgs.slice(i, i + 200) });
    if (e) throw new Error(`Organisation batch ${i / 200 + 1} rolled back: ${e.message}`);
    orgInserted += (data as any).inserted;
  }
  const { count } = await db.from('content_entries').select('id', { count: 'exact', head: true });
  console.log(`inserted ${inserted} content rows and ${orgInserted} organisations; target now holds ${count} content rows`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
