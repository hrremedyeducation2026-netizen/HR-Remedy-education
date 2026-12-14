import { Schema } from 'mongoose';
import { EMAIL_TEMPLATES, NOTIFICATION_STATUSES } from '@hrri/shared';
import { cleanJson, model, opts } from './_helpers';

const AuditSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorEmail: String,
    action: { type: String, required: true, index: true },
    entity: { type: String, index: true },
    entityId: String,
    summary: String,
    changes: Schema.Types.Mixed,
    ip: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
AuditSchema.index({ createdAt: -1 });
/** Retention: 2 years. */
AuditSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 730, name: 'audit_retention' });
cleanJson(AuditSchema);
export const AuditLog = model('AuditLog', AuditSchema, 'auditLogs');

/** Durable job queue (the worker leases jobs with findOneAndUpdate). */
const JobSchema = new Schema(
  {
    type: { type: String, required: true, index: true },
    payload: Schema.Types.Mixed,
    status: { type: String, enum: ['queued', 'running', 'done', 'failed'], default: 'queued' },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 6 },
    runAt: { type: Date, default: Date.now },
    lockedUntil: { type: Date, default: null },
    lastError: String,
    dedupeKey: { type: String, sparse: true, unique: true },
    finishedAt: Date,
  },
  opts,
);
JobSchema.index({ status: 1, runAt: 1 });
JobSchema.index({ finishedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30, partialFilterExpression: { status: 'done' } });
cleanJson(JobSchema);
export const Job = model('Job', JobSchema, 'notificationJobs');

/** Delivery record for each email (emailNotifications). */
const NotificationSchema = new Schema(
  {
    template: { type: String, enum: EMAIL_TEMPLATES, required: true },
    to: { type: String, required: true },
    audience: { type: String, enum: ['staff', 'student'], required: true },
    subject: String,
    params: Schema.Types.Mixed,
    status: { type: String, enum: NOTIFICATION_STATUSES, default: 'queued', index: true },
    provider: String,
    attempts: { type: Number, default: 0 },
    lastError: String,
    sentAt: Date,
    relatedType: String,
    relatedId: { type: String, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job' },
  },
  opts,
);
NotificationSchema.index({ createdAt: -1 });
cleanJson(NotificationSchema);
export const EmailNotification = model('EmailNotification', NotificationSchema, 'emailNotifications');

const UserNotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: String,
    body: String,
    href: String,
    readAt: { type: Date, default: null },
  },
  opts,
);
UserNotificationSchema.index({ userId: 1, createdAt: -1 });
UserNotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });
cleanJson(UserNotificationSchema);
export const UserNotification = model('UserNotification', UserNotificationSchema, 'userNotifications');

const ImportJobSchema = new Schema(
  {
    kind: { type: String, required: true },
    status: { type: String, enum: ['running', 'completed', 'completed_with_errors', 'failed'], default: 'running' },
    total: { type: Number, default: 0 },
    succeeded: { type: Number, default: 0 },
    failed: { type: Number, default: 0 },
    /** Capped at 500 entries. */
    errors: { type: [{ row: Number, ref: String, message: String, _id: false }], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { ...opts, suppressReservedKeysWarning: true },
);
cleanJson(ImportJobSchema);
export const ImportJob = model('ImportJob', ImportJobSchema, 'importJobs');

const SettingSchema = new Schema({ key: { type: String, unique: true, required: true }, value: Schema.Types.Mixed, updatedBy: { type: Schema.Types.ObjectId, ref: 'User' } }, opts);
cleanJson(SettingSchema);
export const SiteSetting = model('SiteSetting', SettingSchema, 'siteSettings');

const SupportSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true },
    status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open', index: true },
    /** Bounded at 100 messages per ticket. */
    messages: {
      type: [{ by: { type: Schema.Types.ObjectId, ref: 'User' }, staff: Boolean, body: String, at: { type: Date, default: Date.now }, _id: false }],
      validate: [(v: unknown[]) => v.length <= 100, 'Ticket has too many messages'],
    },
  },
  opts,
);
cleanJson(SupportSchema);
export const SupportTicket = model('SupportTicket', SupportSchema, 'supportRequests');
