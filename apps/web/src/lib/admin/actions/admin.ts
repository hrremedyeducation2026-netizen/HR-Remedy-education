'use server';

import { cataloguePath } from '@hrri/content/paths';
import { createHash, randomUUID } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getLandingPage } from '@hrri/content';
import { dbMessage, staffFor, type Staff } from '@/lib/admin/auth';
import { isStaffRole, type StaffRole } from '@/lib/admin/permissions';
import { ALLOWED_MIME, EXT, FOLDERS, inspectUpload, isFolder, MAX_BYTES, safeFileStem } from '@/lib/media/inspect';
import { siteOrigin } from '@/lib/server/config';
import { createServiceSupabase } from '@/lib/supabase/service';

const uuid = (v: FormDataEntryValue | null) => (typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v) ? v : null);
const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max);
const go = (path: string, q: Record<string, string>) => redirect(`${path}${path.includes('?') ? '&' : '?'}${new URLSearchParams(q)}`);
const back = (fd: FormData, fallback: string) => {
  const b = String(fd.get('back') ?? '');
  return /^\/admin(\/[\w\-/]*)?(\?[\w\-=&%.+]*)?$/.test(b) ? b : fallback;
};

/** The session's latest sign-in or re-authentication, from the access token's amr claim. */
async function authAgeSeconds(staff: Staff): Promise<number> {
  const { data } = await staff.db.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return Infinity;
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as { amr?: { timestamp: number }[] };
    const last = Math.max(...(payload.amr ?? []).map((a) => a.timestamp));
    return Number.isFinite(last) ? Date.now() / 1000 - last : Infinity;
  } catch {
    return Infinity;
  }
}

// ── Staff (owner only; the database enforces owner + fresh sign-in + no self-change) ─────────────
export async function inviteStaffAction(fd: FormData) {
  const auth = await staffFor('staff.manage');
  if ('error' in auth) go('/admin/staff', { error: auth.error });
  const { staff } = auth as { staff: Staff };
  if ((await authAgeSeconds(staff)) > 900) redirect('/admin/account/confirm?next=/admin/staff');
  const email = str(fd, 'email', 160).toLowerCase();
  const name = str(fd, 'name', 80);
  const roles = fd.getAll('roles').map(String).filter(isStaffRole) as StaffRole[];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) go('/admin/staff', { error: 'Enter a valid email address.' });
  if (name.length < 2) go('/admin/staff', { error: 'Enter the person’s name.' });
  if (!roles.length) go('/admin/staff', { error: 'Choose at least one role.' });
  const svc = createServiceSupabase();
  if (!svc) go('/admin/staff', { error: 'Inviting is not configured on this deployment.' });
  // The secret key is used only to create the auth account and send the invitation. The role grant
  // below runs as the signed-in owner, so the database decides whether it is allowed.
  let userId: string | null = null;
  const inv = await svc!.auth.admin.inviteUserByEmail(email, { redirectTo: `${siteOrigin()}/admin/auth/confirm?next=/admin/reset-password` });
  if (inv.data?.user) userId = inv.data.user.id;
  else if (inv.error && /already|registered|exists/i.test(inv.error.message)) {
    for (let page = 1; page <= 20 && !userId; page++) {
      const { data } = await svc!.auth.admin.listUsers({ page, perPage: 200 });
      userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id ?? null;
      if (!data.users.length) break;
    }
  }
  if (!userId) go('/admin/staff', { error: 'The invitation could not be sent. Check the address and try again.' });
  const { error } = await staff.db.rpc('admin_save_staff_member', { p_user_id: userId!, p_display_name: name, p_roles: roles, p_active: true });
  if (error) go('/admin/staff', { error: dbMessage(error) });
  revalidatePath('/admin/staff');
  go('/admin/staff', { done: inv.data?.user ? 'invited' : 'updated' });
}

