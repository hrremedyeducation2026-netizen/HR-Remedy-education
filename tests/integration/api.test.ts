import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../apps/api/src/app';
import { Batch, connectDb, disconnectDb, hashPassword, hmacHex, Lead, MOCK_SECRET, models, Order, PaymentEvent, seedContent, TrainingProgram, User } from '@hrri/core';
import { client, ORIGIN, testDbUri } from '../support/api';

/* eslint-disable @typescript-eslint/no-explicit-any */

let app: ReturnType<typeof createApp>;
const PASSWORD = 'integration-test-9';
let batchId = '';

beforeAll(async () => {
  await connectDb(testDbUri('hrri_integration'));
  await Promise.all(Object.values(models).filter((m: any) => typeof m?.init === 'function').map((m: any) => m.init()));
  await seedContent({ force: true });
  const hash = await hashPassword(PASSWORD);
  await User.create([
    { fullName: 'Admin User', email: 'admin@it.test', roles: ['admin'], passwordHash: hash, emailVerifiedAt: new Date() },
    { fullName: 'Coun Sellor', email: 'counsellor@it.test', roles: ['counsellor'], passwordHash: hash, emailVerifiedAt: new Date() },
    { fullName: 'Ed Itor', email: 'editor@it.test', roles: ['editor'], passwordHash: hash, emailVerifiedAt: new Date() },
  ]);
  const prog = await TrainingProgram.findOne({ categorySlug: 'hr', slug: 'generalist' });
  const b = await Batch.create({ programId: prog!._id, code: 'IT-HRGEN-01', title: 'Integration batch', mode: 'online', startDate: new Date(Date.now() + 14 * 86400_000), capacity: 2, feePaise: 25_000, enrolmentOpen: true, status: 'published' });
  batchId = String(b._id);
  app = createApp();
});

afterAll(async () => {
  await disconnectDb();
});

const login = async (email: string) => {
  const c = client(app);
  const r = await c.post('/api/auth/login', { email, password: PASSWORD });
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  return c;
};

describe('public catalogue', () => {
  it('serves published programmes only, with no invented fees', async () => {
    const r = await request(app).get('/api/public/catalogue');
    expect(r.status).toBe(200);
    expect(r.body.programmes.length).toBeGreaterThan(20);
    expect(r.body.programmes.every((p: any) => p.verification !== 'proposed')).toBe(true);
    expect(r.body.programmes.every((p: any) => p.feePaise == null)).toBe(true);
  });
  it('404s for draft categories and unknown programmes', async () => {
    expect((await request(app).get('/api/public/categories/finance')).status).toBe(404);
    expect((await request(app).get('/api/public/programmes/hr/not-a-programme')).status).toBe(404);
  });
  it('301s a renamed programme slug', async () => {
    await TrainingProgram.updateOne({ categorySlug: 'hr', slug: 'payroll' }, { $set: { slug: 'payroll-management', previousSlugs: ['payroll'] } });
    const r = await request(app).get('/api/public/programmes/hr/payroll');
    expect(r.status).toBe(301);
    expect(r.body.redirect).toBe('/training/hr/payroll-management');
    await TrainingProgram.updateOne({ categorySlug: 'hr', slug: 'payroll-management' }, { $set: { slug: 'payroll', previousSlugs: [] } });
  });
});

