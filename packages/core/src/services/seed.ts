import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ARTICLES, BLOG_CATEGORIES, CATEGORIES, HOME_FAQS, LANDING_PAGES, ORGANIZATIONS, POLICIES, PROGRAMMES, SUCCESS_STORIES, TESTIMONIALS } from '@hrri/content';
import type { Role } from '@hrri/shared';
import {
  Article,
  Assignment,
  Batch,
  BlogCategory,
  ClassSession,
  Coupon,
  Faq,
  Lesson,
  Organization,
  SeoPage,
  SiteSetting,
  StaticPage,
  Testimonial,
  TrainingCategory,
  TrainingProgram,
  Session,
  User,
  Venue,
} from '../models';
import { env } from '../env';
import { hashPassword, randomToken } from './crypto';

const CURATED_HOMEPAGE = ['tcs', 'hdfc-bank', 'larsen-toubro', 'philips', 'infosys', 'taj-hotels', 'schneider-electric', 'kotak-mahindra-bank', 'accenture', 'wipro', 'cognizant', 'tech-mahindra', 'genpact', 'mahindra', 'novartis', 'itc', 'amdocs', 'unilever'];

/** Idempotent: upserts verified content. Never overwrites fields edited in the CMS unless `force`. */
export async function seedContent({ force = false } = {}) {
  const upsert = async (Model: any, filter: object, input: Record<string, any>) => {
    // Content files may carry their own editorial dates (articles); keep them instead of letting Mongoose stamp "now".
    const own = input.updatedAt !== undefined;
    const now = new Date();
    const doc = own ? { ...input, updatedAt: new Date(input.updatedAt), createdAt: new Date(input.createdAt ?? input.publishedAt ?? now) } : input;
    const opts = { upsert: true, ...(own ? { timestamps: false } : {}) };
    return force ? Model.updateOne(filter, { $set: doc }, opts) : Model.updateOne(filter, { $setOnInsert: doc }, opts);
  };

  for (const c of CATEGORIES) await upsert(TrainingCategory, { slug: c.slug }, { ...c, publishedAt: c.status === 'published' ? new Date() : null });
  for (const p of PROGRAMMES)
    await upsert(TrainingProgram, { code: p.code }, { ...p, feePaise: null, publishedAt: p.status === 'published' ? new Date() : null });
  for (const l of LANDING_PAGES) await upsert(SeoPage, { path: l.path }, { ...l, publishedAt: new Date() });
  for (const b of BLOG_CATEGORIES) await upsert(BlogCategory, { slug: b.slug }, b);
  for (const a of ARTICLES) await upsert(Article, { slug: a.slug }, { ...a, publishedAt: new Date(a.publishedAt) });
  for (const [i, f] of HOME_FAQS.entries()) await upsert(Faq, { scope: 'home', q: f.q }, { ...f, scope: 'home', order: i, status: 'published' });
  for (const p of POLICIES) await upsert(StaticPage, { slug: p.slug }, { ...p, status: 'published' });
  for (const [i, t] of TESTIMONIALS.entries()) await upsert(Testimonial, { slug: t.slug }, { ...t, kind: 'text', order: i, status: 'published' });
  for (const [i, s] of SUCCESS_STORIES.entries())
    await upsert(Testimonial, { slug: `story-${s.slug}` }, { slug: `story-${s.slug}`, name: s.name, quote: s.note, photo: s.photo, source: s.source, consent: 'published_on_official_site', kind: 'success_story', order: i, status: 'published' });
  for (const [i, o] of ORGANIZATIONS.entries())
    await upsert(
      Organization,
      { slug: o.slug },
      {
        slug: o.slug,
        name: o.name,
        logoUrl: o.logo.replace('/media/logos/clients/', '/media/logos/clients/'),
        logoWidth: o.width,
        logoHeight: o.height,
        relationships: [o.relationship],
        source: o.source,
        approval: 'approved',
        homepageCurated: CURATED_HOMEPAGE.includes(o.slug),
        displayPriority: CURATED_HOMEPAGE.includes(o.slug) ? 100 - CURATED_HOMEPAGE.indexOf(o.slug) : 0,
        evidence: 'Logo shown on hrremedyindia.com; relationship category as labelled there.',
      },
    );
  await upsert(Venue, { name: 'HR Remedy India – Baner' }, { name: 'HR Remedy India – Baner', address: '3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045', city: 'pune' });
  await SiteSetting.updateOne({ key: 'contact' }, { $setOnInsert: { key: 'contact', value: { phone: '+91 9921004643', email: 'training@hrremedyindia.com' } } }, { upsert: true });
  await SiteSetting.updateOne({ key: 'gstRate' }, { $setOnInsert: { key: 'gstRate', value: env().GST_RATE } }, { upsert: true });
  return {
    categories: CATEGORIES.length,
    programmes: PROGRAMMES.length,
    landingPages: LANDING_PAGES.length,
    articles: ARTICLES.length,
    organizations: ORGANIZATIONS.length,
  };
}

