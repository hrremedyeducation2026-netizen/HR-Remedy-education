import { Job } from '../models';
import { env } from '../env';
import { logger } from '../logger';

export type JobHandler = (payload: any, job: { id: string; attempts: number }) => Promise<void>;
const handlers = new Map<string, JobHandler>();

export function registerJob(type: string, handler: JobHandler) {
  handlers.set(type, handler);
}

export async function enqueue(type: string, payload: unknown, opts: { runAt?: Date; dedupeKey?: string; maxAttempts?: number } = {}) {
  try {
    return await Job.create({ type, payload, runAt: opts.runAt ?? new Date(), dedupeKey: opts.dedupeKey, maxAttempts: opts.maxAttempts ?? env().JOB_MAX_ATTEMPTS });
  } catch (err: any) {
    if (err?.code === 11000 && opts.dedupeKey) return Job.findOne({ dedupeKey: opts.dedupeKey });
    throw err;
  }
}

/** Exponential backoff: 30s, 2m, 8m, 32m, ~2h… capped at 6h. */
export const backoffMs = (attempt: number) => Math.min(30_000 * 4 ** (attempt - 1), 6 * 60 * 60 * 1000);

/** Lease one due job atomically. Expired leases (crashed worker) become claimable again. */
export async function leaseJob(leaseMs = 60_000) {
  const now = new Date();
  return Job.findOneAndUpdate(
    {
      runAt: { $lte: now },
      $or: [{ status: 'queued' }, { status: 'running', lockedUntil: { $lt: now } }],
    },
    { $set: { status: 'running', lockedUntil: new Date(now.getTime() + leaseMs) }, $inc: { attempts: 1 } },
    { sort: { runAt: 1 }, returnDocument: 'after' },
  );
}

export async function runOne(): Promise<boolean> {
  const job = await leaseJob();
  if (!job) return false;
  const handler = handlers.get(job.type);
  try {
    if (!handler) throw new Error(`No handler for job type ${job.type}`);
    await handler(job.payload, { id: String(job._id), attempts: job.attempts });
    await Job.updateOne({ _id: job._id }, { $set: { status: 'done', finishedAt: new Date(), lockedUntil: null, lastError: null } });
  } catch (err: any) {
    const final = job.attempts >= job.maxAttempts;
    await Job.updateOne(
      { _id: job._id },
      { $set: { status: final ? 'failed' : 'queued', lastError: String(err?.message ?? err).slice(0, 500), runAt: new Date(Date.now() + backoffMs(job.attempts)), lockedUntil: null } },
    );
    logger.warn({ jobId: String(job._id), type: job.type, attempts: job.attempts, final, err: err?.message }, 'job failed');
  }
  return true;
}

/** Drain all due jobs (used by tests and the "process now" admin action). */
export async function drain(max = 100) {
  let n = 0;
  while (n < max && (await runOne())) n++;
  return n;
}