describe('enquiries → CRM', () => {
  const enquiry = (o: object = {}) => ({ type: 'counselling', fullName: 'Asha Patil', mobile: '9876500011', email: 'asha@example.test', programme: 'HR Generalist Practical Training', consent: true, elapsedMs: 8000, idempotencyKey: `k-${Math.random()}`, attribution: { landingPage: '/training/hr/generalist', utmSource: 'google', utmCampaign: 'brand' }, ...o });

  it('creates a lead with attribution, assigns a counsellor and queues emails', async () => {
    const r = await client(app).post('/api/enquiries', enquiry());
    expect(r.status).toBe(201);
    const lead = await Lead.findOne({ mobile: /9876500011$/ }).lean();
    expect(lead?.firstAttribution?.landingPage).toBe('/training/hr/generalist');
    expect(lead?.assignedTo).toBeTruthy();
    expect(await models.EmailNotification.countDocuments()).toBeGreaterThanOrEqual(2);
  });
  it('is idempotent on retry and de-duplicates repeat enquiries into one lead', async () => {
    const key = 'same-key-123456';
    const a = await client(app).post('/api/enquiries', enquiry({ mobile: '9876500022', email: 'repeat@example.test', idempotencyKey: key }));
    const b = await client(app).post('/api/enquiries', enquiry({ mobile: '9876500022', email: 'repeat@example.test', idempotencyKey: key }));
    expect(a.status).toBe(201);
    expect(b.status).toBe(200);
    expect(b.body.duplicate).toBe(true);
    expect(await Lead.countDocuments({ mobile: /9876500022$/ })).toBe(1);
  });
  it('silently drops bot submissions and rejects cross-site posts', async () => {
    const before = await Lead.countDocuments();
    const bot = await client(app).post('/api/enquiries', enquiry({ mobile: '9876500033', website: 'http://spam.example', elapsedMs: 200 }));
    expect(bot.status).toBe(202);
    expect(await Lead.countDocuments()).toBe(before);
    const csrf = await request(app).post('/api/enquiries').set('origin', 'https://evil.example').send(enquiry());
    expect(csrf.status).toBe(403);
  });
  it('returns field-level validation errors', async () => {
    const r = await client(app).post('/api/enquiries', enquiry({ mobile: '123', consent: false }));
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.error.fields)).toEqual(expect.arrayContaining(['mobile', 'consent']));
  });
  it('shows the lead in the counsellor workspace, scoped to the assignee', async () => {
    const c = await login('counsellor@it.test');
    const today = await c.get('/api/counsellor/today');
    expect(today.status).toBe(200);
    const leads = await c.get('/api/counsellor/leads?q=Asha');
    expect(leads.body.total).toBeGreaterThanOrEqual(1);
    const id = leads.body.items[0]._id;
    expect((await c.post(`/api/counsellor/leads/${id}/activities`, { kind: 'call', note: 'Discussed batches', outcome: 'Interested' })).status).toBe(201);
    expect((await c.post(`/api/counsellor/leads/${id}/follow-ups`, { dueAt: new Date(Date.now() + 86400_000).toISOString(), note: 'Send syllabus' })).status).toBe(201);
    const detail = await c.get(`/api/counsellor/leads/${id}`);
    expect(detail.body.activities.some((a: any) => a.kind === 'call')).toBe(true);
    expect(detail.body.lead.status).toBe('follow_up');
  });
});

describe('auth and access control', () => {
  it('registers a student, keeps the session in an httpOnly cookie and blocks staff areas', async () => {
    const c = client(app);
    const r = await c.post('/api/auth/register', { fullName: 'Ravi Kulkarni', email: 'ravi@it.test', mobile: '9876500044', password: PASSWORD, consent: true });
    expect(r.status).toBe(201);
    expect(String(r.headers['set-cookie'])).toMatch(/hrri_session=.*HttpOnly/i);
    expect((await c.get('/api/me/overview')).status).toBe(200);
    expect((await c.get('/api/admin/system/dashboard')).status).toBe(403);
    expect((await c.get('/api/counsellor/today')).status).toBe(403);
  });
  it('locks an account after repeated failures without revealing whether it exists', async () => {
    const c = client(app);
    for (let i = 0; i < 8; i++) await c.post('/api/auth/login', { email: 'editor@it.test', password: 'wrong-password-1' });
    const locked = await c.post('/api/auth/login', { email: 'editor@it.test', password: PASSWORD });
    expect([401, 423, 429]).toContain(locked.status);
    const unknown = await c.post('/api/auth/login', { email: 'nobody@it.test', password: 'wrong-password-1' });
    expect(unknown.status).toBe(401);
    await User.updateOne({ email: 'editor@it.test' }, { failedLogins: 0, lockedUntil: null });
  });
  it('lets editors edit content but not publish proposed programmes', async () => {
    const c = await login('editor@it.test');
    const proposed = await TrainingProgram.findOne({ verification: 'proposed' }).lean();
    if (proposed) {
      const r = await c.patch(`/api/admin/programmes/${proposed._id}`, { status: 'published' });
      expect(r.status).toBeGreaterThanOrEqual(400);
    }
    const prog = await TrainingProgram.findOne({ categorySlug: 'hr', slug: 'generalist' }).lean();
    const r = await c.patch(`/api/admin/programmes/${prog!._id}`, { featured: true });
    expect(r.status).toBe(200);
    // Partial PATCH must not reset other fields (Zod 4 applies defaults inside partial()).
    expect(r.body.item.status).toBe('published');
    expect(r.body.item.modules.length).toBe(prog!.modules.length);
    expect(r.body.item.seo.title).toBe(prog!.seo.title);
  });
  it('refuses to publish a location page for an unverified city', async () => {
    const c = await login('admin@it.test');
    const words = 'Practical training content for learners. '.repeat(60);
    const r = await c.post('/api/admin/seo-pages', { path: '/training/hr/mumbai', type: 'location', location: 'mumbai', sections: [{ heading: 'x', body: [words] }], seo: { title: 'HR training in Mumbai', description: 'x'.repeat(120) }, status: 'published' });
    expect(r.status).toBe(422);
  });
});

