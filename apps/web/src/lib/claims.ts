import 'server-only';
import { listEntries } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import type { ClaimOverride } from '@/lib/proto/stats';

/**
 * The figures management approved in December 2026 (supabase/migrations/20261222000100_homepage_statistics_v2.sql).
 * Shown when the site runs without the CMS or cannot read it, so the cards never change to other numbers.
 */
export const APPROVED_CLAIMS: ClaimOverride[] = [
  { slug: 'years', mode: 'computed', sortOrder: 0 },
  { slug: 'students', mode: 'manual', value: '2.5', suffix: ' Lakh', verification: 'management', sortOrder: 1 },
  { slug: 'alumni', mode: 'manual', value: '1', suffix: ' Lakh', verification: 'management', sortOrder: 2 },
  { slug: 'hours', visible: false, sortOrder: 3 },
  { slug: 'programmes', mode: 'manual', value: '100', suffix: '+', verification: 'management', sortOrder: 4 },
];

/**
 * Published claims (CMS kind "metric") for the statistics cards. If staff emptied the register, returns null and the
 * computed defaults are shown.
 */
export async function getClaims(): Promise<ClaimOverride[] | null> {
  const rows = (await fromCms()) ? await listEntries('metric') : null;
  if (!rows) return APPROVED_CLAIMS;
  if (!rows.length) return null;
  return rows.map((r) => ({ ...(r.data as Omit<ClaimOverride, 'slug'>), slug: r.slug, sortOrder: (r.data as { sortOrder?: number }).sortOrder ?? r.sortOrder }));
}
