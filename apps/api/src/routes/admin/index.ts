import { Router } from 'express';
import {
  Announcement,
  Article,
  Award,
  Batch,
  Coupon,
  Faq,
  KeywordMapping,
  NavigationMenu,
  Organization,
  Redirect,
  SeoPage,
  StaticPage,
  Testimonial,
  Trainer,
  TrainingCategory,
  TrainingProgram,
  Venue,
} from '@hrri/core';
import { VERIFIED_LOCATIONS } from '@hrri/shared';
import { HttpError } from '../../middleware/error';
import { requireStaff } from '../../middleware/auth';
import { privateNoStore } from '../../middleware/security';
import { crudRouter } from './crud';
import * as s from './schemas';
import { mediaAdminRouter } from './media';
import { seoAdminRouter } from './seo';
import { financeRouter } from './finance';
import { usersRouter } from './users';
import { systemRouter } from './system';

export const adminRouter = Router();
adminRouter.use(privateNoStore, requireStaff);

const rupeesToPaise = (data: any) => {
  if ('feeRupees' in data) {
    data.feePaise = data.feeRupees == null || data.feeRupees === '' ? null : Math.round(Number(data.feeRupees) * 100);
    delete data.feeRupees;
  }
};

/** Publication quality gate shared by programmes, categories, SEO pages and articles. */
function requirePublishable(data: any, existing: any, kind: string) {
  const merged = { ...(existing?.toObject?.() ?? {}), ...data };
  if (!['published', 'scheduled'].includes(merged.status)) return;
  const missing: string[] = [];
  if (!merged.seo?.title) missing.push('SEO title');
  if (!merged.seo?.description) missing.push('meta description');
  if (kind === 'programme') {
    if (merged.verification === 'proposed') missing.push('verification (proposed programmes cannot be published)');
    if (!merged.summary) missing.push('summary');
    if (!merged.modules?.length && !merged.learn?.length) missing.push('modules or learning outcomes');
  }
  if (kind === 'seoPage') {
    if (merged.location && !VERIFIED_LOCATIONS.includes(merged.location)) missing.push(`a verified presence in "${merged.location}" (location pages need a real centre or service)`);
    const words = (merged.sections ?? []).flatMap((x: any) => x.body ?? []).join(' ').split(/\s+/).filter(Boolean).length;
    if (words < 250) missing.push(`unique content (${words} words; at least 250 required)`);
  }
  if (kind === 'article' && !(merged.body ?? []).length) missing.push('article body');
  if (missing.length) throw new HttpError(422, `Cannot publish yet. Missing: ${missing.join('; ')}`, 'not_publishable', { missing });
}