describe('payments (mock gateway, server-side pricing)', () => {
  let c: ReturnType<typeof client>;
  let order: any;
  beforeAll(async () => {
    c = await login('admin@it.test');
  });

  it('computes the price on the server and ignores client amounts', async () => {
    const q = await c.post('/api/payments/quote', { programmeSlug: 'hr/generalist', batchId, amountPaise: 1 });
    expect(q.status).toBe(200);
    expect(q.body.price).toMatchObject({ basePaise: 25_000, gstPaise: 4_500, totalPaise: 29_500 });
  });
  it('refuses checkout without a fee or without an account', async () => {
    const prog = await TrainingProgram.findOne({ categorySlug: 'hr', slug: 'payroll' });
    const nofee = await Batch.create({ programId: prog!._id, code: 'IT-NOFEE', mode: 'online', startDate: new Date(Date.now() + 86400_000), capacity: 5, status: 'published', enrolmentOpen: true });
    expect((await c.post('/api/payments/quote', { programmeSlug: 'hr/payroll', batchId: String(nofee._id) })).body.error.code).toBe('fee_unavailable');
    expect((await client(app).post('/api/payments/checkout', { programmeSlug: 'hr/generalist', batchId, idempotencyKey: 'anon-123456' })).status).toBe(401);
  });
  it('creates one order per idempotency key', async () => {
    const a = await c.post('/api/payments/checkout', { programmeSlug: 'hr/generalist', batchId, idempotencyKey: 'it-order-0001' });
    const b = await c.post('/api/payments/checkout', { programmeSlug: 'hr/generalist', batchId, idempotencyKey: 'it-order-0001' });
    expect(a.status).toBe(201);
    expect(b.body.order.id).toBe(a.body.order.id);
    order = a.body.order;
    expect(order.totalPaise).toBe(29_500);
  });
  it('rejects a forged signature and accepts a valid one exactly once', async () => {
    const bad = await c.post('/api/payments/verify', { orderId: order.id, providerOrderId: order.providerOrderId, providerPaymentId: 'pay_x', signature: 'f'.repeat(64) });
    expect(bad.status).toBe(400);
    const signature = hmacHex(MOCK_SECRET, `${order.providerOrderId}|pay_it_1`);
    const ok = await c.post('/api/payments/verify', { orderId: order.id, providerOrderId: order.providerOrderId, providerPaymentId: 'pay_it_1', signature });
    expect(ok.body.status).toBe('paid');
    await c.post('/api/payments/verify', { orderId: order.id, providerOrderId: order.providerOrderId, providerPaymentId: 'pay_it_1', signature });
    const b = await Batch.findById(batchId).lean();
    expect(b!.seatsTaken).toBe(1);
    expect(await models.Invoice.countDocuments({ orderId: order.id })).toBe(1);
    expect(await models.Enrollment.countDocuments({ batchId, status: 'active' })).toBe(1);
  });
  it('processes signed webhooks once, rejects unsigned ones, and reprocesses failed events', async () => {
    const body = JSON.stringify({ id: 'evt_it_1', event: 'payment.captured', payload: { payment: { entity: { id: 'pay_it_1', order_id: order.providerOrderId, amount: 29_500, method: 'upi' } } } });
    const send = (sig: string) => request(app).post('/api/payments/webhook').set('content-type', 'application/json').set('x-mock-signature', sig).send(body);
    expect((await send('bad')).status).toBe(401);
    const first = await send(hmacHex(MOCK_SECRET, body));
    expect(first.body).toEqual({ ok: true, duplicate: false });
    expect((await send(hmacHex(MOCK_SECRET, body))).body.duplicate).toBe(true);
    await PaymentEvent.updateOne({ eventId: 'evt_it_1' }, { $unset: { processedAt: 1 } });
    expect((await send(hmacHex(MOCK_SECRET, body))).body.duplicate).toBe(false);
    expect((await Order.findById(order.id).lean())!.status).toBe('paid');
    expect((await Batch.findById(batchId).lean())!.seatsTaken).toBe(1);
  });
  it('stops selling seats when the batch is full', async () => {
    const s = client(app);
    await s.post('/api/auth/register', { fullName: 'Meera Joshi', email: 'meera@it.test', mobile: '9876500055', password: PASSWORD, consent: true });
    const o = (await s.post('/api/payments/checkout', { programmeSlug: 'hr/generalist', batchId, idempotencyKey: 'it-meera-001' })).body.order;
    await s.post('/api/payments/verify', { orderId: o.id, providerOrderId: o.providerOrderId, providerPaymentId: 'pay_it_2', signature: hmacHex(MOCK_SECRET, `${o.providerOrderId}|pay_it_2`) });
    const t = client(app);
    await t.post('/api/auth/register', { fullName: 'Kiran Rao', email: 'kiran@it.test', mobile: '9876500066', password: PASSWORD, consent: true });
    const full = await t.post('/api/payments/quote', { programmeSlug: 'hr/generalist', batchId });
    expect(full.body.error.code).toBe('batch_full');
  });
});

describe('security headers', () => {
  it('sets hardened headers and never exposes stack traces', async () => {
    const r = await request(app).get('/api/health');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    const bad = await request(app).get(`/api/public/programmes/hr/${'%E0%A4%A'}`);
    expect(JSON.stringify(bad.body)).not.toMatch(/at .*\.ts:\d+/);
    expect(ORIGIN).toBe('http://localhost:3000');
  });
});
