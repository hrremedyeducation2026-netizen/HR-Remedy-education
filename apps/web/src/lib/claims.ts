import 'server-only';
import { listEntries } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import type { ClaimOverride } from '@/lib/proto/stats';

/**
 * The figures management approved in December 2026 (supabase/migrations/20261222000100_homepage_statistics_v2.sql).
 * Shown when the site runs without the CMS, cannot read it or finds no record for a card, so the cards never change to other numbers.
 */
export const APPROVED_CLAIMS: ClaimOverride[] = [
  { slug: 'years', mode: 'computed', sortOrder: 0 },
  { slug: 'students', mode: 'manual', value: '2.5', suffix: ' Lakh', verification: 'management', sortOrder: 1 },
  { slug: 'alumni', mode: 'manual', value: '1', suffix: ' Lakh', verification: 'management', sortOrder: 2 },
  { slug: 'hours', visible: false, sortOrder: 3 },
  { slug: 'programmes', mode: 'manual', value: '100', suffix: '+', verification: 'management', sortOrder: 4 },
];

/** Published claims (CMS kind "metric") for the statistics cards, with the approved figure for a card that has no record. */
export async function getClaims(): Promise<ClaimOverride[]> {
  const rows = (await fromCms()) ? await listEntries('metric') : null;
  const published: ClaimOverride[] = (rows ?? []).map((r) => ({ ...(r.data as Omit<ClaimOverride, 'slug'>), slug: r.slug, sortOrder: (r.data as { sortOrder?: number }).sortOrder ?? r.sortOrder }));
  return [...APPROVED_CLAIMS.filter((a) => !published.some((c) => c.slug === a.slug)), ...published];
}
