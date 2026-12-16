'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { isContentKind, publishBlockers, validateDocument, type ContentKind } from '@/lib/cms/kinds';
import { dbMessage, staffFor } from '../auth';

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
  for (const p of paths) if (p) revalidatePath(p);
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

export async function publishAction(_: EditorState, fd: FormData): Promise<EditorState> {
  const id = uuid(fd.get('id'));
  const version = Number(fd.get('version'));
  if (!id || !Number.isInteger(version)) return { message: 'Reload the page and try again.' };
  const auth = await staffFor('content.publish');
  if ('error' in auth) return { message: auth.error };
  const db = auth.staff.db;
  const { data: row } = await db.from('content_entries').select('kind, path, content_drafts(data, version)').eq('id', id).single();
  const draft = (row as any)?.content_drafts;
  const d = (Array.isArray(draft) ? draft[0] : draft) as { data: Record<string, unknown>; version: number } | undefined;
  if (!row || !d) return { message: 'This item no longer exists.' };
  if (d.version !== version) return { message: 'This item changed after you opened it. Reload before publishing.', version };
  const blockers = publishBlockers(row.kind as ContentKind, d.data);
  if (blockers.length) return { message: `Not published yet: ${blockers.join(' ')}`, version };
  const { data, error } = await db.rpc('cms_publish_entry', { p_entry_id: id, p_expected_version: version, p_note: String(fd.get('note') ?? '').slice(0, 300) || undefined });
  if (error) return { message: dbMessage(error, 'The item could not be published.'), version };
  const r = data as { path?: string | null; oldPath?: string | null };
  invalidatePublic([r.path, r.oldPath, row.path]);
  revalidatePath(`/admin/entries/${id}`);
  return { ok: true, message: r.path ? `Published. Live at ${r.path}` : 'Published.', version, status: 'published' };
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
