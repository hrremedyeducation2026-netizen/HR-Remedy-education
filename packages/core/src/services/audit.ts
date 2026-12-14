import { AuditLog, PageRevision } from '../models';
import { logger } from '../logger';

export async function audit(entry: { actorId?: string | null; actorEmail?: string; action: string; entity?: string; entityId?: string; summary?: string; changes?: unknown; ip?: string }) {
  try {
    await AuditLog.create({ ...entry, actorId: entry.actorId ?? null });
  } catch (err: any) {
    // Audit failures must never break the user action, but they are logged loudly.
    logger.error({ err: err?.message, action: entry.action }, 'audit log write failed');
  }
}

/** Snapshot a document before it changes so editors can restore earlier versions. */
export async function saveRevision(entity: string, doc: { _id: unknown; toObject?: () => unknown }, authorId?: string, note?: string) {
  const last = await PageRevision.findOne({ entity, entityId: doc._id }).sort({ version: -1 }).select('version');
  const data = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  await PageRevision.create({ entity, entityId: doc._id, version: (last?.version ?? 0) + 1, data, authorId, note });
}

/** Shallow diff for audit summaries (field names only; values may contain personal data). */
export function changedFields(before: Record<string, unknown>, after: Record<string, unknown>): string[] {
  return Object.keys(after).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
}
