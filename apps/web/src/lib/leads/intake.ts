import 'server-only';
import { createHash } from 'node:crypto';
import { PROGRAMMES } from '@hrri/content';
import { emailConfig, leadStoreStatus } from '@/lib/server/config';
import { createServiceSupabase, type ServiceSupabase } from '@/lib/supabase/service';
import { CONSENT_TEXT_VERSION, NOT_SURE_PROGRAMME, normaliseSubmission, type FieldErrors, type NormalisedLead } from './contract';
import { dispatchNotifications, logNotify, type NotificationAdapter } from './notifications';

export type IntakeResult =
  | { status: 201 | 200; body: { ok: true; reference: string; repeat: boolean } }
  | { status: 400 | 422; body: { ok: false; error: { code: 'invalid'; message: string; fields: FieldErrors } } }
  | { status: 429; body: { ok: false; error: { code: 'rate_limited'; message: string } } }
  | { status: 503; body: { ok: false; error: { code: 'unavailable'; message: string } } };

const UNAVAILABLE = 'We could not save your enquiry just now. Nothing was sent. Please try again in a minute, or call us.';
const MIN_ELAPSED_MS = 1500;

export interface IntakeContext {
  ip: string | null;
  db?: ServiceSupabase | null;
  adapter?: NotificationAdapter | null;
  /** Upper bound on time spent attempting email before responding; the worker handles the rest. */
  dispatchBudgetMs?: number;
}

const hash = (v: string) => createHash('sha256').update(v).digest('hex').slice(0, 32);

/** Resolves a programme code/slug to an approved, published programme. Empty means "not sure yet". */
async function resolveProgramme(db: ServiceSupabase, ref: string): Promise<{ id: string | null; label: string } | null> {
  if (!ref || ref === NOT_SURE_PROGRAMME) return { id: null, label: NOT_SURE_PROGRAMME };
  const clean = ref.trim();
  const base = () => db.from('content_entries').select('id, slug, published').eq('kind', 'programme').eq('status', 'published').limit(1);
  const bySlug = /^[a-z0-9-]{1,120}$/.test(clean) ? (await base().eq('slug', clean)).data?.[0] : undefined;
  const row = bySlug ?? (await base().eq('published->>code', clean)).data?.[0] ?? (await base().eq('published->>title', clean)).data?.[0];
  if (row) return { id: row.id, label: String((row.published as { title?: string } | null)?.title ?? row.slug) };
  // Before the CMS import/cutover the published catalogue is the repository content.
  const p = PROGRAMMES.find((x) => x.status === 'published' && (x.code === clean || x.slug === clean || x.title === clean));
  return p ? { id: null, label: p.title } : null;
}

export async function processEnquiry(raw: unknown, ctx: IntakeContext): Promise<IntakeResult> {
  const v = normaliseSubmission(raw);
  if (!v.ok) return { status: 422, body: { ok: false, error: { code: 'invalid', message: v.message, fields: v.errors } } };

  // Spam controls: a filled hidden field or an implausibly fast submission is refused with an
  // honest, retryable message (never silently dropped and never shown as a success).
  if (v.honeypot || (v.elapsedMs !== undefined && v.elapsedMs < MIN_ELAPSED_MS)) {
    return { status: 422, body: { ok: false, error: { code: 'invalid', message: 'We could not verify this submission. Please wait a moment and send it again, or call us.', fields: {} } } };
  }

  const store = leadStoreStatus();
  const db = ctx.db === undefined ? createServiceSupabase() : ctx.db;
  if (!store.ready || !db) return { status: 503, body: { ok: false, error: { code: 'unavailable', message: UNAVAILABLE } } };

  const lead: NormalisedLead = v.lead;
  try {
    const ipKey = ctx.ip ? `lead:ip:${hash(ctx.ip)}` : 'lead:ip:unknown';
    const [ipOk, mobileOk] = await Promise.all([
      db.rpc('hit_rate_limit', { p_key: ipKey, p_limit: ctx.ip ? 8 : 60, p_window_seconds: 600 }),
      db.rpc('hit_rate_limit', { p_key: `lead:mobile:${hash(lead.mobileE164)}`, p_limit: 5, p_window_seconds: 3600 }),
    ]);
    if (ipOk.error || mobileOk.error) throw new Error('rate limit unavailable');
    if (ipOk.data === false || mobileOk.data === false) {
      return { status: 429, body: { ok: false, error: { code: 'rate_limited', message: 'We have received several enquiries from you in a short time. Please wait a few minutes, or call us directly.' } } };
    }

    const programme = await resolveProgramme(db, lead.programmeRef);
    if (!programme) return { status: 422, body: { ok: false, error: { code: 'invalid', message: 'Please choose a programme from the list.', fields: { programme: 'Please choose a programme from the list.' } } } };

    const email = emailConfig();
    // An adapter injected by a test is the only way to dispatch outside a production EmailJS setup.
    const sends = Boolean(ctx.adapter) || email.mode === 'emailjs';
    if (!sends && email.mode === 'disabled') logNotify('config_incomplete', { mode: email.mode, missing: email.missing.join(',') });
    const { data, error } = await db.rpc('submit_lead', {
      p: {
        idempotency_key: lead.idempotencyKey,
        full_name: lead.fullName,
        mobile_e164: lead.mobileE164,
        email: lead.email,
        programme_entry_id: programme.id,
        programme_label: programme.label,
        learning_mode: lead.learningMode,
        city: lead.city,
        callback_window: lead.callbackWindow,
        message: lead.message,
        consent_given: lead.consent,
        consent_text_version: lead.consent ? CONSENT_TEXT_VERSION : null,
        enquiry_type: lead.enquiryType,
        source_form: lead.sourceForm,
        source_route: lead.sourceRoute,
        campaign: lead.campaign,
        // A student acknowledgement needs an email AND the contact consent this form collected.
        student_ack_allowed: Boolean(lead.email && lead.consent),
        // Tests, previews and local runs record the events as suppressed: real email is never sent there.
        suppress_email: !sends && email.mode === 'capture',
      },
    });
    if (error || !data) throw new Error('persist failed');
    const result = data as { reference: string; created: boolean; lead_id?: string };

    // Committed. Attempt a bounded first dispatch; failures stay queued for the worker.
    if (result.created && result.lead_id && sends) {
      try {
        await dispatchNotifications({ leadId: result.lead_id, limit: 2, budgetMs: ctx.dispatchBudgetMs ?? 9000, db, adapter: ctx.adapter });
      } catch {
        /* the enquiry is saved; the scheduled worker retries */
      }
    }
    return { status: result.created ? 201 : 200, body: { ok: true, reference: result.reference, repeat: !result.created } };
  } catch {
    return { status: 503, body: { ok: false, error: { code: 'unavailable', message: UNAVAILABLE } } };
  }
}
