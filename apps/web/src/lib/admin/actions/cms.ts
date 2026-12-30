'use server';

import { hasApprovedHeading } from '@hrri/content';
import { publicPath } from '@hrri/content/paths';
import { revalidatePath, revalidateTag } from 'next/cache';
import { publishBlockers, validateDocument, type ContentKind } from '@/lib/cms/kinds';
import { tagFor } from '@/lib/cms/read';
import { applyEntityBlocks, applyLayoutBlocks, loadSnapshot, newLayoutDoc, parsePageKey, STATIC_ROUTES } from '@/lib/cms/visual/editor-data';
import { brokenInternalLinks, validateLayout } from '@/lib/cms/visual/resolve';
import type { ResolvedBlock } from '@/lib/cms/visual/spec';
import { dbMessage, staffFor } from '../auth';
import { pageBlockers } from '../editable';

/**
 * Visual CMS server actions. Every action re-checks the staff session and permission, validates
 * the submitted section ids, block types and field values against the template on the server,
 * and writes through the existing versioned RPCs (RLS + role checks in the database).
 */

export interface CmsResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
  version?: number;
  entryId?: string;
  status?: string;
  warnings?: string[];
  conflict?: { version: number; blocks: ResolvedBlock[]; updatedAt: string | null };
  revisions?: Revision[];
}
export interface Revision {
  id: string;
  version: number;
  action: string;
  note: string | null;
  created_at: string;
}

const UUID = /^[0-9a-f-]{36}$/i;
const knownRoute = (p: string) => STATIC_ROUTES.includes(p) || /^\/(training|blog|practical-training|free-student-tools)(\/[a-z0-9-]+){1,2}$/.test(p) || p === '/';

async function auth(binding: string, publish = false) {
  if (publish) return staffFor('content.publish');
  return staffFor(binding === 'shared' ? 'settings.edit' : 'content.edit');
}

export async function saveVisualDraft(input: { pageKey: string; version: number | null; blocks: ResolvedBlock[] }): Promise<CmsResult> {
  const pre = await staffFor('content.view');
  if ('error' in pre) return { ok: false, message: pre.error };
  const k = await parsePageKey(pre.staff.db, String(input?.pageKey ?? ''));
  if (!k) return { ok: false, message: 'This page is not managed in the visual CMS.' };
  const a = await auth(k.t.binding);
  if ('error' in a) return { ok: false, message: a.error };
  const db = a.staff.db;
  const check = validateLayout(k.t, input.blocks);
  if (!check.ok) return { ok: false, message: 'Fix the highlighted fields before saving.', errors: check.errors };

  const snap = await loadSnapshot(db, k);
  const kind: ContentKind = k.t.binding === 'shared' ? 'setting' : k.t.binding === 'layout' ? 'page' : (k.t.entityKind as ContentKind);
  const base = snap.doc ?? newLayoutDoc(k.t);
  const doc = k.t.binding === 'entity' ? applyEntityBlocks(k.t, base, input.blocks) : applyLayoutBlocks(k.t, base, input.blocks);
  const v = validateDocument(kind, doc);
  if (!v.ok) return { ok: false, message: `The page could not be saved: ${Object.values(v.errors)[0]}`, errors: v.errors };

  if (!k.entryId) {
    // First save of a page that so far rendered only from code: create its draft (not published).
    const { data, error } = await db.rpc('cms_create_entry', { p_kind: kind, p_parent_id: null as unknown as string, p_data: v.data as never });
    if (error || !data) return { ok: false, message: dbMessage(error, 'The draft could not be created.') };
    return { ok: true, message: 'Draft saved. It is not live until it is published.', version: 1, entryId: data, status: 'draft' };
  }
  if (input.version === null || !Number.isInteger(input.version)) return { ok: false, message: 'Reload the page and try again.' };
  const { data, error } = await db.rpc('cms_save_draft', { p_entry_id: k.entryId, p_expected_version: input.version, p_data: v.data as never });
  if (error?.code === 'HR409') {
    const latest = await loadSnapshot(db, k);
    return { ok: false, message: 'Someone else saved this page after you opened it.', conflict: { version: latest.version!, blocks: latest.draft, updatedAt: latest.updatedAt } };
  }
  if (error) return { ok: false, message: dbMessage(error, 'The draft could not be saved.') };
  return { ok: true, message: 'Draft saved. It is not live until it is published.', version: data ?? input.version + 1, entryId: k.entryId, status: snap.status ?? 'draft' };
}

