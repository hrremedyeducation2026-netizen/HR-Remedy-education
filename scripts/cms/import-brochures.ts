/**
 * Official-brochure importer (programme curriculum and facts).
 *
 *   npx tsx scripts/cms/import-brochures.ts                                   # dry run, offline: validates every overlay
 *   npx tsx scripts/cms/import-brochures.ts --target local                    # dry run against local Supabase: per-field change report
 *   npx tsx scripts/cms/import-brochures.ts --target local --apply
 *   npx tsx scripts/cms/import-brochures.ts --target local --apply --include-edited=generalist   (explicit opt-in: replaces brochure fields in an edited draft; a snapshot is saved)
 *   npx tsx scripts/cms/import-brochures.ts --target local --rollback <snapshot.json>
 *   npx tsx scripts/cms/import-brochures.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo   (owner only)
 *
 * What it does
 * - Writes brochure fields into the DRAFT of each existing programme. The published version, title, summary,
 *   fee and contact details are never touched: an editor reviews the draft and publishes it in the CMS.
 * - Missing programmes (drafts) are created by scripts/cms/import-content.ts; run that first, or use --create-missing here.
 * - Never overwrites editor work: a draft is written only if nobody has edited it since the last import
 *   (version 1 with no editor, or the brochure fields still equal what the last import wrote).
 * - Re-running with unchanged overlays changes nothing (the zero-change check).
 * - Every apply saves a snapshot (outside the repository) that --rollback restores.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { BROCHURE_OVERLAYS, PROGRAMMES } from '@hrri/content';
import { validateDocument } from '../../apps/web/src/lib/cms/kinds';
import { BROCHURE_KEYS, planDraftUpdate, type Doc } from './brochure-sync';

const REMOTE_REF = 'kfruedjtlailujooriyo';
const args = process.argv.slice(2);
const opt = (n: string) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const flag = (n: string) => args.includes(`--${n}`);
const target = opt('target') as 'local' | 'remote' | undefined;
const apply = flag('apply');
const includeEdited = (opt('include-edited') ?? '').split(',').filter(Boolean);
const rollbackFile = flag('rollback') ? opt('rollback') : undefined;

/** The brochure-owned fields for one programme, exactly as the static site renders them. */
function brochureFields(slug: string, categorySlug: string) {
  const p = PROGRAMMES.find((x) => x.slug === slug && x.categorySlug === categorySlug);
  if (!p) throw new Error(`Programme ${categorySlug}/${slug} is not in the catalogue`);
  return Object.fromEntries(BROCHURE_KEYS.map((k) => [k, (p as unknown as Record<string, unknown>)[k]]).filter(([, v]) => v != null)) as Record<string, unknown>;
}

