import { CLOSED_LEAD_STATUSES, type Enquiry as EnquiryInput, type LeadStatus } from '@hrri/shared';
import { Enquiry, FollowUp, Lead, LeadActivity, User } from '../models';
import { queueEmail, staffRecipients } from './email';
import { sha256 } from './crypto';

export interface EnquiryResult {
  leadId: string | null;
  enquiryId: string | null;
  duplicate: boolean;
  accepted: boolean;
}

/** Heuristic spam score. ≥ 3 is not stored. Kept simple and explainable. */
export function spamScore(input: EnquiryInput): number {
  let s = 0;
  if (input.website) s += 5;
  if (input.elapsedMs !== undefined && input.elapsedMs < 2500) s += 3;
  const msg = input.message ?? '';
  if ((msg.match(/https?:\/\//g) ?? []).length >= 2) s += 2;
  if (/\b(viagra|casino|crypto|seo services|backlinks)\b/i.test(msg)) s += 2;
  return s;
}

/** Least-loaded active counsellor gets the new lead. */
export async function pickCounsellor(): Promise<string | null> {
  const counsellors = await User.find({ roles: 'counsellor', active: true, deletedAt: null }).select('_id').lean();
  if (!counsellors.length) return null;
  const loads = await Lead.aggregate<{ _id: unknown; n: number }>([
    { $match: { assignedTo: { $in: counsellors.map((c) => c._id) }, status: { $nin: CLOSED_LEAD_STATUSES }, deletedAt: null } },
    { $group: { _id: '$assignedTo', n: { $sum: 1 } } },
  ]);
  const byId = new Map(loads.map((l) => [String(l._id), l.n]));
  counsellors.sort((a, b) => (byId.get(String(a._id)) ?? 0) - (byId.get(String(b._id)) ?? 0));
  return String(counsellors[0]._id);
}

const TEMPLATE_BY_TYPE = { counselling: 'counselling_request', callback: 'counselling_request', brochure: 'brochure_request', syllabus: 'brochure_request', fee: 'new_enquiry', enquiry: 'new_enquiry', contact: 'new_enquiry' } as const;

export async function createEnquiry(input: EnquiryInput, ctx: { ip?: string } = {}): Promise<EnquiryResult> {
  if (spamScore(input) >= 3) return { leadId: null, enquiryId: null, duplicate: false, accepted: false };

  if (input.idempotencyKey) {
    const prior = await Enquiry.findOne({ idempotencyKey: input.idempotencyKey });
    if (prior) return { leadId: String(prior.leadId), enquiryId: String(prior._id), duplicate: true, accepted: true };
  }

  const programmeSlug = input.attribution.programmeId || undefined;
  let lead = await Lead.findOne({ $or: [{ mobile: input.mobile }, { email: input.email }], deletedAt: null }).sort({ updatedAt: -1 });

  // Duplicate submission (double click, refresh) within 2 minutes for the same type/programme.
  if (lead) {
    const recent = await Enquiry.findOne({ leadId: lead._id, type: input.type, programme: input.programme || undefined, createdAt: { $gte: new Date(Date.now() - 2 * 60_000) } });
    if (recent) return { leadId: String(lead._id), enquiryId: String(recent._id), duplicate: true, accepted: true };
  }

  const isNew = !lead;
  if (!lead) {
    lead = await Lead.create({
      fullName: input.fullName,
      mobile: input.mobile,
      email: input.email,
      programme: input.programme || undefined,
      programmeSlug,
      mode: input.mode,
      callbackTime: input.callbackTime,
      status: 'new',
      priority: input.type === 'counselling' || input.type === 'fee' ? 'high' : 'normal',
      source: input.attribution.utmSource ? `utm:${input.attribution.utmSource}` : 'website',
      firstAttribution: input.attribution,
      lastAttribution: input.attribution,
      consentAt: new Date(),
      assignedTo: await pickCounsellor(),
    });
    if (lead.assignedTo) await Lead.updateOne({ _id: lead._id }, { status: 'assigned' });
  } else {
    const reopen = (['lost', 'not_interested'] as LeadStatus[]).includes(lead.status as LeadStatus);
    await Lead.updateOne(
      { _id: lead._id },
      {
        $inc: { enquiryCount: 1 },
        $set: {
          lastEnquiryAt: new Date(),
          lastAttribution: input.attribution,
          ...(input.programme ? { programme: input.programme, programmeSlug } : {}),
          ...(reopen ? { status: lead.assignedTo ? 'assigned' : 'new', lostReason: null } : {}),
        },
      },
    );
  }

  const enquiry = await Enquiry.create({
    leadId: lead._id,
    type: input.type,
    fullName: input.fullName,
    mobile: input.mobile,
    email: input.email,
    programme: input.programme || undefined,
    mode: input.mode,
    callbackTime: input.callbackTime,
    message: input.message || undefined,
    attribution: input.attribution,
    idempotencyKey: input.idempotencyKey,
    ipHash: ctx.ip ? sha256(ctx.ip).slice(0, 16) : undefined,
    spamScore: spamScore(input),
  });
  await LeadActivity.create({ leadId: lead._id, kind: 'enquiry', note: `${isNew ? 'New' : 'Repeat'} ${input.type} enquiry${input.programme ? ` for ${input.programme}` : ''} from ${input.attribution.landingPage ?? 'website'}` });

  const params = { ...input, ...input.attribution, leadId: String(lead._id), firstName: input.fullName.split(' ')[0] };
  delete (params as Record<string, unknown>).attribution;
  for (const to of staffRecipients())
    await queueEmail({ template: TEMPLATE_BY_TYPE[input.type], to, audience: 'staff', params, relatedType: 'enquiry', relatedId: String(enquiry._id) });
  await queueEmail({ template: 'student_acknowledgement', to: input.email, audience: 'student', params: { firstName: params.firstName, programme: input.programme, callbackTime: input.callbackTime }, relatedType: 'enquiry', relatedId: String(enquiry._id) });

  return { leadId: String(lead._id), enquiryId: String(enquiry._id), duplicate: !isNew, accepted: true };
}

export async function changeLeadStatus(leadId: string, to: LeadStatus, by: string, note?: string, lostReason?: string) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw new Error('Lead not found');
  const from = lead.status;
  if (from === to) return lead;
  if ((to === 'lost' || to === 'not_interested') && !lostReason && !note) throw new Error('Please record a reason');
  lead.status = to;
  if (to === 'lost' || to === 'not_interested') lead.lostReason = lostReason ?? note;
  if (to === 'enrolled') lead.convertedAt = new Date();
  await lead.save();
  await LeadActivity.create({ leadId, kind: 'status', statusFrom: from, statusTo: to, note, by });
  if (CLOSED_LEAD_STATUSES.includes(to)) await FollowUp.updateMany({ leadId, doneAt: null }, { doneAt: new Date() });
  return lead;
}