function invalidate(binding: string, kind: string, paths: (string | null | undefined)[]) {
  // Only the affected consumers: this kind's cached reads and the page(s) that render it.
  revalidateTag(tagFor.kind(kind as ContentKind), { expire: 0 });
  if (binding === 'shared') revalidatePath('/', 'layout');
  for (const p of paths) if (p && !p.includes('[')) revalidatePath(publicPath(p));
  if (binding === 'entity') revalidatePath('/sitemap.xml');
}

export async function publishVisual(input: { pageKey: string; version: number; note?: string }): Promise<CmsResult> {
  const a = await auth('', true);
  if ('error' in a) return { ok: false, message: a.error };
  const db = a.staff.db;
  const k = await parsePageKey(db, String(input?.pageKey ?? ''));
  if (!k?.entryId) return { ok: false, message: 'Save a draft before publishing.' };
  const snap = await loadSnapshot(db, k);
  if (snap.version !== input.version) return { ok: false, message: 'This page changed after you opened it. Reload before publishing.' };
  const kind = (k.t.binding === 'shared' ? 'setting' : k.t.binding === 'layout' ? 'page' : k.t.entityKind) as ContentKind;
  const blockers = [...publishBlockers(kind, snap.doc ?? {}, hasApprovedHeading(snap.path)), ...(k.t.binding === 'entity' && snap.row ? await pageBlockers(snap.row, snap.doc ?? {}) : [])];
  const check = validateLayout(k.t, snap.draft);
  if (!check.ok) blockers.push('Some saved fields are no longer valid. Open the page, fix the highlighted fields and save.');
  if (blockers.length) return { ok: false, message: `Not published yet: ${blockers.join(' ')}` };
  const { data, error } = await db.rpc('cms_publish_entry', { p_entry_id: k.entryId, p_expected_version: input.version, p_note: String(input.note ?? '').slice(0, 300) || undefined });
  if (error) return { ok: false, message: dbMessage(error, 'The page could not be published.') };
  const r = data as { path?: string | null; oldPath?: string | null };
  invalidate(k.t.binding, kind, [r.path, r.oldPath, snap.path]);
  const warnings = brokenInternalLinks(snap.draft, knownRoute).map((h) => `Link to ${h} does not match a known page.`);
  return { ok: true, message: k.t.binding === 'shared' ? 'Published. Every page now uses this version.' : 'Published.', version: input.version, status: 'published', warnings, revisions: await revisionsFor(db, k.entryId) };
}

export async function rollbackVisual(input: { pageKey: string; revisionId: string }): Promise<CmsResult> {
  const a = await auth('', true);
  if ('error' in a) return { ok: false, message: a.error };
  const db = a.staff.db;
  const k = await parsePageKey(db, String(input?.pageKey ?? ''));
  if (!k?.entryId || !UUID.test(String(input.revisionId))) return { ok: false, message: 'Reload the page and try again.' };
  const { error } = await db.rpc('cms_rollback_entry', { p_entry_id: k.entryId, p_revision_id: input.revisionId });
  if (error) return { ok: false, message: dbMessage(error, 'The version could not be restored.') };
  const snap = await loadSnapshot(db, k);
  const kind = (k.t.binding === 'shared' ? 'setting' : k.t.binding === 'layout' ? 'page' : k.t.entityKind) as ContentKind;
  invalidate(k.t.binding, kind, [snap.path]);
  return { ok: true, message: 'Restored and published the selected version. Earlier versions are kept.', version: snap.version!, status: 'published', revisions: await revisionsFor(db, k.entryId) };
}