function loadEnv(file: string) {
  const out: Record<string, string> = {};
  for (const line of readFileSync(resolve(file), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

const describe = (k: string, a: unknown, b: unknown) => {
  if (Array.isArray(b)) return `${k}: ${Array.isArray(a) ? a.length : 0} → ${b.length} entries`;
  return `${k}: ${JSON.stringify(a ?? null)?.slice(0, 40)} → ${JSON.stringify(b)?.slice(0, 40)}`;
};

async function main() {
  const overlays = BROCHURE_OVERLAYS.filter((o) => o.action === 'enrich');
  console.log(`\nBrochure import ${apply ? 'APPLY' : 'DRY RUN'}${target ? ` → ${target}` : ' (offline)'}${rollbackFile ? ' (rollback)' : ''}`);
  // Offline validation of every overlay as a full programme document.
  const bad: string[] = [];
  for (const o of BROCHURE_OVERLAYS) {
    const p = PROGRAMMES.find((x) => x.slug === o.slug && x.categorySlug === o.categorySlug)!;
    const { status, categorySlug, updatedAt, ...data } = p as unknown as Record<string, unknown>;
    void status; void categorySlug; void updatedAt;
    const v = validateDocument('programme', { ...data, sortOrder: 0, featured: false });
    if (!v.ok) bad.push(`${o.slug}: ${Object.entries(v.errors).slice(0, 3).map(([k, m]) => `${k} ${m}`).join('; ')}`);
  }
  console.log(`overlays: ${BROCHURE_OVERLAYS.length} (${overlays.length} enrich, ${BROCHURE_OVERLAYS.length - overlays.length} new draft); invalid: ${bad.length}`);
  bad.forEach((b) => console.log(`  ✗ ${b}`));
  if (bad.length) process.exit(1);
  if (!target) return;

  const env = loadEnv(target === 'local' ? '.env.localstack' : '.env');
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (target === 'remote') {
    if (!url?.includes(REMOTE_REF)) throw new Error('The .env Supabase URL is not the expected project.');
    if (apply && opt('confirm-remote') !== REMOTE_REF) throw new Error(`Remote writes need --confirm-remote=${REMOTE_REF}`);
  } else if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url ?? '')) throw new Error('.env.localstack must point at the local Supabase stack.');
  const db = createClient(url, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

  if (rollbackFile) {
    const snap = JSON.parse(readFileSync(resolve(rollbackFile), 'utf8')) as { entry_id: string; slug: string; version: number; data: unknown }[];
    for (const s of snap) {
      const { data: cur } = await db.from('content_drafts').select('version').eq('entry_id', s.entry_id).single();
      if (!cur || cur.version !== s.version + 1) { console.log(`  skip ${s.slug}: edited after the import (version ${cur?.version})`); continue; }
      if (!apply) { console.log(`  would restore ${s.slug}`); continue; }
      const { error } = await db.from('content_drafts').update({ data: s.data, version: cur.version + 1, updated_at: new Date().toISOString() }).eq('entry_id', s.entry_id).eq('version', cur.version);
      console.log(error ? `  ✗ ${s.slug}: ${error.message}` : `  restored ${s.slug}`);
    }
    return;
  }

  const snapshot: { entry_id: string; slug: string; version: number; data: unknown }[] = [];
  let changed = 0, same = 0, skipped = 0, missing = 0;
  for (const o of overlays) {
    const key = `programme:${o.categorySlug}/${o.slug}`;
    const { data: entry } = await db.from('content_entries').select('id,status').eq('source_key', key).maybeSingle();
    if (!entry) { missing++; console.log(`  ? ${key}: not in the target (run import-content first)`); continue; }
    const { data: draft } = await db.from('content_drafts').select('data,version,updated_by').eq('entry_id', entry.id).single();
    if (!draft) { missing++; console.log(`  ? ${key}: no draft row`); continue; }
    const fields = brochureFields(o.slug, o.categorySlug);
    const cur = draft.data as Doc;
    const plan = planDraftUpdate(cur, draft.version, draft.updated_by, fields, includeEdited.includes(o.slug));
    if (plan.action === 'same') { same++; console.log(`  = ${key}: already imported, no change`); continue; }
    if (plan.action === 'skip-edited') { skipped++; console.log(`  ! ${key}: draft was edited in the CMS since the last import; left as it is`); continue; }
    const { brochureSync, ...doc } = plan.next;
    void brochureSync;
    const v = validateDocument('programme', doc);
    if (!v.ok) throw new Error(`${key} would be invalid: ${Object.entries(v.errors).slice(0, 2).map(([k, m]) => `${k} ${m}`).join('; ')}`);
    changed++;
    console.log(`  ~ ${key} (${entry.status}; the published version is untouched):`);
    plan.changedKeys.forEach((k) => console.log(`      ${describe(k, cur[k], plan.next[k])}`));
    if (!apply) continue;
    snapshot.push({ entry_id: entry.id, slug: o.slug, version: draft.version, data: draft.data });
    const { error } = await db.from('content_drafts').update({ data: plan.next, version: draft.version + 1, updated_at: new Date().toISOString() }).eq('entry_id', entry.id).eq('version', draft.version);
    if (error) throw new Error(`${key}: ${error.message}`);
  }
  console.log(`\n${apply ? 'written' : 'would write'}: ${changed}; unchanged: ${same}; skipped (edited): ${skipped}; missing in target: ${missing}`);
  if (apply && snapshot.length) {
    const dir = join(tmpdir(), 'hrri-brochure-snapshots');
    mkdirSync(dir, { recursive: true });
    const f = join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    writeFileSync(f, JSON.stringify(snapshot));
    console.log(`rollback snapshot (outside the repository): ${f}`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
