'use server';

import { hasApprovedHeading } from '@hrri/content';
import { publicPath } from '@hrri/content/paths';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { STATIC_ROUTES } from '@/lib/cms/visual/editor-data';
import { isContentKind, publishBlockers, validateDocument, type ContentKind } from '@/lib/cms/kinds';
import { dbMessage, staffFor, type Staff } from '../auth';
import { pageBlockers, type EntryRow } from '../editable';

type StaffDb = Staff['db'];

export interface EditorState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  version?: number;
  status?: string;
}

const uuid = (v: FormDataEntryValue | null) => (typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v) ? v : null);

function parsePayload(fd: FormData): unknown {
  try {
    return JSON.parse(String(fd.get('payload') ?? '{}'));
  } catch {
    return null;
  }
}

/** Publishing changes public pages, navigation, listings and the sitemap: expire every CMS read. */
function invalidatePublic(paths: (string | null | undefined)[]) {
  revalidateTag('cms', { expire: 0 });
  for (const p of paths) if (p) revalidatePath(publicPath(p));
  revalidatePath('/sitemap.xml');
}

export async function createEntryAction(_: EditorState, fd: FormData): Promise<EditorState> {
  const kind = String(fd.get('kind') ?? '');
  if (!isContentKind(kind)) return { message: 'Unknown content type.' };
  const auth = await staffFor(kind === 'setting' ? 'settings.edit' : 'content.edit');
  if ('error' in auth) return { message: auth.error };
  const v = validateDocument(kind, parsePayload(fd));
  if (!v.ok) return { message: 'Fix the highlighted fields before saving.', errors: v.errors };
  const { data, error } = await auth.staff.db.rpc('cms_create_entry', { p_kind: kind, p_parent_id: (uuid(fd.get('parentId')) ?? null) as string, p_data: v.data as never });
  if (error || !data) return { message: dbMessage(error, 'The item could not be created.') };
  redirect(`/admin/entries/${data}?created=1`);
}

export async function saveDraftAction(_: EditorState, fd: FormData): Promise<EditorState> {
  const id = uuid(fd.get('id'));
  const kind = String(fd.get('kind') ?? '') as ContentKind;
  const version = Number(fd.get('version'));
  if (!id || !isContentKind(kind) || !Number.isInteger(version)) return { message: 'Reload the page and try again.' };
  const auth = await staffFor(kind === 'setting' ? 'settings.edit' : 'content.edit');
  if ('error' in auth) return { message: auth.error };
  const v = validateDocument(kind, parsePayload(fd));
  if (!v.ok) return { message: 'Fix the highlighted fields before saving.', errors: v.errors, version };
  const { data, error } = await auth.staff.db.rpc('cms_save_draft', { p_entry_id: id, p_expected_version: version, p_data: v.data as never });
  if (error) return { message: dbMessage(error, 'The draft could not be saved.'), version };
  revalidatePath(`/admin/entries/${id}`);
  return { ok: true, message: 'Draft saved. It is not live until it is published.', version: data ?? version + 1 };
}

/** Another programme already uses this thumbnail image: each course keeps a thumbnail of its own. */
async function thumbnailClash(db: StaffDb, id: string, src: string): Promise<string | null> {
  const { data } = await db
    .from('content_drafts')
    .select('entry_id, content_entries!inner(slug, kind, status)')
    .eq('data->thumbnail->>src', src)
    .neq('entry_id', id)
    .eq('content_entries.kind', 'programme')
    .neq('content_entries.status', 'archived')
    .limit(1);
  const hit = data?.[0] as { content_entries: { slug: string } | { slug: string }[] } | undefined;
  return hit ? (Array.isArray(hit.content_entries) ? hit.content_entries[0]?.slug : hit.content_entries.slug) ?? 'another programme' : null;
}

