import { Article, Batch, SeoPage, TrainingCategory, TrainingProgram } from '../models';
import { env } from '../env';
import { logger } from '../logger';
import { enqueue, registerJob } from './jobs';

/** Ask the Next.js app to regenerate cached pages (on-demand ISR). */
export async function requestRevalidation(paths: string[], tags: string[] = []) {
  try {
    await enqueue('web.revalidate', { paths, tags });
  } catch (err: any) {
    logger.warn({ err: err?.message }, 'could not enqueue revalidation');
  }
}

registerJob('web.revalidate', async ({ paths, tags }: { paths: string[]; tags: string[] }) => {
  const res = await fetch(`${env().WEB_INTERNAL_URL}/api/revalidate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-revalidate-secret': env().REVALIDATE_SECRET },
    body: JSON.stringify({ paths, tags }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Revalidate failed: ${res.status}`);
});

/** Promote scheduled content whose publishAt has passed. Runs every minute in the worker. */
export async function publishDue(now = new Date()) {
  const filter = { status: 'scheduled', publishAt: { $lte: now } };
  const update = { $set: { status: 'published', publishedAt: now } };
  const results = await Promise.all([Article, SeoPage, TrainingProgram, TrainingCategory, Batch].map((M: any) => M.updateMany(filter, update)));
  const count = results.reduce((a, r) => a + (r.modifiedCount ?? 0), 0);
  if (count) await requestRevalidation(['/', '/training', '/blog', '/upcoming-batches', '/sitemap.xml'], ['catalogue', 'articles', 'seo-pages']);
  return count;
}
