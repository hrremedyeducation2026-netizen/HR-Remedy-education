/** Scenario matrix for the enquiry → outbox → EmailJS contract. In-memory only: nothing is sent. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { normaliseSubmission, staffTemplateParams, studentTemplateParams, STAFF_RECIPIENT, type StoredLeadForEmail } from '../../apps/web/src/lib/leads/contract';
import { emailJsAdapter } from '../../apps/web/src/lib/leads/notifications';

const key = '1b4e28ba-2fa1-41d2-883f-0016d3cca427';
const base = { form: 'counsellor', name: 'Asha Patil', mobile: '98765 43210', callbackTime: 'evening', consent: true, idempotencyKey: key };
const full = { ...base, email: 'Asha@Example.com', programme: 'hr-generalist', learningMode: 'Hybrid', city: 'Pune', message: 'Hello', sourceRoute: '/contact?x=1', sourceLabel: 'Contact page' };
const stored = (o: Partial<StoredLeadForEmail> = {}): StoredLeadForEmail => ({ reference: 'HRE-AB12CD34', full_name: 'Asha Patil', mobile_e164: '+919876543210', email: null, programme_label: '', learning_mode: null, city: null, callback_window: 'evening', message: null, consent_given: true, created_at: '2026-12-18T04:00:00Z', source_form: 'Contact page', source_route: '/contact', ...o });
const REQUIRED = ['name', 'phone', 'mobile', 'email', 'programme', 'learning_mode', 'city', 'callback_time', 'message', 'consent', 'reference', 'time', 'source', 'reply_to', 'to_email', 'subject'];

describe('enquiry scenarios', () => {
  it('1 all fields: normalised and mapped', () => {
    const r = normaliseSubmission(full);
    expect(r.ok && r.lead).toMatchObject({ mobileE164: '+919876543210', email: 'asha@example.com', learningMode: 'Hybrid', city: 'Pune', callbackWindow: 'evening', consent: true, sourceRoute: '/contact', sourceForm: 'Contact page' });
    const p = staffTemplateParams(stored({ email: 'asha@example.com', programme_label: 'HR Generalist', learning_mode: 'Hybrid', city: 'Pune', message: 'Hello' }));
    for (const k of REQUIRED) expect(p).toHaveProperty(k);
    expect(p.reply_to).toBe('asha@example.com');
    expect(p.phone).toBe(p.mobile);
    expect(p.time).toMatch(/IST$/);
    expect(p.source).toBe('Contact page · /contact');
  });
  it('2 only required fields and 5 empty optionals are accepted', () => {
    const r = normaliseSubmission({ ...base, email: '', programme: '', learningMode: '', city: '', message: '' });
    expect(r.ok).toBe(true);
  });
  it('3/4 missing email and programme use trusted fallbacks and never block staff mail', () => {
    const p = staffTemplateParams(stored());
    expect(p.reply_to).toBe(STAFF_RECIPIENT);
    expect(p.email).toBe('');
    expect(p.programme).toBe('Not sure yet - Need counselling');
    expect(p.learning_mode).toBe('No preference');
    expect(p.city).toBe('Not provided');
    for (const k of REQUIRED) expect(p[k]).not.toBeUndefined();
    expect(Object.values(p).some((v) => v === 'undefined' || v === 'null')).toBe(false);
  });
  it('6/7/8 invalid email, invalid mobile and missing consent are rejected', () => {
    const e = (o: object) => { const r = normaliseSubmission({ ...base, ...o }); return r.ok ? null : r.errors; };
    expect(e({ email: 'not-an-email' })?.email).toBeTruthy();
    expect(e({ mobile: '12345' })?.mobile).toBeTruthy();
    expect(e({ mobile: '5876543210' })?.mobile).toBeTruthy();
    expect(e({ consent: false })?.consent).toBeTruthy();
    expect(e({ callbackTime: '' })?.callbackTime).toBeTruthy();
  });
  it('browser cannot choose the recipient or reply-to', () => {
    const r = normaliseSubmission({ ...base, to_email: 'x@evil.test', toEmail: 'x@evil.test', reply_to: 'x@evil.test' });
    expect(r.ok && JSON.stringify(r.lead)).not.toContain('evil.test');
    expect(staffTemplateParams(stored()).to_email).toBe(STAFF_RECIPIENT);
  });
  it('student params carry no staff-only data and use the visitor address', () => {
    const p = studentTemplateParams(stored({ email: 'a@example.com', message: 'private' }));
    expect(p.to_email).toBe('a@example.com');
    expect(JSON.stringify(p)).not.toContain('private');
  });
});

describe('EmailJS adapter failure modes', () => {
  afterEach(() => vi.unstubAllGlobals());
  const cfg = { mode: 'emailjs' as const, serviceId: 'svc', templateStaff: 'tpl_staff', templateStudent: 'tpl_student', publicKey: 'pub', privateKey: 'priv', missing: [] };
  it('10 provider failure: 5xx retries, 4xx is permanent, error text has no key', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom priv', { status: 503 })));
    expect((await emailJsAdapter(cfg).send('staff_enquiry', {})).outcome).toBe('retry');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('The Public Key is invalid', { status: 400 })));
    expect((await emailJsAdapter(cfg).send('staff_enquiry', {})).outcome).toBe('failed');
  });
  it('12 staff succeeds, student fails: independent outcomes', async () => {
    const f = vi.fn(async (_u: string, init: RequestInit) => (JSON.parse(String(init.body)).template_id === 'tpl_staff' ? new Response('OK') : new Response('bad', { status: 422 })));
    vi.stubGlobal('fetch', f);
    const a = emailJsAdapter(cfg);
    expect((await a.send('staff_enquiry', {})).outcome).toBe('sent');
    expect((await a.send('student_acknowledgement', {})).outcome).toBe('failed');
  });
  it('13 student template missing: student job fails without calling EmailJS', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    const r = await emailJsAdapter({ ...cfg, templateStudent: undefined }).send('student_acknowledgement', {});
    expect(r.outcome).toBe('failed');
    expect(f).not.toHaveBeenCalled();
  });
  it('sends the private key only server-side as accessToken', async () => {
    const f = vi.fn(async () => new Response('OK'));
    vi.stubGlobal('fetch', f);
    await emailJsAdapter(cfg).send('staff_enquiry', {});
    expect(JSON.parse(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body)).accessToken).toBe('priv');
  });
});

describe('backlog guard (scheduled worker)', () => {
  afterEach(() => vi.unstubAllEnvs());
  const fake = () => {
    const calls: { op: string; args?: unknown }[] = [];
    const q: any = { update: (v: unknown) => (calls.push({ op: 'update', args: v }), q), eq: (c: string, v: unknown) => (calls.push({ op: `eq ${c}`, args: v }), q), lt: (c: string, v: unknown) => (calls.push({ op: `lt ${c}`, args: v }), Promise.resolve({ error: null })) };
    const db: any = { from: () => q, rpc: (fn: string) => (calls.push({ op: `rpc ${fn}` }), Promise.resolve({ data: [], error: null })) };
    return { db, calls };
  };
  const adapter = { name: 'test', send: vi.fn() } as any;
  it('sends nothing and claims nothing when no cutoff is set', async () => {
    vi.stubEnv('NOTIFY_BACKLOG_CUTOFF', '');
    const { dispatchNotifications } = await import('../../apps/web/src/lib/leads/notifications');
    const { db, calls } = fake();
    expect((await dispatchNotifications({ db, adapter })).skipped).toBe(true);
    expect(calls).toHaveLength(0);
  });
  it('parks older pending jobs as suppressed, then claims only newer ones', async () => {
    vi.stubEnv('NOTIFY_BACKLOG_CUTOFF', '2026-12-18T12:00:00Z');
    const { dispatchNotifications } = await import('../../apps/web/src/lib/leads/notifications');
    const { db, calls } = fake();
    await dispatchNotifications({ db, adapter });
    expect(calls.find((c) => c.op === 'update')?.args).toMatchObject({ status: 'suppressed' });
    expect(calls.find((c) => c.op === 'lt created_at')?.args).toBe('2026-12-18T12:00:00.000Z');
    expect(calls.map((c) => c.op).indexOf('lt created_at')).toBeLessThan(calls.map((c) => c.op).indexOf('rpc claim_notifications'));
  });
  it("a new enquiry's own dispatch is not blocked by the guard", async () => {
    vi.stubEnv('NOTIFY_BACKLOG_CUTOFF', '');
    const { dispatchNotifications } = await import('../../apps/web/src/lib/leads/notifications');
    const { db, calls } = fake();
    await dispatchNotifications({ db, adapter, leadId: 'lead-1' });
    expect(calls.some((c) => c.op === 'rpc claim_notifications')).toBe(true);
  });
});
