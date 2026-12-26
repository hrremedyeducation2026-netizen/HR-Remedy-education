import 'server-only';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { publicPath } from '@hrri/content/paths';
import { cmsReadSource } from '@/lib/server/config';
import { cmsRedirect } from './read';

/**
 * For a URL with no live page: follow an active CMS redirect (one hop, chains are flattened), else 404.
 * A course can be called by its catalogue address, while staff save the redirect for its public address: try both.
 */
export async function redirectOrNotFound(path: string): Promise<never> {
  if (cmsReadSource() === 'supabase') {
    const here = publicPath(path);
    const r = (await cmsRedirect(here)) ?? (here === path ? null : await cmsRedirect(path));
    const to = r && publicPath(r.destination);
    if (r && to && to !== here) (r.permanent ? permanentRedirect : redirect)(to);
  }
  notFound();
}
