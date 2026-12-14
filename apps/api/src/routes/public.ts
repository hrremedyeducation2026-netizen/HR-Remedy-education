import { Router } from 'express';
import { z } from 'zod';
import { ORG_RELATIONSHIPS, normalizePath, resolveProgrammeRefs } from '@hrri/shared';
import { Article, Batch, Certificate, Faq, Organization, Redirect, SeoPage, StaticPage, Testimonial, TrainingCategory, TrainingProgram, Venue } from '@hrri/core';
import { asyncHandler, HttpError } from '../middleware/error';
import { escapeRegex, paginate } from '../utils/paginate';

export const publicRouter = Router();

const live = { status: 'published', deletedAt: null };
const PROGRAMME_CARD = 'slug code categorySlug title shortTitle summary duration modes verification featured image keywords updatedAt seo.primaryKeyword';

/** Public data is cacheable at the edge for 5 minutes; the web app also uses ISR. */
publicRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  next();
});

publicRouter.get(
  '/catalogue',
  asyncHandler(async (_req, res) => {
    const [categories, programmes] = await Promise.all([
      TrainingCategory.find(live).sort({ order: 1 }).select('slug code name shortName intro image accent order seo').lean(),
      TrainingProgram.find(live).sort({ featured: -1, title: 1 }).select(PROGRAMME_CARD).lean(),
    ]);
    res.json({ categories, programmes });
  }),
);

publicRouter.get(
  '/categories/:slug',
  asyncHandler(async (req, res) => {
    const category = await TrainingCategory.findOne({ slug: req.params.slug, ...live }).lean();
    if (!category) throw new HttpError(404, 'Category not found', 'not_found');
    const programmes = await TrainingProgram.find({ categorySlug: category.slug, ...live }).sort({ featured: -1, title: 1 }).select(PROGRAMME_CARD).lean();
    res.json({ category, programmes });
  }),
);

publicRouter.get(
  '/programmes/:category/:slug',
  asyncHandler(async (req, res) => {
    const programme = await TrainingProgram.findOne({ categorySlug: req.params.category, slug: req.params.slug, ...live }).lean();
    if (!programme) {
      const moved = await TrainingProgram.findOne({ categorySlug: req.params.category, previousSlugs: req.params.slug, ...live }).select('slug categorySlug').lean();
      if (moved) return res.status(301).json({ redirect: `/training/${moved.categorySlug}/${moved.slug}` });
      throw new HttpError(404, 'Programme not found', 'not_found');
    }
    const [related, batches] = await Promise.all([
      TrainingProgram.find({ slug: { $in: (programme.relatedSlugs ?? []).map((s: string) => s.split('/').pop()) }, ...live })
        .select(PROGRAMME_CARD)
        .lean()
        .then((list) => resolveProgrammeRefs(programme.relatedSlugs ?? [], programme.categorySlug, list as any[])),
      Batch.find({ programId: programme._id, ...live, startDate: { $gte: new Date() } })
        .sort({ startDate: 1 })
        .limit(6)
        .select('code title mode startDate endDate scheduleText capacity seatsTaken feePaise enrolmentOpen venueId')
        .lean(),
    ]);
    res.json({ programme: { ...programme, feePaise: programme.feePaise ?? null }, related, batches });
  }),
);

publicRouter.get(
  '/batches',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { ...live, startDate: { $gte: new Date() } };
    if (typeof req.query.mode === 'string' && ['classroom', 'online', 'hybrid'].includes(req.query.mode)) filter.mode = req.query.mode;
    const batches = await Batch.find(filter).sort({ startDate: 1 }).limit(100).populate('programId', 'slug categorySlug title shortTitle').select('-trainerIds -meetingUrl').lean();
    const venues = await Venue.find({ _id: { $in: batches.map((b) => b.venueId).filter(Boolean) } }).select('name city').lean();
    res.json({ batches, venues });
  }),
);

publicRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    const q = z.string().trim().min(2).max(80).parse(req.query.q);
    const rx = new RegExp(escapeRegex(q), 'i');
    const [programmes, articles, pages] = await Promise.all([
      TrainingProgram.find({ ...live, $or: [{ title: rx }, { shortTitle: rx }, { keywords: rx }, { summary: rx }] }).limit(12).select('slug categorySlug title summary').lean(),
      Article.find({ ...live, $or: [{ title: rx }, { excerpt: rx }] }).limit(5).select('slug title excerpt').lean(),
      SeoPage.find({ ...live, $or: [{ 'seo.h1': rx }, { 'seo.primaryKeyword': rx }] }).limit(5).select('path seo.h1 hero.lead').lean(),
    ]);
    res.set('X-Robots-Tag', 'noindex');
    res.json({ programmes, articles, pages });
  }),
);