export async function saveStaffAction(fd: FormData) {
  const auth = await staffFor('staff.manage');
  if ('error' in auth) go('/admin/staff', { error: auth.error });
  const { staff } = auth as { staff: Staff };
  if ((await authAgeSeconds(staff)) > 900) redirect('/admin/account/confirm?next=/admin/staff');
  const id = uuid(fd.get('userId'));
  if (!id) go('/admin/staff', { error: 'Choose a staff member.' });
  const roles = fd.getAll('roles').map(String).filter(isStaffRole) as StaffRole[];
  const active = fd.get('active') === 'on';
  if (active && !roles.length) go('/admin/staff', { error: 'Choose at least one role, or turn access off.' });
  const { error } = await staff.db.rpc('admin_save_staff_member', { p_user_id: id!, p_display_name: str(fd, 'name', 80), p_roles: roles, p_active: active });
  if (error) go('/admin/staff', { error: dbMessage(error) });
  revalidatePath('/admin/staff');
  go('/admin/staff', { done: 'updated' });
}

// ── Redirects ────────────────────────────────────────────────────────────────
export async function saveRedirectAction(fd: FormData) {
  const auth = await staffFor('seo.edit');
  if ('error' in auth) go('/admin/seo', { error: auth.error });
  const { staff } = auth as { staff: Staff };
  const source = str(fd, 'source').split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const destination = str(fd, 'destination', 500);
  const code = Number(fd.get('code'));
  if (![301, 302, 307, 308].includes(code)) go('/admin/seo', { error: 'Choose a redirect type.' });
  if (getLandingPage(source)?.status === 'published' || cataloguePath(source)) go('/admin/seo', { error: 'That address is a live page of its own, so it cannot be redirected.' });
  const { error } = await staff.db.from('redirects').insert({ source_path: source, destination, status_code: code, reason: str(fd, 'reason', 200) || null, created_by: staff.id });
  if (error) go('/admin/seo', { error: dbMessage(error, 'The redirect could not be saved.') });
  revalidateTag('cms', { expire: 0 });
  go('/admin/seo', { done: 'redirect' });
}

export async function toggleRedirectAction(fd: FormData) {
  const auth = await staffFor('seo.edit');
  if ('error' in auth) go('/admin/seo', { error: auth.error });
  const id = uuid(fd.get('id'));
  const { error } = await (auth as { staff: Staff }).staff.db.from('redirects').update({ active: fd.get('active') === '1' }).eq('id', id!);
  if (error) go('/admin/seo', { error: dbMessage(error) });
  revalidateTag('cms', { expire: 0 });
  go(back(fd, '/admin/seo'), { done: 'redirect' });
}

// ── Organisations ────────────────────────────────────────────────────────────
const REL = ['client', 'employer', 'recruiter', 'training_partner', 'placement_partner', 'academic_partner', 'tool_vendor'] as const;

