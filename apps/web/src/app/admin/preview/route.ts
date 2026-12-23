import { publicPath } from '@hrri/content/paths';
import { draftMode } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { getStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { TEMPLATE_BY_ID } from '@/lib/cms/visual/templates';

export const dynamic = 'force-dynamic';

/**
 * Starts an authenticated, uncached draft preview of a public page using the real renderer.
 * Only verified staff with content access can enable it; public pages ignore draft mode for
 * everyone else. ?exit=1 ends the preview.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const dm = await draftMode();
  if (url.searchParams.get('exit')) {
    dm.disable();
    return NextResponse.redirect(new URL('/admin', url.origin));
  }
  const staff = await getStaff();
  if (!staff || !can(staff.roles, 'content.view')) return NextResponse.redirect(new URL('/admin/login', url.origin));
  // Visual CMS: preview a page template by key (its route comes from the manifest, never from the URL).
  const key = url.searchParams.get('key') ?? '';
  if (key.startsWith('t:')) {
    const t = TEMPLATE_BY_ID[key.slice(2)];
    if (!t || t.binding === 'entity') return new NextResponse('Not found', { status: 404 });
    dm.enable();
    const res = NextResponse.redirect(new URL(t.route, url.origin));
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  }
  const id = url.searchParams.get('id') ?? '';
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse('Not found', { status: 404 });
  const { data: e } = await staff.db.from('content_entries').select('kind, parent_id, content_drafts(data)').eq('id', id).maybeSingle();
  if (!e) return new NextResponse('Not found', { status: 404 });
  const d = ((e as any).content_drafts?.data ?? (e as any).content_drafts?.[0]?.data ?? {}) as Record<string, string>;
  let path: string | null = null;
  if (e.kind === 'page' || e.kind === 'landing_page') path = d.path ? publicPath(d.path) : null;
  else if (e.kind === 'category') path = publicPath(`/training/${d.slug}`);
  else if (e.kind === 'article') path = `/blog/${d.slug}`;
  else if (e.kind === 'programme' && e.parent_id) {
    const { data: p } = await staff.db.from('content_drafts').select('data').eq('entry_id', e.parent_id).maybeSingle();
    path = publicPath(`/training/${(p?.data as any)?.slug}/${d.slug}`);
  }
  if (!path || !/^\/[a-z0-9/-]*$/.test(path)) return new NextResponse('This item has no public page to preview.', { status: 404 });
  dm.enable();
  const res = NextResponse.redirect(new URL(path, url.origin));
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}
