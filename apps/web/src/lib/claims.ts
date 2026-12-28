import 'server-only';
import { listEntries } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import type { ClaimOverride } from '@/lib/proto/stats';

/**
 * Published claims (CMS kind "metric") for the statistics cards. Null when the site runs without the CMS, when it cannot
 * be read or when staff emptied the register: the cards then show only the figures counted from published records.
 */
export async function getClaims(): Promise<ClaimOverride[] | null> {
  const rows = (await fromCms()) ? await listEntries('metric') : null;
  if (!rows?.length) return null;
  return rows.map((r) => ({ ...(r.data as Omit<ClaimOverride, 'slug'>), slug: r.slug, sortOrder: (r.data as { sortOrder?: number }).sortOrder ?? r.sortOrder }));
}
