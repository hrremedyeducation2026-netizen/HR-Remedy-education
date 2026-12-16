import { notFound } from 'next/navigation';
import { Badge, btn, inputCls, ist, labelCls, Notice, PageHeader } from '@/components/admin/ui';
import { RetainingForm } from '@/components/admin/RetainingForm';
import { addNoteAction, assignLeadAction, retryNotificationAction, updateLeadAction } from '@/lib/admin/actions/leads';
import { requireStaff, getStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { LEAD_STATUSES, STATUS_LABEL, WINDOW_LABEL } from '../shared';

/** The reference, not the learner's name, goes in the tab title (titles end up in browser history). */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  if (!staff || !/^[0-9a-f-]{36}$/.test(id)) return { title: 'Enquiry' };
  const { data } = await staff.db.from('leads').select('reference').eq('id', id).maybeSingle();
  return { title: data?.reference ? `Enquiry ${data.reference}` : 'Enquiry' };
}

const DONE: Record<string, string> = { updated: 'Status saved.', assigned: 'Assignment saved.', noted: 'Note added.', retry: 'Notification queued to send again.' };
const PURPOSE: Record<string, string> = { staff_enquiry: 'Staff enquiry email', student_acknowledgement: 'Learner acknowledgement email' };
const OUTBOX_LABEL: Record<string, string> = { pending: 'waiting to send', processing: 'sending', sent: 'sent', failed: 'failed', uncertain: 'delivery unknown', suppressed: 'not sent (test or preview)' };
const EVENT: Record<string, string> = { created: 'Enquiry received', repeat_submission: 'Repeat enquiry received', status: 'Status changed', assignment: 'Assigned', follow_up: 'Follow-up date set', note: 'Note added', retry: 'Notification retry requested', notification: 'Email notification' };

const dateIst = (iso: string | null) => (iso ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso)) : '');
const timeIst = (iso: string | null) => (iso ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso)) : '');

