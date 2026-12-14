import { Schema } from 'mongoose';
import { CALLBACK_TIMES, ENQUIRY_TYPES, LEAD_PRIORITIES, LEAD_STATUSES } from '@hrri/shared';
import { cleanJson, model, opts } from './_helpers';

const attributionSchema = new Schema(
  {
    landingPage: String,
    pageTitle: String,
    ctaLocation: String,
    programmeId: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String,
    utmTerm: String,
    utmContent: String,
    referrer: String,
  },
  { _id: false },
);

/** One lead per person (deduplicated by mobile/email). Each form submission is an Enquiry. */
const LeadSchema = new Schema(
  {
    fullName: { type: String, required: true },
    mobile: { type: String, required: true, index: true },
    email: { type: String, required: true, index: true, lowercase: true },
    programme: String,
    programmeSlug: { type: String, index: true },
    mode: String,
    callbackTime: { type: String, enum: CALLBACK_TIMES },
    status: { type: String, enum: LEAD_STATUSES, default: 'new', index: true },
    priority: { type: String, enum: LEAD_PRIORITIES, default: 'normal' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    nextFollowUpAt: { type: Date, default: null, index: true },
    lostReason: String,
    source: { type: String, default: 'website', index: true },
    firstAttribution: attributionSchema,
    lastAttribution: attributionSchema,
    enquiryCount: { type: Number, default: 1 },
    lastEnquiryAt: { type: Date, default: Date.now },
    convertedAt: Date,
    studentId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    consentAt: Date,
    deletedAt: { type: Date, default: null },
  },
  opts,
);
LeadSchema.index({ status: 1, createdAt: -1 });
LeadSchema.index({ assignedTo: 1, status: 1, nextFollowUpAt: 1 });
LeadSchema.index({ fullName: 'text', email: 'text', mobile: 'text' });
cleanJson(LeadSchema);
export const Lead = model('Lead', LeadSchema, 'leads');

const EnquirySchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    type: { type: String, enum: ENQUIRY_TYPES, required: true, index: true },
    fullName: String,
    mobile: String,
    email: String,
    programme: String,
    mode: String,
    callbackTime: String,
    message: String,
    attribution: attributionSchema,
    idempotencyKey: { type: String, sparse: true, unique: true },
    ipHash: String,
    spamScore: { type: Number, default: 0 },
  },
  opts,
);
EnquirySchema.index({ createdAt: -1 });
cleanJson(EnquirySchema);
/** Combines contactRequests, counsellingBookings and brochure/fee requests (distinguished by `type`). */
export const Enquiry = model('Enquiry', EnquirySchema, 'enquiries');

const ActivitySchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true },
    kind: { type: String, enum: ['note', 'call', 'email', 'whatsapp', 'meeting', 'status', 'assignment', 'enquiry', 'system'], required: true },
    note: String,
    outcome: String,
    statusFrom: String,
    statusTo: String,
    by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
ActivitySchema.index({ leadId: 1, createdAt: -1 });
cleanJson(ActivitySchema);
export const LeadActivity = model('LeadActivity', ActivitySchema, 'leadActivities');

const FollowUpSchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    dueAt: { type: Date, required: true },
    note: String,
    doneAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  opts,
);
FollowUpSchema.index({ assignedTo: 1, doneAt: 1, dueAt: 1 });
cleanJson(FollowUpSchema);
export const FollowUp = model('FollowUp', FollowUpSchema, 'followUps');
