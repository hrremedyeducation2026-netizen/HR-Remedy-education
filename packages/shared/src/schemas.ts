import { z } from 'zod';
import { ENQUIRY_TYPES, LEAD_PRIORITIES, LEAD_STATUSES, TRAINING_MODES } from './enums';

/** Indian mobile: optional +91/0 prefix, 10 digits starting 6-9. Normalised to +91XXXXXXXXXX. */
export const indianMobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ''))
  .refine((v) => /^(?:\+91|91|0)?[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit Indian mobile number')
  .transform((v) => `+91${v.slice(-10)}`);

const personName = z
  .string()
  .trim()
  .min(2, 'Enter your full name')
  .max(80, 'Name is too long')
  .regex(/^[\p{L}][\p{L} .'-]*$/u, 'Use letters only');

const utm = z.string().trim().max(120).optional();

export const attributionSchema = z.object({
  landingPage: z.string().max(500).optional(),
  pageTitle: z.string().max(200).optional(),
  ctaLocation: z.string().max(80).optional(),
  programmeId: z.string().max(80).optional(),
  utmSource: utm,
  utmMedium: utm,
  utmCampaign: utm,
  utmTerm: utm,
  utmContent: utm,
  referrer: z.string().max(500).optional(),
});
export type Attribution = z.infer<typeof attributionSchema>;

export const CALLBACK_TIMES = ['anytime', 'morning', 'afternoon', 'evening'] as const;

export const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES).default('enquiry'),
  fullName: personName,
  mobile: indianMobile,
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
  programme: z.string().trim().max(120).optional().or(z.literal('')),
  callbackTime: z.enum(CALLBACK_TIMES).default('anytime'),
  mode: z.enum([...TRAINING_MODES, 'undecided']).default('undecided'),
  message: z.string().trim().max(1500).optional().or(z.literal('')),
  consent: z.literal(true, { message: 'Please allow us to contact you about your enquiry' }),
  /** Honeypot: must stay empty. */
  website: z.string().max(500).optional().or(z.literal('')), // never rejected here: spamScore() drops filled honeypots silently
  /** Milliseconds the form was open; very fast submissions are treated as bots. */
  elapsedMs: z.number().int().nonnegative().optional(),
  idempotencyKey: z.string().max(64).optional(),
  attribution: attributionSchema.default({}),
});
export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

export const passwordSchema = z
  .string()
  .min(10, 'Use at least 10 characters')
  .max(128)
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Use letters and numbers');

export const registerSchema = z.object({
  fullName: personName,
  email: z.string().trim().toLowerCase().email().max(160),
  mobile: indianMobile,
  password: passwordSchema,
  consent: z.literal(true, { message: 'Please accept the terms to create an account' }),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});
export const forgotPasswordSchema = z.object({ email: z.string().trim().toLowerCase().email() });
export const resetPasswordSchema = z.object({ token: z.string().min(20).max(200), password: passwordSchema });
export const profileSchema = z.object({
  fullName: personName,
  mobile: indianMobile,
  city: z.string().trim().max(80).optional().or(z.literal('')),
  qualification: z.string().trim().max(120).optional().or(z.literal('')),
});

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  assignedTo: z.string().nullable().optional(),
  nextFollowUpAt: z.coerce.date().nullable().optional(),
  lostReason: z.string().trim().max(200).optional(),
});
export const leadActivitySchema = z.object({
  kind: z.enum(['note', 'call', 'email', 'whatsapp', 'meeting']),
  note: z.string().trim().min(1).max(2000),
  outcome: z.string().trim().max(120).optional(),
});
export const followUpSchema = z.object({
  dueAt: z.coerce.date(),
  note: z.string().trim().max(500).optional(),
});

export const checkoutSchema = z.object({
  programmeSlug: z.string().min(1).max(120),
  batchId: z.string().min(1).max(64),
  couponCode: z.string().trim().toUpperCase().max(32).optional().or(z.literal('')),
  idempotencyKey: z.string().min(8).max(64),
});
export const paymentVerifySchema = z.object({
  orderId: z.string().min(1).max(64),
  providerOrderId: z.string().min(1).max(100),
  providerPaymentId: z.string().min(1).max(100),
  signature: z.string().min(1).max(256),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  sort: z.string().max(60).optional(),
});
