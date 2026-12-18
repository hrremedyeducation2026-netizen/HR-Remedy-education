/**
 * Enquiry intake with an in-memory database double and fake email adapters. No network, no
 * Supabase, no EmailJS: proves the intake's decisions (validation, spam controls, outage
 * handling, outbox states) without sending anything.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { processEnquiry } from '../../apps/web/src/lib/leads/intake';
import { emailJsAdapter, type NotificationAdapter } from '../../apps/web/src/lib/leads/notifications';

const key = '1b4e28ba-2fa1-41d2-883f-0016d3cca427';
const valid = { form: 'counsellor', name: 'Asha Patil', mobile: '9876543210', callbackTime: 'evening', consent: true, idempotencyKey: key, elapsedMs: 9000 };
const storedLead = { full_name: 'Asha Patil', mobile_e164: '+919876543210', email: null, programme_label: 'Not sure yet – help me choose', learning_mode: null, city: null, callback_window: 'evening', message: null, consent_given: true, created_at: '2026-12-16T05:00:00Z' };

type Call = { fn: string; args: any };
function fakeDb(opts: { submit?: { data?: unknown; error?: unknown }; rateOk?: boolean; rateError?: boolean; programmes?: Record<string, unknown>[] } = {}) {
  const calls: Call[] = [];
  const builder = (table: string) => {
    const filters: [string, unknown][] = [];
    const b: any = {
      select: () => b,
      eq: (c: string, v: unknown) => (filters.push([c, v]), b),
      limit: () => b,
      single: () => Promise.resolve({ data: table === 'leads' ? storedLead : null, error: null }),
      then: (res: (v: unknown) => unknown) => {
        const rows = table === 'content_entries' ? (opts.programmes ?? []).filter((p) => filters.every(([c, v]) => c === 'kind' || c === 'status' || (c === 'slug' ? p.slug === v : c.startsWith('published->>') ? (p.published as any)[c.slice(12)] === v : true))) : [];
        return Promise.resolve({ data: rows, error: null }).then(res);
      },
    };
    return b;
  };
  const db: any = {
    from: (t: string) => builder(t),
    rpc: (fn: string, args: any) => {
      calls.push({ fn, args });
      if (fn === 'hit_rate_limit') return Promise.resolve(opts.rateError ? { data: null, error: { message: 'down' } } : { data: opts.rateOk ?? true, error: null });
      if (fn === 'submit_lead') return Promise.resolve(opts.submit ?? { data: { reference: 'HRE-ABCD2345', created: true, lead_id: 'lead-1' }, error: null });
      if (fn === 'claim_notifications') return Promise.resolve({ data: [{ id: 'n1', lead_id: 'lead-1', purpose: 'staff_enquiry', lease_token: 't1' }], error: null });
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { db, calls };
}
const adapter = (outcome: 'sent' | 'retry' | 'failed' | 'uncertain'): NotificationAdapter & { sent: Record<string, string>[] } => {
  const sent: Record<string, string>[] = [];
  return { name: 'test', sent, async send(_p, params) { sent.push(params); return { outcome, provider: 'test' }; } };
};

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:1');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test');
});
afterEach(() => vi.unstubAllEnvs());

describe('enquiry intake', () => {
  it('saves a valid enquiry and records email as suppressed in tests (nothing sent, nothing shown as sent)', async () => {
    const { db, calls } = fakeDb();
    const r = await processEnquiry(valid, { ip: '203.0.113.9', db });
    expect(r).toEqual({ status: 201, body: { ok: true, reference: 'HRE-ABCD2345', repeat: false } });
    const p = calls.find((c) => c.fn === 'submit_lead')!.args.p;
    expect(p.suppress_email).toBe(true);
    expect(p.mobile_e164).toBe('+919876543210');
    expect(p.consent_text_version).toBeTruthy();
    expect(p.student_ack_allowed).toBe(false); // no email given
    expect(calls.some((c) => c.fn === 'claim_notifications')).toBe(false);
  });

  it('sends the staff template once through an adapter and records the outcome against the lease', async () => {
    const { db, calls } = fakeDb();
    const a = adapter('sent');
    await processEnquiry(valid, { ip: '203.0.113.9', db, adapter: a });
    expect(a.sent).toHaveLength(1);
    expect(a.sent[0].phone).toBe('9876543210');
    expect(calls.find((c) => c.fn === 'complete_notification')!.args).toMatchObject({ p_id: 'n1', p_lease_token: 't1', p_outcome: 'sent' });
  });

  it('keeps the enquiry saved when the provider rejects or times out', async () => {
    for (const outcome of ['failed', 'uncertain'] as const) {
      const { db, calls } = fakeDb();
      const r = await processEnquiry(valid, { ip: '203.0.113.9', db, adapter: adapter(outcome) });
      expect(r.status).toBe(201);
      expect(calls.find((c) => c.fn === 'complete_notification')!.args.p_outcome).toBe(outcome);
    }
  });

  it('allows a learner acknowledgement only with an email and consent', async () => {
    const { db, calls } = fakeDb();
    await processEnquiry({ ...valid, email: 'asha@example.com' }, { ip: null, db });
    expect(calls.find((c) => c.fn === 'submit_lead')!.args.p.student_ack_allowed).toBe(true);
  });

  it('refuses a filled honeypot or an instant submission honestly, without saving', async () => {
    for (const bad of [{ ...valid, website: 'x' }, { ...valid, elapsedMs: 300 }]) {
      const { db, calls } = fakeDb();
      const r = await processEnquiry(bad, { ip: null, db });
      expect(r.status).toBe(422);
      expect(r.body.ok).toBe(false);
      expect(calls).toHaveLength(0);
    }
  });

  it('returns field errors for invalid input without touching the database', async () => {
    const { db, calls } = fakeDb();
    const r = await processEnquiry({ ...valid, mobile: '12345' }, { ip: null, db });
    expect(r.status).toBe(422);
    expect(r.body.ok === false && 'fields' in r.body.error && r.body.error.fields.mobile).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it('answers 503 (never a fake success) when the store is not configured or fails', async () => {
    vi.stubEnv('SUPABASE_SECRET_KEY', '');
    expect((await processEnquiry(valid, { ip: null, db: null })).status).toBe(503);
    vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test');
    const a = adapter('sent');
    const r = await processEnquiry(valid, { ip: null, db: fakeDb({ submit: { data: null, error: { message: 'boom' } } }).db, adapter: a });
    expect(r.status).toBe(503);
    expect(r.body.ok).toBe(false);
    expect(a.sent).toHaveLength(0);
    expect((await processEnquiry(valid, { ip: null, db: fakeDb({ rateError: true }).db })).status).toBe(503);
  });

  it('rate-limits repeated submissions', async () => {
    expect((await processEnquiry(valid, { ip: '203.0.113.9', db: fakeDb({ rateOk: false }).db })).status).toBe(429);
  });

  it('returns the original reference for a repeated idempotency key', async () => {
    const r = await processEnquiry(valid, { ip: null, db: fakeDb({ submit: { data: { reference: 'HRE-ABCD2345', created: false }, error: null } }).db });
    expect(r).toEqual({ status: 200, body: { ok: true, reference: 'HRE-ABCD2345', repeat: true } });
  });

  it('resolves a published programme by code and rejects unknown programmes', async () => {
    const programmes = [{ id: 'p1', slug: 'hr-generalist', published: { code: 'HRG', title: 'HR Generalist' } }];
    const ok = fakeDb({ programmes });
    await processEnquiry({ ...valid, programme: 'HRG' }, { ip: null, db: ok.db });
    expect(ok.calls.find((c) => c.fn === 'submit_lead')!.args.p).toMatchObject({ programme_entry_id: 'p1', programme_label: 'HR Generalist' });
    const bad = await processEnquiry({ ...valid, programme: 'made-up-course' }, { ip: null, db: fakeDb({ programmes }).db });
    expect(bad.status).toBe(422);
  });
});

describe('EmailJS adapter', () => {
  const cfg = { mode: 'emailjs' as const, serviceId: 'svc', templateStaff: 'tpl_staff', templateStudent: 'tpl_student', publicKey: 'pub', privateKey: 'priv', missing: [] };
  afterEach(() => vi.unstubAllGlobals());
  it('posts the documented REST body to the staff template and treats 200 as sent', async () => {
    const fetchMock = vi.fn(async () => new Response('OK', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const r = await emailJsAdapter(cfg as any).send('staff_enquiry', { name: 'Asha' });
    expect(r.outcome).toBe('sent');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.emailjs.com/api/v1.0/email/send');
    expect(JSON.parse(String(init.body))).toEqual({ service_id: 'svc', template_id: 'tpl_staff', user_id: 'pub', accessToken: 'priv', template_params: { name: 'Asha' } });
  });
  it('retries on 429/5xx, fails on 4xx without leaking keys, and marks a timeout uncertain', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('busy', { status: 503 })));
    expect((await emailJsAdapter(cfg as any).send('staff_enquiry', {})).outcome).toBe('retry');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('The Private Key is invalid', { status: 403 })));
    const f = await emailJsAdapter(cfg as any).send('staff_enquiry', {});
    expect(f.outcome).toBe('failed');
    expect(JSON.stringify(f)).not.toContain('priv');
    vi.stubGlobal('fetch', vi.fn(async () => { throw Object.assign(new Error('t'), { name: 'TimeoutError' }); }));
    expect((await emailJsAdapter(cfg as any).send('staff_enquiry', {})).outcome).toBe('uncertain');
  });
});

describe('intake → dispatcher → EmailJS (intercepted HTTP, no live egress)', () => {
  const cfg = { mode: 'emailjs' as const, serviceId: 'svc', templateStaff: 'tpl_staff', templateStudent: 'tpl_student', publicKey: 'pub', privateKey: 'priv', missing: [] };
  afterEach(() => vi.unstubAllGlobals());
  it('sends exactly one staff request to the fixed staff address, ignoring a tampered recipient', async () => {
    const fetchMock = vi.fn(async () => new Response('OK', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const { db, calls } = fakeDb();
    const r = await processEnquiry({ ...valid, to_email: 'attacker@example.com', email: 'asha@example.com' }, { ip: '203.0.113.9', db, adapter: emailJsAdapter(cfg as any) });
    expect(r.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body));
    expect(body.template_id).toBe('tpl_staff');
    expect(body.template_params.to_email).toBe('training@hrremedyindia.com');
    expect(JSON.stringify(body)).not.toContain('attacker@example.com');
    expect(calls.filter((c) => c.fn === 'complete_notification')).toHaveLength(1);
  });
});
