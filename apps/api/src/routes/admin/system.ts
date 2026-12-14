import { Router } from 'express';
import { z } from 'zod';
import { CLOSED_LEAD_STATUSES } from '@hrri/shared';
import {
  Article,
  audit,
  AuditLog,
  Batch,
  EmailNotification,
  Enquiry,
  Enrollment,
  ImportJob,
  Job,
  Lead,
  Order,
  retryNotification,
  SeoPage,
  SiteSetting,
  SupportTicket,
  TrainingProgram,
  User,
} from '@hrri/core';
import { asyncHandler, HttpError } from '../../middleware/error';
import { requirePermission, userId } from '../../middleware/auth';
import { paginate } from '../../utils/paginate';

export const systemRouter = Router();

/** Admin dashboard: everything visible at a glance. */
systemRouter.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const d30 = new Date(Date.now() - 30 * 86400_000);
    const [leads30, openLeads, enrolled30, upcomingBatches, programmes, drafts, pendingReview, failedEmails, queuedJobs, failedJobs, revenue30, openTickets, leadsBySource, leadsByLanding, leadsByProgramme, leadsByDay] = await Promise.all([
      Lead.countDocuments({ createdAt: { $gte: d30 }, deletedAt: null }),
      Lead.countDocuments({ status: { $nin: CLOSED_LEAD_STATUSES }, deletedAt: null }),
      Enrollment.countDocuments({ status: { $in: ['active', 'completed'] }, createdAt: { $gte: d30 } }),
      Batch.countDocuments({ status: 'published', startDate: { $gte: new Date() }, deletedAt: null }),
      TrainingProgram.countDocuments({ status: 'published', deletedAt: null }),
      TrainingProgram.countDocuments({ status: 'draft', deletedAt: null }),
      Promise.all([TrainingProgram, Article, SeoPage].map((M: any) => M.countDocuments({ status: 'review', deletedAt: null }))).then((a) => a.reduce((x, y) => x + y, 0)),
      EmailNotification.countDocuments({ status: 'failed' }),
      Job.countDocuments({ status: 'queued' }),
      Job.countDocuments({ status: 'failed' }),
      Order.aggregate([{ $match: { status: { $in: ['paid', 'partially_refunded'] }, paidAt: { $gte: d30 } } }, { $group: { _id: null, paise: { $sum: '$totalPaise' } } }]),
      SupportTicket.countDocuments({ status: 'open' }),
      Enquiry.aggregate([{ $match: { createdAt: { $gte: d30 } } }, { $group: { _id: { $ifNull: ['$attribution.utmSource', 'direct/organic'] }, n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 10 }]),
      Enquiry.aggregate([{ $match: { createdAt: { $gte: d30 } } }, { $group: { _id: '$attribution.landingPage', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 10 }]),
      Enquiry.aggregate([{ $match: { createdAt: { $gte: d30 } } }, { $group: { _id: '$programme', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 10 }]),
      Enquiry.aggregate([{ $match: { createdAt: { $gte: d30 } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, n: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    ]);
    res.json({ leads30, openLeads, enrolled30, upcomingBatches, programmes, drafts, pendingReview, failedEmails, queuedJobs, failedJobs, revenue30Paise: revenue30[0]?.paise ?? 0, openTickets, leadsBySource, leadsByLanding, leadsByProgramme, leadsByDay });
  }),
);

/** Lead funnel and counsellor performance. */
systemRouter.get(
  '/reports/funnel',
  requirePermission('reports:read', 'leads:read'),
  asyncHandler(async (req, res) => {
    const from = req.query.from ? new Date(String(req.query.from)) : new Date(Date.now() - 90 * 86400_000);
    const [byStatus, byCounsellor] = await Promise.all([
      Lead.aggregate([{ $match: { createdAt: { $gte: from }, deletedAt: null } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
      Lead.aggregate([
        { $match: { createdAt: { $gte: from }, deletedAt: null, assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', total: { $sum: 1 }, enrolled: { $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] } } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
        { $project: { total: 1, enrolled: 1, name: { $arrayElemAt: ['$u.fullName', 0] } } },
      ]),
    ]);
    res.json({ from, byStatus, byCounsellor });
  }),
);

systemRouter.get(
  '/notifications',
  requirePermission('notifications:read', 'leads:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status) f.status = req.query.status;
    res.json(await paginate(EmailNotification, f, req.query, { searchFields: ['to', 'subject', 'template'], select: '-params' }));
  }),
);

systemRouter.post(
  '/notifications/:id/retry',
  requirePermission('notifications:write', 'leads:write'),
  asyncHandler(async (req, res) => {
    await retryNotification(String(req.params.id));
    await audit({ actorId: userId(req), action: 'notification.retry', entity: 'notification', entityId: String(req.params.id) });
    res.json({ ok: true });
  }),
);

systemRouter.get(
  '/jobs',
  requirePermission('system:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status) f.status = req.query.status;
    res.json(await paginate(Job, f, req.query, { select: '-payload', defaultSort: { updatedAt: -1 } }));
  }),
);

systemRouter.get(
  '/audit-logs',
  requirePermission('audit:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.action === 'string' && req.query.action) f.action = new RegExp(`^${req.query.action.replace(/[^\w.]/g, '')}`);
    if (typeof req.query.entity === 'string' && req.query.entity) f.entity = req.query.entity;
    res.json(await paginate(AuditLog, f, req.query, { populate: { path: 'actorId', select: 'fullName email' } }));
  }),
);

systemRouter.get(
  '/import-jobs',
  requirePermission('media:read', 'keywords:read'),
  asyncHandler(async (req, res) => {
    res.json(await paginate(ImportJob, {}, req.query, {}));
  }),
);

const SETTINGS_KEYS = ['contact', 'gstRate', 'homepage', 'analytics', 'announcementBar', 'socialLinks', 'leadRouting'] as const;
systemRouter.get(
  '/settings',
  requirePermission('settings:read'),
  asyncHandler(async (_req, res) => {
    res.json({ items: await SiteSetting.find({ key: { $in: SETTINGS_KEYS } }).lean() });
  }),
);
systemRouter.put(
  '/settings/:key',
  requirePermission('settings:write'),
  asyncHandler(async (req, res) => {
    const key = z.enum(SETTINGS_KEYS).parse(req.params.key);
    const { value } = z.object({ value: z.unknown() }).parse(req.body);
    if (key === 'gstRate' && (typeof value !== 'number' || value < 0 || value > 0.5)) throw new HttpError(422, 'GST rate must be between 0 and 0.5', 'validation_error');
    if (key === 'analytics' && JSON.stringify(value).match(/[\w.+-]+@[\w-]+\.[\w.]+/)) throw new HttpError(422, 'Analytics settings must not contain personal data', 'validation_error');
    await SiteSetting.updateOne({ key }, { $set: { value, updatedBy: userId(req) } }, { upsert: true });
    await audit({ actorId: userId(req), action: 'settings.update', entity: 'setting', entityId: key });
    res.json({ ok: true });
  }),
);

systemRouter.get(
  '/support',
  requirePermission('support:read', 'leads:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = {};
    if (typeof req.query.status === 'string' && req.query.status) f.status = req.query.status;
    res.json(await paginate(SupportTicket, f, req.query, { searchFields: ['subject'], populate: { path: 'studentId', select: 'fullName email' }, defaultSort: { updatedAt: -1 } }));
  }),
);
systemRouter.post(
  '/support/:id/reply',
  requirePermission('support:write', 'leads:write'),
  asyncHandler(async (req, res) => {
    const { body, close } = z.object({ body: z.string().trim().min(1).max(4000), close: z.boolean().default(false) }).parse(req.body);
    const t = await SupportTicket.findByIdAndUpdate(req.params.id, { $push: { messages: { by: req.user!._id, staff: true, body } }, $set: { status: close ? 'closed' : 'answered' } }, { returnDocument: 'after', runValidators: true });
    if (!t) throw new HttpError(404, 'Request not found', 'not_found');
    res.json({ ticket: t });
  }),
);

systemRouter.get(
  '/whoami',
  asyncHandler(async (req, res) => {
    res.json({ user: await User.findById(userId(req)) });
  }),
);
