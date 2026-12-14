import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { profileSchema } from '@hrri/shared';
import {
  Assignment,
  Attendance,
  Batch,
  Certificate,
  ClassSession,
  Enrollment,
  Invoice,
  LearningProgress,
  Lesson,
  Order,
  Submission,
  SupportTicket,
  TrainingProgram,
  User,
  UserNotification,
  randomToken,
  storage,
} from '@hrri/core';
import { asyncHandler, HttpError, parse } from '../middleware/error';
import { requireAuth, userId } from '../middleware/auth';
import { privateNoStore, uploadLimiter } from '../middleware/security';

export const studentRouter = Router();
studentRouter.use(privateNoStore, requireAuth);

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1 } });
const ACTIVE = ['active', 'completed'];

/** Dashboard overview in a single round trip. */
studentRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const me = userId(req);
    const enrollments = await Enrollment.find({ studentId: me }).sort({ createdAt: -1 }).lean();
    const batchIds = enrollments.filter((e) => ACTIVE.includes(e.status)).map((e) => e.batchId);
    const [batches, programmes, sessions, assignments, submissions, certificates, notifications, progress, lessonsCount, attendance] = await Promise.all([
      Batch.find({ _id: { $in: enrollments.map((e) => e.batchId) } }).select('code title mode startDate endDate scheduleText meetingUrl programId').lean(),
      TrainingProgram.find({ _id: { $in: enrollments.map((e) => e.programId) } }).select('slug categorySlug title shortTitle').lean(),
      ClassSession.find({ batchId: { $in: batchIds }, startsAt: { $gte: new Date(Date.now() - 3 * 3600_000) }, cancelled: false }).sort({ startsAt: 1 }).limit(10).lean(),
      Assignment.find({ batchId: { $in: batchIds }, status: 'published' }).sort({ dueAt: 1 }).lean(),
      Submission.find({ studentId: me }).select('assignmentId score feedback submittedAt').lean(),
      Certificate.find({ studentId: me, revokedAt: null }).lean(),
      UserNotification.find({ userId: me }).sort({ createdAt: -1 }).limit(10).lean(),
      LearningProgress.aggregate([{ $match: { studentId: req.user!._id } }, { $group: { _id: '$enrollmentId', done: { $sum: 1 } } }]),
      Lesson.aggregate([{ $match: { batchId: { $in: batchIds }, status: 'published' } }, { $group: { _id: '$batchId', n: { $sum: 1 } } }]),
      Attendance.aggregate([{ $match: { studentId: req.user!._id } }, { $group: { _id: '$batchId', present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } }, total: { $sum: 1 } } }]),
    ]);
    const doneByEnrollment = new Map(progress.map((p: any) => [String(p._id), p.done]));
    const lessonsByBatch = new Map(lessonsCount.map((l: any) => [String(l._id), l.n]));
    const attendanceByBatch = new Map(attendance.map((a: any) => [String(a._id), a]));
    res.json({
      enrollments: enrollments.map((e) => {
        const total = lessonsByBatch.get(String(e.batchId)) ?? 0;
        const done = doneByEnrollment.get(String(e._id)) ?? 0;
        const att = attendanceByBatch.get(String(e.batchId));
        const batch = batches.find((b) => String(b._id) === String(e.batchId));
        return {
          id: String(e._id),
          status: e.status,
          batch: batch && { ...batch, meetingUrl: ACTIVE.includes(e.status) ? batch.meetingUrl : null },
          programme: programmes.find((p) => String(p._id) === String(e.programId)),
          progress: total ? Math.round((done / total) * 100) : 0,
          attendance: att ? Math.round((att.present / att.total) * 100) : null,
        };
      }),
      sessions,
      assignments: assignments.map((a) => ({ ...a, submission: submissions.find((s) => String(s.assignmentId) === String(a._id)) ?? null })),
      certificates,
      notifications,
    });
  }),
);

studentRouter.get(
  '/profile',
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  }),
);

studentRouter.patch(
  '/profile',
  asyncHandler(async (req, res) => {
    const input = parse(profileSchema, req.body);
    const user = await User.findByIdAndUpdate(userId(req), { $set: input }, { returnDocument: 'after' });
    res.json({ user });
  }),
);

