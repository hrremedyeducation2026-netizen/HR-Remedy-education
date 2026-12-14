import { Schema, type InferSchemaType } from 'mongoose';
import { ENROLLMENT_STATUSES, VERIFICATION_LEVELS } from '@hrri/shared';
import { cleanJson, faqSchema, model, opts, publishable, seoFields } from './_helpers';

const careerSchema = new Schema({ role: String, work: String }, { _id: false });
const moduleSchema = new Schema({ title: { type: String, required: true }, items: [String], hours: Number }, { _id: false });

const CategorySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    code: String,
    name: { type: String, required: true },
    shortName: String,
    intro: String,
    description: String,
    eligibility: String,
    methods: [String],
    careers: [careerSchema],
    image: String,
    accent: String,
    order: { type: Number, default: 0 },
    officialUrl: String,
    faqs: [faqSchema],
    seo: seoFields,
    ...publishable,
  },
  opts,
);
cleanJson(CategorySchema);
export const TrainingCategory = model('TrainingCategory', CategorySchema, 'trainingCategories');
export type ITrainingCategory = InferSchemaType<typeof CategorySchema>;

/**
 * Programmes embed their module outline (bounded: < 40 modules), FAQs and SEO metadata.
 * Lessons, batches and enrolments are separate collections because they grow.
 */
const ProgramSchema = new Schema(
  {
    slug: { type: String, required: true, lowercase: true },
    code: { type: String, required: true, unique: true },
    categorySlug: { type: String, required: true, index: true },
    title: { type: String, required: true },
    shortTitle: String,
    summary: String,
    intro: [String],
    learn: [String],
    suits: [String],
    practise: [String],
    modules: [moduleSchema],
    tools: [String],
    projects: [String],
    careers: [careerSchema],
    eligibility: String,
    duration: { type: String, default: null },
    modes: [String],
    delivery: String,
    certificate: String,
    /** Fee in paise. null = not approved for publication → fee enquiry flow. */
    feePaise: { type: Number, default: null, min: 0 },
    feeNote: String,
    faqs: [faqSchema],
    keywords: [String],
    image: String,
    brochureKey: { type: String, default: null },
    verification: { type: String, enum: VERIFICATION_LEVELS, default: 'title_listed' },
    featured: { type: Boolean, default: false, index: true },
    officialUrl: String,
    sourceNotes: String,
    missingInfo: [String],
    relatedSlugs: [String],
    previousSlugs: [String],
    seo: seoFields,
    ...publishable,
  },
  opts,
);
ProgramSchema.index({ categorySlug: 1, slug: 1 }, { unique: true });
ProgramSchema.index({ title: 'text', summary: 'text', keywords: 'text' }, { weights: { title: 10, keywords: 5, summary: 2 } });
cleanJson(ProgramSchema);
export const TrainingProgram = model('TrainingProgram', ProgramSchema, 'trainingPrograms');
export type ITrainingProgram = InferSchemaType<typeof ProgramSchema>;

const VenueSchema = new Schema({ name: String, address: String, city: { type: String, index: true }, mapUrl: String, active: { type: Boolean, default: true } }, opts);
cleanJson(VenueSchema);
export const Venue = model('Venue', VenueSchema, 'venues');

const TrainerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true },
    headline: String,
    bio: String,
    expertise: [String],
    photo: String,
    publicProfile: { type: Boolean, default: false },
    ...publishable,
  },
  opts,
);
cleanJson(TrainerSchema);
export const Trainer = model('Trainer', TrainerSchema, 'trainers');

