import 'server-only';
import { draftMode } from 'next/headers';
import type { Article, LandingPage, Programme, TrainingCategory } from '@hrri/shared';
import { getStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { createPublicSupabase } from '@/lib/supabase/public';
import { sameValue } from '@/lib/same-value';
import type { ContentKind } from './kinds';
import { publicAnswer } from './public-answer';

/**
 * Public CMS reads (after cutover, CMS_READ_SOURCE=supabase).
 * - Normal requests: anonymous client, published rows only (RLS), cached with tags.
 * - Draft preview: only when Next draft mode is on AND the request carries a verified staff
 *   session with content access. Drafts are read with that user's own client, uncached.
 */
export interface Row {
  id: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  publishedAt: string | null;
  /** Staff preview only: the draft differs from the published version, or was never published. */
  draft?: boolean;
  data: Record<string, any>;
}

/** True when two versions of a record say the same. Reordering a list changes only the position. */
export const sameDocument = (a: unknown, b: unknown) => sameValue({ ...(a as object), sortOrder: 0 }, { ...(b as object), sortOrder: 0 });

export const tagFor = {
  kind: (k: ContentKind) => `cms:kind:${k}`,
  path: (p: string) => `cms:path:${p}`,
};

async function previewClient() {
  try {
    const dm = await draftMode();
    if (!dm.isEnabled) return null;
  } catch {
    return null; // outside a request (static generation)
  }
  const staff = await getStaff();
  return staff && can(staff.roles, 'content.view') ? staff.db : null;
}

/** True only for a verified staff draft preview (draft mode on + staff session). */
export async function isDraftPreview(): Promise<boolean> {
  return (await previewClient()) !== null;
}

export async function listEntries(kind: ContentKind): Promise<Row[] | null> {
  const preview = await previewClient();
  if (preview) {
    const { data, error } = await preview
      .from('content_entries')
      .select('id, slug, parent_id, sort_order, published_at, published, status, content_drafts(data)')
      .eq('kind', kind)
      .neq('status', 'archived')
      .order('sort_order');
    if (error) return null;
    return (data ?? []).map((r: any) => {
      const d = Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts;
      const draft = d?.data ?? {};
      return { id: r.id, slug: draft.slug ?? r.slug, parentId: r.parent_id, sortOrder: draft.sortOrder ?? r.sort_order, publishedAt: r.published_at, draft: !sameDocument(draft, r.published), data: draft };
    });
  }
  const db = createPublicSupabase([tagFor.kind(kind)]);
  if (!db) return null;
  const { data, error } = await db.from('content_entries').select('id, slug, parent_id, sort_order, published_at, published').eq('kind', kind).eq('status', 'published').order('sort_order').limit(1000);
  if (error) return null;
  return (data ?? []).map((r) => ({ id: r.id, slug: r.slug, parentId: r.parent_id, sortOrder: r.sort_order, publishedAt: r.published_at, data: (r.published ?? {}) as Record<string, any> }));
}

const day = (iso: string | null) => (iso ?? new Date().toISOString()).slice(0, 10);

export async function cmsCatalogue(): Promise<{ categories: TrainingCategory[]; programmes: (Programme & { feePaise?: number | null })[] } | null> {
  const [cats, progs] = await Promise.all([listEntries('category'), listEntries('programme')]);
  if (!cats || !progs) return null;
  const bySlug = new Map(cats.map((c) => [c.id, c.slug]));
  const categories = cats.map((c) => ({ ...(c.data as any), slug: c.slug, order: c.sortOrder, status: 'published', updatedAt: day(c.publishedAt) }) as TrainingCategory);
  const programmes = progs
    .filter((p) => p.parentId && bySlug.has(p.parentId))
    .map((p) => ({ ...(p.data as any), faqs: ((p.data.faqs ?? []) as { q: string; a: string }[]).map((f) => ({ ...f, a: publicAnswer(f.a) })), slug: p.slug, categorySlug: bySlug.get(p.parentId!)!, status: 'published', updatedAt: day(p.publishedAt) }) as Programme);
  return { categories, programmes };
}

export async function cmsLandingPages(): Promise<(LandingPage & { draft?: boolean })[] | null> {
  const rows = await listEntries('landing_page');
  return rows?.map((r) => ({ ...(r.data as any), status: 'published', updatedAt: day(r.publishedAt), ...(r.draft ? { draft: true } : {}) }) as LandingPage) ?? null;
}

export async function cmsArticles(): Promise<Article[] | null> {
  const rows = await listEntries('article');
  return rows?.map((r) => ({ ...(r.data as any), slug: r.slug, status: 'published', updatedAt: day(r.publishedAt) }) as Article) ?? null;
}

export async function cmsDocs(kind: ContentKind): Promise<Record<string, any>[] | null> {
  const rows = await listEntries(kind);
  return rows?.map((r) => ({ ...r.data, slug: r.slug })) ?? null;
}

export async function cmsPage(path: string): Promise<Record<string, any> | null> {
  const rows = await listEntries('page');
  return rows?.find((r) => r.data.path === path)?.data ?? null;
}

export async function cmsSetting(slug: string): Promise<Record<string, unknown> | null> {
  const rows = await listEntries('setting');
  return (rows?.find((r) => r.slug === slug)?.data.values as Record<string, unknown>) ?? null;
}

/** Looks up an active redirect for a path that has no live page. */
export async function cmsRedirect(path: string): Promise<{ destination: string; permanent: boolean } | null> {
  const db = createPublicSupabase(['cms:redirects']);
  if (!db) return null;
  const { data } = await db.from('redirects').select('destination, status_code').eq('active', true).ilike('source_path', path.replace(/[%_\\]/g, '\\$&')).limit(1);
  const r = data?.[0];
  return r ? { destination: r.destination, permanent: r.status_code === 301 || r.status_code === 308 } : null;
}
