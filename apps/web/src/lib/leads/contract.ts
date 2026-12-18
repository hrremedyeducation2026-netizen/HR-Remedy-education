import { z } from 'zod';

/**
 * Public enquiry contract, validated on the server for every submission.
 * The browser may send camelCase; this module translates once at the server boundary
 * into the stored shape and the agreed EmailJS parameters.
 */

export const CONSENT_TEXT_VERSION = 'contact-consent-2026-12';
export const NOT_SURE_PROGRAMME = 'Not sure yet – help me choose';
export const NO_PREFERENCE = 'No preference';

export const CALLBACK_WINDOWS = {
  morning: 'Morning 10 am–1 pm IST',
  afternoon: 'Afternoon 1–4 pm IST',
  evening: 'Evening 4–7 pm IST',
  anytime: 'Any time 10 am–7 pm IST',
} as const;
export type CallbackWindow = keyof typeof CALLBACK_WINDOWS;

export const LEARNING_MODES = ['Classroom', 'Live online', 'Hybrid', NO_PREFERENCE] as const;
export type LearningMode = (typeof LEARNING_MODES)[number];

/**
 * Forms on the site. `requires` lists the fields each form genuinely asks for, so the server
 * enforces exactly what the visitor saw (no invented consent, no hidden mandatory fields).
 */
export const LEAD_FORMS = {
  /** Counsellor enquiry form (home, counselling, contact, category, programme, placements). */
  counsellor: { type: 'counselling', requires: { callbackTime: true, consent: true, email: false } },
  /** Compact call-back form (blog articles and SEO landing pages). */
  callback: { type: 'callback', requires: { callbackTime: false, consent: true, email: true } },
} as const;
export type LeadFormId = keyof typeof LEAD_FORMS;

const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'cta_location', 'landing_path', 'referrer_host'] as const;

const text = (max: number) => z.string().trim().max(max);
// Absent, null or blank all become ''. The outer default makes the key genuinely optional (in zod 4 a key
// ending in a transform/pipe is otherwise required, which would reject forms that omit empty fields).
const optionalText = (max: number) =>
  z
    .string()
    .nullable()
    .transform((v) => (v ?? '').trim())
    .pipe(z.string().max(max))
    .default('');

/** Normalises an Indian mobile number to +91XXXXXXXXXX, or returns null if invalid. */
export function normaliseIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.length === 11 && digits.startsWith('0') ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}
export const tenDigitMobile = (e164: string) => e164.replace(/^\+91/, '');

/** Strips control characters (keeps line breaks and tabs) so stored text is plain. */
export const plainText = (v: string) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n');

export const leadSubmissionSchema = z
  .object({
    form: z.enum(Object.keys(LEAD_FORMS) as [LeadFormId, ...LeadFormId[]]),
    name: text(80).min(2, 'Enter your full name.'),
    mobile: text(20),
    email: optionalText(160),
    programme: optionalText(160),
    learningMode: optionalText(40),
    city: optionalText(80),
    callbackTime: optionalText(20),
    message: optionalText(1500),
    consent: z.boolean().optional().default(false),
    sourceRoute: optionalText(300),
    sourceLabel: optionalText(120),
    campaign: z.record(z.string(), z.unknown()).optional().default({}),
    website: optionalText(500),
    elapsedMs: z.number().int().nonnegative().max(86_400_000).optional(),
    idempotencyKey: z.string().uuid('Please reload the page and try again.'),
  })
  .strip();

export type LeadSubmissionInput = z.input<typeof leadSubmissionSchema>;

export interface NormalisedLead {
  form: LeadFormId;
  enquiryType: string;
  fullName: string;
  mobileE164: string;
  email: string | null;
  programmeRef: string;
  learningMode: LearningMode | null;
  city: string | null;
  callbackWindow: CallbackWindow | null;
  message: string | null;
  consent: boolean;
  sourceRoute: string | null;
  sourceForm: string;
  campaign: Record<string, string>;
  idempotencyKey: string;
}

