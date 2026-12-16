'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { dbMessage, staffFor } from '@/lib/admin/auth';

const STATUSES = ['new', 'contacted', 'follow_up', 'interested', 'enrolled', 'closed', 'invalid'] as const;
type LeadStatus = (typeof STATUSES)[number];
const uuid = (v: FormDataEntryValue | null) => (typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v) ? v : null);
const back = (id: string, q: string) => redirect(`/admin/enquiries/${id}?${q}`);

/** Status and follow-up date (IST date + time from the form → stored as UTC). */
export async function updateLeadAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) redirect('/admin/enquiries');
  const auth = await staffFor('leads.view');
  if ('error' in auth) back(id, `error=${encodeURIComponent(auth.error)}`);
  const status = String(fd.get('status')) as LeadStatus;
  if (!STATUSES.includes(status)) back(id, 'error=Choose+a+valid+status.');
  const date = String(fd.get('followDate') ?? '');
  const time = String(fd.get('followTime') || '10:00');
  const clear = fd.get('clearFollowUp') === 'on';
  let next: string | null = null;
  if (!clear && date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) back(id, 'error=Enter+a+valid+follow-up+date.');
    next = new Date(`${date}T${time}:00+05:30`).toISOString();
  }
  const { error } = await (auth as any).staff.db.rpc('lead_update', { p_lead_id: id, p_status: status, p_next_follow_up_at: next as string, p_clear_follow_up: clear });
  if (error) back(id, `error=${encodeURIComponent(dbMessage(error))}`);
  revalidatePath('/admin/enquiries');
  back(id, 'done=updated');
}

export async function assignLeadAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) redirect('/admin/enquiries');
  const auth = await staffFor('leads.assign');
  if ('error' in auth) back(id, `error=${encodeURIComponent(auth.error)}`);
  const assignee = uuid(fd.get('assignee'));
  const { error } = await (auth as any).staff.db.rpc('lead_assign', { p_lead_id: id, p_assignee: assignee as string });
  if (error) back(id, `error=${encodeURIComponent(dbMessage(error))}`);
  revalidatePath('/admin/enquiries');
  back(id, 'done=assigned');
}

export async function addNoteAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  if (!id) redirect('/admin/enquiries');
  const auth = await staffFor('leads.view');
  if ('error' in auth) back(id, `error=${encodeURIComponent(auth.error)}`);
  const body = String(fd.get('body') ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (!body) back(id, 'error=Write+a+note+first.');
  if (body.length > 4000) back(id, 'error=Notes+can+be+up+to+4%2C000+characters.');
  const { error } = await (auth as any).staff.db.rpc('lead_add_note', { p_lead_id: id, p_body: body });
  if (error) back(id, `error=${encodeURIComponent(dbMessage(error))}`);
  back(id, 'done=noted');
}

/** Controlled retry of a failed, uncertain or suppressed notification (same event row, audited). */
export async function retryNotificationAction(fd: FormData) {
  const id = uuid(fd.get('id'));
  const nid = uuid(fd.get('notificationId'));
  if (!id || !nid) redirect('/admin/enquiries');
  const auth = await staffFor('leads.retry');
  if ('error' in auth) back(id, `error=${encodeURIComponent(auth.error)}`);
  const { error } = await (auth as any).staff.db.rpc('notification_retry', { p_notification_id: nid });
  if (error) back(id, `error=${encodeURIComponent(dbMessage(error))}`);
  back(id, 'done=retry');
}