const DEMO_USERS: { email: string; fullName: string; roles: Role[] }[] = [
  { email: 'admin@hrri.test', fullName: 'Demo Administrator', roles: ['admin'] },
  { email: 'editor@hrri.test', fullName: 'Demo Editor', roles: ['editor', 'seo'] },
  { email: 'counsellor@hrri.test', fullName: 'Demo Counsellor', roles: ['counsellor'] },
  { email: 'counsellor2@hrri.test', fullName: 'Second Counsellor', roles: ['counsellor'] },
  { email: 'trainer@hrri.test', fullName: 'Demo Trainer', roles: ['trainer'] },
  { email: 'finance@hrri.test', fullName: 'Demo Finance', roles: ['finance'] },
  { email: 'student@hrri.test', fullName: 'Demo Student', roles: ['student'] },
];

/**
 * LOCAL DEVELOPMENT ONLY. Creates demo staff/student accounts (".test" domain) and clearly labelled test
 * batches with test fees so checkout can be exercised against the sandbox gateway. Credentials are written
 * to .data/dev-credentials.txt (git-ignored), never printed.
 */
export async function seedDevData(rootDir: string) {
  if (env().APP_ENV === 'production') throw new Error('Refusing to seed demo data in production');
  const lines = ['# Local development accounts (generated). Do not use outside local development.', ''];
  const ids: Record<string, string> = {};
  for (const u of DEMO_USERS) {
    const existing = await User.findOne({ email: u.email });
    const password = `Hrri-${randomToken(9)}9`;
    if (existing) {
      // Local-only accounts: issue a fresh password on every seed so this file is always the working copy.
      await User.updateOne({ _id: existing._id }, { $set: { passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null, active: true } });
      await Session.deleteMany({ userId: existing._id });
      ids[u.email] = String(existing._id);
      lines.push(`${u.email}  ${password}  [${u.roles.join(', ')}]`);
      continue;
    }
    const created = await User.create({ ...u, passwordHash: await hashPassword(password), emailVerifiedAt: new Date(), mobile: '+919000000000' });
    ids[u.email] = String(created._id);
    lines.push(`${u.email}  ${password}  [${u.roles.join(', ')}]`);
  }
  const dir = path.join(rootDir, '.data');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'dev-credentials.txt'), lines.join('\n') + '\n', { flag: 'w' });

  const trainerId = ids['trainer@hrri.test'];
  const testBatches = [
    { code: 'TEST-HRGEN-01', programme: 'HR-GEN', mode: 'classroom', days: 21, fee: 100_00 },
    { code: 'TEST-HRGEN-02', programme: 'HR-GEN', mode: 'online', days: 35, fee: 100_00 },
    { code: 'TEST-DMAI-01', programme: 'DM-AI', mode: 'online', days: 28, fee: 150_00 },
    { code: 'TEST-CRPGD-01', programme: 'CR-PGD', mode: 'classroom', days: 42, fee: null },
  ];
  const venue = await Venue.findOne({ city: 'pune' });
  for (const b of testBatches) {
    const program = await TrainingProgram.findOne({ code: b.programme });
    if (!program) continue;
    const start = new Date(Date.now() + b.days * 86400_000);
    start.setUTCHours(4, 30, 0, 0);
    await Batch.updateOne(
      { code: b.code },
      {
        $setOnInsert: {
          code: b.code,
          title: `[Test batch] ${program.shortTitle} — ${b.mode}`,
          programId: program._id,
          mode: b.mode,
          startDate: start,
          endDate: new Date(start.getTime() + 60 * 86400_000),
          scheduleText: b.mode === 'online' ? 'Sat & Sun, 10:00–14:00 IST (test data)' : 'Mon–Fri, 10:00–12:00 IST (test data)',
          venueId: b.mode === 'classroom' ? venue?._id : undefined,
          trainerIds: trainerId ? [trainerId] : [],
          capacity: 25,
          feePaise: b.fee,
          meetingUrl: b.mode === 'online' ? 'https://meet.example.test/hrri-demo' : null,
          status: 'published',
          publishedAt: new Date(),
        },
      },
      { upsert: true },
    );
    const batch = await Batch.findOne({ code: b.code });
    if (batch && !(await ClassSession.exists({ batchId: batch._id }))) {
      for (let i = 0; i < 4; i++) {
        const s = new Date(start.getTime() + i * 7 * 86400_000);
        await ClassSession.create({ batchId: batch._id, startsAt: s, endsAt: new Date(s.getTime() + 2 * 3600_000), topic: program.modules[i % program.modules.length]?.title, meetingUrl: batch.meetingUrl ?? undefined });
      }
      await Lesson.create([
        { programId: program._id, batchId: batch._id, title: `${program.modules[0]?.title ?? 'Module 1'} — reading notes`, kind: 'text', body: 'Test lesson content for local development.', order: 1, status: 'published' },
        { programId: program._id, batchId: batch._id, title: 'Recorded session (sample link)', kind: 'link', url: 'https://example.test/recording', order: 2, status: 'published' },
      ]);
      await Assignment.create({ batchId: batch._id, title: 'Practical assignment 1 (test)', instructions: 'Submit a short write-up of the practical task.', dueAt: new Date(start.getTime() + 14 * 86400_000), status: 'published' });
    }
  }
  await Coupon.updateOne({ code: 'TEST10' }, { $setOnInsert: { code: 'TEST10', kind: 'percent', value: 10, active: true, maxUses: 1000 } }, { upsert: true });
  return { users: DEMO_USERS.length, batches: testBatches.length, credentialsFile: path.join(dir, 'dev-credentials.txt') };
}
