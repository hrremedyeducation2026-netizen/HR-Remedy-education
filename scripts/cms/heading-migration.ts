/**
 * Dry run for the stored CMS titles and H1s. It reads the published rows with the public key and writes, but never applies:
 *   backups/cms-headings-<time>/diff.csv        one line per field, before and after
 *   backups/cms-headings-<time>/apply.sql       the change; it saves the old rows in the database first
 *   backups/cms-headings-<time>/rollback.sql    the way back
 *   backups/cms-headings-<time>/published.json  the published rows as they were read
 * Every run gets its own folder, so a second run never replaces a backup. Git ignores it: the repository is public and the rows come from the CMS.
 * The website already shows the approved headings whatever these rows hold; this brings the stored text in line.
 *   npx tsx scripts/cms/heading-migration.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { exactSeo, publicPath } from '@hrri/content';
import { headingProblems } from '@hrri/shared';
import { parseCsv, toCsv } from '../seo/heading-rules';

export interface Row {
  id: string;
  kind: string;
  slug: string;
  path: string | null;
  published_version: number;
  published: { title?: string; name?: string; seo?: { title?: string; h1?: string } };
}
export interface Change {
  id: string;
  kind: string;
  path: string;
  version: number;
  field: 'title' | 'seo.title' | 'seo.h1';
  before: string;
  after: string;
}

/** `approved` is docs/seo/approved-headings.csv; a page that staff created keeps its own heading, cleaned. */
export function headingChanges(rows: Row[], approved: Map<string, string>): Change[] {
  const out: Change[] = [];
  for (const r of rows) {
    const { seo, title, name } = r.published;
    if (!seo || r.path === null) continue;
    const path = publicPath(r.path);
    const heading = approved.get(path) ?? exactSeo(r.path, { title: seo.title || title || name || '', h1: seo.h1 || title || name || '', description: '' }).h1;
    if (headingProblems(heading).length) throw new Error(`${path}: no clean heading for this row ("${heading}"). Add it to docs/seo/approved-headings.csv first.`);
    const add = (field: Change['field'], before: string | undefined) => before && before !== heading && out.push({ id: r.id, kind: r.kind, path, version: r.published_version, field, before, after: heading });
    add('seo.title', seo.title);
    add('seo.h1', seo.h1);
    if (r.kind === 'article') add('title', title);
  }
  return out;
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const NOTE = 'Heading standard 2026-12-26';
/** Whole rows as they were, written by the apply script itself. The `app` schema is not reachable from the website. */
const BACKUP = 'app.backup_20261226_headings';

/**
 * One transaction. A row is changed only while (1) its published version and every old value are still the ones listed
 * here and (2) its draft is the published text, so there is no unpublished staff work. Every other row is skipped.
 * Entry, draft and revision get one new version number, as a normal publish does (app.publish_internal).
 */
export function toSql(changes: Change[], back = false): string {
  const values = changes.map((c) => `  (${q(c.id)}, ${c.version}, '{${c.field.replace('.', ',')}}', ${q(back ? c.after : c.before)}, ${q(back ? c.before : c.after)})`);
  const guard = back
    ? `published_version = (select max(version) from public.content_revisions where entry_id = r.id) and exists (select 1 from public.content_revisions v where v.entry_id = r.id and v.version = published_version and v.note = ${q(NOTE)})`
    : 'published_version = r.version';
  return `-- ${back ? 'ROLLBACK of' : 'Apply'}: ${NOTE}. Written by scripts/cms/heading-migration.ts. NOT applied by it.
-- Run as the database owner. Rows that staff changed in the meantime are skipped and named in the notices.
begin;
create temporary table _h (id uuid, version integer, field text[], old_value text, new_value text) on commit drop;
insert into _h values
${values.join(',\n')};
${back ? '' : `
create table if not exists ${BACKUP} as
  select e.id, e.published_version, e.published, d.version as draft_version, d.data as draft, now() as saved_at
    from public.content_entries e join public.content_drafts d on d.entry_id = e.id where e.id in (select id from _h);
revoke all on ${BACKUP} from public, anon, authenticated;
`}
do $$
declare
  r record;
  c record;
  doc jsonb;
  draft jsonb;
  v integer;
  done integer := 0;
  skipped integer := 0;
begin
  for r in select id, min(version) as version from _h group by id order by id loop
    doc := null;
    draft := null;
    select published into doc from public.content_entries where id = r.id and status = 'published' and ${guard} for update;
    select data, version into draft, v from public.content_drafts where entry_id = r.id for update;
    if doc is null or draft is distinct from doc or exists (select 1 from _h where id = r.id and doc #>> field is distinct from old_value) then
      skipped := skipped + 1;
      raise notice 'skipped %: ${back ? 'edited after the change, or never changed' : 'edited, unpublished or with an open draft'}', r.id;
      continue;
    end if;
    for c in select * from _h where id = r.id loop
      doc := jsonb_set(doc, c.field, to_jsonb(c.new_value));
    end loop;
    select greatest(v, max(version)) + 1 into v from public.content_revisions where entry_id = r.id;
    update public.content_drafts set data = doc, version = v, updated_at = now() where entry_id = r.id;
    update public.content_entries set published = doc, published_version = v where id = r.id;
    insert into public.content_revisions (entry_id, version, data, action, slug, path, note)
      select id, v, doc, ${q(back ? 'rollback' : 'import')}, slug, path, ${q(back ? `${NOTE}: rolled back` : NOTE)} from public.content_entries where id = r.id;
    done := done + 1;
  end loop;
  raise notice 'changed % entries, skipped %', done, skipped;
end $$;
commit;
`;
}

async function main() {
  try {
    process.loadEnvFile('.env');
  } catch {
    /* the values may come from the environment */
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are needed (read only).');
  const rows: Row[] = [];
  for (let from = 0; ; from += 500) {
    const res = await fetch(`${url}/rest/v1/content_entries?select=id,kind,slug,path,published_version,published&status=eq.published&order=id&limit=500&offset=${from}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`The CMS answered ${res.status}`);
    const page = (await res.json()) as Row[];
    rows.push(...page);
    if (page.length < 500) break;
  }
  const approved = new Map(parseCsv(readFileSync('docs/seo/approved-headings.csv', 'utf8')).map((r) => [r.path, r.heading]));
  const changes = headingChanges(rows, approved);
  const dir = `backups/cms-headings-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/published.json`, JSON.stringify(rows, null, 1));
  writeFileSync(`${dir}/diff.csv`, toCsv(['id', 'kind', 'path', 'version', 'field', 'before', 'after'], changes));
  if (changes.length) {
    writeFileSync(`${dir}/apply.sql`, toSql(changes));
    writeFileSync(`${dir}/rollback.sql`, toSql(changes, true));
  }
  console.log(`${rows.length} published rows read; ${changes.length} fields in ${new Set(changes.map((c) => c.id)).size} rows differ from the approved heading. Nothing was changed in the CMS. Files: ${dir}`);
}
if (process.argv[1]?.endsWith('heading-migration.ts')) void main();
