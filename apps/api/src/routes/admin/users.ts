import { Router } from 'express';
import { z } from 'zod';
import { passwordSchema, ROLES, type Role } from '@hrri/shared';
import { audit, Batch, Certificate, Enrollment, hashPassword, humanCode, nextNumber, Session, TrainingProgram, User, UserNotification, queueEmail } from '@hrri/core';
import { asyncHandler, HttpError } from '../../middleware/error';
import { requirePermission, userId } from '../../middleware/auth';
import { paginate } from '../../utils/paginate';

export const usersRouter = Router();

usersRouter.get(
  '/',
  requirePermission('users:read', 'students:read'),
  asyncHandler(async (req, res) => {
    const f: Record<string, unknown> = { deletedAt: null };
    if (typeof req.query.role === 'string' && (ROLES as readonly string[]).includes(req.query.role)) f.roles = req.query.role;
    res.json(await paginate(User, f, req.query, { searchFields: ['fullName', 'email', 'mobile'], sortable: ['createdAt', 'fullName', 'lastLoginAt'] }));
  }),
);

usersRouter.get(
  '/:id',
  requirePermission('users:read', 'students:read'),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'User not found', 'not_found');
    const enrollments = await Enrollment.find({ studentId: user._id }).populate('batchId', 'code title').populate('programId', 'title').lean();
    const certificates = await Certificate.find({ studentId: user._id }).lean();
    res.json({ user, enrollments, certificates });
  }),
);

/** Create staff accounts (admin only). A temporary password is returned once and must be changed. */
usersRouter.post(
  '/',
  requirePermission('users:write'),
  asyncHandler(async (req, res) => {
    const input = z.object({ fullName: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), roles: z.array(z.enum(ROLES)).min(1), password: passwordSchema.optional() }).parse(req.body);
    if (await User.exists({ email: input.email })) throw new HttpError(409, 'A user with this email exists', 'duplicate');
    const temp = input.password ?? `Hrri-${humanCode(10)}7`;
    const user = await User.create({ fullName: input.fullName, email: input.email, roles: input.roles, passwordHash: await hashPassword(temp), emailVerifiedAt: new Date() });
    await audit({ actorId: userId(req), action: 'user.create', entity: 'user', entityId: String(user._id), summary: `${input.email} [${input.roles.join(',')}]` });
    res.status(201).json({ user, temporaryPassword: input.password ? undefined : temp });
  }),
);

usersRouter.patch(
  '/:id',
  requirePermission('users:write'),
  asyncHandler(async (req, res) => {
    const input = z.object({ roles: z.array(z.enum(ROLES)).min(1).optional(), active: z.boolean().optional(), fullName: z.string().trim().min(2).max(80).optional() }).parse(req.body);
    if (String(req.params.id) === userId(req) && (input.active === false || (input.roles && !input.roles.includes('admin')))) throw new HttpError(400, 'You cannot remove your own admin access', 'self_lockout');
    const user = await User.findByIdAndUpdate(req.params.id, { $set: input }, { returnDocument: 'after' });
    if (!user) throw new HttpError(404, 'User not found', 'not_found');
    if (input.active === false || input.roles) await Session.deleteMany({ userId: user._id }); // force re-login with new rights
    await audit({ actorId: userId(req), action: 'user.update', entity: 'user', entityId: String(user._id), summary: JSON.stringify(input) });
    res.json({ user });
  }),
);

/** Manual enrolment (offline payment or scholarship). Audit-logged; no payment record is invented. */
usersRouter.post(
  '/:id/enrollments',
  requirePermission('enrollments:write'),
  asyncHandler(async (req, res) => {
    const { batchId, note } = z.object({ batchId: z.string().max(64), note: z.string().trim().min(3).max(300) }).parse(req.body);
    const [user, batch] = await Promise.all([User.findById(req.params.id), Batch.findById(batchId)]);
    if (!user || !batch) throw new HttpError(404, 'User or batch not found', 'not_found');
    const e = await Enrollment.findOneAndUpdate(
      { studentId: user._id, batchId: batch._id },
      { $set: { status: 'active', programId: batch.programId, source: 'offline_payment' } },
      { upsert: true, returnDocument: 'after' },
    );
    await Batch.updateOne({ _id: batch._id }, { $inc: { seatsTaken: 1 } });
    const program = await TrainingProgram.findById(batch.programId).select('title');
    await UserNotification.create({ userId: user._id, title: 'Enrolment confirmed', body: `${program?.title} — ${batch.code}`, href: '/dashboard' });
    await queueEmail({ template: 'enrolment_confirmation', to: user.email, audience: 'student', params: { programme: program?.title, batch: batch.code, startDate: batch.startDate.toDateString() }, relatedType: 'enrollment', relatedId: String(e!._id) });
    await audit({ actorId: userId(req), action: 'enrollment.manual', entity: 'enrollment', entityId: String(e!._id), summary: note });
    res.status(201).json({ enrollment: e });
  }),
);

usersRouter.post(
  '/enrollments/:id/complete',
  requirePermission('enrollments:write'),
  asyncHandler(async (req, res) => {
    const e = await Enrollment.findOneAndUpdate({ _id: req.params.id, status: 'active' }, { status: 'completed', completedAt: new Date() }, { returnDocument: 'after' });
    if (!e) throw new HttpError(404, 'Active enrolment not found', 'not_found');
    await audit({ actorId: userId(req), action: 'enrollment.complete', entity: 'enrollment', entityId: String(e._id) });
    res.json({ enrollment: e });
  }),
);

/** Certificates are issued only for completed enrolments and carry a public verification code. */
usersRouter.post(
  '/enrollments/:id/certificate',
  requirePermission('certificates:write'),
  asyncHandler(async (req, res) => {
    const e = await Enrollment.findById(req.params.id);
    if (!e || e.status !== 'completed') throw new HttpError(422, 'Mark the enrolment as completed before issuing a certificate', 'not_completed');
    const existing = await Certificate.findOne({ enrollmentId: e._id });
    if (existing) return res.json({ certificate: existing });
    const [user, program] = await Promise.all([User.findById(e.studentId), TrainingProgram.findById(e.programId)]);
    const c = await Certificate.create({ number: await nextNumber('certificate', `HRRI-${new Date().getFullYear()}-`, 5), verificationCode: humanCode(10), enrollmentId: e._id, studentId: e.studentId, programTitle: program?.title, studentName: user?.fullName, issuedBy: userId(req) });
    await UserNotification.create({ userId: e.studentId, title: 'Certificate issued', body: program?.title, href: '/dashboard/certificates' });
    await audit({ actorId: userId(req), action: 'certificate.issue', entity: 'certificate', entityId: String(c._id) });
    res.status(201).json({ certificate: c });
  }),
);

usersRouter.post(
  '/certificates/:id/revoke',
  requirePermission('certificates:write'),
  asyncHandler(async (req, res) => {
    const { reason } = z.object({ reason: z.string().trim().min(5).max(300) }).parse(req.body);
    const c = await Certificate.findByIdAndUpdate(req.params.id, { revokedAt: new Date() }, { returnDocument: 'after' });
    if (!c) throw new HttpError(404, 'Certificate not found', 'not_found');
    await audit({ actorId: userId(req), action: 'certificate.revoke', entity: 'certificate', entityId: String(c._id), summary: reason });
    res.json({ certificate: c });
  }),
);

export type { Role };