export type FieldErrors = Partial<Record<'name' | 'mobile' | 'email' | 'programme' | 'learningMode' | 'city' | 'callbackTime' | 'message' | 'consent', string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Removes query strings (may carry personal or tracking data) and keeps a same-site path only. */
export function safeRoute(v: string): string | null {
  if (!v) return null;
  const path = v.split(/[?#]/)[0];
  return /^\/[A-Za-z0-9/_.-]{0,299}$/.test(path) ? path : null;
}

function cleanCampaign(c: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of CAMPAIGN_KEYS) {
    const v = c[k];
    if (typeof v === 'string' && v.trim()) out[k] = plainText(v.trim()).slice(0, 150);
  }
  if (out.landing_path) {
    const p = safeRoute(out.landing_path);
    if (p) out.landing_path = p;
    else delete out.landing_path;
  }
  return out;
}

/** Validates and normalises a raw submission. Unknown fields are discarded. */
export function normaliseSubmission(raw: unknown): { ok: true; lead: NormalisedLead; honeypot: boolean; elapsedMs?: number } | { ok: false; errors: FieldErrors; message: string } {
  const parsed = leadSubmissionSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const i of parsed.error.issues) {
      const k = i.path[0] as keyof FieldErrors;
      if (typeof k === 'string' && !(k in errors)) errors[k] = i.message;
    }
    return { ok: false, errors, message: errors.name ?? 'Please check the highlighted fields.' };
  }
  const d = parsed.data;
  const rules = LEAD_FORMS[d.form].requires;
  const errors: FieldErrors = {};

  const mobileE164 = normaliseIndianMobile(d.mobile);
  if (!mobileE164) errors.mobile = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';

  const email = d.email.toLowerCase();
  if (email && !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address, like name@example.com.';
  if (rules.email && !email) errors.email = 'Enter your email address.';

  let learningMode: LearningMode | null = null;
  if (d.learningMode) {
    const m = LEARNING_MODES.find((x) => x.toLowerCase() === d.learningMode.toLowerCase());
    const legacy: Record<string, LearningMode> = { classroom: 'Classroom', online: 'Live online', hybrid: 'Hybrid', undecided: NO_PREFERENCE };
    learningMode = m ?? legacy[d.learningMode.toLowerCase()] ?? null;
    if (!learningMode) errors.learningMode = 'Choose a learning mode from the list.';
  }

  let callbackWindow: CallbackWindow | null = null;
  if (d.callbackTime) {
    const key = d.callbackTime.toLowerCase();
    if (key in CALLBACK_WINDOWS) callbackWindow = key as CallbackWindow;
    else errors.callbackTime = 'Choose a callback time.';
  }
  if (rules.callbackTime && (!callbackWindow || callbackWindow === 'anytime')) errors.callbackTime = 'Choose a callback time.';

  if (rules.consent && d.consent !== true) errors.consent = 'Please confirm you are happy to be contacted.';

  if (Object.keys(errors).length) return { ok: false, errors, message: 'Please check the highlighted fields.' };

  return {
    ok: true,
    honeypot: d.website.length > 0,
    elapsedMs: d.elapsedMs,
    lead: {
      form: d.form,
      enquiryType: LEAD_FORMS[d.form].type,
      fullName: plainText(d.name).replace(/\s+/g, ' '),
      mobileE164: mobileE164!,
      email: email || null,
      programmeRef: d.programme,
      learningMode,
      city: d.city ? plainText(d.city).replace(/\s+/g, ' ') : null,
      callbackWindow,
      message: d.message ? plainText(d.message) : null,
      consent: d.consent === true,
      sourceRoute: safeRoute(d.sourceRoute),
      sourceForm: (d.sourceLabel ? plainText(d.sourceLabel) : d.form).slice(0, 120),
      campaign: cleanCampaign(d.campaign),
      idempotencyKey: d.idempotencyKey,
    },
  };
}

