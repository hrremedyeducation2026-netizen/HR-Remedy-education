import 'server-only';
import { emailConfig, type EmailConfig } from '@/lib/server/config';
import { createServiceSupabase, type ServiceSupabase } from '@/lib/supabase/service';
import { redact, staffTemplateParams, studentTemplateParams, type StoredLeadForEmail } from './contract';

export type Purpose = 'staff_enquiry' | 'student_acknowledgement';
export type Outcome = 'sent' | 'retry' | 'failed' | 'uncertain';
export interface SendResult {
  outcome: Outcome;
  provider: string;
  status?: number;
  error?: string;
}

/** Replaceable notification adapter. Recipients are fixed per purpose, never taken from the browser. */
export interface NotificationAdapter {
  name: string;
  send(purpose: Purpose, params: Record<string, string>): Promise<SendResult>;
}

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const SEND_TIMEOUT_MS = 8000;

/**
 * EmailJS REST adapter (server-side; account API setting must be "Hybrid" or "Server-side").
 * The staff template has its recipient fixed in EmailJS (training@hrremedyindia.com).
 * The student template sends to the visitor's validated {{email}}.
 * A timeout after the request was sent is "uncertain" (it may have been delivered) and is
 * never retried automatically; explicit 4xx rejections are "failed"; 429/5xx are retried.
 */
export function emailJsAdapter(cfg: EmailConfig): NotificationAdapter {
  return {
    name: 'emailjs',
    async send(purpose, params) {
      const template = purpose === 'staff_enquiry' ? cfg.templateStaff : cfg.templateStudent;
      if (!template) return { outcome: 'failed', provider: 'emailjs', error: 'Student template is not configured (EMAILJS_TEMPLATE_STUDENT)' };
      let res: Response;
      try {
        res = await fetch(EMAILJS_ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ service_id: cfg.serviceId, template_id: template, user_id: cfg.publicKey, accessToken: cfg.privateKey, template_params: params }),
          signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
          cache: 'no-store',
        });
      } catch (e) {
        const name = (e as Error)?.name;
        if (name === 'TimeoutError' || name === 'AbortError') return { outcome: 'uncertain', provider: 'emailjs', error: 'Provider did not answer in time; delivery unknown' };
        return { outcome: 'retry', provider: 'emailjs', error: 'Could not reach the email provider' };
      }
      if (res.ok) return { outcome: 'sent', provider: 'emailjs', status: res.status };
      const body = redact((await res.text().catch(() => '')).slice(0, 200));
      if (res.status === 429 || res.status >= 500) return { outcome: 'retry', provider: 'emailjs', status: res.status, error: `Provider busy (${res.status})` };
      return { outcome: 'failed', provider: 'emailjs', status: res.status, error: `Provider rejected the message (${res.status})${body ? `: ${body}` : ''}` };
    },
  };
}

/** Capture adapter: used in development, tests and previews. Sends nothing and logs nothing personal. */
export function currentAdapter(): NotificationAdapter | null {
  const cfg = emailConfig();
  // Only a complete production EmailJS configuration sends. Capture (tests, previews, local) never
  // dispatches: its events are stored as "suppressed", so nothing is ever shown as sent when it was not.
  if (cfg.mode === 'emailjs') return emailJsAdapter(cfg);
  return null;
}

const LEAD_EMAIL_COLUMNS = 'reference, full_name, mobile_e164, email, programme_label, learning_mode, city, callback_window, message, consent_given, created_at, source_form, source_route';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Allow-listed, personal-data-free runtime event (visible in Vercel logs). Never pass bodies, keys or contact details. */
export function logNotify(event: string, fields: Record<string, string | number | boolean | undefined> = {}) {
  console.info(JSON.stringify({ evt: `notify.${event}`, ...fields }));
}

/**
 * Claims due notification events (transactional lease), sends them one at a time to respect
 * the provider's 1 request/second limit, and records each outcome against its lease.
 */