adminRouter.use(
  '/categories',
  crudRouter({ model: TrainingCategory, resource: 'categories', entity: 'category', schema: s.categoryBody, searchFields: ['name', 'slug'], publishable: true, softDelete: true, revisions: true, defaultSort: { order: 1 }, beforeSave: (d, e) => requirePublishable(d, e, 'category'), revalidate: (d) => ({ paths: ['/training', `/training/${d.slug}`], tags: ['catalogue'] }) }),
);
adminRouter.use(
  '/programmes',
  crudRouter({
    model: TrainingProgram,
    resource: 'programmes',
    entity: 'programme',
    schema: s.programmeBody,
    searchFields: ['title', 'code', 'slug', 'keywords'],
    sortable: ['title', 'updatedAt', 'categorySlug', 'status'],
    publishable: true,
    softDelete: true,
    revisions: true,
    filters: (req) => (typeof req.query.category === 'string' && req.query.category ? { categorySlug: req.query.category } : {}),
    beforeSave: async (d, e) => {
      rupeesToPaise(d);
      requirePublishable(d, e, 'programme');
      // Changing a slug keeps the old one for 301 redirects.
      if (e && d.slug && d.slug !== e.slug) d.previousSlugs = [...new Set([...(e.previousSlugs ?? []), e.slug])];
    },
    revalidate: (d) => ({ paths: ['/training', `/training/${d.categorySlug}`, `/training/${d.categorySlug}/${d.slug}`], tags: ['catalogue'] }),
  }),
);
adminRouter.use(
  '/batches',
  crudRouter({
    model: Batch,
    resource: 'batches',
    entity: 'batch',
    schema: s.batchBody,
    searchFields: ['code', 'title'],
    sortable: ['startDate', 'code', 'updatedAt'],
    defaultSort: { startDate: -1 },
    publishable: true,
    softDelete: true,
    beforeSave: (d) => {
      rupeesToPaise(d);
      if (d.venueId === '') d.venueId = undefined;
      if (d.meetingUrl === '') d.meetingUrl = null;
    },
    revalidate: () => ({ paths: ['/upcoming-batches'], tags: ['batches'] }),
  }),
);
adminRouter.use(
  '/articles',
  crudRouter({ model: Article, resource: 'articles', entity: 'article', schema: s.articleBody, searchFields: ['title', 'slug'], publishable: true, softDelete: true, revisions: true, beforeSave: (d, e) => requirePublishable(d, e, 'article'), revalidate: (d) => ({ paths: ['/blog', `/blog/${d.slug}`], tags: ['articles'] }) }),
);
adminRouter.use(
  '/seo-pages',
  crudRouter({ model: SeoPage, resource: 'seoPages', entity: 'seoPage', schema: s.seoPageBody, searchFields: ['path', 'seo.primaryKeyword', 'seo.title'], publishable: true, softDelete: true, revisions: true, beforeSave: (d, e) => requirePublishable(d, e, 'seoPage'), revalidate: (d) => ({ paths: [d.path, '/sitemap.xml'], tags: ['seo-pages'] }) }),
);
adminRouter.use('/keywords', crudRouter({ model: KeywordMapping, resource: 'keywords', entity: 'keyword', schema: s.keywordBody, searchFields: ['keyword', 'targetPath', 'category'], sortable: ['keyword', 'priority', 'currentRank', 'volume'], defaultSort: { keyword: 1 } }));
adminRouter.use('/redirects', crudRouter({ model: Redirect, resource: 'redirects', entity: 'redirect', schema: s.redirectBody, searchFields: ['from', 'to'], defaultSort: { from: 1 }, revalidate: () => ({ paths: [], tags: ['redirects'] }) }));
adminRouter.use('/faqs', crudRouter({ model: Faq, resource: 'faqs', entity: 'faq', schema: s.faqBody, searchFields: ['q', 'scope'], publishable: true, softDelete: true, defaultSort: { scope: 1, order: 1 } }));
adminRouter.use('/testimonials', crudRouter({ model: Testimonial, resource: 'testimonials', entity: 'testimonial', schema: s.testimonialBody, searchFields: ['name', 'programme'], publishable: true, softDelete: true, defaultSort: { order: 1 }, beforeSave: (d, e) => {
  const merged = { ...(e?.toObject?.() ?? {}), ...d };
  if (merged.status === 'published' && merged.consent === 'pending') throw new HttpError(422, 'Record student consent before publishing a testimonial', 'not_publishable');
} }));
adminRouter.use('/awards', crudRouter({ model: Award, resource: 'awards', entity: 'award', schema: s.awardBody, searchFields: ['title', 'issuer'], publishable: true, softDelete: true, beforeSave: (d, e) => {
  const merged = { ...(e?.toObject?.() ?? {}), ...d };
  if (merged.status === 'published' && !merged.verified) throw new HttpError(422, 'Only verified awards and certifications can be published', 'not_publishable');
} }));
adminRouter.use('/announcements', crudRouter({ model: Announcement, resource: 'announcements', entity: 'announcement', schema: s.announcementBody, publishable: true, softDelete: true }));
adminRouter.use('/pages', crudRouter({ model: StaticPage, resource: 'pages', entity: 'page', schema: s.staticPageBody, searchFields: ['title', 'slug'], publishable: true, softDelete: true, revisions: true, revalidate: (d) => ({ paths: [`/${d.slug}`] }) }));
adminRouter.use('/venues', crudRouter({ model: Venue, resource: 'venues', entity: 'venue', schema: s.venueBody, searchFields: ['name', 'city'] }));
adminRouter.use('/trainers', crudRouter({ model: Trainer, resource: 'trainers', entity: 'trainer', schema: s.trainerBody, searchFields: ['name'], publishable: true, softDelete: true }));
adminRouter.use('/coupons', crudRouter({ model: Coupon, resource: 'coupons', entity: 'coupon', schema: s.couponBody, searchFields: ['code'] }));
adminRouter.use('/navigation', crudRouter({ model: NavigationMenu, resource: 'navigation', entity: 'navigation', schema: s.navigationBody }));
adminRouter.use(
  '/organizations',
  crudRouter({
    model: Organization,
    resource: 'organizations',
    entity: 'organization',
    schema: s.organizationBody,
    searchFields: ['name', 'slug'],
    sortable: ['name', 'displayPriority', 'updatedAt'],
    defaultSort: { displayPriority: -1, name: 1 },
    softDelete: true,
    filters: (req) => ({
      ...(typeof req.query.relationship === 'string' && req.query.relationship ? { relationships: req.query.relationship } : {}),
      ...(typeof req.query.approval === 'string' && req.query.approval ? { approval: req.query.approval } : {}),
      ...(req.query.synthetic === '1' ? { synthetic: true } : { synthetic: { $ne: true } }),
    }),
    beforeSave: (d, e) => {
      const merged = { ...(e?.toObject?.() ?? {}), ...d };
      if (merged.verifiedHiringPartner && !merged.evidence) throw new HttpError(422, 'Record evidence before marking an organisation as a verified hiring partner', 'evidence_required');
      if (merged.relationships?.includes('verified_hiring_partner') && !merged.verifiedHiringPartner) d.verifiedHiringPartner = true;
    },
    revalidate: () => ({ paths: ['/', '/industry-connections'], tags: ['organizations'] }),
  }),
);

adminRouter.use('/media', mediaAdminRouter);
adminRouter.use('/seo', seoAdminRouter);
adminRouter.use('/finance', financeRouter);
adminRouter.use('/users', usersRouter);
adminRouter.use('/system', systemRouter);
