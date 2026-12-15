'use client';

import type { Attribution } from '@hrri/shared';

const KEY = 'hrri_attr_v1';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

/** Called once per page load: keeps the first-touch UTM parameters and the landing page for this session. */
export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    const existing = sessionStorage.getItem(KEY);
    const params = new URLSearchParams(window.location.search);
    const hasUtm = UTM.some((k) => params.get(k));
    if (existing && !hasUtm) return;
    const data = {
      landingPage: window.location.pathname,
      referrer: document.referrer && !document.referrer.startsWith(window.location.origin) ? new URL(document.referrer).origin : undefined,
      utmSource: params.get('utm_source') ?? undefined,
      utmMedium: params.get('utm_medium') ?? undefined,
      utmCampaign: params.get('utm_campaign') ?? undefined,
      utmTerm: params.get('utm_term') ?? undefined,
      utmContent: params.get('utm_content') ?? undefined,
    };
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable (private mode) — attribution is optional */
  }
}

export function getAttribution(extra: Partial<Attribution> = {}): Attribution {
  let stored: Partial<Attribution> = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(KEY) ?? '{}');
  } catch {
    /* ignore */
  }
  const clip = (v?: string, n = 200) => (v ? v.slice(0, n) : undefined);
  return {
    landingPage: clip(stored.landingPage ?? (typeof window !== 'undefined' ? window.location.pathname : undefined)),
    pageTitle: clip(typeof document !== 'undefined' ? document.title : undefined),
    referrer: clip(stored.referrer, 500),
    utmSource: clip(stored.utmSource, 100),
    utmMedium: clip(stored.utmMedium, 100),
    utmCampaign: clip(stored.utmCampaign, 100),
    utmTerm: clip(stored.utmTerm, 100),
    utmContent: clip(stored.utmContent, 100),
    ...extra,
  };
}