/** Saved/compared programmes are synced to the account when logged in. */
studentRouter.put(
  '/saved',
  asyncHandler(async (req, res) => {
    const { saved } = z.object({ saved: z.array(z.string().max(120)).max(50) }).parse(req.body);
    await User.updateOne({ _id: userId(req) }, { savedProgrammes: [...new Set(saved)] });
    res.json({ saved });
  }),
);

async function assertEnrolled(studentId: string, batchId: unknown) {
  const e = await Enrollment.findOne({ studentId, batchId, status: { $in: ACTIVE } });
  if (!e) throw new HttpError(403, 'You are not enrolled in this batch', 'forbidden');
  return e;
}

studentRouter.get(
  '/enrollments/:id/lessons',
  asyncHandler(async (req, res) => {
    const e = await Enrollment.findOne({ _id: req.params.id, studentId: userId(req), status: { $in: ACTIVE } });
    if (!e) throw new HttpError(404, 'Enrolment not found', 'not_found');
    const [lessons, done] = await Promise.all([
      Lesson.find({ programId: e.programId, $or: [{ batchId: e.batchId }, { batchId: null }], status: 'published' }).sort({ order: 1 }).select('-storageKey').lean(),
      LearningProgress.find({ enrollmentId: e._id }).select('lessonId').lean(),
    ]);
    const doneSet = new Set(done.map((d) => String(d.lessonId)));
    res.json({ lessons: lessons.map((l) => ({ ...l, completed: doneSet.has(String(l._id)) })) });
  }),
);

studentRouter.post(
  '/enrollments/:id/lessons/:lessonId/complete',
  asyncHandler(async (req, res) => {
    const e = await Enrollment.findOne({ _id: req.params.id, studentId: userId(req), status: { $in: ACTIVE } });
    if (!e) throw new HttpError(404, 'Enrolment not found', 'not_found');
    const lesson = await Lesson.findOne({ _id: req.params.lessonId, programId: e.programId, status: 'published' });
    if (!lesson) throw new HttpError(404, 'Lesson not found', 'not_found');
    await LearningProgress.updateOne({ enrollmentId: e._id, lessonId: lesson._id }, { $setOnInsert: { enrollmentId: e._id, lessonId: lesson._id, studentId: userId(req) } }, { upsert: true });
    res.json({ ok: true });
  }),
);

/** Lesson file download is authorised per enrolment and streamed through the API (never a public URL). */
studentRouter.get(
  '/lessons/:lessonId/file',
  asyncHandler(async (req, res) => {
    const lesson = await Lesson.findOne({ _id: req.params.lessonId, status: 'published' });
    if (!lesson?.storageKey) throw new HttpError(404, 'File not found', 'not_found');
    const e = await Enrollment.findOne({ studentId: userId(req), programId: lesson.programId, status: { $in: ACTIVE }, ...(lesson.batchId ? { batchId: lesson.batchId } : {}) });
    if (!e) throw new HttpError(403, 'You are not enrolled in this programme', 'forbidden');
    const buf = await storage().get(lesson.storageKey);
    if (!buf) throw new HttpError(404, 'File not found', 'not_found');
    res.set('Content-Disposition', `attachment; filename="${lesson.title.replace(/[^\w.-]+/g, '_').slice(0, 60)}.${lesson.storageKey.split('.').pop()}"`);
    res.type(lesson.storageKey.split('.').pop() ?? 'application/octet-stream').send(buf);
  }),
);