/** Shared by the editor and the media managers: version check, pre-publish checks, publish, cache refresh. */
async function publishEntry(db: StaffDb, id: string, version: number, note?: string): Promise<EditorState> {
  const { data: row } = await db.from('content_entries').select('kind, path, status, published, published_at, content_drafts(data, version)').eq('id', id).single();
  const draft = (row as any)?.content_drafts;
  const d = (Array.isArray(draft) ? draft[0] : draft) as { data: Record<string, unknown>; version: number } | undefined;
  if (!row || !d) return { message: 'This item no longer exists.' };
  if (d.version !== version) return { message: 'This item changed after you opened it. Reload before publishing.', version };
  // A draft that was never published has no path yet: a landing page's address is in its text.
  const address = row.path ?? (row.kind === 'landing_page' ? String(d.data.path ?? '') : null);
  const blockers = [...publishBlockers(row.kind as ContentKind, d.data, hasApprovedHeading(address)), ...(await pageBlockers(row as EntryRow, d.data))];
  const thumb = (d.data.thumbnail as { src?: string } | null | undefined)?.src;
  if (row.kind === 'programme' && thumb) {
    const other = await thumbnailClash(db, id, thumb);
    if (other) blockers.push(`The programme "${other}" already uses this thumbnail. Give each course its own thumbnail.`);
  }
  if (row.kind === 'landing_page' && typeof d.data.path === 'string' && (STATIC_ROUTES as string[]).includes(d.data.path)) blockers.push(`The address ${d.data.path} belongs to an existing page. Choose another address.`);
  if (blockers.length) return { message: `Not published yet: ${blockers.join(' ')}`, version };
  const { data, error } = await db.rpc('cms_publish_entry', { p_entry_id: id, p_expected_version: version, p_note: note?.slice(0, 300) || undefined });
  if (error) return { message: dbMessage(error, 'The item could not be published.'), version };
  const r = data as { path?: string | null; oldPath?: string | null };
  invalidatePublic([r.path, r.oldPath, row.path]);
  revalidatePath(`/admin/entries/${id}`);
  return { ok: true, message: r.path ? `Published. Live at ${r.path}` : 'Published.', version, status: 'published' };
}

export async function publishAction(_: EditorState, fd: FormData): Promise<EditorState> {
  const id = uuid(fd.get('id'));
  const version = Number(fd.get('version'));
  if (!id || !Number.isInteger(version)) return { message: 'Reload the page and try again.' };
  const auth = await staffFor('content.publish');
  if ('error' in auth) return { message: auth.error };
  return publishEntry(auth.staff.db, id, version, String(fd.get('note') ?? ''));
}

/**
 * Media managers (thumbnails, galleries): replace or remove one programme's thumbnail or its whole gallery
 * without opening the full editor. Saves a draft; with publish, also publishes it (same checks as the editor).
 */
export async function setProgrammeMediaAction(input: { id: string; field: 'thumbnail' | 'gallery'; value: unknown; publish?: boolean }): Promise<EditorState> {
  const id = uuid(input?.id ?? null);
  if (!id || !['thumbnail', 'gallery'].includes(input.field)) return { message: 'Reload the page and try again.' };
  const auth = await staffFor(input.publish ? 'content.publish' : 'content.edit');
  if ('error' in auth) return { message: auth.error };
  const db = auth.staff.db;
  const { data: row } = await db.from('content_entries').select('kind, content_drafts(data, version)').eq('id', id).single();
  const draft = (row as any)?.content_drafts;
  const d = (Array.isArray(draft) ? draft[0] : draft) as { data: Record<string, unknown>; version: number } | undefined;
  if (!row || row.kind !== 'programme' || !d) return { message: 'This programme no longer exists.' };
  const v = validateDocument('programme', { ...d.data, [input.field]: input.value });
  if (!v.ok) return { message: Object.values(v.errors)[0] ?? 'Check the image and try again.', errors: v.errors };
  const { data: next, error } = await db.rpc('cms_save_draft', { p_entry_id: id, p_expected_version: d.version, p_data: v.data as never });
  if (error) return { message: dbMessage(error, 'The change could not be saved.') };
  const version = (next as number | null) ?? d.version + 1;
  revalidatePath('/admin/training/thumbnails');
  revalidatePath('/admin/training/galleries');
  if (!input.publish) return { ok: true, message: 'Saved as a draft. Publish to show it on the website.', version };
  return publishEntry(db, id, version, input.field === 'thumbnail' ? 'Thumbnail changed' : 'Gallery changed');
}

