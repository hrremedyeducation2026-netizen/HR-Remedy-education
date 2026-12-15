'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { LEAD_PRIORITIES, LEAD_STATUS_LABELS, LEAD_STATUSES, type LeadStatus } from '@hrri/shared';
import { ApiError, apiFetch } from '@/lib/client';
import { Button } from '../ui/Button';
import { can, DataTable, dt, Loading, PageTitle, Pager, Stat, useApi, useMe } from './PortalShell';

 

const statusLabel = (s: string) => LEAD_STATUS_LABELS[s as LeadStatus] ?? s;
const telHref = (m?: string) => (m ? `tel:+91${m.replace(/\D/g, '').slice(-10)}` : undefined);
const waHref = (m?: string) => (m ? `https://wa.me/91${m.replace(/\D/g, '').slice(-10)}` : undefined);

function LeadLink({ lead }: { lead: any }) {
  if (!lead) return <span className="text-ink-muted">Removed lead</span>;
  return (
    <Link href={`/counsellor/leads/${lead._id}`} className="font-semibold text-brand-700 hover:underline">
      {lead.fullName}
    </Link>
  );
}

function FollowUpList({ items, reload, empty }: { items: any[]; reload: () => void; empty: string }) {
  if (!items.length) return <p className="text-ink-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((f) => (
        <li key={f._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <LeadLink lead={f.leadId} />
            <p className="text-sm text-ink-muted">
              {dt(f.dueAt, true)}
              {f.leadId?.programme && ` · ${f.leadId.programme}`}
              {f.note && ` · ${f.note}`}
            </p>
          </div>
          <div className="flex gap-2">
            {f.leadId?.mobile && (
              <a href={telHref(f.leadId.mobile)} className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold hover:border-brand-700">
                Call<span className="sr-only"> {f.leadId.fullName}</span>
              </a>
            )}
            <Button size="sm" variant="secondary" onClick={() => apiFetch(`/counsellor/follow-ups/${f._id}/done`, { method: 'POST', json: {} }).then(reload)}>
              Done<span className="sr-only">: follow-up with {f.leadId?.fullName}</span>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function LeadMiniList({ leads, empty }: { leads: any[]; empty: string }) {
  if (!leads.length) return <p className="text-ink-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
      {leads.map((l) => (
        <li key={l._id} className="flex flex-wrap items-center justify-between gap-2 p-4">
          <div>
            <LeadLink lead={l} />
            <p className="text-sm text-ink-muted">
              {l.programme || 'No programme'} · {statusLabel(l.status)} · {dt(l.createdAt)}
            </p>
          </div>
          {l.priority === 'urgent' || l.priority === 'high' ? <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-accent">{l.priority}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function CounsellorToday() {
  const { data, error, reload } = useApi<any>('/counsellor/today');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>My Today&apos;s Tasks</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Follow-ups today" value={data.followUpsToday.length} />
        <Stat label="Overdue follow-ups" value={data.overdue.length} />
        <Stat label="New leads" value={data.newLeads.length} />
        <Stat label="Enrolled this month" value={data.enrolledThisMonth} />
      </div>
      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section aria-labelledby="t-over">
          <h2 id="t-over" className="mb-3 text-2xl">
            Overdue
          </h2>
          <FollowUpList items={data.overdue} reload={reload} empty="Nothing overdue. Well done." />
        </section>
        <section aria-labelledby="t-today">
          <h2 id="t-today" className="mb-3 text-2xl">
            Follow-ups due today
          </h2>
          <FollowUpList items={data.followUpsToday} reload={reload} empty="No follow-ups due today." />
        </section>
        <section aria-labelledby="t-new">
          <h2 id="t-new" className="mb-3 text-2xl">
            New leads to call
          </h2>
          <LeadMiniList leads={data.newLeads} empty="No new leads." />
        </section>
        <section aria-labelledby="t-coun">
          <h2 id="t-coun" className="mb-3 text-2xl">
            Counselling scheduled
          </h2>
          <LeadMiniList leads={data.counselling} empty="No counselling sessions scheduled." />
        </section>
        <section aria-labelledby="t-int">
          <h2 id="t-int" className="mb-3 text-2xl">
            Interested, not yet paid
          </h2>
          <LeadMiniList leads={data.interestedNoPayment} empty="None right now." />
        </section>
        <section aria-labelledby="t-enq">
          <h2 id="t-enq" className="mb-3 text-2xl">
            Latest enquiries
          </h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {data.recentEnquiries.map((e: any) => (
              <li key={e._id} className="p-4 text-sm">
                <Link href={`/counsellor/leads/${e.leadId}`} className="font-semibold text-brand-700 hover:underline">
                  {e.fullName}
                </Link>{' '}
                · {e.type} {e.programme && `· ${e.programme}`}
                <span className="block text-ink-muted">
                  {dt(e.createdAt, true)} {e.attribution?.landingPage && `· from ${e.attribution.landingPage}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section aria-labelledby="t-pipe" className="mt-10">
        <h2 id="t-pipe" className="mb-3 text-2xl">
          My pipeline
        </h2>
        <ul className="flex flex-wrap gap-2">
          {LEAD_STATUSES.map((s) => (
            <li key={s}>
              <Link href={`/counsellor/leads?status=${s}`} className="inline-flex gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-brand-700">
                {statusLabel(s)} <strong>{data.statusCounts[s] ?? 0}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function LeadList({ initialStatus }: { initialStatus?: string }) {
  const id = useId();
  const me = useMe();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(initialStatus ?? '');
  const [assigned, setAssigned] = useState('');
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), limit: '25', ...(q ? { q } : {}), ...(status ? { status } : {}), ...(assigned ? { assigned } : {}) });
  const { data, error } = useApi<any>(`/counsellor/leads?${params}`);
  return (
    <>
      <PageTitle
        actions={
          can(me, 'leads:write') ? (
            <a href={`/api/counsellor/leads/export.csv?${params}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-brand-700">
              Export CSV
            </a>
          ) : null
        }
      >
        Leads
      </PageTitle>
      <form
        role="search"
        className="mb-5 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQ(String(new FormData(e.currentTarget).get('q') ?? ''));
          setPage(1);
        }}
      >
        <div>
          <label htmlFor={`${id}-q`} className="label">
            Search
          </label>
          <input id={`${id}-q`} name="q" defaultValue={q} placeholder="Name, mobile, email" className="field w-60" />
        </div>
        <div>
          <label htmlFor={`${id}-s`} className="label">
            Status
          </label>
          <select id={`${id}-s`} value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="field">
            <option value="">All</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-a`} className="label">
            Assigned
          </label>
          <select id={`${id}-a`} value={assigned} onChange={(e) => (setAssigned(e.target.value), setPage(1))} className="field">
            <option value="">Anyone</option>
            <option value="me">Me</option>
            <option value="none">Unassigned</option>
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <p role="status" className="mb-2 text-sm text-ink-muted">
            {data.total} leads
          </p>
          <DataTable
            caption="Leads"
            rows={data.items}
            rowKey={(l: any) => l._id}
            empty="No leads match these filters."
            columns={[
              { key: 'n', label: 'Name', render: (l: any) => <LeadLink lead={l} /> },
              { key: 'm', label: 'Mobile', render: (l: any) => l.mobile },
              { key: 'p', label: 'Programme', render: (l: any) => l.programme || '—' },
              { key: 's', label: 'Status', render: (l: any) => statusLabel(l.status) },
              { key: 'a', label: 'Counsellor', render: (l: any) => l.assignedTo?.fullName ?? 'Unassigned' },
              { key: 'f', label: 'Next follow-up', render: (l: any) => dt(l.nextFollowUpAt, true) },
              { key: 'c', label: 'Created', render: (l: any) => dt(l.createdAt) },
            ]}
          />
          <Pager page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </>
  );
}

export function LeadDetail({ leadId }: { leadId: string }) {
  const id = useId();
  const me = useMe();
  const { data, error, reload } = useApi<any>(`/counsellor/leads/${leadId}`);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!data) return <Loading error={error} />;
  const { lead } = data;
  const write = can(me, 'leads:write');
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      reload();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Action failed.' });
    }
  };
  return (
    <>
      <PageTitle>{lead.fullName}</PageTitle>
      <p role="status" className={`mb-4 text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      <div className="grid gap-8 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-1">
          <section className="card p-5" aria-labelledby="ld-contact">
            <h2 id="ld-contact" className="text-xl">
              Contact
            </h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-ink-muted">Mobile</dt>
              <dd>{lead.mobile}</dd>
              <dt className="text-ink-muted">Email</dt>
              <dd className="break-all">{lead.email || '—'}</dd>
              <dt className="text-ink-muted">City</dt>
              <dd>{lead.city || '—'}</dd>
              <dt className="text-ink-muted">Programme</dt>
              <dd>{lead.programme || '—'}</dd>
              <dt className="text-ink-muted">Source</dt>
              <dd>{lead.source}</dd>
              <dt className="text-ink-muted">First page</dt>
              <dd className="break-all">{lead.firstAttribution?.landingPage || '—'}</dd>
              <dt className="text-ink-muted">Campaign</dt>
              <dd>{[lead.firstAttribution?.utmSource, lead.firstAttribution?.utmCampaign].filter(Boolean).join(' / ') || '—'}</dd>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={telHref(lead.mobile)} className="rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white">
                Call
              </a>
              <a href={waHref(lead.mobile)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
                WhatsApp<span className="sr-only"> (opens in new tab)</span>
              </a>
              {lead.email && (
                <a href={`mailto:${lead.email}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold">
                  Email
                </a>
              )}
            </div>
          </section>
          {write && (
            <form
              className="card space-y-3 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
                act(
                  () =>
                    apiFetch(`/counsellor/leads/${leadId}`, {
                      method: 'PATCH',
                      json: { status: fd.status, priority: fd.priority, assignedTo: fd.assignedTo || null, ...(fd.lostReason ? { lostReason: fd.lostReason } : {}) },
                    }),
                  'Lead updated.',
                );
              }}
            >
              <h2 className="text-xl">Update lead</h2>
              <div>
                <label htmlFor={`${id}-st`} className="label">
                  Status
                </label>
                <select id={`${id}-st`} name="status" defaultValue={lead.status} className="field">
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel(s)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${id}-lr`} className="label">
                  Reason (if lost / not interested)
                </label>
                <input id={`${id}-lr`} name="lostReason" className="field" maxLength={200} />
              </div>
              <div>
                <label htmlFor={`${id}-pr`} className="label">
                  Priority
                </label>
                <select id={`${id}-pr`} name="priority" defaultValue={lead.priority} className="field">
                  {LEAD_PRIORITIES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${id}-as`} className="label">
                  Counsellor
                </label>
                <select id={`${id}-as`} name="assignedTo" defaultValue={lead.assignedTo?._id ?? ''} className="field">
                  <option value="">Unassigned</option>
                  {data.counsellors.map((c: any) => (
                    <option key={c._id} value={c._id}>
                      {c.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit">Save changes</Button>
            </form>
          )}
          {data.duplicates.length > 0 && (
            <section className="card border-gold-700/40 p-5" aria-labelledby="ld-dup">
              <h2 id="ld-dup" className="text-xl">
                Possible duplicates
              </h2>
              <ul className="mt-2 space-y-1 text-sm">
                {data.duplicates.map((d: any) => (
                  <li key={d._id}>
                    <LeadLink lead={d} /> · {statusLabel(d.status)} · {dt(d.createdAt)}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="space-y-6 xl:col-span-2">
          {write && (
            <div className="grid gap-6 md:grid-cols-2">
              <form
                className="card space-y-3 p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = Object.fromEntries(new FormData(f));
                  act(() => apiFetch(`/counsellor/leads/${leadId}/activities`, { method: 'POST', json: fd }).then(() => f.reset()), 'Activity logged.');
                }}
              >
                <h2 className="text-xl">Log activity</h2>
                <div>
                  <label htmlFor={`${id}-k`} className="label">
                    Type
                  </label>
                  <select id={`${id}-k`} name="kind" className="field">
                    {['call', 'whatsapp', 'email', 'meeting', 'note'].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${id}-o`} className="label">
                    Outcome
                  </label>
                  <input id={`${id}-o`} name="outcome" className="field" maxLength={120} placeholder="e.g. Connected, call back Friday" />
                </div>
                <div>
                  <label htmlFor={`${id}-n`} className="label">
                    Note
                  </label>
                  <textarea id={`${id}-n`} name="note" required rows={3} className="field" />
                </div>
                <Button type="submit">Log</Button>
              </form>
              <form
                className="card space-y-3 p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  const fd = Object.fromEntries(new FormData(f)) as Record<string, string>;
                  act(() => apiFetch(`/counsellor/leads/${leadId}/follow-ups`, { method: 'POST', json: { dueAt: new Date(fd.dueAt).toISOString(), note: fd.note } }).then(() => f.reset()), 'Follow-up scheduled.');
                }}
              >
                <h2 className="text-xl">Schedule follow-up</h2>
                <div>
                  <label htmlFor={`${id}-d`} className="label">
                    Date and time
                  </label>
                  <input id={`${id}-d`} name="dueAt" type="datetime-local" required className="field" />
                </div>
                <div>
                  <label htmlFor={`${id}-fn`} className="label">
                    Note
                  </label>
                  <input id={`${id}-fn`} name="note" maxLength={500} className="field" />
                </div>
                <Button type="submit">Schedule</Button>
                {data.followUps.filter((f: any) => !f.doneAt).length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                    {data.followUps
                      .filter((f: any) => !f.doneAt)
                      .map((f: any) => (
                        <li key={f._id}>
                          Open: {dt(f.dueAt, true)} {f.note && `— ${f.note}`}
                        </li>
                      ))}
                  </ul>
                )}
              </form>
            </div>
          )}
          <section aria-labelledby="ld-enq">
            <h2 id="ld-enq" className="mb-3 text-xl">
              Enquiries ({data.enquiries.length})
            </h2>
            <ul className="space-y-2">
              {data.enquiries.map((e: any) => (
                <li key={e._id} className="rounded-xl border border-line bg-white p-4 text-sm">
                  <p className="font-medium">
                    {e.type} {e.programme && `· ${e.programme}`} · {dt(e.createdAt, true)}
                  </p>
                  {e.message && <p className="mt-1 text-ink-soft">{e.message}</p>}
                  <p className="mt-1 text-xs text-ink-muted">
                    {e.ctaLocation && `CTA: ${e.ctaLocation}`} {e.attribution?.landingPage && `· Page: ${e.attribution.landingPage}`}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="ld-act">
            <h2 id="ld-act" className="mb-3 text-xl">
              Timeline
            </h2>
            <ol className="space-y-2 border-l-2 border-brand-100 pl-5">
              {data.activities.map((a: any) => (
                <li key={a._id} className="text-sm">
                  <p>
                    <span className="font-semibold capitalize">{a.kind.replace('_', ' ')}</span>
                    {a.outcome && ` · ${a.outcome}`} — {a.note}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {dt(a.createdAt, true)} {a.by?.fullName && `· ${a.by.fullName}`}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
