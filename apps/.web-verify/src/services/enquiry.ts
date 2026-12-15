'use client';

import type { EnquiryInput } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { apiFetch } from '@/lib/client';

export interface EnquirySubmitResult {
  ok: boolean;
  demo: boolean;
  reference?: string;
}

/**
 * Service abstraction for enquiry/counselling/syllabus submissions.
 * - In Frontend Demonstration Mode: performs no network call, sends no email,
 *   stores no personal data in localStorage, and returns a validated demo confirmation.
 * - In Production Mode: delegates to POST /api/enquiries (Express + MongoDB + EmailJS).
 */
export async function submitEnquiry(payload: EnquiryInput): Promise<EnquirySubmitResult> {
  if (IS_DEMO_MODE) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return {
      ok: true,
      demo: true,
      reference: `DEMO-${suffix}`,
    };
  }

  const res = await apiFetch<{ ok: boolean; reference?: string }>('/enquiries', {
    method: 'POST',
    json: payload,
  });
  return { ok: res.ok, demo: false, reference: res.reference };
}