export async function setStatusAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  const status = String(fd.get('status'));
  if (!id || !['draft', 'archived'].includes(status)) return;
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(`/admin/entries/${id}?error=${encodeURIComponent(auth.error)}`);
  const { data, error } = await auth.staff.db.rpc('cms_set_status', { p_entry_id: id, p_status: status as 'draft' | 'archived' });
  if (error) redirect(`/admin/entries/${id}?error=${encodeURIComponent(dbMessage(error))}`);
  invalidatePublic([(data as { path?: string } | null)?.path]);
  redirect(`/admin/entries/${id}?done=${status === 'archived' ? 'archived' : 'unpublished'}`);
}

export async function restoreAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) return;
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(`/admin/entries/${id}?error=${encodeURIComponent(auth.error)}`);
  const { error } = await auth.staff.db.rpc('cms_set_status', { p_entry_id: id, p_status: 'draft' });
  if (error) redirect(`/admin/entries/${id}?error=${encodeURIComponent(dbMessage(error))}`);
  redirect(`/admin/entries/${id}?done=restored`);
}

export async function rollbackAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  const rev = uuid(fd.get('revisionId'));
  if (!id || !rev) return;
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(`/admin/entries/${id}?error=${encodeURIComponent(auth.error)}`);
  const { data, error } = await auth.staff.db.rpc('cms_rollback_entry', { p_entry_id: id, p_revision_id: rev });
  if (error) redirect(`/admin/entries/${id}?error=${encodeURIComponent(dbMessage(error))}`);
  const r = data as { path?: string | null; oldPath?: string | null };
  invalidatePublic([r?.path, r?.oldPath]);
  redirect(`/admin/entries/${id}?done=rolled-back`);
}

export async function duplicateAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) return;
  const auth = await staffFor('content.edit');
  if ('error' in auth) redirect(`/admin/entries/${id}?error=${encodeURIComponent(auth.error)}`);
  const { data, error } = await auth.staff.db.rpc('cms_duplicate_entry', { p_entry_id: id });
  if (error || !data) redirect(`/admin/entries/${id}?error=${encodeURIComponent(dbMessage(error))}`);
  redirect(`/admin/entries/${data}?created=1`);
}

/** Moves an item one place up or down within its list (same kind and parent). */
export async function moveAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  const dir = fd.get('dir') === 'up' ? -1 : 1;
  const back = String(fd.get('back') ?? '/admin');
  const safeBack = back.startsWith('/admin') ? back : '/admin';
  if (!id) redirect(safeBack);
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(safeBack);
  const db = auth.staff.db;
  const { data: me } = await db.from('content_entries').select('kind, parent_id').eq('id', id).single();
  if (!me) redirect(safeBack);
  let q = db.from('content_entries').select('id').eq('kind', me.kind).neq('status', 'archived').order('sort_order').order('slug');
  q = me.parent_id ? q.eq('parent_id', me.parent_id) : q.is('parent_id', null);
  const { data: siblings } = await q;
  const ids = (siblings ?? []).map((s) => s.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i >= 0 && j >= 0 && j < ids.length) {
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const { error } = await db.rpc('cms_reorder', { p_ids: ids });
    if (!error) invalidatePublic([]);
  }
  redirect(safeBack);
}

/**
 * Safe delete. A published item is archived (recoverable) and, when it had a public URL, that URL is redirected so
 * search engines and old links land on a live page. A draft that was never published and that nothing depends on
 * can be removed for good. Shared media files are never deleted here.
 */
export async function deleteEntryAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) redirect('/admin');
  const back = `/admin/entries/${id}/delete`;
  if (fd.get('confirm') !== 'yes') redirect(`${back}?error=${encodeURIComponent('Tick the box to confirm.')}`);
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(`${back}?error=${encodeURIComponent(auth.error)}`);
  const db = auth.staff.db;
  const { data: e } = await db.from('content_entries').select('kind, path, status, first_published_at').eq('id', id).single();
  if (!e) redirect('/admin');
  const mode = String(fd.get('mode'));
  if (mode === 'remove') {
    if (e.first_published_at) redirect(`${back}?error=${encodeURIComponent('This item has been published before, so it is archived instead of removed.')}`);
    const { error } = await db.rpc('cms_delete_unpublished_entry', { p_entry_id: id });
    if (error) redirect(`${back}?error=${encodeURIComponent(dbMessage(error, 'The draft could not be removed.'))}`);
    redirect(`/admin?done=${encodeURIComponent('Draft removed.')}`);
  }
  const source = String(fd.get('source') ?? '');
  const destination = String(fd.get('destination') ?? '').trim();
  const { data, error } = await db.rpc('cms_set_status', { p_entry_id: id, p_status: 'archived' });
  if (error) redirect(`${back}?error=${encodeURIComponent(dbMessage(error))}`);
  let note = 'archived';
  if (source && destination && source !== destination && /^\/[A-Za-z0-9/_.-]*$/.test(source)) {
    const { error: re } = await db.from('redirects').insert({ source_path: source, destination, status_code: 308, reason: 'Page archived in the admin panel', created_by: auth.staff.id });
    note = re ? 'archived-no-redirect' : 'archived-redirected';
  }
  invalidatePublic([(data as { path?: string } | null)?.path, e.path]);
  redirect(`/admin/entries/${id}?done=${note}`);
}

