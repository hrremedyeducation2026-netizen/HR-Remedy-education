import 'server-only';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { cmsReadSource } from '@/lib/server/config';
import { cmsRedirect } from './read';

/** For a URL with no live page: follow an active CMS redirect (one hop, chains are flattened), else 404. */
export async function redirectOrNotFound(path: string): Promise<never> {
  if (cmsReadSource() === 'supabase') {
    const r = await cmsRedirect(path);
    if (r) (r.permanent ? permanentRedirect : redirect)(r.destination);
  }
  notFound();
}
