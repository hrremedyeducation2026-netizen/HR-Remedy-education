import { approvedHeading, publicPath } from '@hrri/content/paths';
import { headingProblems } from '@hrri/shared';
import { z } from 'zod';
import { area as areaSpec, image as imageSpec, items as itemsSpec, lines as linesSpec, num as numSpec, text as textSpec } from './visual/builders';
import type { FieldSpec } from './visual/spec';

/**
 * CMS content model. Each kind has a server-side zod schema (the payload contract) and a
 * list of editor fields. Content is plain text only: no HTML, scripts or CSS are accepted,
 * and the public renderers output it as escaped text.
 */

const SCRIPTY = /<\s*(script|iframe|object|embed|style)|javascript:|\bon[a-z]+\s*=/i;
const plain = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !SCRIPTY.test(v), 'Plain text only: scripts, embeds, styles and event handlers are not allowed.');
const req = (max: number, label = 'This field') => plain(max).min(1, `${label} is required.`);
const lines = (maxItems: number, maxLen = 400) => z.array(plain(maxLen)).max(maxItems).default([]);
/** Internal path (/training/...) or https URL. */
export const hrefSchema = plain(500).refine((v) => v === '' || /^\/[A-Za-z0-9/_\-#?=&.]*$/.test(v) || /^https:\/\/[^\s<>"]+$/.test(v), 'Use a site path like /training or a full https:// link.');
// Existing photo names (e.g. "hr-office"), site image paths, or approved media-library URLs.
const imageRef = plain(500).refine((v) => v === '' || /^[a-z0-9][a-z0-9-]{0,80}$/.test(v) || /^\/(media|assets)\/[A-Za-z0-9/_.-]+$/.test(v) || /^https:\/\/[^\s<>"]+$/.test(v) || (process.env.NODE_ENV !== 'production' && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/storage\/v1\/object\/public\/[^\s<>"']+$/.test(v)), 'Use an image from the media library, an existing /media/ path or a photo name.');
/** A media-library image with accessibility and crop data (same shape as the visual CMS ImageValue). */
const pct = z.coerce.number().min(0).max(100).default(50);
export const imageValueSchema = z.object({ src: imageRef, alt: plain(300).default(''), decorative: z.boolean().default(false), caption: plain(500).default(''), focalX: pct, focalY: pct });
export const slugSchema = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.').max(120);
const sortOrder = z.coerce.number().int().min(-100000).max(100000).default(0);
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
export const youtubeId = z.string().trim().regex(YOUTUBE_ID, 'Enter an 11-character YouTube video ID.');
export const PLAYLIST_RE = /^https:\/\/www\.youtube\.com\/playlist\?list=[A-Za-z0-9_-]{10,}$/;

export const seoSchema = z
  .object({
    title: plain(90).default(''),
    description: plain(170).default(''),
    h1: plain(140).default(''),
    primaryKeyword: plain(80).default(''),
    secondaryKeywords: lines(20, 80),
    canonical: hrefSchema.optional().default(''),
    ogImage: imageRef.optional().default(''),
    noindex: z.boolean().default(false),
  })
  .default({ title: '', description: '', h1: '', primaryKeyword: '', secondaryKeywords: [], canonical: '', ogImage: '', noindex: false });

const faq = z.object({ q: req(300, 'Question'), a: req(2000, 'Answer') });
const career = z.object({ role: req(120, 'Role'), work: plain(600).default('') });
const moduleGroup = z.object({ title: req(240, 'Section title'), items: lines(80, 500) });
const moduleOutline = z.object({
  title: req(240, 'Module title'),
  items: lines(80, 500),
  hours: z.preprocess((v) => (v === null || v === '' ? undefined : v), z.coerce.number().min(0).max(1000).optional()),
  objective: plain(600).optional(),
  groups: z.array(moduleGroup).max(40).optional(),
  keyTopics: lines(40, 800).optional(),
  tools: lines(40, 200).optional(),
});
const base = { slug: slugSchema, sortOrder, featured: z.boolean().default(false) };
const sections = z.array(z.object({ heading: req(160, 'Heading'), body: lines(12, 2000), bullets: lines(30).optional() })).max(20);
const related = z.array(z.string().trim().regex(/^\/[a-z0-9/-]*$/, 'Use site paths such as /hr-courses.')).max(12);
/** Extra sections and links after a page's own text. supportInCms: the record holds the page's support text itself (packages/content support-sections.ts). */
const extra = { sections: sections.optional(), related: related.optional(), supportInCms: z.boolean().optional() };

// Catalogue documents keep any additional imported fields (loose), but every known field is typed.
export const categorySchema = z.looseObject({
  ...base,
  code: plain(40).default(''),
  name: req(120, 'Name'),
  shortName: plain(60).default(''),
  intro: plain(1200).default(''),
  description: plain(4000).default(''),
  eligibility: plain(1500).default(''),
  methods: lines(30),
  careers: z.array(career).max(30).default([]),
  faqs: z.array(faq).max(30).default([]),
  image: imageRef.default(''),
  accent: plain(30).default(''),
  officialUrl: hrefSchema.nullable().optional(),
  ...extra,
  seo: seoSchema,
});

export const programmeSchema = z.looseObject({
  ...base,
  code: plain(40).default(''),
  title: req(160, 'Title'),
  shortTitle: plain(80).default(''),
  summary: plain(600).default(''),
  intro: lines(10, 2000),
  learn: lines(40),
  suits: lines(30),
  practise: lines(40),
  modules: z.array(moduleOutline).max(60).default([]),
  // Brochure-sourced extras (all optional, all editable): headline facts and the source note shown to editors only.
  highlights: lines(12, 300).optional(),
  careerNote: plain(800).optional(),
  assessment: plain(800).optional(),
  brochureSource: plain(300).optional(),
  tools: lines(60, 120),
  projects: lines(40),
  careers: z.array(career).max(30).default([]),
  eligibility: plain(1500).default(''),
  duration: plain(120).nullable().default(null),
  modes: lines(5, 40),
  delivery: plain(400).default(''),
  certificate: plain(400).default(''),
  // Only a verified fee may be published; leave empty to show "Request fee details".
  fee: z.object({ amountInr: z.coerce.number().int().min(0).max(10_000_000), note: plain(200).optional() }).nullable().default(null),
  faqs: z.array(faq).max(30).default([]),
  keywords: lines(30, 80),
  image: imageRef.default(''),
  // Card thumbnail (programme cards, related programmes, category listings). Independent of the gallery.
  thumbnail: imageValueSchema.nullable().optional(),
  // Training photos on the programme page. Independent of the thumbnail; order is the display order.
  gallery: z.array(z.union([plain(80), imageValueSchema])).max(30).optional(),
  verification: plain(40).default('unverified'),
  officialUrl: hrefSchema.nullable().optional(),
  relatedSlugs: lines(12, 120),
  ctaHref: hrefSchema.optional().default(''),
  // Optional programme video (visual CMS). Loads from YouTube only when a visitor presses play.
  video: z.object({ youtubeId: z.union([youtubeId, z.literal('')]).default(''), title: plain(160).default(''), transcriptUrl: z.union([z.literal(''), z.string().regex(/^https:\/\/[^\s<>"']+$/)]).default('') }).nullable().optional(),
  ...extra,
  seo: seoSchema,
});

export const landingPageSchema = z.looseObject({
  ...base,
  path: z.string().trim().regex(/^\/[a-z0-9/-]+$/, 'Use a lowercase site path such as /training/hr/pune.'),
  type: plain(40).default('location'),
  intent: plain(40).default('commercial'),
  location: plain(80).nullable().optional(),
  programmeSlugs: lines(30, 120),
  categorySlug: plain(120).optional(),
  hero: z.object({ eyebrow: plain(120).default(''), lead: plain(800).default('') }),
  ...extra,
  sections: sections.default([]),
  faqs: z.array(faq).max(20).default([]),
  seo: seoSchema,
});

export const articleSchema = z.looseObject({
  ...base,
  category: plain(80).default(''),
  title: req(160, 'Title'),
  excerpt: plain(400).default(''),
  author: plain(120).default('HR Remedy India'),
  publishedAt: plain(40).default(''),
  readingMinutes: z.coerce.number().int().min(1).max(120).optional(),
  relatedProgrammes: lines(10, 120),
  body: z.array(z.object({ heading: plain(160).default(''), paragraphs: lines(20, 3000), bullets: lines(30).optional() })).max(40).default([]),
  faqs: z.array(faq).max(20).default([]),
  seo: seoSchema,
});

export const articleCategorySchema = z.object({ ...base, name: req(80, 'Name'), description: plain(400).default('') });
export const faqSchema = z.object({ ...base, question: req(300, 'Question'), answer: req(2000, 'Answer'), group: z.enum(['home', 'general', 'placements', 'fees']).default('general') });
export const testimonialSchema = z.object({ ...base, name: req(120, 'Name'), text: req(1500, 'Quote'), context: z.enum(['student', 'client']).default('student'), sourceUrl: hrefSchema.optional().default(''), approved: z.boolean().default(false) });
export const successStorySchema = z.object({
  ...base,
  name: plain(120).default(''),
  area: plain(40).default(''),
  youtubeId: z.union([youtubeId, z.literal('')]).default(''),
  poster: imageRef.default(''),
  photo: imageRef.default(''),
  course: plain(160).nullable().default(null),
  role: plain(160).nullable().default(null),
  employer: plain(160).nullable().default(null),
  sourceUrl: hrefSchema.optional().default(''),
});
export const trainerSchema = z.object({ ...base, name: req(120, 'Name'), title: plain(160).default(''), specialisation: plain(200).default(''), bio: plain(2000).default(''), photo: imageRef.default(''), experienceYears: z.coerce.number().int().min(0).max(60).nullable().default(null) });
export const certificationSchema = z.object({ ...base, title: req(160, 'Title'), publicLabel: plain(300).default(''), mark: imageRef.default(''), status: plain(40).default('mark-only'), sourceUrl: hrefSchema.optional().default('') });
export const awardSchema = z.object({ ...base, title: req(200, 'Title'), year: plain(10).default(''), description: plain(800).default(''), image: imageRef.default(''), sourceUrl: hrefSchema.optional().default('') });
/** Claims register: every public number (statistics cards and other claims), with evidence and review state. */
export const metricSchema = z.object({
  ...base,
  name: plain(120).default(''),
  label: req(120, 'Label'),
  mode: z.enum(['computed', 'manual']).default('manual'),
  value: plain(40).default(''),
  prefix: plain(10).default(''),
  suffix: plain(20).default(''),
  note: plain(200).default(''),
  description: plain(600).default(''),
  evidence: req(400, 'Evidence'),
  sourceUrl: hrefSchema.optional().default(''),
  verification: z.enum(['verified', 'management', 'pending', 'unverified']).default('pending'),
  verifiedAt: plain(10).default(''),
  reviewer: plain(120).default(''),
  visible: z.boolean().default(true),
  animate: z.boolean().default(true),
});

// Visual CMS layout (ordered sections + field overrides). Shape only here; every block and field is
// validated against its template in lib/cms/visual/resolve.ts before saving.
export const layoutSchema = z.object({ schema: z.literal(1), blocks: z.array(z.looseObject({ id: z.string().max(41), visible: z.boolean(), fields: z.record(z.string().max(60), z.unknown()) })).max(60) });

// ── Pages: typed section blocks only ───────────────────────────────────────
const cta = z.object({ label: plain(60).default(''), href: hrefSchema.default('') });
export const SECTION_TYPES = ['hero', 'facts', 'enquiry', 'paths', 'text'] as const;
export const sectionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hero'),
    visible: z.boolean().default(true),
    // "Since {foundingYear}" in a heading line renders in the approved gold style.
    headingLines: z.array(plain(80)).min(1).max(4),
    lede: plain(600).default(''),
    primaryCta: cta,
    secondaryCta: cta,
    animation: z.enum(['career-journey', 'none']).default('career-journey'),
  }),
  z.object({ type: z.literal('facts'), visible: z.boolean().default(true), items: z.array(z.object({ value: req(40, 'Value'), label: req(80, 'Label') })).length(3, 'The hero shows exactly three facts.') }),
  z.object({ type: z.literal('paths'), visible: z.boolean().default(true), heading: plain(120).default('') }),
  z.object({ type: z.literal('enquiry'), visible: z.boolean().default(true), heading: plain(160).default(''), emphasis: plain(80).default(''), lede: plain(600).default('') }),
  z.object({ type: z.literal('text'), visible: z.boolean().default(true), heading: plain(160).default(''), paragraphs: lines(12, 3000) }),
]);
export const pageSchema = z.object({
  ...base,
  path: z.string().trim().regex(/^\/[a-z0-9/-]*$/, 'Use a lowercase site path such as /about.'),
  title: req(160, 'Title'),
  sections: z.array(sectionSchema).max(30).default([]),
  featuredProgrammes: lines(12, 120),
  layout: layoutSchema.optional(),
  seo: seoSchema,
});

// ── Settings ───────────────────────────────────────────────────────────────
export const settingSchema = z.object({
  ...base,
  name: req(80, 'Name'),
  values: z.record(z.string().max(60), z.union([plain(1000), z.boolean(), z.number()])).default({}),
  layout: layoutSchema.optional(),
});

export const KIND_SCHEMAS = {
  page: pageSchema,
  category: categorySchema,
  programme: programmeSchema,
  landing_page: landingPageSchema,
  article: articleSchema,
  article_category: articleCategorySchema,
  faq: faqSchema,
  testimonial: testimonialSchema,
  success_story: successStorySchema,
  trainer: trainerSchema,
  certification: certificationSchema,
  award: awardSchema,
  metric: metricSchema,
  setting: settingSchema,
} as const;
export type ContentKind = keyof typeof KIND_SCHEMAS;
export const CONTENT_KINDS = Object.keys(KIND_SCHEMAS) as ContentKind[];
export const isContentKind = (v: string): v is ContentKind => v in KIND_SCHEMAS;

/** Validates a document for a kind. Returns field-level messages keyed by dot path. */
export function validateDocument(kind: ContentKind, data: unknown): { ok: true; data: Record<string, unknown> } | { ok: false; errors: Record<string, string> } {
  const r = KIND_SCHEMAS[kind].safeParse(data);
  if (r.success) return { ok: true, data: r.data as Record<string, unknown> };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) {
    const k = i.path.join('.') || '_';
    if (!errors[k]) errors[k] = i.message;
  }
  return { ok: false, errors };
}

/**
 * Pre-publish checks beyond shape: things that must be true before a page goes live.
 * `headingSetInCode`: the page has an approved heading in the repository, so its stored title and H1 are not shown.
 */
export function publishBlockers(kind: ContentKind, d: Record<string, any>, headingSetInCode = false): string[] {
  const out: string[] = [];
  if (['category', 'programme', 'landing_page', 'article', 'page'].includes(kind)) {
    if (!d.seo?.title) out.push('Add an SEO title.');
    if (!d.seo?.description) out.push('Add a meta description.');
  }
  if (['category', 'programme', 'landing_page', 'article'].includes(kind) && !headingSetInCode && d.seo?.title) {
    const h1 = d.seo.h1 || d.title || d.name || d.seo.title;
    const problems = headingProblems(h1);
    if (problems.length) out.push(`Use one clean phrase as the page heading (H1), without the company name or a second phrase. “${h1}”: ${problems.join(', ')}.`);
    else if (h1.trim() !== d.seo.title.trim()) out.push(`Make the SEO title and the page heading (H1) the same. The heading is “${h1}”.`);
  }
  if (kind === 'programme') {
    const text = JSON.stringify(d).toLowerCase();
    if (/(100%|guaranteed?)\s*(job|placement)|placement\s*guarantee/.test(text)) out.push('Remove placement guarantees: only placement assistance may be described.');
  }
  if (kind === 'metric' && d.mode !== 'computed' && d.visible !== false) {
    if (d.verification !== 'verified' && d.verification !== 'management') out.push('A typed figure must be marked verified (with evidence and a review date) or management-provided before it can be published.');
    if (!String(d.value ?? '').trim()) out.push('Enter the figure, or set the claim to computed.');
    if (d.verification !== 'management' && (!d.verifiedAt || !d.reviewer)) out.push('Add the review date and the reviewer.');
  }
  if (kind === 'testimonial' && !d.approved) out.push('Mark the testimonial as approved by the person quoted before publishing.');
  if (kind === 'setting' && d.slug === 'videos' && d.values?.playlistUrl && !PLAYLIST_RE.test(String(d.values.playlistUrl))) out.push('The playlist must be a https://www.youtube.com/playlist?list=… link.');
  return out;
}

// ── Editor field definitions ───────────────────────────────────────────────
export type FieldType = 'text' | 'textarea' | 'lines' | 'number' | 'bool' | 'select' | 'json' | 'href' | 'image' | 'visual';
export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  /** type "visual": edited with the visual CMS input for this spec (image picker, repeatable list). */
  spec?: FieldSpec;
  hint?: string;
  options?: readonly string[];
  wide?: boolean;
}

const SEO_FIELDS: FieldDef[] = [
  { name: 'seo.title', label: 'SEO title', type: 'text', hint: 'The same words as the page heading (H1): one topic, no company name. Required to publish.' },
  { name: 'seo.description', label: 'Meta description', type: 'textarea', hint: '140–160 characters. Required to publish.' },
  { name: 'seo.h1', label: 'Page heading (H1)', type: 'text', hint: 'The website uses this heading as the title too. Pages with an approved keyword keep that wording, whatever is entered here.' },
  { name: 'seo.primaryKeyword', label: 'Primary keyword', type: 'text', hint: 'One page owns each primary keyword. Conflicts show on the SEO screen.' },
  { name: 'seo.secondaryKeywords', label: 'Related terms', type: 'lines', hint: 'One per line.' },
  { name: 'seo.canonical', label: 'Canonical override', type: 'href', hint: 'Leave empty to use this page’s own URL.' },
  { name: 'seo.ogImage', label: 'Social image', type: 'image' },
  { name: 'seo.noindex', label: 'Hide from search engines (noindex)', type: 'bool' },
];
const BASE_FIELDS: FieldDef[] = [
  { name: 'slug', label: 'Slug', type: 'text', hint: 'Lowercase words joined by hyphens. Changing it on a live page adds a redirect automatically.' },
  { name: 'sortOrder', label: 'Display order', type: 'number', hint: 'Lower numbers show first. Independent of the URL.' },
  { name: 'featured', label: 'Featured', type: 'bool' },
];
const JSON_HINT = 'Structured list. Edit carefully; the server checks the format before saving.';
// Friendly list inputs (same as the visual editor) for the structured lists of programmes and categories.
const FAQ_FIELD: FieldDef = { name: 'faqs', label: 'Questions', type: 'visual', spec: itemsSpec('faqs', 'Frequently asked questions', 'question', [textSpec('q', 'Question', '', 300, { required: true }), areaSpec('a', 'Answer', '', 2000, { required: true })], [], 30) };
const SECTIONS_FIELD: FieldDef = { name: 'sections', label: 'Sections', type: 'visual', spec: itemsSpec('sections', 'Sections', 'section', [textSpec('heading', 'Section heading', '', 160, { required: true }), linesSpec('body', 'Paragraphs (one per line)', [], 12), linesSpec('bullets', 'Bullet points (one per line)', [], 30)], [], 20, { hint: 'Each section has a heading, paragraphs and optional bullet points, in the website’s own style. Reorder with the arrows.' }) };
const MORE_FIELDS: FieldDef[] = [
  { ...SECTIONS_FIELD, label: 'More sections', spec: { ...SECTIONS_FIELD.spec!, label: 'More sections (after the page’s own text)' } },
  { name: 'related', label: 'Related guides (internal links, one site path per line)', type: 'lines', hint: 'Shown as links under “Related guides”, for example /hr-courses. Up to 12.' },
];
const CAREERS_FIELD: FieldDef = { name: 'careers', label: 'Career opportunities', type: 'visual', spec: itemsSpec('careers', 'Career opportunities', 'role', [textSpec('role', 'Role', '', 120, { required: true }), areaSpec('work', 'What the work involves', '', 600)], [], 30) };
const MODULES_FIELD: FieldDef = {
  name: 'modules',
  label: 'Modules',
  type: 'visual',
  spec: itemsSpec('modules', 'Course structure (modules)', 'module', [
    textSpec('title', 'Module title', '', 240, { required: true }),
    { ...numSpec('hours', 'Hours (optional)', null, 1000), optional: true },
    { ...areaSpec('objective', 'Objective (optional)', '', 600), optional: true },
    linesSpec('items', 'Topics (one per line)', [], 80),
    { ...itemsSpec('groups', 'Sub-sections (optional)', 'sub-section', [textSpec('title', 'Sub-section title', '', 240, { required: true }), linesSpec('items', 'Topics', [], 80)], [], 40), optional: true },
    { ...linesSpec('keyTopics', 'Key topics (optional)', [], 40), optional: true },
    { ...linesSpec('tools', 'Tools for this module (optional)', [], 40), optional: true },
  ], [], 60, { hint: 'Each module with its topics. Reorder with the arrows.' }),
};

export const KIND_META: Record<ContentKind, { label: string; singular: string; group: 'Training' | 'Pages' | 'Content' | 'Settings'; titleField: string; fields: FieldDef[] }> = {
  page: {
    label: 'Pages',
    singular: 'page',
    group: 'Pages',
    titleField: 'title',
    fields: [{ name: 'title', label: 'Internal title', type: 'text' }, { name: 'path', label: 'URL path', type: 'text' }, ...BASE_FIELDS, { name: 'featuredProgrammes', label: 'Featured programme slugs', type: 'lines' }, { name: 'sections', label: 'Sections', type: 'json', wide: true, hint: `Allowed section types: ${SECTION_TYPES.join(', ')}. ${JSON_HINT}` }, ...SEO_FIELDS],
  },
  category: {
    label: 'Training categories',
    singular: 'category',
    group: 'Training',
    titleField: 'name',
    fields: [{ name: 'name', label: 'Name', type: 'text' }, { name: 'shortName', label: 'Short name', type: 'text' }, { name: 'code', label: 'Code', type: 'text' }, ...BASE_FIELDS, { name: 'intro', label: 'Introduction', type: 'textarea', wide: true }, { name: 'description', label: 'Description', type: 'textarea', wide: true }, { name: 'eligibility', label: 'Eligibility', type: 'textarea' }, { name: 'methods', label: 'Training methods', type: 'lines' }, { name: 'image', label: 'Image', type: 'image' }, CAREERS_FIELD, FAQ_FIELD, ...MORE_FIELDS, ...SEO_FIELDS],
  },
  programme: {
    label: 'Programmes',
    singular: 'programme',
    group: 'Training',
    titleField: 'title',
    fields: [
      { name: 'title', label: 'Programme name', type: 'text' },
      { name: 'shortTitle', label: 'Short name', type: 'text' },
      { name: 'code', label: 'Programme code', type: 'text' },
      ...BASE_FIELDS,
      { name: 'summary', label: 'Short description', type: 'textarea', wide: true },
      { name: 'intro', label: 'Full description (one paragraph per line)', type: 'lines', wide: true },
      { name: 'learn', label: 'Learning outcomes', type: 'lines' },
      { name: 'practise', label: 'Practical skills', type: 'lines' },
      { name: 'suits', label: 'Who it suits', type: 'lines' },
      { name: 'eligibility', label: 'Eligibility', type: 'textarea' },
      { name: 'duration', label: 'Duration', type: 'text', hint: 'Leave empty if not confirmed.' },
      { name: 'modes', label: 'Training mode', type: 'lines', hint: 'One per line, e.g. Classroom, Live online' },
      { name: 'delivery', label: 'Delivery notes', type: 'textarea' },
      { name: 'certificate', label: 'Certification', type: 'textarea' },
      { name: 'tools', label: 'Tools', type: 'lines' },
      { name: 'projects', label: 'Projects', type: 'lines' },
      { name: 'relatedSlugs', label: 'Related training (slugs)', type: 'lines' },
      { name: 'ctaHref', label: 'Enquiry button destination', type: 'href', hint: 'Default: the enquiry form on this page.' },
      { name: 'image', label: 'Fallback photo name', type: 'image', hint: 'Used only when no thumbnail is set.' },
      { name: 'thumbnail', label: 'Course thumbnail', type: 'visual', spec: imageSpec('thumbnail', 'Course thumbnail', '', '', { hint: 'Shown on programme cards, related programmes and category listings. Use a 16:9 image made for this course only; set the focal point so the subject stays in view. Changing it does not change the gallery.' }) },
      { name: 'gallery', label: 'Course gallery', type: 'visual', spec: itemsSpec('gallery', 'Course gallery', 'photo', [imageSpec('image', 'Photo', '', '')], [], 30, { hint: 'Training photos shown on this programme page. Reorder with the arrows. Visitors can enlarge each photo and step through them.' }) },
      { name: 'highlights', label: 'Key highlights (3 to 6 short lines)', type: 'lines' },
      { name: 'assessment', label: 'Assessment and projects note', type: 'textarea' },
      { name: 'careerNote', label: 'Placement information (verified wording only)', type: 'textarea', hint: 'Placement assistance may be described; never a guarantee.' },
      MODULES_FIELD,
      CAREERS_FIELD,
      FAQ_FIELD,
      ...MORE_FIELDS,
      { name: 'fee', label: 'Verified fee { amountInr, note }', type: 'json', hint: 'Only a fee confirmed by management. Use null to show “Request fee details”.' },
      ...SEO_FIELDS,
    ],
  },
  landing_page: {
    label: 'Landing pages & new pages',
    singular: 'page',
    group: 'Pages',
    titleField: 'path',
    fields: [
      { name: 'path', label: 'Page address (URL)', type: 'text', hint: 'A new page: one lowercase word or words joined by hyphens after a slash, e.g. /hr-careers-guide. It must not be used by another page. Area pages may use /training/hr/pune.' },
      ...BASE_FIELDS,
      { name: 'hero.eyebrow', label: 'Small label above the heading', type: 'text' },
      { name: 'hero.lead', label: 'Introduction paragraph', type: 'textarea', wide: true },
      SECTIONS_FIELD,
      { name: 'faqs', label: 'Questions', type: 'visual', spec: itemsSpec('faqs', 'Frequently asked questions', 'question', [textSpec('q', 'Question', '', 300, { required: true }), areaSpec('a', 'Answer', '', 2000, { required: true })], [], 20) },
      { name: 'programmeSlugs', label: 'Programmes to list (slugs, one per line)', type: 'lines' },
      { name: 'related', label: 'Related pages (internal links, one site path per line)', type: 'lines', hint: 'Shown as a "related pages" block, for example /hr-courses or /training/hr/pune. Up to 12.' },
      ...SEO_FIELDS,
    ],
  },
  article: {
    label: 'Blog articles',
    singular: 'article',
    group: 'Content',
    titleField: 'title',
    fields: [{ name: 'title', label: 'Title', type: 'text' }, ...BASE_FIELDS, { name: 'category', label: 'Category', type: 'text' }, { name: 'author', label: 'Author', type: 'text' }, { name: 'publishedAt', label: 'Publication date (YYYY-MM-DD)', type: 'text' }, { name: 'excerpt', label: 'Excerpt', type: 'textarea', wide: true }, { name: 'relatedProgrammes', label: 'Related programme slugs', type: 'lines' }, { name: 'body', label: 'Article sections', type: 'visual', spec: itemsSpec('body', 'Article sections', 'section', [textSpec('heading', 'Section heading (optional)', '', 160), linesSpec('paragraphs', 'Paragraphs (one per line)', [], 20), linesSpec('bullets', 'Bullet points (one per line)', [], 30)], [], 40) }, { ...FAQ_FIELD, spec: { ...FAQ_FIELD.spec!, max: 20 } }, ...SEO_FIELDS],
  },
  article_category: { label: 'Blog categories', singular: 'blog category', group: 'Content', titleField: 'name', fields: [{ name: 'name', label: 'Name', type: 'text' }, ...BASE_FIELDS, { name: 'description', label: 'Description', type: 'textarea' }] },
  faq: { label: 'FAQs', singular: 'FAQ', group: 'Content', titleField: 'question', fields: [{ name: 'question', label: 'Question', type: 'text' }, { name: 'answer', label: 'Answer', type: 'textarea', wide: true }, { name: 'group', label: 'Shown on', type: 'select', options: ['home', 'general', 'placements', 'fees'] }, ...BASE_FIELDS] },
  testimonial: { label: 'Testimonials', singular: 'testimonial', group: 'Content', titleField: 'name', fields: [{ name: 'name', label: 'Name', type: 'text' }, { name: 'text', label: 'Quote', type: 'textarea', wide: true }, { name: 'context', label: 'From', type: 'select', options: ['student', 'client'] }, { name: 'approved', label: 'Approved by the person quoted', type: 'bool' }, { name: 'sourceUrl', label: 'Source', type: 'href' }, ...BASE_FIELDS] },
  success_story: { label: 'Student videos & stories', singular: 'student story', group: 'Content', titleField: 'name', fields: [{ name: 'name', label: 'Student name', type: 'text' }, { name: 'area', label: 'Area', type: 'select', options: ['hr', 'cr', 'dm', ''] }, { name: 'youtubeId', label: 'YouTube video ID', type: 'text', hint: '11 characters, e.g. JGflvEWEcFM. Videos load only when clicked.' }, { name: 'poster', label: 'Poster image', type: 'image' }, { name: 'photo', label: 'Photo', type: 'image' }, { name: 'course', label: 'Course', type: 'text' }, { name: 'role', label: 'Role', type: 'text' }, { name: 'employer', label: 'Employer', type: 'text' }, ...BASE_FIELDS] },
  trainer: { label: 'Trainers', singular: 'trainer', group: 'Content', titleField: 'name', fields: [{ name: 'name', label: 'Name', type: 'text' }, { name: 'title', label: 'Title', type: 'text' }, { name: 'specialisation', label: 'Specialisation', type: 'text' }, { name: 'experienceYears', label: 'Years of experience', type: 'number' }, { name: 'bio', label: 'Biography', type: 'textarea', wide: true }, { name: 'photo', label: 'Photo', type: 'image' }, ...BASE_FIELDS] },
  certification: { label: 'Certifications', singular: 'certification', group: 'Content', titleField: 'title', fields: [{ name: 'title', label: 'Title', type: 'text' }, { name: 'publicLabel', label: 'Public label', type: 'textarea' }, { name: 'mark', label: 'Mark image', type: 'image' }, { name: 'status', label: 'Status', type: 'text' }, ...BASE_FIELDS] },
  award: { label: 'Awards', singular: 'award', group: 'Content', titleField: 'title', fields: [{ name: 'title', label: 'Title', type: 'text' }, { name: 'year', label: 'Year', type: 'text' }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'image', label: 'Image', type: 'image' }, ...BASE_FIELDS] },
  metric: { label: 'Claims & statistics', singular: 'claim', group: 'Content', titleField: 'label', fields: [{ name: 'name', label: 'Internal name', type: 'text', hint: 'Homepage cards use the identifiers years, clients, alumni, awards, hours and programmes. Used on: /, /about, /placements.' }, { name: 'label', label: 'Display label', type: 'text' }, { name: 'mode', label: 'Value source', type: 'select', options: ['computed', 'manual'], hint: 'computed = counted automatically (founding year, published programmes, client and award lists). manual = a typed figure that needs evidence and verification.' }, { name: 'value', label: 'Figure (manual only)', type: 'text' }, { name: 'prefix', label: 'Prefix', type: 'text' }, { name: 'suffix', label: 'Suffix', type: 'text', hint: 'For example + or %.' }, { name: 'note', label: 'Supporting text', type: 'text' }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'evidence', label: 'Evidence / approval note', type: 'textarea', hint: 'Only publish figures with documented evidence. Never equate clients with employers or present examples as guarantees.' }, { name: 'sourceUrl', label: 'Source URL', type: 'href' }, { name: 'verification', label: 'Verification status', type: 'select', options: ['pending', 'management', 'verified', 'unverified'], hint: 'management = supplied by HR Remedy India management, not independently verified.' }, { name: 'verifiedAt', label: 'Last verified (YYYY-MM-DD)', type: 'text' }, { name: 'reviewer', label: 'Reviewer', type: 'text' }, { name: 'visible', label: 'Show on the website', type: 'bool' }, { name: 'animate', label: 'Count-up animation', type: 'bool' }, ...BASE_FIELDS] },
  setting: { label: 'Site settings', singular: 'setting', group: 'Settings', titleField: 'name', fields: [{ name: 'name', label: 'Name', type: 'text' }, { name: 'values', label: 'Values', type: 'json', wide: true, hint: 'Key → text. Provider secrets are never stored here.' }] },
};

export const docTitle = (kind: ContentKind, d: Record<string, any> | null | undefined) => String(d?.[KIND_META[kind].titleField] ?? d?.slug ?? 'Untitled');

/** Public URL of a kind/document, for previews and cache invalidation. */
export function publicPathFor(kind: ContentKind, d: Record<string, any>, parentSlug?: string | null): string | null {
  switch (kind) {
    case 'page':
    case 'landing_page':
      return d.path ? publicPath(d.path) : null;
    case 'category':
      return publicPath(`/training/${d.slug}`);
    case 'programme':
      return parentSlug ? publicPath(`/training/${parentSlug}/${d.slug}`) : null;
    case 'article':
      return `/blog/${d.slug}`;
    default:
      return null;
  }
}

export const HOME_PAGE_DEFAULT = {
  slug: 'home',
  path: '/',
  title: 'Homepage',
  sortOrder: 0,
  featured: false,
  featuredProgrammes: [] as string[],
  sections: [
    {
      type: 'hero' as const,
      visible: true,
      headingLines: ['Since {foundingYear}:', 'practical learning,', 'now in one place.'],
      lede: 'Practical training taught by industry experts: Human Resources, digital marketing, finance, supply chain, healthcare, data, information technology, AI, cloud and more. Learn the work, then practise it.',
      primaryCta: { label: 'Explore Practical Training', href: '/training' },
      secondaryCta: { label: 'Talk to a Counsellor', href: '/counselling' },
      animation: 'career-journey' as const,
    },
    {
      type: 'facts' as const,
      visible: true,
      items: [
        { value: '{foundingYear}', label: 'Practical training since' },
        { value: '10', label: 'Industry experts per programme' },
        { value: 'Classroom & online', label: 'Live sessions across India' },
      ],
    },
    { type: 'paths' as const, visible: true, heading: 'What would you like to do next?' },
    {
      type: 'enquiry' as const,
      visible: true,
      heading: 'Not sure which training fits?',
      emphasis: 'Ask a counsellor.',
      lede: 'Tell us what you studied and what you want to do next. A counsellor will explain eligibility, the syllabus and the next batch.',
    },
  ],
  // {siteName} and {foundingYear} are filled in when the page renders, so the copy never goes stale.
  seo: {
    title: approvedHeading('/')!,
    description: 'Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship. HR Remedy India, active since {foundingYear}.',
    h1: '',
    primaryKeyword: 'practical training',
    secondaryKeywords: [] as string[],
    canonical: '',
    ogImage: '',
    noindex: false,
  },
};
export type HomePageDoc = typeof HOME_PAGE_DEFAULT;
