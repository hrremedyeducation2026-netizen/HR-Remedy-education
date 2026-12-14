import { z } from 'zod';
import { MEDIA_APPROVAL, ORG_RELATIONSHIPS, PUBLICATION_STATUSES, SEARCH_INTENTS, SEO_PAGE_TYPES, VERIFICATION_LEVELS, isValidSlug } from '@hrri/shared';

const str = (max = 500) => z.string().trim().max(max);
const opt = (max = 500) => str(max).optional().or(z.literal(''));
const list = (max = 300, n = 40) => z.array(str(max)).max(n).default([]);
const slug = z.string().trim().toLowerCase().refine(isValidSlug, 'Use lowercase letters, numbers and hyphens');
const faq = z.object({ q: str(300).min(3), a: str(2000).min(3) });
const career = z.object({ role: str(120), work: str(400).optional() });
const status = z.enum(PUBLICATION_STATUSES).default('draft');

export const seoSchema = z
  .object({
    title: opt(120),
    description: opt(320),
    h1: opt(200),
    primaryKeyword: opt(120),
    secondaryKeywords: list(120, 20),
    ogImage: opt(500),
    canonical: opt(500),
    noindex: z.boolean().default(false),
    includeInSitemap: z.boolean().default(true),
  })
  .default({ secondaryKeywords: [], noindex: false, includeInSitemap: true });

export const categoryBody = z.object({
  slug,
  code: opt(20),
  name: str(120).min(2),
  shortName: opt(60),
  intro: opt(600),
  description: opt(4000),
  eligibility: opt(600),
  methods: list(),
  careers: z.array(career).max(20).default([]),
  image: opt(),
  accent: opt(20),
  order: z.coerce.number().int().default(0),
  officialUrl: opt(),
  faqs: z.array(faq).max(30).default([]),
  seo: seoSchema,
  status,
  revisionNote: opt(200),
});

export const programmeBody = z.object({
  slug,
  code: str(30).min(2),
  categorySlug: slug,
  title: str(160).min(3),
  shortTitle: opt(80),
  summary: opt(600),
  intro: list(2000, 10),
  learn: list(),
  suits: list(),
  practise: list(),
  modules: z.array(z.object({ title: str(200).min(1), items: list(300, 40), hours: z.coerce.number().optional() })).max(40).default([]),
  tools: list(120),
  projects: list(),
  careers: z.array(career).max(20).default([]),
  eligibility: opt(600),
  duration: z.string().trim().max(80).nullable().optional(),
  modes: z.array(z.enum(['classroom', 'online', 'hybrid'])).default([]),
  delivery: opt(400),
  certificate: opt(400),
  /** Rupees in the form; converted to paise. Empty = fee enquiry. */
  feeRupees: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
  feeNote: opt(300),
  faqs: z.array(faq).max(30).default([]),
  keywords: list(120, 30),
  image: opt(),
  verification: z.enum(VERIFICATION_LEVELS).default('title_listed'),
  featured: z.boolean().default(false),
  officialUrl: opt(),
  sourceNotes: opt(2000),
  missingInfo: list(),
  relatedSlugs: list(120, 12),
  seo: seoSchema,
  status,
  revisionNote: opt(200),
});

export const batchBody = z.object({
  programId: str(64),
  code: str(40).min(2),
  title: opt(200),
  mode: z.enum(['classroom', 'online', 'hybrid']),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  scheduleText: opt(200),
  venueId: opt(64),
  trainerIds: z.array(str(64)).max(10).default([]),
  capacity: z.coerce.number().int().min(1).max(500).default(30),
  feeRupees: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
  meetingUrl: z.string().url().max(500).optional().or(z.literal('')),
  enrolmentOpen: z.boolean().default(true),
  status,
});

const articleSection = z.object({ heading: opt(200), paragraphs: list(5000, 30), bullets: list(500, 30) });
export const articleBody = z.object({
  slug,
  category: opt(60),
  title: str(200).min(5),
  excerpt: opt(400),
  author: opt(120),
  body: z.array(articleSection).max(40).default([]),
  faqs: z.array(faq).max(20).default([]),
  relatedProgrammes: list(160, 10),
  coverImage: opt(),
  seo: seoSchema,
  status,
  publishAt: z.coerce.date().nullable().optional(),
  revisionNote: opt(200),
});

