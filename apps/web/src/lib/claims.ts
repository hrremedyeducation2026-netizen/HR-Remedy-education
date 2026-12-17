import 'server-only';
import { listEntries } from '@/lib/cms/read';
import { fromCms } from '@/lib/data';
import type { ClaimOverride } from '@/lib/proto/stats';

/**
 * Published claims (CMS kind "metric") for the statistics cards. Before the CMS cutover, or if the register is
 * empty or unreadable, returns null and the computed defaults are shown.
 */
export async function getClaims(): Promise<ClaimOverride[] | null> {
  if (!(await fromCms())) return null;
  const rows = await listEntries('metric');
  if (!rows?.length) return null;
  return rows.map((r) => ({ ...(r.data as Omit<ClaimOverride, 'slug'>), slug: r.slug, sortOrder: (r.data as { sortOrder?: number }).sortOrder ?? r.sortOrder }));
}