export async function dispatchNotifications(opts: { leadId?: string; limit?: number; budgetMs?: number; adapter?: NotificationAdapter | null; db?: ServiceSupabase | null } = {}) {
  const db = opts.db ?? createServiceSupabase();
  const adapter = opts.adapter === undefined ? currentAdapter() : opts.adapter;
  const summary = { claimed: 0, sent: 0, retry: 0, failed: 0, uncertain: 0, skipped: false };
  if (!db || !adapter) {
    // Makes "nothing was sent" diagnosable: names only, never values.
    const cfg = emailConfig();
    logNotify('skipped', { reason: !db ? 'no_database' : 'no_adapter', mode: cfg.mode, missing: cfg.missing.join(',') });
    return { ...summary, skipped: true };
  }
  const deadline = Date.now() + (opts.budgetMs ?? 20_000);

  // Backlog guard (scheduled worker only). Jobs created before NOTIFY_BACKLOG_CUTOFF were queued while email
  // was off, so they are parked as "suppressed" for owner review (admin Retry re-queues one) instead of being
  // mailed to staff and past visitors. Without a valid cutoff the worker sends nothing; a new enquiry's own
  // first attempt (leadId set) is unaffected.
  if (!opts.leadId) {
    const cutoff = Date.parse(process.env.NOTIFY_BACKLOG_CUTOFF?.trim() ?? '');
    if (!Number.isFinite(cutoff)) {
      logNotify('skipped', { reason: 'backlog_cutoff_not_set' });
      return { ...summary, skipped: true };
    }
    const { error: holdError } = await db
      .from('notification_outbox')
      .update({ status: 'suppressed', last_error: 'Held: queued before the notification cutover. Review, then use Retry.' })
      .eq('status', 'pending')
      .lt('created_at', new Date(cutoff).toISOString());
    if (holdError) {
      logNotify('skipped', { reason: 'backlog_hold_failed' });
      return { ...summary, skipped: true };
    }
  }

  const { data: claimed, error } = await db.rpc('claim_notifications', { p_limit: opts.limit ?? 10, p_lead_id: opts.leadId ?? undefined, p_lease_seconds: 90 });
  if (error || !claimed) return { ...summary, skipped: true };
  summary.claimed = claimed.length;

  for (let i = 0; i < claimed.length; i++) {
    const job = claimed[i];
    let result: SendResult;
    if (Date.now() > deadline) {
      result = { outcome: 'retry', provider: adapter.name, error: 'Deferred to the scheduled worker' };
    } else {
      const { data: lead } = await db.from('leads').select(LEAD_EMAIL_COLUMNS).eq('id', job.lead_id).single();
      if (!lead) result = { outcome: 'failed', provider: adapter.name, error: 'Enquiry record missing' };
      else if (job.purpose === 'student_acknowledgement' && !lead.email) result = { outcome: 'failed', provider: adapter.name, error: 'No email address on the enquiry' };
      else {
        const params = job.purpose === 'staff_enquiry' ? staffTemplateParams(lead as StoredLeadForEmail) : studentTemplateParams(lead as StoredLeadForEmail);
        const t0 = Date.now();
        logNotify('attempt', { job: String(job.id).slice(0, 8), purpose: job.purpose, attempt: job.attempts });
        result = await adapter.send(job.purpose as Purpose, params);
        logNotify('result', { job: String(job.id).slice(0, 8), purpose: job.purpose, attempt: job.attempts, outcome: result.outcome, status: result.status, ms: Date.now() - t0 });
      }
    }
    summary[result.outcome]++;
    await db.rpc('complete_notification', {
      p_id: job.id,
      p_lease_token: job.lease_token,
      p_outcome: result.outcome,
      p_provider: result.provider,
      p_provider_status: (result.status ?? null) as number,
      p_error: (result.error ?? null) as string,
    });
    if (adapter.name === 'emailjs' && i < claimed.length - 1) await sleep(1100);
  }
  return summary;
}