const BatchSchema = new Schema(
  {
    programId: { type: Schema.Types.ObjectId, ref: 'TrainingProgram', required: true, index: true },
    code: { type: String, required: true, unique: true },
    title: String,
    mode: { type: String, enum: ['classroom', 'online', 'hybrid'], required: true },
    startDate: { type: Date, required: true, index: true },
    endDate: Date,
    scheduleText: String,
    venueId: { type: Schema.Types.ObjectId, ref: 'Venue' },
    trainerIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    capacity: { type: Number, default: 30 },
    seatsTaken: { type: Number, default: 0 },
    /** Overrides programme fee for this batch, in paise. Required to enable online payment. */
    feePaise: { type: Number, default: null },
    meetingUrl: { type: String, default: null },
    enrolmentOpen: { type: Boolean, default: true },
    ...publishable,
  },
  opts,
);
BatchSchema.index({ status: 1, startDate: 1 });
BatchSchema.index({ trainerIds: 1 });
cleanJson(BatchSchema);
export const Batch = model('Batch', BatchSchema, 'batches');
export type IBatch = InferSchemaType<typeof BatchSchema>;

/** Individual scheduled classes for a batch ("schedules"). */
const ClassSessionSchema = new Schema(
  {
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    topic: String,
    meetingUrl: String,
    cancelled: { type: Boolean, default: false },
  },
  opts,
);
ClassSessionSchema.index({ batchId: 1, startsAt: 1 });
cleanJson(ClassSessionSchema);
export const ClassSession = model('ClassSession', ClassSessionSchema, 'schedules');

const LessonSchema = new Schema(
  {
    programId: { type: Schema.Types.ObjectId, ref: 'TrainingProgram', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', default: null },
    moduleTitle: String,
    title: { type: String, required: true },
    kind: { type: String, enum: ['video', 'pdf', 'link', 'text'], required: true },
    url: String,
    storageKey: String,
    body: String,
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    ...publishable,
  },
  opts,
);
LessonSchema.index({ programId: 1, batchId: 1, order: 1 });
cleanJson(LessonSchema);
export const Lesson = model('Lesson', LessonSchema, 'lessons');

const AssignmentSchema = new Schema(
  {
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    title: { type: String, required: true },
    instructions: String,
    dueAt: Date,
    maxScore: { type: Number, default: 100 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    ...publishable,
  },
  opts,
);
cleanJson(AssignmentSchema);
export const Assignment = model('Assignment', AssignmentSchema, 'assignments');

const SubmissionSchema = new Schema(
  {
    assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, maxlength: 20000 },
    fileKey: String,
    submittedAt: { type: Date, default: Date.now },
    score: { type: Number, default: null },
    feedback: String,
    gradedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    gradedAt: Date,
  },
  opts,
);
SubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });
cleanJson(SubmissionSchema);
export const Submission = model('Submission', SubmissionSchema, 'submissions');

const AttendanceSchema = new Schema(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: 'ClassSession', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['present', 'absent', 'late', 'excused'], required: true },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  opts,
);
AttendanceSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });
cleanJson(AttendanceSchema);
export const Attendance = model('Attendance', AttendanceSchema, 'attendance');

const EnrollmentSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    programId: { type: Schema.Types.ObjectId, ref: 'TrainingProgram', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
    status: { type: String, enum: ENROLLMENT_STATUSES, default: 'pending_payment', index: true },
    source: { type: String, enum: ['online_payment', 'admin', 'offline_payment'], default: 'online_payment' },
    completedAt: Date,
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', default: null },
  },
  opts,
);
EnrollmentSchema.index({ studentId: 1, batchId: 1 }, { unique: true });
cleanJson(EnrollmentSchema);
export const Enrollment = model('Enrollment', EnrollmentSchema, 'enrollments');

const ProgressSchema = new Schema(
  {
    enrollmentId: { type: Schema.Types.ObjectId, ref: 'Enrollment', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    completedAt: { type: Date, default: Date.now },
  },
  opts,
);
ProgressSchema.index({ enrollmentId: 1, lessonId: 1 }, { unique: true });
export const LearningProgress = model('LearningProgress', ProgressSchema, 'learningProgress');

const CertificateSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    verificationCode: { type: String, required: true, unique: true },
    enrollmentId: { type: Schema.Types.ObjectId, ref: 'Enrollment', required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    programTitle: String,
    studentName: String,
    issuedAt: { type: Date, default: Date.now },
    issuedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    revokedAt: { type: Date, default: null },
  },
  opts,
);
cleanJson(CertificateSchema);
export const Certificate = model('Certificate', CertificateSchema, 'certificates');