export async function saveOrganisationAction(fd: FormData) {
  const auth = await staffFor('content.edit');
  if ('error' in auth) go('/admin/organisations', { error: auth.error });
  const { staff } = auth as { staff: Staff };
  const name = str(fd, 'name', 140);
  const slug = (str(fd, 'slug', 140) || name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const website = str(fd, 'website', 300);
  const logo = str(fd, 'logoUrl', 500);
  const rels = fd.getAll('relationships').map(String).filter((r): r is (typeof REL)[number] => (REL as readonly string[]).includes(r));
  if (name.length < 2) go('/admin/organisations', { error: 'Enter the organisation name.' });
  if (website && !/^https:\/\/[^\s<>"]+$/.test(website)) go('/admin/organisations', { error: 'The website must start with https://' });
  if (logo && !/^(https:\/\/[^\s<>"]+|\/media\/[A-Za-z0-9/_.-]+)$/.test(logo)) go('/admin/organisations', { error: 'Use a logo from the media library.' });
  const { data, error } = await staff.db.from('organisations').insert({ name, slug, website: website || null, logo_url: logo || null, sector: str(fd, 'sector', 80) || null, status: 'draft' }).select('id').single();
  if (error || !data) go('/admin/organisations', { error: dbMessage(error, 'The organisation could not be saved.') });
  if (rels.length) await staff.db.from('organisation_relationships').insert(rels.map((relationship) => ({ organisation_id: data!.id, relationship })));
  go('/admin/organisations', { done: 'created' });
}

export async function updateOrganisationAction(fd: FormData) {
  const op = String(fd.get('op'));
  const auth = await staffFor(op === 'status' || op === 'featured' ? 'content.publish' : 'content.edit');
  const to = back(fd, '/admin/organisations');
  if ('error' in auth) go(to, { error: auth.error });
  const db = (auth as { staff: Staff }).staff.db;
  const ids = fd.getAll('ids').map((v) => uuid(v)).filter(Boolean) as string[];
  if (!ids.length) go(to, { error: 'Select at least one organisation.' });
  if (ids.length > 200) go(to, { error: 'Change up to 200 organisations at a time.' });
  let error: unknown = null;
  if (op === 'status') {
    const status = String(fd.get('value'));
    if (!['draft', 'published', 'archived'].includes(status)) go(to, { error: 'Choose a status.' });
    ({ error } = await db.from('organisations').update({ status: status as 'draft' }).in('id', ids));
  } else if (op === 'featured') {
    ({ error } = await db.from('organisations').update({ featured: fd.get('value') === '1' }).in('id', ids));
  } else go(to, { error: 'Unknown change.' });
  if (error) go(to, { error: dbMessage(error as never) });
  revalidateTag('cms', { expire: 0 });
  go(to, { done: 'updated' });
}

// ── Media library ────────────────────────────────────────────────────────────
export interface UploadTicket {
  ok: boolean;
  message?: string;
  path?: string;
  signedUrl?: string;
}

/** Step 1: a short-lived signed URL to upload straight to the private drafts bucket (no 4.5 MB function limit). */
export async function createUploadAction(input: { name: string; type: string; size: number; folder: string }): Promise<UploadTicket> {
  const auth = await staffFor('media.upload');
  if ('error' in auth) return { ok: false, message: auth.error };
  if (!(ALLOWED_MIME as readonly string[]).includes(input.type)) return { ok: false, message: `${input.name}: this file type is not allowed.` };
  if (!(input.size > 0 && input.size <= MAX_BYTES)) return { ok: false, message: `${input.name}: files can be up to 20 MB.` };
  if (!isFolder(input.folder)) return { ok: false, message: 'Choose a folder.' };
  const now = new Date();
  const path = `${input.folder}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}-${safeFileStem(input.name)}.${EXT[input.type as keyof typeof EXT]}`;
  const { data, error } = await (auth as { staff: Staff }).staff.db.storage.from('media-drafts').createSignedUploadUrl(path);
  if (error || !data) return { ok: false, message: 'The upload could not be started. Try again.' };
  return { ok: true, path, signedUrl: data.signedUrl };
}

/** Step 2: inspect the uploaded bytes on the server and register the asset as a draft. */
export async function finaliseUploadAction(input: { path: string; claimedType: string; folder: string; title: string }): Promise<{ ok: boolean; message: string; duplicateOf?: string }> {
  const auth = await staffFor('media.upload');
  if ('error' in auth) return { ok: false, message: auth.error };
  const { staff } = auth as { staff: Staff };
  if (!/^[a-z]+\/\d{4}\/\d{2}\/[0-9a-f-]{36}-[a-z0-9-]+\.[a-z]{3,4}$/.test(input.path) || !isFolder(input.folder) || !input.path.startsWith(`${input.folder}/`)) return { ok: false, message: 'Upload not recognised.' };
  const store = staff.db.storage.from('media-drafts');
  const { data: blob, error } = await store.download(input.path);
  if (error || !blob) return { ok: false, message: 'The uploaded file could not be read. Upload it again.' };
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const check = inspectUpload(bytes, input.claimedType);
  if (!check.ok) {
    await store.remove([input.path]);
    return { ok: false, message: check.message };
  }
  const checksum = createHash('sha256').update(bytes).digest('hex');
  const { data: dup } = await staff.db.from('media_assets').select('id, title').eq('checksum_sha256', checksum).limit(1);
  const title = input.title.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 160) || input.path.split('/').pop()!.replace(/^[0-9a-f-]{37}/, '');
  const { error: insErr } = await staff.db.from('media_assets').insert({
    bucket: 'media-drafts',
    object_path: input.path,
    folder: input.folder,
    mime_type: check.mime,
    size_bytes: bytes.length,
    width: check.width,
    height: check.height,
    checksum_sha256: checksum,
    title,
    uploaded_by: staff.id,
  });
  if (insErr) {
    await store.remove([input.path]);
    return { ok: false, message: dbMessage(insErr, 'The file could not be added to the library.') };
  }
  revalidatePath('/admin/media');
  return dup?.length ? { ok: true, message: `${title}: added. The same file is already in the library as “${dup[0].title}”.`, duplicateOf: dup[0].id } : { ok: true, message: `${title}: added as a draft. Add alt text, then approve it to use it on the website.` };
}

export async function updateMediaAction(fd: FormData) {
  const to = back(fd, '/admin/media');
  const auth = await staffFor('media.upload');
  if ('error' in auth) go(to, { error: auth.error });
  const id = uuid(fd.get('id'));
  const tags = str(fd, 'tags', 300).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 20);
  const { error } = await (auth as { staff: Staff }).staff.db.from('media_assets').update({ title: str(fd, 'title', 160), alt_text: str(fd, 'alt', 300), caption: str(fd, 'caption', 300), tags }).eq('id', id!);
  if (error) go(to, { error: dbMessage(error) });
  go(to, { done: 'saved' });
}

/** Approve: copy from the private drafts bucket to the folder's public bucket and record the public URL. */
export async function approveMediaAction(fd: FormData) {
  const to = back(fd, '/admin/media');
  const auth = await staffFor('media.approve');
  if ('error' in auth) go(to, { error: auth.error });
  const { staff } = auth as { staff: Staff };
  const id = uuid(fd.get('id'));
  const { data: a } = await staff.db.from('media_assets').select('id, bucket, object_path, folder, mime_type, alt_text, approval').eq('id', id!).single();
  if (!a) go(to, { error: 'This file no longer exists.' });
  if (a!.mime_type.startsWith('image/') && !a!.alt_text.trim() && a!.folder !== 'logos') go(to, { error: 'Add alt text before approving an image (describe what it shows).' });
  if (a!.approval === 'approved') go(to, { done: 'approved' });
  const bucket = FOLDERS[isFolder(a!.folder) ? a!.folder : 'general'].bucket;
  const { data: blob, error: dlErr } = await staff.db.storage.from('media-drafts').download(a!.object_path);
  if (dlErr || !blob) go(to, { error: 'The draft file could not be read.' });
  const { error: upErr } = await staff.db.storage.from(bucket).upload(a!.object_path, blob!, { contentType: a!.mime_type, upsert: false, cacheControl: '31536000' });
  if (upErr && !/exists/i.test(upErr.message)) go(to, { error: 'The file could not be published to the website bucket.' });
  const publicUrl = staff.db.storage.from(bucket).getPublicUrl(a!.object_path).data.publicUrl;
  const { error } = await staff.db.from('media_assets').update({ approval: 'approved', bucket, public_url: publicUrl, approved_by: staff.id, approved_at: new Date().toISOString() }).eq('id', a!.id);
  if (error) go(to, { error: dbMessage(error) });
  await staff.db.storage.from('media-drafts').remove([a!.object_path]);
  go(to, { done: 'approved' });
}

export async function deleteMediaAction(fd: FormData) {
  const to = back(fd, '/admin/media');
  const auth = await staffFor('media.approve');
  if ('error' in auth) go(to, { error: auth.error });
  const { staff } = auth as { staff: Staff };
  const id = uuid(fd.get('id'));
  if (fd.get('confirm') !== 'yes') go(to, { error: 'To delete a file, tick “Delete permanently” first. Deleting cannot be undone.' });
  const { data: uses } = await staff.db.rpc('media_usage_count', { p_asset_id: id! });
  if ((uses ?? 0) > 0) go(to, { error: `This file is used in ${uses} place${uses === 1 ? '' : 's'}. Replace it there first.` });
  const { data: a } = await staff.db.from('media_assets').select('bucket, object_path').eq('id', id!).single();
  if (!a) go(to, { done: 'deleted' });
  const { error } = await staff.db.from('media_assets').delete().eq('id', id!);
  if (error) go(to, { error: dbMessage(error) });
  await staff.db.storage.from(a!.bucket).remove([a!.object_path]);
  go(to, { done: 'deleted' });
}