publicRouter.get(
  '/organizations',
  asyncHandler(async (req, res) => {
    const rel = z.enum(ORG_RELATIONSHIPS).optional().parse(req.query.relationship || undefined);
    const filter: Record<string, unknown> = { approval: 'approved', deletedAt: null, synthetic: { $ne: true } };
    if (rel) filter.relationships = rel;
    const data = await paginate(Organization, filter, { ...req.query, limit: req.query.limit ?? 48 }, { searchFields: ['name'], defaultSort: { displayPriority: -1, name: 1 }, select: 'slug name logoUrl logoWidth logoHeight relationships' });
    res.json(data);
  }),
);

/** Curated homepage strip — hard capped at 24 items. */
publicRouter.get(
  '/organizations/curated',
  asyncHandler(async (_req, res) => {
    const items = await Organization.find({ homepageCurated: true, approval: 'approved', deletedAt: null, synthetic: { $ne: true } })
      .sort({ displayPriority: -1 })
      .limit(24)
      .select('slug name logoUrl logoWidth logoHeight relationships')
      .lean();
    res.json({ items });
  }),
);

publicRouter.get(
  '/articles',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { ...live };
    if (typeof req.query.category === 'string') filter.category = req.query.category;
    res.json(await paginate(Article, filter, req.query, { defaultSort: { publishedAt: -1 }, select: 'slug category title excerpt author publishedAt updatedAt coverImage relatedProgrammes' }));
  }),
);

publicRouter.get(
  '/articles/:slug',
  asyncHandler(async (req, res) => {
    const article = await Article.findOne({ slug: req.params.slug, ...live }).lean();
    if (!article) throw new HttpError(404, 'Article not found', 'not_found');
    res.json({ article });
  }),
);

publicRouter.get(
  '/seo-page',
  asyncHandler(async (req, res) => {
    const path = normalizePath(z.string().max(200).parse(req.query.path));
    const page = await SeoPage.findOne({ path, ...live }).lean();
    if (!page) throw new HttpError(404, 'Page not found', 'not_found');
    res.json({ page });
  }),
);

publicRouter.get(
  '/redirects',
  asyncHandler(async (_req, res) => {
    const items = await Redirect.find().select('from to code -_id').lean();
    res.json({ items });
  }),
);

publicRouter.get(
  '/testimonials',
  asyncHandler(async (req, res) => {
    const kind = typeof req.query.kind === 'string' ? req.query.kind : 'text';
    res.json({ items: await Testimonial.find({ ...live, kind }).sort({ order: 1 }).limit(24).lean() });
  }),
);

publicRouter.get(
  '/faqs',
  asyncHandler(async (req, res) => {
    const scope = typeof req.query.scope === 'string' ? req.query.scope : 'home';
    res.json({ items: await Faq.find({ scope, ...live }).sort({ order: 1 }).lean() });
  }),
);

publicRouter.get(
  '/pages/:slug',
  asyncHandler(async (req, res) => {
    const page = await StaticPage.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!page) throw new HttpError(404, 'Page not found', 'not_found');
    res.json({ page });
  }),
);

publicRouter.get(
  '/certificates/verify/:code',
  asyncHandler(async (req, res) => {
    const code = z.string().regex(/^[A-Z0-9-]{6,32}$/).parse(String(req.params.code).toUpperCase());
    const c = await Certificate.findOne({ verificationCode: code, revokedAt: null }).select('number programTitle studentName issuedAt').lean();
    res.set('X-Robots-Tag', 'noindex');
    if (!c) throw new HttpError(404, 'No valid certificate found for this code', 'not_found');
    res.json({ certificate: c });
  }),
);

/** Everything the sitemap needs, in one request. Only published, indexable content. */
publicRouter.get(
  '/sitemap-data',
  asyncHandler(async (_req, res) => {
    const [categories, programmes, pages, articles] = await Promise.all([
      TrainingCategory.find({ ...live, 'seo.noindex': { $ne: true } }).select('slug updatedAt image').lean(),
      TrainingProgram.find({ ...live, 'seo.noindex': { $ne: true } }).select('slug categorySlug updatedAt image title').lean(),
      SeoPage.find({ ...live, 'seo.noindex': { $ne: true }, 'seo.includeInSitemap': { $ne: false } }).select('path updatedAt').lean(),
      Article.find({ ...live, 'seo.noindex': { $ne: true } }).select('slug updatedAt').lean(),
    ]);
    res.json({ categories, programmes, pages, articles });
  }),
);
