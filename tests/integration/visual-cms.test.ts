/**
 * Visual CMS database rules through the real Supabase API (local stack only, fictional users).
 * Separate address domain (@cms-int.test) and no owner account, so it cannot disturb the main
 * policy suite's single-owner checks. Everything this file creates is removed in afterAll.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const env: Record<string, string> = {};
if (existsSync('.env.localstack')) for (const l of readFileSync('.env.localstack', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) env[m[1]] = m[2]; }
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const local = !!URL && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(URL);
let reachable = false;
if (local) {
  try {
    reachable = (await fetch(`${URL}/auth/v1/health`, { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } })).ok;
  } catch {
    reachable = false;
  }
}

const run = `v${Date.now().toString(36)}`;
const PASSWORD = 'Local-test-pass-2026';
const mk = () => createClient(URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
let svc: SupabaseClient;
const u: Record<string, { id: string; db: SupabaseClient }> = {};
const created: string[] = [];

async function user(name: string, role: string | null) {
  const email = `${name}.${run}@cms-int.test`;
  const { data, error } = await svc.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error) throw error;
  if (role) {
    await svc.from('staff_profiles').insert({ user_id: data.user!.id, display_name: name, email });
    await svc.from('staff_roles').insert({ user_id: data.user!.id, role });
  }
  const db = mk();
  const s = await db.auth.signInWithPassword({ email, password: PASSWORD });
  if (s.error) throw s.error;
  u[name] = { id: data.user!.id, db };
}

const pageDoc = (slug: string) => ({
  slug,
  path: `/${slug}`,
  title: 'Visual test page',
  sortOrder: 0,
  featured: false,
  featuredProgrammes: [],
  sections: [],
  layout: { schema: 1, blocks: [{ id: 'hero', visible: true, fields: { title: 'Draft heading' } }] },
  seo: { title: 'Visual test page', description: 'A page used only by the local visual CMS tests.', h1: '', primaryKeyword: '', secondaryKeywords: [], canonical: '', ogImage: '', noindex: false },
});

describe.skipIf(!reachable)('Visual CMS rules (local stack)', () => {
  beforeAll(async () => {
    svc = createClient(URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
    await user('manager', 'content_manager');
    await user('editor', 'editor');
    await user('counsellor', 'counsellor');
    await user('member', null);
  }, 60_000);

  afterAll(async () => {
    if (!svc) return;
    for (const id of created) {
      await svc.from('content_revisions').delete().eq('entry_id', id);
      await svc.from('content_drafts').delete().eq('entry_id', id);
      await svc.from('content_entries').delete().eq('id', id);
    }
    for (const x of Object.values(u)) await svc.auth.admin.deleteUser(x.id);
  });

  it('editor saves a layout draft that anon and non-staff cannot read', async () => {
    const { data: id, error } = await u.editor.db.rpc('cms_create_entry', { p_kind: 'page', p_parent_id: null, p_data: pageDoc(`vt-${run}`) });
    expect(error).toBeNull();
    created.push(id);
    const { data: d } = await u.editor.db.from('content_drafts').select('data, version').eq('entry_id', id).single();
    expect(d!.data.layout.blocks[0].fields.title).toBe('Draft heading');
    expect((await mk().from('content_drafts').select('entry_id').eq('entry_id', id)).data ?? []).toHaveLength(0);
    expect((await mk().from('content_entries').select('id').eq('id', id)).data ?? []).toHaveLength(0);
    expect((await u.member.db.from('content_drafts').select('entry_id').eq('entry_id', id)).data ?? []).toHaveLength(0);
    // Stale version is refused (conflict detection).
    const stale = await u.editor.db.rpc('cms_save_draft', { p_entry_id: id, p_expected_version: d!.version + 5, p_data: pageDoc(`vt-${run}`) });
    expect(stale.error?.code).toBe('HR409');
  });

  it('only owners and content managers edit shared header/footer settings', async () => {
    const doc = { slug: `shared-test-${run}`, name: 'Shared test', sortOrder: 0, featured: false, values: {} };
    expect((await u.editor.db.rpc('cms_create_entry', { p_kind: 'setting', p_parent_id: null, p_data: doc })).error).not.toBeNull();
    const ok = await u.manager.db.rpc('cms_create_entry', { p_kind: 'setting', p_parent_id: null, p_data: doc });
    expect(ok.error).toBeNull();
    created.push(ok.data);
    // Settings are not deletable, even unpublished.
    expect((await u.manager.db.rpc('cms_delete_unpublished_entry', { p_entry_id: ok.data })).error?.code).toBe('HR422');
  });

  it('dependency check and guarded delete', async () => {
    const anon = mk();
    const { data: id } = await u.editor.db.rpc('cms_create_entry', { p_kind: 'page', p_parent_id: null, p_data: pageDoc(`vd-${run}`) });
    created.push(id);
    expect((await anon.rpc('cms_entry_dependencies', { p_entry_id: id })).error).not.toBeNull();
    expect((await u.counsellor.db.rpc('cms_entry_dependencies', { p_entry_id: id })).error).not.toBeNull();
    const deps = await u.editor.db.rpc('cms_entry_dependencies', { p_entry_id: id });
    expect(deps.error).toBeNull();
    expect(deps.data).toEqual([]);
    // Editors cannot delete; managers can delete a never-published item with no dependants.
    expect((await u.editor.db.rpc('cms_delete_unpublished_entry', { p_entry_id: id })).error).not.toBeNull();
    const del = await u.manager.db.rpc('cms_delete_unpublished_entry', { p_entry_id: id });
    expect(del.error).toBeNull();
    expect((await svc.from('content_entries').select('id').eq('id', id)).data ?? []).toHaveLength(0);
  });

  it('a published page cannot be hard-deleted and can be rolled back', async () => {
    const m = u.manager.db;
    const { data: id } = await m.rpc('cms_create_entry', { p_kind: 'page', p_parent_id: null, p_data: pageDoc(`vp-${run}`) });
    created.push(id);
    const v1 = (await m.from('content_drafts').select('version').eq('entry_id', id).single()).data!.version;
    expect((await m.rpc('cms_publish_entry', { p_entry_id: id, p_expected_version: v1, p_note: 'first' })).error).toBeNull();
    // Anonymous visitors see the published layout only.
    const pub = await mk().from('content_entries').select('published').eq('id', id).single();
    expect(pub.data!.published.layout.blocks[0].fields.title).toBe('Draft heading');
    const changed = pageDoc(`vp-${run}`);
    changed.layout.blocks[0].fields.title = 'Second heading';
    const v2 = (await m.rpc('cms_save_draft', { p_entry_id: id, p_expected_version: v1, p_data: changed })).data as number;
    expect((await m.rpc('cms_publish_entry', { p_entry_id: id, p_expected_version: v2, p_note: 'second' })).error).toBeNull();
    expect((await m.rpc('cms_delete_unpublished_entry', { p_entry_id: id })).error?.code).toBe('HR422');
    const { data: revs } = await m.from('content_revisions').select('id, note').eq('entry_id', id).order('created_at');
    expect(revs!.map((r) => r.note)).toEqual(['first', 'second']);
    expect((await u.editor.db.rpc('cms_rollback_entry', { p_entry_id: id, p_revision_id: revs![0].id })).error).not.toBeNull();
    expect((await m.rpc('cms_rollback_entry', { p_entry_id: id, p_revision_id: revs![0].id })).error).toBeNull();
    const after = await mk().from('content_entries').select('published').eq('id', id).single();
    expect(after.data!.published.layout.blocks[0].fields.title).toBe('Draft heading');
  });

  it('a category with programmes reports them as dependants and is not deleted', async () => {
    const m = u.manager.db;
    const cat = { slug: `vc-${run}`, title: 'Visual test category', summary: 'Test category.', sortOrder: 0, featured: false };
    const c = await m.rpc('cms_create_entry', { p_kind: 'category', p_parent_id: null, p_data: cat });
    if (c.error) return expect.soft(c.error.message, 'category fixture shape').toBe('');
    created.push(c.data);
    const { data: list } = await svc.from('content_drafts').select('data').eq('entry_id', (await svc.from('content_entries').select('id').eq('kind', 'programme').limit(1).single()).data!.id).single();
    const prog = await m.rpc('cms_create_entry', { p_kind: 'programme', p_parent_id: c.data, p_data: { ...list!.data, slug: `vprog-${run}` } });
    expect(prog.error).toBeNull();
    created.unshift(prog.data);
    const deps = await m.rpc('cms_entry_dependencies', { p_entry_id: c.data });
    expect((deps.data ?? []).some((r: { reason: string }) => r.reason === 'Is filed under this item')).toBe(true);
    expect((await m.rpc('cms_delete_unpublished_entry', { p_entry_id: c.data })).error?.code).toBe('HR422');
  });
});