export const seoPageBody = z.object({
  path: z.string().trim().toLowerCase().regex(/^\/[a-z0-9/-]*$/, 'Use a lowercase path starting with /').max(200),
  type: z.enum(SEO_PAGE_TYPES),
  intent: z.enum(SEARCH_INTENTS).default('commercial'),
  location: z.string().trim().toLowerCase().max(60).nullable().optional(),
  audience: opt(200),
  template: opt(40),
  programmeSlugs: list(160, 30),
  categorySlug: opt(60),
  relatedArticles: list(160, 10),
  cta: opt(40),
  hero: z.object({ eyebrow: opt(80), lead: opt(600) }).default({}),
  sections: z.array(z.object({ heading: opt(200), body: list(5000, 20), bullets: list(500, 30) })).max(30).default([]),
  faqs: z.array(faq).max(20).default([]),
  seo: seoSchema,
  status,
  publishAt: z.coerce.date().nullable().optional(),
  revisionNote: opt(200),
});

export const keywordBody = z.object({
  keyword: z.string().trim().toLowerCase().min(2).max(120),
  category: opt(60),
  programme: opt(160),
  role: z.enum(['primary', 'secondary']).default('secondary'),
  intent: z.enum(SEARCH_INTENTS).optional(),
  location: opt(60),
  targetPath: opt(200),
  pageType: opt(40),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  volume: z.coerce.number().int().min(0).nullable().optional(),
  difficulty: z.coerce.number().min(0).max(100).nullable().optional(),
  cpc: z.coerce.number().min(0).nullable().optional(),
  source: opt(120),
  researchDate: z.coerce.date().optional(),
  currentRank: z.coerce.number().int().min(1).nullable().optional(),
  notes: opt(1000),
});

export const redirectBody = z.object({
  from: z.string().trim().toLowerCase().regex(/^\/[^\s?#]*$/, 'Path must start with /').max(300),
  to: z.string().trim().max(500).nullable().optional(),
  code: z.coerce.number().refine((c) => [301, 302, 308, 410].includes(c)).default(301),
  note: opt(300),
});

export const faqBody = z.object({ scope: str(60).default('general'), refSlug: opt(160), q: str(300).min(3), a: str(3000).min(3), order: z.coerce.number().int().default(0), status });
export const testimonialBody = z.object({
  slug,
  name: str(120).min(2),
  quote: str(3000).min(5),
  programme: opt(160),
  photo: opt(),
  videoUrl: opt(),
  source: opt(300),
  consent: z.enum(['published_on_official_site', 'confirmed', 'pending']).default('pending'),
  kind: z.enum(['text', 'video', 'success_story']).default('text'),
  order: z.coerce.number().int().default(0),
  status,
});
export const awardBody = z.object({ title: str(200).min(2), kind: z.enum(['award', 'certification', 'recognition']), year: z.coerce.number().int().min(1990).max(2100).optional(), issuer: opt(200), image: opt(), evidenceUrl: opt(), verified: z.boolean().default(false), status });
export const announcementBody = z.object({ text: str(200).min(3), href: opt(300), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().optional(), status });
export const staticPageBody = z.object({ slug, title: str(160), description: opt(320), sections: z.array(z.object({ heading: opt(200), paragraphs: list(5000, 30) })).max(40).default([]), reviewed: z.boolean().default(false), status, revisionNote: opt(200) });
export const venueBody = z.object({ name: str(160).min(2), address: opt(400), city: z.string().trim().toLowerCase().max(60), mapUrl: opt(), active: z.boolean().default(true) });
export const trainerBody = z.object({ userId: opt(64), name: str(120).min(2), headline: opt(200), bio: opt(3000), expertise: list(80, 20), photo: opt(), publicProfile: z.boolean().default(false), status });
export const couponBody = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,32}$/),
  kind: z.enum(['percent', 'flat']),
  value: z.coerce.number().min(0),
  maxDiscountPaise: z.coerce.number().int().min(0).optional(),
  minAmountPaise: z.coerce.number().int().min(0).optional(),
  programSlugs: list(160, 50),
  validFrom: z.coerce.date().optional(),
  validTo: z.coerce.date().optional(),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  active: z.boolean().default(true),
});
export const organizationBody = z.object({
  slug,
  name: str(160).min(1),
  logoAssetId: opt(80),
  logoUrl: opt(),
  relationships: z.array(z.enum(ORG_RELATIONSHIPS)).max(7).default([]),
  verifiedHiringPartner: z.boolean().default(false),
  evidence: opt(1000),
  source: opt(300),
  approval: z.enum(MEDIA_APPROVAL).default('pending'),
  homepageCurated: z.boolean().default(false),
  displayPriority: z.coerce.number().int().default(0),
});
export const navigationBody = z.object({ key: str(40), items: z.any() });
