/**
 * Database permission tests through the real Supabase API with real role contexts.
 * Runs ONLY against the local stack (`npx supabase start`, credentials in .env.localstack).
 * Never points at the hosted project. Fictional identities only.
 * The elevated client is used for setup (bootstrap owner, fixtures) and never to prove access.
 */
import { existsSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const envFile = '.env.localstack';
const env: Record<string, string> = {};
if (existsSync(envFile)) for (const l of readFileSync(envFile, 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) env[m[1]] = m[2]; }
const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const local = !!URL && /^http:\/\/(127\.0\.0\.1|localhost):/.test(URL);
let reachable = false;
if (local) {
  try {
    reachable = (await fetch(`${URL}/auth/v1/health`, { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } })).ok;
  } catch {
    reachable = false;
  }
}

const run = `t${Date.now().toString(36)}`;
const PASSWORD = 'Local-test-pass-2026';
const mk = () => createClient(URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
let svc: SupabaseClient;
const users: Record<string, { id: string; db: SupabaseClient }> = {};

async function makeUser(name: string) {
  const email = `${name}.${run}@example.test`;
  const { data, error } = await svc.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error) throw error;
  const db = mk();
  const s = await db.auth.signInWithPassword({ email, password: PASSWORD });
  if (s.error) throw s.error;
  users[name] = { id: data.user!.id, db };
  return users[name];
}
const lead = (over: Record<string, unknown> = {}) => ({
  idempotency_key: randomUUID(),
  full_name: 'Test Learner',
  mobile_e164: `+9198${Math.floor(10000000 + Math.random() * 89999999)}`,
  email: null,
  programme_label: 'Not sure yet – help me choose',
  callback_window: 'evening',
  consent_given: true,
  consent_text_version: 'test',
  enquiry_type: 'counselling',
  source_form: 'policy-test',
  source_route: '/counselling',
  campaign: {},
  student_ack_allowed: false,
  ...over,
});