// ── Homepage statistics (claims register, kind "metric") ──────────────────────
const STATS = '/admin/statistics';
/** Saves one statistics card from the Statistics screen as a draft. Nothing is live until "Publish changes". */
export async function saveStatisticAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) redirect(STATS);
  const auth = await staffFor('content.edit');
  if ('error' in auth) redirect(`${STATS}?error=${encodeURIComponent(auth.error)}`);
  const db = auth.staff.db;
  const { data: row } = await db.from('content_entries').select('kind, content_drafts(data, version)').eq('id', id).single();
  const draft = (row as any)?.content_drafts;
  const d = (Array.isArray(draft) ? draft[0] : draft) as { data: Record<string, any>; version: number } | undefined;
  if (!row || row.kind !== 'metric' || !d) redirect(STATS);
  const auto = fd.get('auto') === 'on';
  const value = String(fd.get('value') ?? '').trim().replace(/,/g, '');
  const patch: Record<string, unknown> = {
    label: String(fd.get('label') ?? '').trim(),
    note: String(fd.get('note') ?? '').trim(),
    suffix: String(fd.get('suffix') ?? ''),
    visible: fd.get('visible') === 'on',
    evidence: String(fd.get('evidence') ?? '').trim() || d.data.evidence,
    mode: auto ? 'computed' : 'manual',
    value: auto ? '' : value,
  };
  const src = String(fd.get('verification') ?? '');
  if (!auto && ['management', 'verified', 'pending'].includes(src)) patch.verification = src;
  if (!auto && value && !/^\d+(\.\d{1,2})?$/.test(value)) redirect(`${STATS}?error=${encodeURIComponent(`“${patch.label}”: enter the figure as a number, such as 20, 2.5 or 100. Put words such as Lakh or + in the unit box.`)}#s-${id}`);
  const v = validateDocument('metric', { ...d.data, ...patch });
  if (!v.ok) redirect(`${STATS}?error=${encodeURIComponent(`“${patch.label || 'Card'}”: ${Object.values(v.errors)[0]}`)}#s-${id}`);
  const { error } = await db.rpc('cms_save_draft', { p_entry_id: id, p_expected_version: d.version, p_data: v.data as never });
  if (error) redirect(`${STATS}?error=${encodeURIComponent(dbMessage(error, 'The card could not be saved.'))}`);
  redirect(`${STATS}?done=saved#s-${id}`);
}

/** Publishes every statistics card that has unpublished changes, then refreshes the pages that show them. */
export async function publishStatisticsAction() {
  const auth = await staffFor('content.publish');
  if ('error' in auth) redirect(`${STATS}?error=${encodeURIComponent(auth.error)}`);
  const db = auth.staff.db;
  const { data } = await db.from('content_entries').select('id, slug, status, published_version, content_drafts(version)').eq('kind', 'metric').neq('status', 'archived');
  const failed: string[] = [];
  let n = 0;
  for (const r of (data ?? []) as any[]) {
    const ver = (Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts)?.version;
    if (r.status === 'published' && ver === r.published_version) continue;
    const res = await publishEntry(db, r.id, ver, 'Statistics updated');
    if (res.ok) n++;
    else failed.push(`${r.slug}: ${res.message}`);
  }
  for (const p of ['/', '/about', '/placements']) revalidatePath(p);
  if (failed.length) redirect(`${STATS}?error=${encodeURIComponent(`${n} published. Not published: ${failed.join(' ')}`.slice(0, 600))}`);
  redirect(`${STATS}?done=${n ? 'published' : 'nothing'}`);
}