/** Receipt time shown to staff, in India Standard Time. */
export function formatIst(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(d) + ' IST';
}

export interface StoredLeadForEmail {
  reference: string;
  full_name: string;
  mobile_e164: string;
  email: string | null;
  programme_label: string;
  learning_mode: string | null;
  city: string | null;
  callback_window: CallbackWindow | null;
  message: string | null;
  consent_given: boolean;
  created_at: string;
  source_form?: string | null;
  source_route?: string | null;
}

/**
 * Parameters for the corrected EMAILJS_TEMPLATE_STAFF template (agreed mapping).
 * Values are plain text: EmailJS escapes {{var}} output, and nothing here is pre-rendered HTML.
 * Optional values are empty strings, never the literal "undefined" or "null".
 * `phone` is ten digits because the template's call link already adds +91.
 */
/** The confirmed training desk. Staff alerts always go here; the browser can never choose a recipient. */
export const STAFF_RECIPIENT = 'training@hrremedyindia.com';
export const FROM_NAME = 'HR Remedy India Education';
const EMAIL_OK = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
export const EMAIL_NOT_SURE_PROGRAMME = 'Not sure yet - Need counselling';
export const EMAIL_NO_CITY = 'Not provided';
const mailProgramme = (label: string | null | undefined) => (!label || label === NOT_SURE_PROGRAMME ? EMAIL_NOT_SURE_PROGRAMME : label);

export function staffTemplateParams(l: StoredLeadForEmail): Record<string, string> {
  const programme = mailProgramme(l.programme_label);
  const mobile = tenDigitMobile(l.mobile_e164);
  const hasEmail = Boolean(l.email && EMAIL_OK.test(l.email));
  return {
    // Fixed server-side; never taken from the browser.
    to_email: STAFF_RECIPIENT,
    from_name: FROM_NAME,
    // A visitor's address when valid, otherwise the staff desk (trusted), so Reply To is never blank.
    reply_to: hasEmail ? (l.email as string) : STAFF_RECIPIENT,
    // One line only: the subject becomes a mail header, so line breaks are removed.
    subject: `New Training Enquiry | ${programme} | ${l.full_name} | ${l.reference}`.replace(/[\r\n]+/g, ' '),
    reference: l.reference,
    name: l.full_name,
    // Same validated number under both names: the dashboard template may use {{phone}} or {{mobile}}.
    phone: mobile,
    mobile,
    email: l.email ?? '',
    programme,
    learning_mode: l.learning_mode ?? NO_PREFERENCE,
    city: l.city || EMAIL_NO_CITY,
    callback_time: l.callback_window ? CALLBACK_WINDOWS[l.callback_window] : '',
    message: l.message ?? '',
    consent: l.consent_given ? 'Confirmed' : 'Not collected',
    time: formatIst(l.created_at),
    // The form label and the page path it was submitted from (both stored server-side by the intake).
    source: [l.source_form, l.source_route].filter(Boolean).join(' · '),
  };
}

/** Parameters for EMAILJS_TEMPLATE_STUDENT. Only queued when a valid email exists; no internal data. */
export function studentTemplateParams(l: StoredLeadForEmail): Record<string, string> {
  return {
    to_email: l.email ?? '',
    from_name: FROM_NAME,
    reply_to: STAFF_RECIPIENT,
    subject: 'Thank you for your enquiry – HR Remedy India Education',
    reference: l.reference,
    name: l.full_name,
    email: l.email ?? '',
    programme: mailProgramme(l.programme_label),
    callback_time: l.callback_window ? CALLBACK_WINDOWS[l.callback_window] : '',
    time: formatIst(l.created_at),
  };
}

/** Redacts contact details before anything is logged. */
export function redact(s: string): string {
  return s.replace(/[^\s@]+@[^\s@]+/g, '[email]').replace(/\+?\d[\d\s-]{8,}\d/g, '[phone]');
}
