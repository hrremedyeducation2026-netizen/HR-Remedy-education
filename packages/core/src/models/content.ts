import { Schema } from 'mongoose';
import { SEARCH_INTENTS, SEO_PAGE_TYPES } from '@hrri/shared';
import { cleanJson, faqSchema, model, opts, publishable, seoFields } from './_helpers';

const sectionSchema = new Schema({ heading: String, body: [String], bullets: [String] }, { _id: false });

/** Keyword landing pages, location pages, mode pages and other DB-driven SEO pages. */
const SeoPageSchema = new Schema(
  {
    path: { type: String, required: true, unique: true, lowercase: true },
    type: { type: String, enum: SEO_PAGE_TYPES, required: true },
    intent: { type: String, enum: SEARCH_INTENTS, default: 'commercial' },
    location: { type: String, default: null },
    audience: String,
    template: { type: String, default: 'landing' },
    programmeSlugs: [String],
    categorySlug: String,
    relatedArticles: [String],
    cta: { type: String, default: 'counselling' },
    hero: { eyebrow: String, lead: String },
    sections: [sectionSchema],
    faqs: [faqSchema],
    seo: seoFields,
    qualityScore: { type: Number, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    ...publishable,
  },
  opts,
);
SeoPageSchema.index({ 'seo.primaryKeyword': 1 });
cleanJson(SeoPageSchema);
export const SeoPage = model('SeoPage', SeoPageSchema, 'seoPages');

const KeywordSchema = new Schema(
  {
    keyword: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: String,
    programme: String,
    role: { type: String, enum: ['primary', 'secondary'], default: 'secondary' },
    intent: { type: String, enum: SEARCH_INTENTS },
    location: String,
    targetPath: { type: String, index: true },
    pageType: String,
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    volume: { type: Number, default: null },
    difficulty: { type: Number, default: null },
    cpc: { type: Number, default: null },
    source: String,
    researchDate: Date,
    currentRank: { type: Number, default: null },
    previousRank: { type: Number, default: null },
    notes: String,
  },
  opts,
);
cleanJson(KeywordSchema);
export const KeywordMapping = model('KeywordMapping', KeywordSchema, 'keywordMappings');

/** Ranking history kept as separate documents (never an unbounded array on the keyword). */
const RankingSchema = new Schema(
  {
    keywordId: { type: Schema.Types.ObjectId, ref: 'KeywordMapping', required: true },
    date: { type: Date, required: true },
    position: { type: Number, default: null },
    url: String,
    source: { type: String, default: 'search-console' },
  },
  opts,
);
RankingSchema.index({ keywordId: 1, date: -1 }, { unique: true });
export const KeywordRanking = model('KeywordRanking', RankingSchema, 'keywordRankings');

const ArticleSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, index: true },
    title: { type: String, required: true },
    excerpt: String,
    author: String,
    body: [{ heading: String, paragraphs: [String], bullets: [String], _id: false }],
    faqs: [faqSchema],
    relatedProgrammes: [String],
    coverImage: String,
    seo: seoFields,
    ...publishable,
  },
  opts,
);
ArticleSchema.index({ title: 'text', excerpt: 'text' });
cleanJson(ArticleSchema);
export const Article = model('Article', ArticleSchema, 'articles');

const BlogCategorySchema = new Schema({ slug: { type: String, unique: true }, name: String, description: String }, opts);
export const BlogCategory = model('BlogCategory', BlogCategorySchema, 'blogCategories');

const FaqSchemaModel = new Schema(
  { scope: { type: String, default: 'general', index: true }, refSlug: String, q: { type: String, required: true }, a: { type: String, required: true }, order: { type: Number, default: 0 }, ...publishable },
  opts,
);
cleanJson(FaqSchemaModel);
export const Faq = model('Faq', FaqSchemaModel, 'faqs');

const RedirectSchema = new Schema(
  {
    from: { type: String, required: true, unique: true, lowercase: true },
    to: { type: String, default: null },
    code: { type: Number, enum: [301, 302, 308, 410], default: 301 },
    hits: { type: Number, default: 0 },
    lastHitAt: Date,
    note: String,
  },
  opts,
);
cleanJson(RedirectSchema);
export const Redirect = model('Redirect', RedirectSchema, 'redirects');

const RevisionSchema = new Schema(
  {
    entity: { type: String, required: true },
    entityId: { type: Schema.Types.ObjectId, required: true },
    version: { type: Number, required: true },
    data: { type: Schema.Types.Mixed, required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User' },
    note: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
RevisionSchema.index({ entity: 1, entityId: 1, version: -1 }, { unique: true });
cleanJson(RevisionSchema);
export const PageRevision = model('PageRevision', RevisionSchema, 'pageRevisions');

const ContentSourceSchema = new Schema(
  { url: { type: String, unique: true }, title: String, kind: String, checkedAt: Date, notes: String, entities: [String] },
  opts,
);
export const ContentSource = model('ContentSource', ContentSourceSchema, 'contentSources');

const StaticPageSchema = new Schema(
  {
    slug: { type: String, unique: true },
    title: String,
    description: String,
    sections: [{ heading: String, paragraphs: [String], _id: false }],
    reviewed: { type: Boolean, default: false },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    ...publishable,
  },
  opts,
);
cleanJson(StaticPageSchema);
export const StaticPage = model('StaticPage', StaticPageSchema, 'pages');

const TestimonialSchema = new Schema(
  {
    slug: { type: String, unique: true },
    name: { type: String, required: true },
    quote: { type: String, required: true },
    programme: String,
    photo: String,
    videoUrl: String,
    source: String,
    consent: { type: String, enum: ['published_on_official_site', 'confirmed', 'pending'], default: 'pending' },
    kind: { type: String, enum: ['text', 'video', 'success_story'], default: 'text' },
    order: { type: Number, default: 0 },
    ...publishable,
  },
  opts,
);
cleanJson(TestimonialSchema);
export const Testimonial = model('Testimonial', TestimonialSchema, 'testimonials');

const AwardSchema = new Schema(
  { title: String, kind: { type: String, enum: ['award', 'certification', 'recognition'] }, year: Number, issuer: String, image: String, evidenceUrl: String, verified: { type: Boolean, default: false }, ...publishable },
  opts,
);
cleanJson(AwardSchema);
export const Award = model('Award', AwardSchema, 'awards');

const AnnouncementSchema = new Schema({ text: String, href: String, startsAt: Date, endsAt: Date, ...publishable }, opts);
cleanJson(AnnouncementSchema);
export const Announcement = model('Announcement', AnnouncementSchema, 'announcements');

const NavSchema = new Schema({ key: { type: String, unique: true }, items: Schema.Types.Mixed }, opts);
export const NavigationMenu = model('NavigationMenu', NavSchema, 'navigationMenus');
