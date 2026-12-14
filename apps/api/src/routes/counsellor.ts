import { Router } from 'express';
import { z } from 'zod';
import { CLOSED_LEAD_STATUSES, followUpSchema, LEAD_STATUSES, leadActivitySchema, leadUpdateSchema, type LeadStatus } from '@hrri/shared';
import { audit, changeLeadStatus, Enquiry, FollowUp, Lead, LeadActivity, User, toCsv, Types } from '@hrri/core';
import { asyncHandler, HttpError, parse } from '../middleware/error';
import { isAdmin, requirePermission, userId } from '../middleware/auth';
import { privateNoStore } from '../middleware/security';
import { paginate } from '../utils/paginate';

export const counsellorRouter = Router();
counsellorRouter.use(privateNoStore, requirePermission('leads:read'));

/** Counsellors see their own leads plus unassigned ones; admins see all. */
const scope = (req: any) => (isAdmin(req) ? {} : { $or: [{ assignedTo: req.user._id }, { assignedTo: null }] });

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

counsellorRouter.get(
  '/today',
  asyncHandler(async (req, res) => {
    const me = req.user!._id;
    const sod = startOfDay();
    const eod = new Date(sod.getTime() + 86400_000);
    const mine = isAdmin(req) ? {} : { assignedTo: me };
    const open = { status: { $nin: CLOSED_LEAD_STATUSES }, deletedAt: null };
    const [newLeads, followUpsToday, overdue, counselling, interestedNoPayment, enrolledThisMonth, statusCounts, recentEnquiries] = await Promise.all([
      Lead.find({ ...mine, ...open, status: { $in: ['new', 'assigned'] } }).sort({ createdAt: -1 }).limit(20).lean(),
      FollowUp.find({ ...(isAdmin(req) ? {} : { assignedTo: me }), doneAt: null, dueAt: { $gte: sod, $lt: eod } }).sort({ dueAt: 1 }).populate('leadId', 'fullName mobile programme status').lean(),
      FollowUp.find({ ...(isAdmin(req) ? {} : { assignedTo: me }), doneAt: null, dueAt: { $lt: sod } }).sort({ dueAt: 1 }).limit(50).populate('leadId', 'fullName mobile programme status').lean(),
      Lead.find({ ...mine, status: 'counselling_scheduled', deletedAt: null }).sort({ nextFollowUpAt: 1 }).limit(20).lean(),
      Lead.find({ ...mine, status: { $in: ['interested', 'awaiting_payment'] }, deletedAt: null }).sort({ updatedAt: -1 }).limit(20).lean(),
      Lead.countDocuments({ ...mine, status: 'enrolled', convertedAt: { $gte: new Date(sod.getFullYear(), sod.getMonth(), 1) } }),
      Lead.aggregate([{ $match: { ...mine, deletedAt: null } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
      Enquiry.find(isAdmin(req) ? {} : { leadId: { $in: await Lead.find(mine).distinct('_id') } }).sort({ createdAt: -1 }).limit(10).select('type programme fullName createdAt attribution.landingPage leadId').lean(),
    ]);
    res.json({ newLeads, followUpsToday, overdue, counselling, interestedNoPayment, enrolledThisMonth, statusCounts: Object.fromEntries(statusCounts.map((s: any) => [s._id, s.n])), recentEnquiries });
  }),
);

const leadFilter = (req: any) => {
  const q = req.query;
  const f: Record<string, unknown> = { deletedAt: null, ...scope(req) };
  if (typeof q.status === 'string' && (LEAD_STATUSES as readonly string[]).includes(q.status)) f.status = q.status;
  if (typeof q.programme === 'string' && q.programme) f.programmeSlug = q.programme;
  if (typeof q.source === 'string' && q.source) f.source = q.source;
  if (q.assigned === 'me') f.assignedTo = req.user._id;
  if (q.assigned === 'none') f.assignedTo = null;
  if (typeof q.from === 'string' || typeof q.to === 'string') f.createdAt = { ...(q.from ? { $gte: new Date(q.from) } : {}), ...(q.to ? { $lte: new Date(q.to) } : {}) };
  return f;
};

counsellorRouter.get(
  '/leads',
  asyncHandler(async (req, res) => {
    res.json(await paginate(Lead, leadFilter(req), req.query, { searchFields: ['fullName', 'email', 'mobile', 'programme'], sortable: ['createdAt', 'updatedAt', 'nextFollowUpAt', 'status', 'fullName'], populate: { path: 'assignedTo', select: 'fullName' } }));
  }),
);

counsellorRouter.get(
  '/leads/export.csv',
  requirePermission('leads:write'),
  asyncHandler(async (req, res) => {
    const leads = await Lead.find(leadFilter(req)).sort({ createdAt: -1 }).limit(10000).populate('assignedTo', 'fullName').lean();
    await audit({ actorId: userId(req), action: 'leads.export', summary: `${leads.length} leads exported` });
    res.type('text/csv').set('Content-Disposition', 'attachment; filename="leads.csv"');
    res.send(toCsv(leads as any[], ['createdAt', 'fullName', 'mobile', 'email', 'programme', 'status', 'priority', 'assignedTo.fullName', 'source', 'nextFollowUpAt', 'enquiryCount', 'firstAttribution.landingPage', 'firstAttribution.utmSource', 'firstAttribution.utmCampaign']));
  }),
);

async function loadLead(req: any) {
  const lead = await Lead.findOne({ _id: req.params.id, deletedAt: null, ...scope(req) });
  if (!lead) throw new HttpError(404, 'Lead not found', 'not_found');
  return lead;
}

counsellorRouter.get(
  '/leads/:id',
  asyncHandler(async (req, res) => {
    const lead = await loadLead(req);
    const [activities, enquiries, followUps, counsellors] = await Promise.all([
      LeadActivity.find({ leadId: lead._id }).sort({ createdAt: -1 }).limit(200).populate('by', 'fullName').lean(),
      Enquiry.find({ leadId: lead._id }).sort({ createdAt: -1 }).limit(50).lean(),
      FollowUp.find({ leadId: lead._id }).sort({ dueAt: -1 }).limit(50).lean(),
      User.find({ roles: 'counsellor', active: true }).select('fullName').lean(),
    ]);
    // Possible duplicates: same mobile or email on another lead.
    const duplicates = await Lead.find({ _id: { $ne: lead._id }, deletedAt: null, $or: [{ mobile: lead.mobile }, { email: lead.email }] }).select('fullName status createdAt').limit(5).lean();
    res.json({ lead: await lead.populate('assignedTo', 'fullName'), activities, enquiries, followUps, counsellors, duplicates });
  }),
);

counsellorRouter.patch(
  '/leads/:id',
  requirePermission('leads:write'),
  asyncHandler(async (req, res) => {
    const lead = await loadLead(req);
    const input = parse(leadUpdateSchema, req.body);
    if (input.status && input.status !== lead.status) await changeLeadStatus(String(lead._id), input.status as LeadStatus, userId(req), undefined, input.lostReason);
    const set: Record<string, unknown> = {};
    if (input.priority) set.priority = input.priority;
    if (input.nextFollowUpAt !== undefined) set.nextFollowUpAt = input.nextFollowUpAt;
    if (input.assignedTo !== undefined) {
      if (input.assignedTo && !Types.ObjectId.isValid(input.assignedTo)) throw new HttpError(400, 'Invalid counsellor', 'bad_request');
      set.assignedTo = input.assignedTo || null;
      if (String(lead.assignedTo ?? '') !== String(input.assignedTo ?? '')) {
        const to = input.assignedTo ? await User.findById(input.assignedTo).select('fullName') : null;
        await LeadActivity.create({ leadId: lead._id, kind: 'assignment', note: to ? `Assigned to ${to.fullName}` : 'Unassigned', by: userId(req) });
        if (lead.status === 'new' && to) set.status = 'assigned';
      }
    }
    if (Object.keys(set).length) await Lead.updateOne({ _id: lead._id }, { $set: set });
    res.json({ lead: await Lead.findById(lead._id).populate('assignedTo', 'fullName') });
  }),
);

counsellorRouter.post(
  '/leads/:id/activities',
  requirePermission('leads:write'),
  asyncHandler(async (req, res) => {
    const lead = await loadLead(req);
    const input = parse(leadActivitySchema, req.body);
    const a = await LeadActivity.create({ leadId: lead._id, ...input, by: userId(req) });
    if (input.kind === 'call' && lead.status === 'assigned') await changeLeadStatus(String(lead._id), 'contacted', userId(req), 'First call logged');
    await Lead.updateOne({ _id: lead._id }, { $set: { updatedAt: new Date() } });
    res.status(201).json({ activity: a });
  }),
);

counsellorRouter.post(
  '/leads/:id/follow-ups',
  requirePermission('leads:write'),
  asyncHandler(async (req, res) => {
    const lead = await loadLead(req);
    const input = parse(followUpSchema, req.body);
    const f = await FollowUp.create({ leadId: lead._id, assignedTo: lead.assignedTo ?? req.user!._id, dueAt: input.dueAt, note: input.note, createdBy: userId(req) });
    const next = await FollowUp.findOne({ leadId: lead._id, doneAt: null }).sort({ dueAt: 1 });
    await Lead.updateOne({ _id: lead._id }, { nextFollowUpAt: next?.dueAt ?? null, ...(lead.status === 'contacted' || lead.status === 'assigned' ? { status: 'follow_up' } : {}) });
    await LeadActivity.create({ leadId: lead._id, kind: 'system', note: `Follow-up scheduled for ${input.dueAt.toISOString()}`, by: userId(req) });
    res.status(201).json({ followUp: f });
  }),
);

counsellorRouter.post(
  '/follow-ups/:id/done',
  requirePermission('leads:write'),
  asyncHandler(async (req, res) => {
    const f = await FollowUp.findOne({ _id: req.params.id, ...(isAdmin(req) ? {} : { assignedTo: req.user!._id }) });
    if (!f) throw new HttpError(404, 'Follow-up not found', 'not_found');
    const { note } = z.object({ note: z.string().trim().max(500).optional() }).parse(req.body ?? {});
    f.doneAt = new Date();
    await f.save();
    const next = await FollowUp.findOne({ leadId: f.leadId, doneAt: null }).sort({ dueAt: 1 });
    await Lead.updateOne({ _id: f.leadId }, { nextFollowUpAt: next?.dueAt ?? null });
    await LeadActivity.create({ leadId: f.leadId, kind: 'system', note: `Follow-up completed${note ? `: ${note}` : ''}`, by: userId(req) });
    res.json({ ok: true });
  }),
);
