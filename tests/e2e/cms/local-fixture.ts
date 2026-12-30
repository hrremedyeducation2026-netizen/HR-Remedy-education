/**
 * Starting data that the CMS browser tests expect, on the local Supabase stack only. Run it after the content import:
 *   npx tsx tests/e2e/cms/local-fixture.ts
 * 1. Programmes go back to the outline they had before the official brochures: the tests import the brochures themselves.
 * 2. One approved image in the media library, to choose from.
 * 3. The course guides have no CMS record, as on a website whose guides came with a release.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { BROCHURE_OVERLAYS, COURSE_GUIDE_PAGES, PROGRAMMES_BEFORE_BROCHURES } from '@hrri/content';
import { localEnv } from './local-staff';

const must = <T extends { error: { message: string } | null }>(r: T) => {
  if (r.error) throw new Error(r.error.message);
  return r;
};

async function main() {
  const env = localEnv();
  if (!env) throw new Error('Refusing: .env.localstack does not point at a local Supabase stack.');
  const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

  let restored = 0;
  for (const p of PROGRAMMES_BEFORE_BROCHURES) {
    if (!BROCHURE_OVERLAYS.some((o) => o.action === 'enrich' && o.slug === p.slug && o.categorySlug === p.categorySlug)) continue;
    const { data: row } = must(await db.from('content_entries').select('id, published').eq('source_key', `programme:${p.categorySlug}/${p.slug}`).single());
    const { status: _status, categorySlug: _category, updatedAt: _updated, ...base } = p;
    const { sortOrder, featured, thumbnail, gallery } = row!.published;
    const doc = JSON.parse(JSON.stringify({ ...base, sortOrder, featured, thumbnail, gallery }));
    must(await db.from('content_entries').update({ published: doc }).eq('id', row!.id));
    must(await db.from('content_revisions').update({ data: doc }).eq('entry_id', row!.id)); // version 1, which the rollback tests restore
    must(await db.from('content_drafts').update({ data: doc, version: 1, updated_by: null }).eq('entry_id', row!.id));
    restored++;
  }

  const dir = 'apps/web/public/assets/course-thumbs/';
  const file = readdirSync(dir).find((f) => f.endsWith('.webp'))!;
  const bytes = readFileSync(dir + file);
  const object_path = `fixture/${file}`;
  must(await db.storage.from('website-media').upload(object_path, bytes, { contentType: 'image/webp', upsert: true }));
  // https as on the live system: a production build accepts no other address for an image.
  const public_url = db.storage.from('website-media').getPublicUrl(object_path).data.publicUrl.replace('http:', 'https:');
  must(
    await db.from('media_assets').upsert(
      { bucket: 'website-media', object_path, folder: 'training', mime_type: 'image/webp', width: 1200, height: 675, size_bytes: bytes.length, checksum_sha256: createHash('sha256').update(bytes).digest('hex'), title: 'Test photo', alt_text: 'Learners in a practical class', approval: 'approved', public_url },
      { onConflict: 'bucket,object_path' },
    ),
  );

  const guides = must(await db.from('content_entries').select('id').in('source_key', COURSE_GUIDE_PAGES.map((p) => `landing:${p.path}`))).data!.map((r) => r.id);
  for (const table of ['content_revisions', 'content_drafts'] as const) must(await db.from(table).delete().in('entry_id', guides));
  must(await db.from('content_entries').delete().in('id', guides));

  console.log(`${restored} programmes back to their earlier outline; 1 image in the media library; ${guides.length} guides without a record`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
