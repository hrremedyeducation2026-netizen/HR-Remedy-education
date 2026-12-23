import { publicPath } from '@hrri/content/paths';
import { revalidatePath, revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';

/** On-demand ISR, called by the worker after CMS changes. Authenticated with REVALIDATE_SECRET. */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const given = req.headers.get('x-revalidate-secret') ?? '';
  const ok = secret.length >= 16 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ ok: false }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { paths?: string[]; tags?: string[] };
  const paths = (body.paths ?? []).filter((p) => typeof p === 'string' && p.startsWith('/')).slice(0, 100);
  const tags = (body.tags ?? []).filter((t) => typeof t === 'string').slice(0, 20);
  for (const p of paths) revalidatePath(publicPath(p));
  for (const t of tags) revalidateTag(t, 'max');
  return Response.json({ ok: true, paths: paths.length, tags: tags.length });
}