async function revisionsFor(db: Parameters<typeof loadSnapshot>[0], id: string): Promise<Revision[]> {
  const { data } = await db.from('content_revisions').select('id, version, action, note, created_at').eq('entry_id', id).order('created_at', { ascending: false }).limit(30);
  return (data ?? []) as Revision[];
}

export interface MediaItem {
  id: string;
  url: string;
  title: string;
  alt: string;
  width: number | null;
  height: number | null;
}
/** Approved images from the media library, paged (never the whole library). */
export async function searchMedia(input: { q?: string; page?: number }): Promise<{ items: MediaItem[]; total: number; page: number } | { error: string }> {
  const a = await staffFor('content.view');
  if ('error' in a) return { error: a.error };
  const page = Math.max(1, Math.min(500, Number(input?.page) || 1));
  const size = 24;
  let q = a.staff.db.from('media_assets').select('id, public_url, title, alt_text, width, height, mime_type', { count: 'exact' }).eq('approval', 'approved').like('mime_type', 'image/%').order('created_at', { ascending: false }).range((page - 1) * size, page * size - 1);
  const term = String(input?.q ?? '').trim().slice(0, 80);
  if (term) q = q.textSearch('search', term.split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}-]/gu, '')).filter(Boolean).join(' & '), { config: 'simple' });
  const { data, count, error } = await q;
  if (error) return { error: 'The media library could not be loaded.' };
  return { items: (data ?? []).filter((m) => m.public_url).map((m) => ({ id: m.id, url: m.public_url!, title: m.title, alt: m.alt_text, width: m.width, height: m.height })), total: count ?? 0, page };
}

/** Public pages that use a shared area (all routes), filtered and capped for display. */
export async function affectedPages(input: { q?: string }): Promise<{ total: number; items: string[] } | { error: string }> {
  const a = await staffFor('content.view');
  if ('error' in a) return { error: a.error };
  const db = a.staff.db;
  const [{ data: rows }, { count }] = await Promise.all([
    db.from('content_entries').select('path').eq('status', 'published').not('path', 'is', null).order('path').limit(2000),
    db.from('content_entries').select('id', { count: 'exact', head: true }).eq('status', 'published').not('path', 'is', null),
  ]);
  const all = [...new Set([...STATIC_ROUTES, ...(rows ?? []).map((r) => r.path!)])].sort();
  const term = String(input?.q ?? '').toLowerCase().slice(0, 80);
  const hits = term ? all.filter((p) => p.toLowerCase().includes(term)) : all;
  return { total: Math.max(all.length, STATIC_ROUTES.length + (count ?? 0)), items: hits.slice(0, 50) };
}

/** Dependants of a page/record, then (only if none and never published) permanent removal. */
export async function deleteUnpublished(input: { pageKey: string; confirm: boolean }): Promise<CmsResult & { dependants?: { slug: string; reason: string }[] }> {
  const a = await staffFor('content.publish');
  if ('error' in a) return { ok: false, message: a.error };
  const db = a.staff.db;
  const k = await parsePageKey(db, String(input?.pageKey ?? ''));
  if (!k?.entryId) return { ok: false, message: 'There is no saved draft to remove.' };
  const { data: deps, error: de } = await db.rpc('cms_entry_dependencies', { p_entry_id: k.entryId });
  if (de) return { ok: false, message: dbMessage(de, 'Dependants could not be checked.') };
  const dependants = (deps ?? []).map((d) => ({ slug: d.ref_slug, reason: d.reason }));
  if (dependants.length || !input.confirm) return { ok: false, message: dependants.length ? 'Other content depends on this item. Remove those links first.' : 'Confirm to remove.', dependants };
  const { error } = await db.rpc('cms_delete_unpublished_entry', { p_entry_id: k.entryId });
  if (error) return { ok: false, message: dbMessage(error, 'The draft could not be removed.') };
  return { ok: true, message: k.t.binding === 'entity' ? 'Removed.' : 'Draft removed. The page uses its code defaults again.' };
}
