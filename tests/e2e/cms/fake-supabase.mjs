/**
 * In-memory stand-in for Supabase, for browser checks of the CMS on a machine without Docker.
 * It implements only the calls the CMS makes. It does NOT enforce row level security or the
 * database guards: those are covered by tests/integration against a real local stack.
 *
 *   node tests/e2e/cms/fake-supabase.mjs seed.json 54399
 *
 * seed.json is an array of published content_entries rows (id, kind, slug, path, status, published…).
 * Sign in with owner@example.test or editor@example.test and any password. Nothing is persisted.
 */
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const [seedFile, port = '54399'] = process.argv.slice(2);
const now = () => new Date().toISOString();
const entries = JSON.parse(readFileSync(seedFile, 'utf8')).map((e) => ({
  path: e.published?.path ?? null,
  published_version: 1,
  updated_at: now(),
  status: 'published',
  ...e,
  content_drafts: { data: e.published, version: 1, updated_at: now(), updated_by: null },
}));
// Version 1 is the imported text, as the importer records it.
const tables = { content_entries: entries, content_revisions: entries.map((e) => ({ id: randomUUID(), entry_id: e.id, version: 1, action: 'import', note: null, created_at: now(), data: structuredClone(e.published) })), media_assets: [], redirects: [] };
const USERS = { 'owner@example.test': ['owner'], 'editor@example.test': ['editor'] };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (email) => {
  const t = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: Object.keys(USERS).indexOf(email) + '0000000-0000-4000-8000-000000000000', email, role: 'authenticated', aal: 'aal1', exp: Math.floor(Date.now() / 1000) + 36000 })}`;
  return `${t}.${createHmac('sha256', 'test-only').update(t).digest('base64url')}`;
};
const userOf = (req) => {
  try {
    const c = JSON.parse(Buffer.from((req.headers.authorization ?? '').split('.')[1], 'base64url').toString());
    return USERS[c.email] ? { id: c.sub, aud: 'authenticated', role: 'authenticated', email: c.email, factors: [], app_metadata: {}, user_metadata: {}, created_at: now() } : null;
  } catch {
    return null;
  }
};

const OPS = {
  eq: (a, b) => String(a) === b,
  neq: (a, b) => String(a) !== b,
  in: (a, b) => b.slice(1, -1).split(',').map((x) => x.replace(/^"|"$/g, '')).includes(String(a)),
  is: (a, b) => (b === 'null' ? a === null || a === undefined : String(a) === b),
  ilike: (a, b) => new RegExp(`^${b.replace(/[.+?^${}()|[\]]/g, '\\$&').replace(/\\([%_])/g, '$1').replace(/%|\*/g, '.*')}$`, 'i').test(String(a ?? '')),
};
function query(table, params) {
  let rows = tables[table] ?? [];
  for (const [k, v] of params) {
    if (['select', 'order', 'limit', 'offset', 'or', 'search'].includes(k) || k.includes('.')) continue;
    let [op, ...rest] = v.split('.');
    const not = op === 'not';
    if (not) op = rest.shift();
    if (OPS[op]) rows = rows.filter((r) => OPS[op](r[k], rest.join('.')) !== not);
  }
  for (const o of (params.get('order') ?? '').split(',').filter(Boolean).reverse()) {
    const [k, dir] = o.split('.');
    rows = [...rows].sort((a, b) => ((a[k] ?? '') > (b[k] ?? '') ? 1 : (a[k] ?? '') < (b[k] ?? '') ? -1 : 0) * (dir === 'desc' ? -1 : 1));
  }
  const total = rows.length;
  const from = Number(params.get('offset') ?? 0);
  return { total, from, rows: rows.slice(from, from + Number(params.get('limit') ?? 1000)) };
}

const fail = (code, message) => Object.assign(new Error(message), { code });
const find = (id) => entries.find((e) => e.id === id) ?? (() => { throw fail('HR404', 'Not found'); })();
const revise = (e, action, note) => tables.content_revisions.push({ id: randomUUID(), entry_id: e.id, version: e.content_drafts.version, action, note: note ?? null, created_at: now(), data: structuredClone(e.published) });
const RPC = {
  my_staff_access: (_, u) => [{ active: true, display_name: u.email.split('@')[0], roles: USERS[u.email] }],
  staff_directory: () => [],
  cms_entry_dependencies: () => [],
  cms_create_entry({ p_kind, p_parent_id, p_data }) {
    const id = randomUUID();
    entries.push({ id, kind: p_kind, parent_id: p_parent_id, slug: p_data.slug, path: p_data.path ?? null, status: 'draft', sort_order: 0, published: null, published_version: null, published_at: null, updated_at: now(), content_drafts: { data: p_data, version: 1, updated_at: now(), updated_by: null } });
    return id;
  },
  cms_save_draft({ p_entry_id, p_expected_version, p_data }) {
    const d = find(p_entry_id).content_drafts;
    if (d.version !== p_expected_version) throw fail('HR409', 'Someone else saved this item.');
    Object.assign(d, { data: p_data, version: d.version + 1, updated_at: now() });
    return d.version;
  },
  cms_publish_entry({ p_entry_id, p_expected_version, p_note }) {
    const e = find(p_entry_id);
    if (e.content_drafts.version !== p_expected_version) throw fail('HR409', 'Someone else saved this item.');
    Object.assign(e, { published: structuredClone(e.content_drafts.data), published_version: p_expected_version, status: 'published', published_at: now() });
    revise(e, 'publish', p_note);
    return { path: e.path, oldPath: e.path };
  },
  cms_set_status({ p_entry_id, p_status }) {
    const e = find(p_entry_id);
    e.status = p_status;
    return { path: e.path };
  },
  cms_rollback_entry({ p_entry_id, p_revision_id }) {
    const e = find(p_entry_id);
    const r = tables.content_revisions.find((x) => x.id === p_revision_id);
    Object.assign(e.content_drafts, { data: structuredClone(r.data), version: e.content_drafts.version + 1 });
    Object.assign(e, { published: structuredClone(r.data), published_version: e.content_drafts.version });
    revise(e, 'rollback');
    return null;
  },
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const body = await new Promise((r) => {
    const c = [];
    req.on('data', (d) => c.push(d)).on('end', () => r(Buffer.concat(c).toString()));
  });
  const json = (status, data, headers = {}) => res.writeHead(status, { 'content-type': 'application/json', ...headers }).end(req.method === 'HEAD' ? undefined : JSON.stringify(data));
  const user = userOf(req);
  if (url.pathname === '/auth/v1/token') {
    const { email } = JSON.parse(body || '{}');
    if (!USERS[email]) return json(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    const access_token = token(email);
    return json(200, { access_token, token_type: 'bearer', expires_in: 36000, expires_at: Math.floor(Date.now() / 1000) + 36000, refresh_token: 'x', user: userOf({ headers: { authorization: `Bearer ${access_token}` } }) });
  }
  if (url.pathname === '/auth/v1/user') return user ? json(200, user) : json(401, { msg: 'no session' });
  if (url.pathname.startsWith('/auth/')) return json(200, {});
  const rpc = url.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/)?.[1];
  if (rpc) {
    if (!user) return json(401, { code: '42501', message: 'denied' });
    try {
      return json(200, RPC[rpc] ? RPC[rpc](JSON.parse(body || '{}'), user) : null);
    } catch (e) {
      return json(400, { code: e.code ?? 'XX000', message: e.message });
    }
  }
  const table = url.pathname.match(/^\/rest\/v1\/(\w+)$/)?.[1];
  if (!table || !['GET', 'HEAD'].includes(req.method)) return json(404, { message: 'not implemented in the fake' });
  const { rows, total, from } = query(table, url.searchParams);
  const visible = user ? rows.map((r) => ({ ...r, programmes: [{ count: entries.filter((x) => x.parent_id === r.id).length }] })) : rows.map(({ content_drafts: _, ...r }) => r);
  const single = String(req.headers.accept).includes('pgrst.object');
  if (single && rows.length !== 1) return json(406, { code: 'PGRST116', message: 'not one row' });
  return json(200, single ? visible[0] : visible, { 'content-range': `${rows.length ? `${from}-${from + rows.length - 1}` : '*'}/${total}` });
}).listen(Number(port), '127.0.0.1', () => console.log(`fake Supabase on http://127.0.0.1:${port} with ${entries.length} entries`));
