import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { Assignment, Attendance, Batch, ClassSession, Enrollment, Lesson, Submission, User, randomToken, storage } from '@hrri/core';
import { asyncHandler, HttpError } from '../middleware/error';
import { isAdmin, requireRole, userId } from '../middleware/auth';
import { privateNoStore, uploadLimiter } from '../middleware/security';

export const trainerRouter = Router();
trainerRouter.use(privateNoStore, requireRole('trainer'));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024, files: 1 } });

/** Trainers only see batches assigned to them. */
async function ownBatch(req: any, batchId: unknown) {
  const b = await Batch.findOne({ _id: batchId, deletedAt: null, ...(isAdmin(req) ? {} : { trainerIds: req.user._id }) });
  if (!b) throw new HttpError(404, 'Batch not found', 'not_found');
  return b;
}

trainerRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const batches = await Batch.find({ deletedAt: null, ...(isAdmin(req) ? {} : { trainerIds: req.user!._id }) }).sort({ startDate: 1 }).populate('programId', 'title shortTitle').lean();
    const ids = batches.map((b) => b._id);
    const [sessions, pendingSubmissions, counts] = await Promise.all([
      ClassSession.find({ batchId: { $in: ids }, startsAt: { $gte: new Date(Date.now() - 6 * 3600_000) }, cancelled: false }).sort({ startsAt: 1 }).limit(15).lean(),
      Submission.countDocuments({ batchId: { $in: ids }, score: null }),
      Enrollment.aggregate([{ $match: { batchId: { $in: ids }, status: { $in: ['active', 'completed'] } } }, { $group: { _id: '$batchId', n: { $sum: 1 } } }]),
    ]);
    const countBy = new Map(counts.map((c: any) => [String(c._id), c.n]));
    res.json({ batches: batches.map((b) => ({ ...b, students: countBy.get(String(b._id)) ?? 0 })), sessions, pendingSubmissions });
  }),
);

trainerRouter.get(
  '/batches/:id',
  asyncHandler(async (req, res) => {
    const batch = await ownBatch(req, req.params.id);
    const enrollments = await Enrollment.find({ batchId: batch._id, status: { $in: ['active', 'completed'] } }).lean();
    const [students, sessions, assignments, lessons] = await Promise.all([
      // Trainers see names and email only — no mobile numbers or payment data.
      User.find({ _id: { $in: enrollments.map((e) => e.studentId) } }).select('fullName email').lean(),
      ClassSession.find({ batchId: batch._id }).sort({ startsAt: 1 }).lean(),
      Assignment.find({ batchId: batch._id }).sort({ dueAt: 1 }).lean(),
      Lesson.find({ batchId: batch._id }).sort({ order: 1 }).select('-storageKey').lean(),
    ]);
    res.json({ batch, students, sessions, assignments, lessons });
  }),
);

trainerRouter.post(
  '/batches/:id/sessions',
  asyncHandler(async (req, res) => {
    const batch = await ownBatch(req, req.params.id);
    const input = z.object({ startsAt: z.coerce.date(), endsAt: z.coerce.date(), topic: z.string().trim().max(200).optional(), meetingUrl: z.string().url().max(500).optional().or(z.literal('')) }).refine((v) => v.endsAt > v.startsAt, 'End must be after start').parse(req.body);
    const s = await ClassSession.create({ batchId: batch._id, ...input, meetingUrl: input.meetingUrl || batch.meetingUrl || undefined });
    res.status(201).json({ session: s });
  }),
);

trainerRouter.get(
  '/sessions/:id/attendance',
  asyncHandler(async (req, res) => {
    const s = await ClassSession.findById(req.params.id);
    if (!s) throw new HttpError(404, 'Session not found', 'not_found');
    await ownBatch(req, s.batchId);
    res.json({ records: await Attendance.find({ sessionId: s._id }).lean() });
  }),
);