export default async function EnquiryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string; error?: string }> }) {
  const staff = await requireStaff('leads.view');
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: l } = await staff.db.from('leads').select('*').eq('id', id).maybeSingle();
  if (!l) notFound();
  const [events, notes, outbox, directory, dup] = await Promise.all([
    staff.db.from('lead_events').select('id, kind, from_value, to_value, occurred_at, actor_id').eq('lead_id', id).order('occurred_at', { ascending: false }).limit(100),
    staff.db.from('lead_notes').select('id, body, created_at, author_id').eq('lead_id', id).order('created_at', { ascending: false }).limit(100),
    staff.db.from('notification_outbox').select('id, purpose, status, attempts, last_error, sent_at, next_attempt_at, updated_at').eq('lead_id', id).order('created_at'),
    can(staff.roles, 'leads.assign') ? staff.db.rpc('staff_directory') : Promise.resolve({ data: [] as { user_id: string; display_name: string; roles: string[] }[] }),
    l.likely_duplicate_of ? staff.db.from('leads').select('id, reference, created_at').eq('id', l.likely_duplicate_of).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const people = new Map((directory.data ?? []).map((p) => [p.user_id, p.display_name]));
  people.set(staff.id, staff.displayName ?? 'You');
  const counsellors = (directory.data ?? []).filter((p) => p.roles.includes('counsellor') || p.roles.includes('owner'));
  const ten = l.mobile_e164.replace(/^\+91/, '');
  const consentAt = l.consent_at ? ist(l.consent_at) : null;

  return (
    <>
      <PageHeader
        title={l.full_name}
        crumbs={[{ href: '/admin', label: 'Dashboard' }, { href: '/admin/enquiries', label: 'Enquiries' }]}
        description={<span className="flex flex-wrap items-center gap-2"><Badge value={l.status} label={STATUS_LABEL[l.status]} /> <span>{l.reference}</span> <span>Received {ist(l.created_at)}</span></span>}
        actions={<a className={btn('gold', 'sm')} href={`tel:+91${ten}`}>Call +91 {ten.slice(0, 5)} {ten.slice(5)}</a>}
      />
      <div className="mb-5 space-y-3">
        {sp.done && DONE[sp.done] ? <Notice kind="success" role="status">{DONE[sp.done]}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
        {dup.data ? <Notice kind="warning">This person enquired before ({dup.data.reference}, {ist(dup.data.created_at)}). <a className="underline" href={`/admin/enquiries/${dup.data.id}`}>Open the earlier enquiry</a></Notice> : null}
      </div>
      <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <section aria-labelledby="h-details" className="rounded-lg border border-line bg-white p-5">
            <h2 id="h-details" className="mb-3 font-sans text-base font-semibold leading-snug text-brand-950">Enquiry details</h2>
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                ['Mobile', `+91 ${ten}`],
                ['Email', l.email ?? 'Not given'],
                ['Programme', l.programme_label],
                ['Learning mode', l.learning_mode ?? 'No preference'],
                ['City', l.city ?? 'Not given'],
                ['Preferred callback', l.callback_window ? WINDOW_LABEL[l.callback_window] : 'Not given'],
                ['Consent to contact', l.consent_given ? `Given${consentAt ? ` at ${consentAt}` : ''} (${l.consent_text_version ?? 'text version not recorded'})` : 'Not collected'],
                ['Form', `${l.source_form}${l.source_route ? ` on ${l.source_route}` : ''}`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-ink-soft">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-5 text-sm font-semibold text-ink-soft">Message</h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm">{l.message || 'No message.'}</p>
          </section>

          <section aria-labelledby="h-notes" className="space-y-3">
            <h2 id="h-notes" className="font-sans text-base font-semibold leading-snug text-brand-950">Notes</h2>
            <RetainingForm id="add-note" action={addNoteAction} className="space-y-2">
              <input type="hidden" name="id" value={l.id} />
              <label htmlFor="note" className={labelCls}>Add a note <span className="font-normal text-ink-muted">(only staff who can see this enquiry can read it)</span></label>
              <textarea id="note" name="body" rows={3} maxLength={4000} required className={inputCls} />
              <button type="submit" className={btn('primary', 'sm')}>Add note</button>
            </RetainingForm>
            {notes.data?.length ? (
              <ol className="space-y-3">
                {notes.data.map((n) => (
                  <li key={n.id} className="rounded-md border border-line bg-white p-3 text-sm">
                    <p className="whitespace-pre-wrap break-words">{n.body}</p>
                    <p className="mt-1 text-xs text-ink-muted">{people.get(n.author_id ?? '') ?? 'Staff member'} · {ist(n.created_at)}</p>
                  </li>
                ))}
              </ol>
            ) : <p className="text-sm text-ink-muted">No notes yet.</p>}
          </section>

          <section aria-labelledby="h-timeline">
            <h2 id="h-timeline" className="mb-2 font-sans text-base font-semibold leading-snug text-brand-950">Timeline</h2>
            <ol className="space-y-2 border-l-2 border-brand-100 pl-4 text-sm">
              {(events.data ?? []).map((e) => (
                <li key={e.id}>
                  <span className="font-semibold">{EVENT[e.kind] ?? e.kind}</span>
                  {e.kind === 'notification' && e.to_value ? `: ${PURPOSE[e.to_value.split(':')[0]] ?? ''} ${e.to_value.split(':')[1] ?? ''}` : e.kind === 'status' ? ` from ${STATUS_LABEL[e.from_value ?? ''] ?? e.from_value} to ${STATUS_LABEL[e.to_value ?? ''] ?? e.to_value}` : e.kind === 'assignment' ? ` to ${people.get(e.to_value ?? '') ?? (e.to_value ? 'a staff member' : 'nobody')}` : ''}
                  <span className="block text-xs text-ink-muted">{ist(e.occurred_at)}{e.actor_id ? ` · ${people.get(e.actor_id) ?? 'Staff member'}` : ''}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6" aria-label="Follow-up and notifications">
          <form action={updateLeadAction} className="space-y-3 rounded-lg border border-line bg-white p-4">
            <h2 className="font-sans text-base font-semibold leading-snug text-brand-950">Follow-up</h2>
            <input type="hidden" name="id" value={l.id} />
            <div>
              <label htmlFor="status" className={labelCls}>Status</label>
              <select id="status" name="status" defaultValue={l.status} className={inputCls}>
                {LEAD_STATUSES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </div>
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className={labelCls}>Next follow-up (IST)</legend>
              <div>
                <label htmlFor="fd" className="sr-only">Date</label>
                <input id="fd" name="followDate" type="date" defaultValue={dateIst(l.next_follow_up_at)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="ft" className="sr-only">Time</label>
                <input id="ft" name="followTime" type="time" defaultValue={timeIst(l.next_follow_up_at) || '10:00'} className={inputCls} />
              </div>
            </fieldset>
            {l.next_follow_up_at ? (
              <div className="flex items-center gap-2">
                <input id="cf" name="clearFollowUp" type="checkbox" className="size-4 accent-brand-700" />
                <label htmlFor="cf" className="text-sm">Clear the follow-up date</label>
              </div>
            ) : null}
            <button type="submit" className={btn('primary', 'sm')}>Save follow-up</button>
          </form>

          {can(staff.roles, 'leads.assign') ? (
            <form action={assignLeadAction} className="space-y-3 rounded-lg border border-line bg-white p-4">
              <h2 className="font-sans text-base font-semibold leading-snug text-brand-950">Assigned counsellor</h2>
              <input type="hidden" name="id" value={l.id} />
              <label htmlFor="assignee" className="sr-only">Assigned counsellor</label>
              <select id="assignee" name="assignee" defaultValue={l.assignee_id ?? ''} className={inputCls}>
                <option value="">Not assigned</option>
                {counsellors.map((p) => <option key={p.user_id} value={p.user_id}>{p.display_name}</option>)}
              </select>
              <button type="submit" className={btn('secondary', 'sm')}>Save assignment</button>
            </form>
          ) : null}

          <section aria-labelledby="h-notify" className="rounded-lg border border-line bg-white p-4">
            <h2 id="h-notify" className="mb-2 font-sans text-base font-semibold leading-snug text-brand-950">Email notifications</h2>
            {outbox.data?.length ? (
              <ul className="space-y-3 text-sm">
                {outbox.data.map((o) => (
                  <li key={o.id}>
                    <p className="font-semibold">{PURPOSE[o.purpose] ?? o.purpose}</p>
                    <p>
                      <Badge value={o.status} label={OUTBOX_LABEL[o.status] ?? o.status} /> {o.attempts ? <span className="text-ink-muted">{o.attempts} attempt{o.attempts === 1 ? '' : 's'}</span> : null}
                    </p>
                    {o.sent_at ? <p className="text-xs text-ink-muted">Sent {ist(o.sent_at)}</p> : null}
                    {o.status === 'pending' && o.attempts ? <p className="text-xs text-ink-muted">Next attempt {ist(o.next_attempt_at)}</p> : null}
                    {o.status === 'uncertain' ? <p className="text-xs text-ink-soft">The provider did not confirm delivery in time. It may have been sent: check the staff inbox before retrying.</p> : null}
                    {o.last_error ? <p className="text-xs text-ink-soft">{o.last_error.slice(0, 200)}</p> : null}
                    {can(staff.roles, 'leads.retry') && ['failed', 'uncertain', 'suppressed'].includes(o.status) ? (
                      <form action={retryNotificationAction} className="mt-1">
                        <input type="hidden" name="id" value={l.id} />
                        <input type="hidden" name="notificationId" value={o.id} />
                        <button type="submit" className={btn('ghost', 'sm')}>Send again<span className="sr-only"> {PURPOSE[o.purpose] ?? o.purpose}</span></button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink-muted">No notifications for this enquiry.</p>}
          </section>
        </aside>
      </div>
    </>
  );
}