studentRouter.post(
  '/assignments/:id/submit',
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const a = await Assignment.findOne({ _id: req.params.id, status: 'published' });
    if (!a) throw new HttpError(404, 'Assignment not found', 'not_found');
    await assertEnrolled(userId(req), a.batchId);
    const { text } = z.object({ text: z.string().trim().max(20000).optional() }).parse(req.body);
    let fileKey: string | undefined;
    if (req.file) {
      const ext = (req.file.originalname.split('.').pop() ?? '').toLowerCase();
      if (!['pdf', 'docx', 'xlsx', 'pptx', 'txt', 'zip', 'png', 'jpg', 'jpeg'].includes(ext)) throw new HttpError(415, 'Unsupported file type', 'unsupported');
      fileKey = `submissions/${a._id}/${userId(req)}-${randomToken(6)}.${ext}`;
      await storage().put(fileKey, req.file.buffer, req.file.mimetype);
    }
    if (!text && !fileKey) throw new HttpError(422, 'Add text or attach a file', 'validation_error');
    const existing = await Submission.findOne({ assignmentId: a._id, studentId: userId(req) });
    if (existing?.score != null) throw new HttpError(409, 'This assignment has already been graded', 'graded');
    const s = await Submission.findOneAndUpdate(
      { assignmentId: a._id, studentId: userId(req) },
      { $set: { text, ...(fileKey ? { fileKey } : {}), batchId: a.batchId, submittedAt: new Date() } },
      { upsert: true, returnDocument: 'after' },
    );
    res.status(201).json({ submission: s });
  }),
);

studentRouter.get(
  '/attendance',
  asyncHandler(async (req, res) => {
    const records = await Attendance.find({ studentId: userId(req) }).sort({ createdAt: -1 }).limit(200).populate('sessionId', 'startsAt topic').lean();
    res.json({ records });
  }),
);

studentRouter.get(
  '/payments',
  asyncHandler(async (req, res) => {
    const [orders, invoices] = await Promise.all([
      Order.find({ studentId: userId(req) }).sort({ createdAt: -1 }).select('-idempotencyKey').lean(),
      Invoice.find({ studentId: userId(req) }).lean(),
    ]);
    res.json({ orders, invoices });
  }),
);

studentRouter.get(
  '/invoices/:id',
  asyncHandler(async (req, res) => {
    const invoice = await Invoice.findOne({ _id: req.params.id, studentId: userId(req) }).lean();
    if (!invoice) throw new HttpError(404, 'Invoice not found', 'not_found');
    const order = await Order.findById(invoice.orderId).select('number programTitle batchCode paidAt couponCode').lean();
    res.json({ invoice, order, student: { fullName: req.user!.fullName, email: req.user!.email } });
  }),
);

studentRouter.get(
  '/certificates/:id',
  asyncHandler(async (req, res) => {
    const c = await Certificate.findOne({ _id: req.params.id, studentId: userId(req) }).lean();
    if (!c) throw new HttpError(404, 'Certificate not found', 'not_found');
    res.json({ certificate: c });
  }),
);

studentRouter.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    res.json({ items: await UserNotification.find({ userId: userId(req) }).sort({ createdAt: -1 }).limit(50).lean() });
  }),
);
studentRouter.post(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    await UserNotification.updateMany({ userId: userId(req), readAt: null }, { readAt: new Date() });
    res.json({ ok: true });
  }),
);

studentRouter.get(
  '/support',
  asyncHandler(async (req, res) => {
    res.json({ items: await SupportTicket.find({ studentId: userId(req) }).sort({ updatedAt: -1 }).lean() });
  }),
);
studentRouter.post(
  '/support',
  asyncHandler(async (req, res) => {
    const { subject, body } = z.object({ subject: z.string().trim().min(3).max(140), body: z.string().trim().min(5).max(4000) }).parse(req.body);
    const open = await SupportTicket.countDocuments({ studentId: userId(req), status: 'open' });
    if (open >= 5) throw new HttpError(429, 'You have several open requests. Please wait for a reply.', 'too_many');
    const t = await SupportTicket.create({ studentId: userId(req), subject, messages: [{ by: req.user!._id, staff: false, body }] });
    res.status(201).json({ ticket: t });
  }),
);
studentRouter.post(
  '/support/:id/reply',
  asyncHandler(async (req, res) => {
    const { body } = z.object({ body: z.string().trim().min(1).max(4000) }).parse(req.body);
    const t = await SupportTicket.findOneAndUpdate(
      { _id: req.params.id, studentId: userId(req) },
      { $push: { messages: { by: req.user!._id, staff: false, body } }, $set: { status: 'open' } },
      { returnDocument: 'after', runValidators: true },
    );
    if (!t) throw new HttpError(404, 'Request not found', 'not_found');
    res.json({ ticket: t });
  }),
);
