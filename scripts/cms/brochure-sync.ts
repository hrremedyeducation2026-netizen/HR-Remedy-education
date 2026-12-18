import { createHash } from 'node:crypto';

export const BROCHURE_KEYS = ['modules', 'highlights', 'tools', 'projects', 'careerNote', 'assessment', 'brochureSource', 'duration', 'suits'] as const;
export type Doc = Record<string, unknown> & { brochureSync?: { hash: string; fieldsHash: string } };

export const stable = (v: unknown): string => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));
export const sha = (v: unknown) => createHash('sha256').update(stable(v)).digest('hex').slice(0, 16);
const pick = (d: Record<string, unknown>) => Object.fromEntries(BROCHURE_KEYS.map((k) => [k, d[k] ?? null]));

export type Plan = { action: 'same' } | { action: 'skip-edited' } | { action: 'write'; next: Doc; changedKeys: string[] };

/**
 * Decide what a brochure import may do to one CMS draft.
 * - already imported and untouched since: nothing to do (zero-change second run)
 * - edited by a person since the last import: leave it alone
 * - otherwise write the brochure fields (an existing duration is never replaced)
 */
export function planDraftUpdate(cur: Doc, version: number, updatedBy: string | null, fields: Record<string, unknown>): Plan {
  const want = sha(fields);
  const curFields = pick(cur);
  const curHash = sha(curFields);
  if (cur.brochureSync?.hash === want && curHash === cur.brochureSync.fieldsHash) return { action: 'same' };
  const untouched = cur.brochureSync ? curHash === cur.brochureSync.fieldsHash : version === 1 && updatedBy == null;
  if (!untouched) return { action: 'skip-edited' };
  const merged: Doc = { ...cur, ...fields, duration: cur.duration ?? fields.duration };
  const next: Doc = { ...merged, brochureSync: { hash: want, fieldsHash: sha(pick(merged)) } };
  const changedKeys = BROCHURE_KEYS.filter((k) => stable(curFields[k]) !== stable(pick(merged)[k]));
  return { action: 'write', next, changedKeys: [...changedKeys] };
}
