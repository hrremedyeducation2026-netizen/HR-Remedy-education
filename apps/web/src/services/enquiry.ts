'use client';

import type { EnquiryInput } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { ApiError } from '@/lib/client';
import { campaignFrom } from '@/lib/leads/client';

export interface EnquirySubmitResult {
  ok: boolean;
  demo: boolean;
  reference?: string;
}

const MODE: Record<string, string | undefined> = { classroom: 'Classroom', online: 'Live online', hybrid: 'Hybrid', undecided: undefined };
// Server field names → this form's field names, so errors land on the right input.
const FIELD: Record<string, string> = { name: 'fullName', mobile: 'mobile', email: 'email', programme: 'programme', callbackTime: 'callbackTime', consent: 'consent', message: 'message' };

/**
 * Enquiry submission.
 * - Demonstration mode (NEXT_PUBLIC_DEMO_MODE not "false"): no network call, nothing stored or sent;
 *   the UI labels the result as a demo.
 * - Live: POST /api/enquiries (validated server intake → Supabase → EmailJS outbox). Success only
 *   after the server has committed the record; the caller's idempotency key is reused on retry.
 */
export async function submitEnquiry(payload: EnquiryInput): Promise<EnquirySubmitResult> {
  if (IS_DEMO_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return { ok: true, demo: true, reference: `DEMO-${suffix}` };
  }
  const campaign = campaignFrom(payload.attribution ?? {});
  let res: Response;
  try {
    res = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        form: 'callback',
        name: payload.fullName,
        mobile: payload.mobile,
        email: payload.email || undefined,
        programme: payload.programme || undefined,
        learningMode: MODE[payload.mode ?? 'undecided'],
        callbackTime: payload.callbackTime,
        message: payload.message || undefined,
        consent: payload.consent,
        sourceRoute: window.location.pathname,
        sourceLabel: `${payload.type} form`,
        campaign,
        website: payload.website || undefined,
        elapsedMs: payload.elapsedMs,
        idempotencyKey: payload.idempotencyKey,
      }),
    });
  } catch {
    throw new ApiError(0, 'We could not reach our server. Check your connection and press Send again: your enquiry will not be duplicated.', 'network');
  }
  const body = (await res.json().catch(() => null)) as { ok?: boolean; reference?: string; error?: { code?: string; message?: string; fields?: Record<string, string> } } | null;
  if (res.ok && body?.ok && body.reference) return { ok: true, demo: false, reference: body.reference };
  const fields = body?.error?.fields ? Object.fromEntries(Object.entries(body.error.fields).map(([k, v]) => [FIELD[k] ?? k, v])) : undefined;
  throw new ApiError(res.status, body?.error?.message ?? 'We could not save your enquiry just now. Nothing was sent. Please try again, or call us.', body?.error?.code, fields);
}
