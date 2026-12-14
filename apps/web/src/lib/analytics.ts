'use client';

/**
 * Analytics events for GA4 via GTM's dataLayer. Event names follow GA4 recommended events where possible.
 * PII guard: values that look like emails, phone numbers or names are never sent.
 */
export type AnalyticsEvent =
  | 'generate_lead'
  | 'form_start'
  | 'form_error'
  | 'cta_click'
  | 'phone_click'
  | 'whatsapp_click'
  | 'brochure_request'
  | 'counselling_request'
  | 'programme_save'
  | 'programme_compare'
  | 'tool_complete'
  | 'search'
  | 'begin_checkout'
  | 'purchase'
  | 'sign_up'
  | 'login';

const PII = [/[\w.+-]+@[\w-]+\.[\w.]+/, /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/];
const BLOCKED_KEYS = /name|email|mobile|phone|message|address/i;

export function track(event: AnalyticsEvent, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === 'undefined') return;
  const clean: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || BLOCKED_KEYS.test(k)) continue;
    if (typeof v === 'string' && PII.some((r) => r.test(v))) continue;
    clean[k] = typeof v === 'string' ? v.slice(0, 100) : v;
  }
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ event, ...clean });
}