describe.skipIf(!reachable)('Supabase RLS, RPC and storage policies (local stack)', () => {
  let programmeId = '';
  let programmeSlug = '';

  beforeAll(async () => {
    svc = createClient(URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
    // Bootstrap the first owner exactly as the runbook does (trusted SQL path), then use the
    // owner's own session for every other staff change.
    const owner = await makeUser('owner');
    await svc.from('staff_profiles').insert({ user_id: owner.id, display_name: 'Test Owner', email: `owner.${run}@example.test` });
    await svc.from('staff_roles').insert({ user_id: owner.id, role: 'owner' });
    // Remove fictional accounts left by earlier runs (only *.@example.test on the local stack),
    // so this run's owner is the only owner and the last-owner rule is tested for real.
    const { data: list } = await svc.auth.admin.listUsers({ perPage: 1000 });
    for (const u of list.users) if (u.email?.endsWith('@example.test') && !u.email.includes(run)) await svc.auth.admin.deleteUser(u.id);
    const { count: owners } = await svc.from('staff_roles').select('user_id', { count: 'exact', head: true }).eq('role', 'owner');
    if (owners !== 1) throw new Error(`Expected a single owner on the local test stack, found ${owners}`);
    for (const [name, role] of [['manager', 'content_manager'], ['editor', 'editor'], ['counsellor', 'counsellor'], ['counsellor2', 'counsellor'], ['owner2', 'owner']] as const) {
      const u = await makeUser(name);
      const { error } = await owner.db.rpc('admin_save_staff_member', { p_user_id: u.id, p_display_name: name, p_roles: [role], p_active: true });
      if (error) throw new Error(`${name}: ${error.message}`);
    }
    await makeUser('outsider');
    const { data } = await svc.from('content_entries').select('id, slug').eq('kind', 'programme').eq('status', 'published').limit(1).single();
    if (!data) throw new Error('Run the importer against the local stack first.');
    programmeId = data.id;
    programmeSlug = data.slug;
  });

  afterAll(async () => {
    for (const u of Object.values(users)) await u.db.auth.signOut().catch(() => undefined);
    // Keep this run's owner (the next run removes it after bootstrapping its own); delete the rest.
    for (const [name, u] of Object.entries(users)) if (name !== 'owner') await svc.auth.admin.deleteUser(u.id).catch(() => undefined);
  });

  it('anonymous users read published content only, never drafts, leads, audit or staff', async () => {
    const anon = mk();
    const pub = await anon.from('content_entries').select('status').limit(500);
    expect(pub.error).toBeNull();
    expect(pub.data!.length).toBeGreaterThan(0);
    expect(new Set(pub.data!.map((r) => r.status))).toEqual(new Set(['published']));
    for (const t of ['content_drafts', 'content_revisions', 'leads', 'lead_notes', 'notification_outbox', 'audit_events', 'staff_profiles', 'rate_limits']) {
      const r = await anon.from(t).select('*').limit(1);
      expect(r.error?.code ?? 'no-rows', t).toMatch(/42501|no-rows/);
      expect(r.data ?? [], t).toHaveLength(0);
    }
    const ins = await anon.from('leads').insert({ full_name: 'x', mobile_e164: '+919876543210', idempotency_key: randomUUID(), source_form: 'x' });
    expect(ins.error).not.toBeNull();
    const rpc = await anon.rpc('submit_lead', { p: lead() });
    expect(rpc.error).not.toBeNull();
  });

  it('a signed-in user without a staff role sees no drafts or leads', async () => {
    const o = users.outsider.db;
    expect((await o.from('content_drafts').select('entry_id').limit(5)).data ?? []).toHaveLength(0);
    expect((await o.from('leads').select('id').limit(5)).data ?? []).toHaveLength(0);
    const e = await o.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: 1, p_data: {} });
    expect(e.error?.code).toBe('HR403');
  });

  it('keeps a draft private until published, then shows the published edit publicly', async () => {
    const ed = users.editor.db;
    const { data: d } = await ed.from('content_drafts').select('data, version').eq('entry_id', programmeId).single();
    const marker = `Policy test summary ${run}`;
    const save = await ed.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: d!.version, p_data: { ...(d!.data as object), summary: marker } });
    expect(save.error).toBeNull();
    const anon = mk();
    const before = await anon.from('content_entries').select('published').eq('id', programmeId).single();
    expect((before.data!.published as any).summary).not.toBe(marker);
    // Editors cannot publish.
    expect((await ed.rpc('cms_publish_entry', { p_entry_id: programmeId, p_expected_version: save.data! })).error?.code).toBe('HR403');
    const pub = await users.manager.db.rpc('cms_publish_entry', { p_entry_id: programmeId, p_expected_version: save.data!, p_note: 'policy test' });
    expect(pub.error).toBeNull();
    const after = await anon.from('content_entries').select('published').eq('id', programmeId).single();
    expect((after.data!.published as any).summary).toBe(marker);
  });

  it('rejects the second of two concurrent saves of the same version', async () => {
    const { data: d } = await users.editor.db.from('content_drafts').select('data, version').eq('entry_id', programmeId).single();
    const [a, b] = await Promise.all([
      users.editor.db.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: d!.version, p_data: d!.data as any }),
      users.manager.db.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: d!.version, p_data: d!.data as any }),
    ]);
    const codes = [a.error?.code ?? 'ok', b.error?.code ?? 'ok'].sort();
    expect(codes).toEqual(['HR409', 'ok']);
  });

  it('rolls back to an earlier published version', async () => {
    const m = users.manager.db;
    const { data: revs } = await m.from('content_revisions').select('id, version, data').eq('entry_id', programmeId).order('version');
    const first = revs![0];
    const r = await m.rpc('cms_rollback_entry', { p_entry_id: programmeId, p_revision_id: first.id });
    expect(r.error).toBeNull();
    const now = await mk().from('content_entries').select('published').eq('id', programmeId).single();
    expect((now.data!.published as any).summary).toBe((first.data as any).summary);
  });

  it('adds a redirect when a live slug changes, flattens chains and refuses loops', async () => {
    const m = users.manager.db;
    const { data: e } = await m.from('content_entries').select('path').eq('id', programmeId).single();
    const oldPath = e!.path!;
    for (const slug of [`${programmeSlug}-${run}`, `${programmeSlug}-${run}-b`]) {
      const { data: d } = await m.from('content_drafts').select('data, version').eq('entry_id', programmeId).single();
      const s = await m.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: d!.version, p_data: { ...(d!.data as object), slug } });
      expect((await m.rpc('cms_publish_entry', { p_entry_id: programmeId, p_expected_version: s.data! })).error).toBeNull();
    }
    const { data: reds } = await mk().from('redirects').select('source_path, destination').eq('active', true).ilike('source_path', `${oldPath.split('/').slice(0, 3).join('/')}%${programmeSlug}%`);
    const dests = new Set(reds!.map((r) => r.destination));
    expect(dests.size).toBe(1); // every old URL points straight at the newest one
    const loop = await m.from('redirects').insert({ source_path: [...dests][0], destination: oldPath });
    expect(loop.error).not.toBeNull();
    // Restore the original slug so other tests and the local site keep working.
    const { data: d } = await m.from('content_drafts').select('data, version').eq('entry_id', programmeId).single();
    const s = await m.rpc('cms_save_draft', { p_entry_id: programmeId, p_expected_version: d!.version, p_data: { ...(d!.data as object), slug: programmeSlug } });
    expect((await m.rpc('cms_publish_entry', { p_entry_id: programmeId, p_expected_version: s.data! })).error).toBeNull();
  });

  it('blocks self-promotion and enforces the last active owner rule', async () => {
    expect((await users.editor.db.rpc('admin_save_staff_member', { p_user_id: users.editor.id, p_display_name: 'x', p_roles: ['owner'], p_active: true })).error?.code).toBe('HR403');
    expect((await users.owner.db.rpc('admin_save_staff_member', { p_user_id: users.owner.id, p_display_name: 'x', p_roles: ['editor'], p_active: true })).error?.code).toBe('HR403');
    // Removing the second owner is allowed (one remains)…
    expect((await users.owner.db.rpc('admin_save_staff_member', { p_user_id: users.owner2.id, p_display_name: 'owner2', p_roles: ['counsellor'], p_active: true })).error).toBeNull();
    // …but nothing, not even the trusted path, may remove the last active owner.
    const last = await svc.from('staff_roles').delete().eq('user_id', users.owner.id).eq('role', 'owner');
    expect(last.error?.code).toBe('HR409');
  });

  it('cuts off disabled staff immediately, even with a live session', async () => {
    const ed = users.editor.db;
    expect(((await ed.from('content_drafts').select('entry_id').limit(1)).data ?? []).length).toBe(1);
    expect((await users.owner.db.rpc('admin_save_staff_member', { p_user_id: users.editor.id, p_display_name: 'editor', p_roles: ['editor'], p_active: false })).error).toBeNull();
    expect((await ed.from('content_drafts').select('entry_id').limit(1)).data ?? []).toHaveLength(0);
    await users.owner.db.rpc('admin_save_staff_member', { p_user_id: users.editor.id, p_display_name: 'editor', p_roles: ['editor'], p_active: true });
  });

  it('accepts leads only through submit_lead, idempotently, and isolates counsellors', async () => {
    const key = randomUUID();
    const p = lead({ idempotency_key: key });
    const results = await Promise.all(Array.from({ length: 5 }, () => svc.rpc('submit_lead', { p })));
    expect(results.every((r) => !r.error)).toBe(true);
    expect(results.filter((r) => (r.data as any).created).length).toBe(1);
    expect(new Set(results.map((r) => (r.data as any).reference)).size).toBe(1);
    const { data: rows } = await svc.from('leads').select('id').eq('idempotency_key', key);
    expect(rows).toHaveLength(1);
    const id = rows![0].id;
    const { data: outbox } = await svc.from('notification_outbox').select('purpose').eq('lead_id', id);
    expect(outbox!.map((o) => o.purpose)).toEqual(['staff_enquiry']); // no email → no student message

    // A genuine repeat enquiry from the same person is kept and flagged, not dropped.
    const again = await svc.rpc('submit_lead', { p: lead({ mobile_e164: p.mobile_e164 }) });
    expect((again.data as any).created).toBe(true);

    const c = users.counsellor.db;
    expect((await users.owner.db.from('leads').select('id').eq('id', id)).data).toHaveLength(1);
    expect((await c.from('leads').select('id').eq('id', id)).data ?? []).toHaveLength(0);
    expect((await c.rpc('lead_assign', { p_lead_id: id, p_assignee: users.counsellor.id })).error?.code).toBe('HR403');
    expect((await users.owner.db.rpc('lead_assign', { p_lead_id: id, p_assignee: users.counsellor.id })).error).toBeNull();
    expect((await c.from('leads').select('id').eq('id', id)).data).toHaveLength(1);
    expect((await c.rpc('lead_add_note', { p_lead_id: id, p_body: 'Called, will call back.' })).error).toBeNull();
    expect((await c.rpc('lead_update', { p_lead_id: id, p_status: 'contacted', p_next_follow_up_at: new Date(Date.now() + 864e5).toISOString() })).error).toBeNull();
    const other = users.counsellor2.db;
    expect((await other.from('leads').select('id').eq('id', id)).data ?? []).toHaveLength(0);
    expect((await other.from('lead_notes').select('id').eq('lead_id', id)).data ?? []).toHaveLength(0);
    expect((await other.rpc('lead_add_note', { p_lead_id: id, p_body: 'x' })).error?.code).toBe('HR403');
    // Content roles never see enquiries.
    expect((await users.manager.db.from('leads').select('id').limit(1)).data ?? []).toHaveLength(0);
    expect((await users.manager.db.rpc('lead_record_export', { p_count: 1, p_filters: {} })).error?.code).toBe('HR403');
  });

  it('leases notifications so parallel workers cannot send the same event twice', async () => {
    const r = await svc.rpc('submit_lead', { p: lead({ email: 'learner@example.test', student_ack_allowed: true }) });
    const leadId = (r.data as any).lead_id;
    const [a, b] = await Promise.all([svc.rpc('claim_notifications', { p_limit: 10, p_lead_id: leadId }), svc.rpc('claim_notifications', { p_limit: 10, p_lead_id: leadId })]);
    const claimed = [...(a.data ?? []), ...(b.data ?? [])];
    expect(claimed.map((c) => c.purpose).sort()).toEqual(['staff_enquiry', 'student_acknowledgement']);
    const staffJob = claimed.find((c) => c.purpose === 'staff_enquiry')!;
    await svc.rpc('complete_notification', { p_id: staffJob.id, p_lease_token: staffJob.lease_token, p_outcome: 'retry', p_provider: 'test', p_provider_status: 503, p_error: 'busy' });
    // A stale lease token cannot overwrite the outcome.
    await svc.rpc('complete_notification', { p_id: staffJob.id, p_lease_token: staffJob.lease_token, p_outcome: 'sent', p_provider: 'test', p_provider_status: 200, p_error: null as unknown as string });
    const { data: s } = await svc.from('notification_outbox').select('status, next_attempt_at, attempts').eq('id', staffJob.id).single();
    expect(s!.status).toBe('pending');
    expect(new Date(s!.next_attempt_at).getTime()).toBeGreaterThan(Date.now());
    // An expired lease becomes "uncertain" (never auto re-sent).
    const ack = claimed.find((c) => c.purpose === 'student_acknowledgement')!;
    await svc.from('notification_outbox').update({ lease_expires_at: new Date(Date.now() - 1000).toISOString() }).eq('id', ack.id);
    await svc.rpc('claim_notifications', { p_limit: 1, p_lead_id: leadId });
    expect((await svc.from('notification_outbox').select('status').eq('id', ack.id).single()).data!.status).toBe('uncertain');
    // Owner can retry it in a controlled way; it reuses the same event row.
    await users.owner.db.rpc('lead_assign', { p_lead_id: leadId, p_assignee: null as unknown as string });
    expect((await users.owner.db.rpc('notification_retry', { p_notification_id: ack.id })).error).toBeNull();
    expect((await svc.from('notification_outbox').select('id').eq('lead_id', leadId)).data).toHaveLength(2);
  });

  it('pages 5,000+ organisation logos with bounded queries', async () => {
    const rows = Array.from({ length: 5000 }, (_, i) => ({ name: `Load Test Org ${run} ${i}`, slug: `lt-${run}-${i}`, status: 'published' as const, sort_order: i }));
    for (let i = 0; i < rows.length; i += 1000) expect((await svc.from('organisations').insert(rows.slice(i, i + 1000))).error).toBeNull();
    const t0 = performance.now();
    const page = await mk().from('organisations').select('id, name, logo_url', { count: 'exact' }).eq('status', 'published').ilike('name', `%${run}%`).order('sort_order').range(48, 95);
    const ms = performance.now() - t0;
    expect(page.error).toBeNull();
    expect(page.data).toHaveLength(48);
    expect(page.count).toBe(5000);
    expect(ms).toBeLessThan(2000);
    await svc.from('organisations').delete().like('slug', `lt-${run}-%`);
  });

  it('keeps audit history append-only and readable by owners only', async () => {
    const own = await users.owner.db.from('audit_events').select('action').limit(20);
    expect(own.data!.length).toBeGreaterThan(0);
    expect((await users.manager.db.from('audit_events').select('id').limit(1)).data ?? []).toHaveLength(0);
    const del = await svc.from('audit_events').delete().gt('id', 0);
    expect(['HR403', '42501']).toContain(del.error?.code); // no grant, and the trigger blocks it even with one
  });

  it('keeps draft media private and public buckets publisher-only', async () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const path = `tests/${run}.png`;
    expect((await users.editor.db.storage.from('media-drafts').upload(path, bytes, { contentType: 'image/png' })).error).toBeNull();
    expect((await mk().storage.from('media-drafts').download(path)).error).not.toBeNull();
    expect((await users.counsellor.db.storage.from('media-drafts').download(path)).error).not.toBeNull();
    expect((await users.editor.db.storage.from('website-media').upload(path, bytes, { contentType: 'image/png' })).error).not.toBeNull();
    expect((await users.manager.db.storage.from('website-media').upload(path, bytes, { contentType: 'image/png' })).error).toBeNull();
    await users.manager.db.storage.from('website-media').remove([path]);
    await users.editor.db.storage.from('media-drafts').remove([path]);
  });
});
