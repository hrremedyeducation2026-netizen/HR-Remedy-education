'use client';

import { getAttribution } from '@/lib/attribution';
import { newIdempotencyKey } from '@/lib/client';


/** Attribution in the server's campaign shape (unknown keys are discarded server-side). */
export function campaignFrom(a: { utmSource?: string; utmMedium?: string; utmCampaign?: string; utmTerm?: string; utmContent?: string; landingPage?: string; referrer?: string; ctaLocation?: string }): Record<string, string> {
  let referrerHost: string | undefined;
  try {
    referrerHost = a.referrer ? new URL(a.referrer).hostname : undefined;
  } catch {
    referrerHost = undefined;
  }
  const out = { utm_source: a.utmSource, utm_medium: a.utmMedium, utm_campaign: a.utmCampaign, utm_term: a.utmTerm, utm_content: a.utmContent, landing_path: a.landingPage, referrer_host: referrerHost, cta_location: a.ctaLocation };
  return Object.fromEntries(Object.entries(out).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1].length > 0));
}

export interface LeadPayload {
  form: 'counsellor' | 'callback';
  name: string;
  mobile: string;
  email?: string;
  programme?: string;
  learningMode?: string;
  city?: string;
  callbackTime?: string;
  message?: string;
  consent: boolean;
  sourceLabel?: string;
  website?: string;
}

export type LeadResult = { ok: true; reference: string; repeat: boolean } | { ok: false; message: string; errors?: Record<string, string> };

/**
 * One submission attempt keeps one idempotency key until the server confirms it, so a retry after a
 * timeout or double click can never create a second enquiry. Success is reported only after the
 * server has committed the record.
 */
export function createLeadSubmitter() {
  let key: string | null = null;
  const startedAt = Date.now();
  return {
    reset() {
      key = null;
    },
    async submit(p: LeadPayload): Promise<LeadResult> {
      key ??= newIdempotencyKey();
      const campaign = campaignFrom(getAttribution());
      let res: Response;
      try {
        res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ ...p, sourceRoute: window.location.pathname, campaign, elapsedMs: Date.now() - startedAt, idempotencyKey: key }),
        });
      } catch {
        return { ok: false, message: 'We could not reach our server. Check your connection and press Send again: your enquiry will not be duplicated.' };
      }
      let body: any = null;
      try {
        body = await res.json();
      } catch {
        /* non-JSON error page */
      }
      if (res.ok && body?.ok && typeof body.reference === 'string') {
        key = null;
        return { ok: true, reference: body.reference, repeat: !!body.repeat };
      }
      const err = body?.error as { code?: string; message?: string; fields?: Record<string, string> } | undefined;
      if (res.status === 422) return { ok: false, message: err?.message ?? 'Check the highlighted fields.', errors: err?.fields ?? {} };
      if (res.status === 429) return { ok: false, message: err?.message ?? 'Too many attempts. Please wait a few minutes, or call us.' };
      return { ok: false, message: err?.message ?? 'We could not save your enquiry just now. Nothing was sent. Please try again, or call us.' };
    },
  };
}

/** Counsellor form radio labels → server callback windows. */
export const CALLBACK_FROM_LABEL: Record<string, 'morning' | 'afternoon' | 'evening'> = {
  'Morning (10 am – 1 pm)': 'morning',
  'Afternoon (1 – 4 pm)': 'afternoon',
  'Evening (4 – 7 pm)': 'evening',
};