trainerRouter.put(
  '/sessions/:id/attendance',
  asyncHandler(async (req, res) => {
    const s = await ClassSession.findById(req.params.id);
    if (!s) throw new HttpError(404, 'Session not found', 'not_found');
    const batch = await ownBatch(req, s.batchId);
    const { records } = z.object({ records: z.array(z.object({ studentId: z.string().max(64), status: z.enum(['present', 'absent', 'late', 'excused']) })).max(500) }).parse(req.body);
    const enrolled = new Set((await Enrollment.find({ batchId: batch._id, status: { $in: ['active', 'completed'] } }).select('studentId').lean()).map((e) => String(e.studentId)));
    const valid = records.filter((r) => enrolled.has(r.studentId));
    await Attendance.bulkWrite(valid.map((r) => ({ updateOne: { filter: { sessionId: s._id, studentId: r.studentId }, update: { $set: { status: r.status, batchId: batch._id, markedBy: userId(req) } }, upsert: true } })));
    res.json({ saved: valid.length, skipped: records.length - valid.length });
  }),
);

trainerRouter.post(
  '/batches/:id/lessons',
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const batch = await ownBatch(req, req.params.id);
    const input = z.object({ title: z.string().trim().min(2).max(200), kind: z.enum(['video', 'pdf', 'link', 'text']), url: z.string().url().max(500).optional().or(z.literal('')), body: z.string().max(20000).optional(), moduleTitle: z.string().max(200).optional() }).parse(req.body);
    let storageKey: string | undefined;
    if (req.file) {
      const ext = (req.file.originalname.split('.').pop() ?? '').toLowerCase();
      if (!['pdf', 'docx', 'pptx', 'xlsx', 'zip', 'mp4', 'txt'].includes(ext)) throw new HttpError(415, 'Unsupported file type', 'unsupported');
      storageKey = `lessons/${batch._id}/${randomToken(8)}.${ext}`;
      await storage().put(storageKey, req.file.buffer, req.file.mimetype);
    }
    if (input.kind !== 'text' && !input.url && !storageKey) throw new HttpError(422, 'Provide a link or upload a file', 'validation_error');
    const order = (await Lesson.countDocuments({ batchId: batch._id })) + 1;
    const lesson = await Lesson.create({ ...input, url: input.url || undefined, storageKey, programId: batch.programId, batchId: batch._id, order, createdBy: userId(req), status: 'published' });
    res.status(201).json({ lesson });
  }),
);

trainerRouter.post(
  '/batches/:id/assignments',
  asyncHandler(async (req, res) => {
    const batch = await ownBatch(req, req.params.id);
    const input = z.object({ title: z.string().trim().min(2).max(200), instructions: z.string().max(10000).optional(), dueAt: z.coerce.date().optional(), maxScore: z.coerce.number().int().min(1).max(1000).default(100) }).parse(req.body);
    const a = await Assignment.create({ ...input, batchId: batch._id, createdBy: userId(req), status: 'published' });
    res.status(201).json({ assignment: a });
  }),
);

trainerRouter.get(
  '/assignments/:id/submissions',
  asyncHandler(async (req, res) => {
    const a = await Assignment.findById(req.params.id);
    if (!a) throw new HttpError(404, 'Assignment not found', 'not_found');
    await ownBatch(req, a.batchId);
    res.json({ assignment: a, submissions: await Submission.find({ assignmentId: a._id }).populate('studentId', 'fullName email').lean() });
  }),
);

trainerRouter.get(
  '/submissions/:id/file',
  asyncHandler(async (req, res) => {
    const s = await Submission.findById(req.params.id);
    if (!s?.fileKey) throw new HttpError(404, 'File not found', 'not_found');
    await ownBatch(req, s.batchId);
    const buf = await storage().get(s.fileKey);
    if (!buf) throw new HttpError(404, 'File not found', 'not_found');
    res.set('Content-Disposition', `attachment; filename="${s.fileKey.split('/').pop()}"`).type('application/octet-stream').send(buf);
  }),
);

trainerRouter.post(
  '/submissions/:id/grade',
  asyncHandler(async (req, res) => {
    const s = await Submission.findById(req.params.id);
    if (!s) throw new HttpError(404, 'Submission not found', 'not_found');
    await ownBatch(req, s.batchId);
    const a = await Assignment.findById(s.assignmentId);
    const { score, feedback } = z.object({ score: z.coerce.number().min(0).max(a?.maxScore ?? 100), feedback: z.string().max(5000).optional() }).parse(req.body);
    s.score = score;
    s.feedback = feedback;
    s.gradedBy = req.user!._id;
    s.gradedAt = new Date();
    await s.save();
    res.json({ submission: s });
  }),
);
