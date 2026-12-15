'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { formatInr, LEAD_STATUS_LABELS, MEDIA_APPROVAL, ORG_RELATIONSHIPS, ROLES, type LeadStatus } from '@hrri/shared';
import { ApiError, apiFetch } from '@/lib/client';
import { can, DataTable, dt, Loading, PageTitle, Pager, Stat, TabList, TabPanel, useApi, useMe } from '../portal/PortalShell';
import { Button } from '../ui/Button';

 

function Bars({ rows, label }: { rows: { _id: string; n: number }[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="text-sm text-ink-muted">No data yet.</p>;
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{label}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r._id ?? 'none'}>
            <th scope="row" className="w-1/2 truncate py-1 pr-3 text-left font-normal">
              {r._id || '(none)'}
            </th>
            <td className="py-1">
              <div className="flex items-center gap-2">
                <div className="h-2 rounded-full bg-brand-700" style={{ width: `${(r.n / max) * 100}%`, minWidth: 4 }} />
                <span>{r.n}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function AdminDashboard() {
  const { data, error } = useApi<any>('/admin/system/dashboard');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Leads (30 days)" value={data.leads30} />
        <Stat label="Open leads" value={data.openLeads} />
        <Stat label="Enrolments (30 days)" value={data.enrolled30} />
        <Stat label="Revenue (30 days)" value={formatInr(data.revenue30Paise)} />
        <Stat label="Upcoming batches" value={data.upcomingBatches} />
        <Stat label="Published programmes" value={data.programmes} />
        <Stat label="Drafts / in review" value={`${data.drafts} / ${data.pendingReview}`} />
        <Stat label="Failed emails · jobs" value={`${data.failedEmails} · ${data.failedJobs}`} hint={`${data.queuedJobs} queued`} />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="card p-5" aria-labelledby="d-src">
          <h2 id="d-src" className="mb-3 text-xl">
            Leads by source
          </h2>
          <Bars rows={data.leadsBySource} label="Leads by source" />
        </section>
        <section className="card p-5" aria-labelledby="d-land">
          <h2 id="d-land" className="mb-3 text-xl">
            Leads by landing page
          </h2>
          <Bars rows={data.leadsByLanding} label="Leads by landing page" />
        </section>
        <section className="card p-5" aria-labelledby="d-prog">
          <h2 id="d-prog" className="mb-3 text-xl">
            Leads by programme
          </h2>
          <Bars rows={data.leadsByProgramme} label="Leads by programme" />
        </section>
      </div>
      <section className="card mt-8 p-5" aria-labelledby="d-day">
        <h2 id="d-day" className="mb-3 text-xl">
          Enquiries per day (30 days)
        </h2>
        <Bars rows={data.leadsByDay} label="Enquiries per day" />
      </section>
      <Funnel />
    </>
  );
}

function Funnel() {
  const { data } = useApi<any>('/admin/system/reports/funnel');
  if (!data) return null;
  return (
    <section className="card mt-8 p-5" aria-labelledby="d-fun">
      <h2 id="d-fun" className="mb-3 text-xl">
        Lead funnel
      </h2>
      <Bars rows={(data.byStatus ?? []).map((r: any) => ({ _id: LEAD_STATUS_LABELS[r._id as LeadStatus] ?? r._id, n: r.n }))} label="Lead funnel" />
      {data.byCounsellor?.length > 0 && (
        <>
          <h3 className="mt-6 mb-2 text-lg">By counsellor</h3>
          <DataTable
            caption="Counsellor performance"
            rows={data.byCounsellor}
            rowKey={(r: any) => String(r._id)}
            columns={[
              { key: 'n', label: 'Counsellor', render: (r: any) => r.name ?? 'Unassigned' },
              { key: 't', label: 'Leads', render: (r: any) => r.total },
              { key: 'e', label: 'Enrolled', render: (r: any) => r.enrolled },
              { key: 'c', label: 'Conversion', render: (r: any) => (r.total ? `${Math.round((r.enrolled / r.total) * 100)}%` : '—') },
            ]}
          />
        </>
      )}
    </section>
  );
}

export function MediaLibrary() {
  const id = useId();
  const me = useMe();
  const write = can(me, 'media:write');
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [approval, setApproval] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const mediaStatusRef = useRef<HTMLParagraphElement>(null);
  const qs = new URLSearchParams({ page: String(page), limit: '48', ...(q ? { q } : {}), ...(approval ? { approval } : {}) });
  const { data, error, reload } = useApi<any>(`/admin/media?${qs}`);
  const stats = useApi<any>('/admin/media/stats');
  const run = async (fn: () => Promise<any>, ok: (r: any) => string) => {
    try {
      const r = await fn();
      setMsg({ ok: true, text: ok(r) });
      setSelected([]);
      reload();
      stats.reload();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Action failed.' });
    }
    requestAnimationFrame(() => mediaStatusRef.current?.focus()); // the bulk bar unmounts when the selection clears
  };
  return (
    <>
      <PageTitle
        actions={
          <a href="/api/admin/media/export.csv" className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-brand-700">
            Export CSV
          </a>
        }
      >
        Media library
      </PageTitle>
      {stats.data && (
        <p className="mb-4 text-sm text-ink-muted">
          {stats.data.total} assets · {stats.data.byApproval.map((a: any) => `${a._id}: ${a.n}`).join(' · ')}
        </p>
      )}
      <p ref={mediaStatusRef} tabIndex={-1} role="status" className={`mb-4 text-sm outline-none ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      {write && (
        <form
          className="card mb-8 grid gap-4 p-5 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            if (!(fd.get('mapping') as File | null)?.size) fd.delete('mapping');
            run(
              () => apiFetch('/admin/media/upload', { method: 'POST', body: fd }).then((r) => (f.reset(), r)),
              (r: any) => `Uploaded ${r.results.filter((x: any) => x.status === 'created').length}, duplicates skipped ${r.results.filter((x: any) => x.status === 'duplicate').length}, failed ${r.failed}.`,
            );
          }}
        >
          <h2 className="text-xl md:col-span-2">Bulk upload</h2>
          <div>
            <label htmlFor={`${id}-files`} className="label">
              Images (PNG, JPG, WebP, SVG — up to 100 per batch, 8 MB each)
            </label>
            <input id={`${id}-files`} name="files" type="file" multiple required accept="image/png,image/jpeg,image/webp,image/svg+xml" className="block text-sm" />
          </div>
          <div>
            <label htmlFor={`${id}-map`} className="label">
              Optional CSV mapping (filename, displayName, organizationName, relationship, alt)
            </label>
            <input id={`${id}-map`} name="mapping" type="file" accept=".csv,text/csv" className="block text-sm" />
          </div>
          <div>
            <label htmlFor={`${id}-cat`} className="label">
              Category
            </label>
            <select id={`${id}-cat`} name="category" className="field">
              {['logos', 'photos', 'students', 'testimonials', 'brand', 'other'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-rel`} className="label">
              Relationship (for logos)
            </label>
            <select id={`${id}-rel`} name="relationship" className="field">
              <option value="">—</option>
              {ORG_RELATIONSHIPS.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-src`} className="label">
              Source / permission note
            </label>
            <input id={`${id}-src`} name="source" className="field" />
          </div>
          <div className="flex items-end">
            <Button type="submit">Upload</Button>
          </div>
          <p className="text-sm text-ink-muted md:col-span-2">New uploads are “pending” until approved. Duplicates are detected by checksum. WebP/AVIF variants are generated automatically.</p>
        </form>
      )}
      <form
        role="search"
        className="mb-4 flex flex-wrap items-end gap-3"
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
          <input id={`${id}-q`} name="q" className="field w-60" />
        </div>
        <div>
          <label htmlFor={`${id}-ap`} className="label">
            Approval
          </label>
          <select id={`${id}-ap`} value={approval} onChange={(e) => (setApproval(e.target.value), setPage(1))} className="field">
            <option value="">All</option>
            {MEDIA_APPROVAL.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>
      {write && selected.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-tint p-3 text-sm" role="region" aria-label="Bulk actions">
          <span className="font-semibold">{selected.length} selected</span>
          {(['approved', 'rejected', 'pending'] as const).map((a) => (
            <Button key={a} size="sm" variant="secondary" onClick={() => run(() => apiFetch('/admin/media/bulk', { method: 'POST', json: { assetIds: selected, set: { approval: a } } }), (r: any) => `${r.modified} assets marked ${a}.`)}>
              Mark {a}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
            Clear selection
          </Button>
        </div>
      )}
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <p className="mb-2 text-sm text-ink-muted">{data.total} assets</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {data.items.map((a: any) => (
              <li key={a.assetId} className={`rounded-xl border bg-white p-3 text-xs ${selected.includes(a.assetId) ? 'border-brand-700 ring-2 ring-brand-700' : 'border-line'}`}>
                <img src={a.variants?.find((v: any) => v.width === 320)?.url ?? a.url} alt="" loading="lazy" className="h-16 w-full object-contain" />
                <p className="mt-2 truncate font-medium" title={a.displayName}>
                  {a.displayName}
                </p>
                <p className="text-ink-muted">{a.approval}</p>
                {write && (
                  <label className="mt-1 flex items-center gap-1.5">
                    <input type="checkbox" checked={selected.includes(a.assetId)} onChange={(e) => setSelected(e.target.checked ? [...selected, a.assetId] : selected.filter((x) => x !== a.assetId))} className="size-4 accent-brand-700" />
                    Select<span className="sr-only"> {a.displayName}</span>
                  </label>
                )}
              </li>
            ))}
          </ul>
          <Pager page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </>
  );
}

export function SeoAudit() {
  const { data, error, reload } = useApi<any>('/admin/seo/audit');
  const [filter, setFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  if (!data) return <Loading error={error} />;
  const issues = data.issues.filter((i: any) => filter === 'all' || i.severity === filter);
  return (
    <>
      <PageTitle actions={<Button variant="secondary" onClick={reload}>Re-run audit</Button>}>SEO audit</PageTitle>
      <p className="mb-4 text-sm text-ink-muted">
        Generated {dt(data.generatedAt, true)}. Checks CMS content (titles, descriptions, H1, canonical, internal links, schema, duplicates, thin content). Run <code>npm run seo:audit</code> to audit the rendered site.
      </p>
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Health score" value={`${data.score}/100`} />
        <Stat label="Errors" value={data.counts.error} />
        <Stat label="Warnings" value={data.counts.warning} />
        <Stat label="Indexable pages" value={`${data.published}/${data.pages}`} />
      </div>
      <div role="group" aria-label="Filter issues" className="mt-8 mb-4 flex flex-wrap gap-2">
        {(['all', 'error', 'warning', 'info'] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === f ? 'bg-brand-700 text-white' : 'border border-line bg-white'}`}>
            {f}
          </button>
        ))}
      </div>
      <DataTable
        caption="SEO issues"
        rows={issues}
        rowKey={(i: any) => `${i.path}-${i.code}-${i.message}`}
        empty="No issues in this category."
        columns={[
          { key: 'p', label: 'Page', render: (i: any) => i.path },
          { key: 's', label: 'Severity', render: (i: any) => <span className={i.severity === 'error' ? 'font-semibold text-accent' : ''}>{i.severity}</span> },
          { key: 'c', label: 'Check', render: (i: any) => i.code },
          { key: 'm', label: 'Detail', render: (i: any) => i.message },
        ]}
      />
      {data.thin.length > 0 && (
        <section className="mt-8" aria-labelledby="thin">
          <h2 id="thin" className="mb-3 text-2xl">
            Thin content (under 300 words)
          </h2>
          <ul className="text-sm">
            {data.thin.map((t: any) => (
              <li key={t.path}>
                {t.path} — {t.words} words
              </li>
            ))}
          </ul>
        </section>
      )}
      <KeywordMap />
    </>
  );
}

function KeywordMap() {
  const id = useId();
  const { data, reload } = useApi<any>('/admin/seo/keyword-map');
  const [msg, setMsg] = useState('');
  if (!data) return null;
  return (
    <section className="mt-10" aria-labelledby="kwm">
      <h2 id="kwm" className="mb-3 text-2xl">
        Keyword map
      </h2>
      <p className="mb-4 text-sm text-ink-muted">
        {data.total} keywords. Volume, difficulty and CPC are shown only when imported from a real research source — never estimated.
      </p>
      {data.conflicts.length > 0 ? (
        <div className="mb-6 rounded-xl border-2 border-accent bg-orange-50 p-4 text-sm">
          <p className="font-semibold">Cannibalisation risks</p>
          <ul className="mt-2 list-disc pl-5">
            {data.conflicts.map((c: any, i: number) => (
              <li key={i}>{c.message ?? JSON.stringify(c)}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mb-6 text-sm text-brand-700">No primary-keyword conflicts.</p>
      )}
      <div className="flex flex-wrap items-end gap-4">
        <a href="/api/admin/seo/keywords/export.csv" className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-brand-700">
          Export keywords CSV
        </a>
        <form
          className="flex items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const r = await apiFetch<any>('/admin/seo/keywords/import', { method: 'POST', body: new FormData(e.currentTarget) });
              setMsg(`Imported ${r.succeeded}, failed ${r.failed}.`);
              reload();
            } catch (err) {
              setMsg(err instanceof ApiError ? err.message : 'Import failed.');
            }
          }}
        >
          <div>
            <label htmlFor={`${id}-f`} className="label">
              Import CSV (keyword, targetPath, role, volume, difficulty, cpc, source…)
            </label>
            <input id={`${id}-f`} name="file" type="file" accept=".csv" required className="block text-sm" />
          </div>
          <Button type="submit" size="sm">
            Import
          </Button>
        </form>
        <p role="status" className="text-sm text-brand-700">
          {msg}
        </p>
      </div>
      <p className="mt-4 text-sm">
        <Link href="/admin/content/keywords" className="text-brand-700 underline">
          Manage all keywords
        </Link>
      </p>
    </section>
  );
}

export function FinanceView() {
  const id = useId();
  const me = useMe();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [msg, setMsg] = useState('');
  const summary = useApi<any>('/admin/finance/summary');
  const qs = new URLSearchParams({ page: String(page), limit: '25', ...(status ? { status } : {}) });
  const { data, error, reload } = useApi<any>(`/admin/finance/orders?${qs}`);
  return (
    <>
      <PageTitle
        actions={
          <a href={`/api/admin/finance/orders.csv?${qs}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-brand-700">
            Export CSV
          </a>
        }
      >
        Payments
      </PageTitle>
      {summary.data && (
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Stat label="Revenue this month" value={formatInr(summary.data.monthRevenue.paise)} hint={`${summary.data.monthRevenue.n} payments`} />
          <Stat label="Refunds this month" value={formatInr(summary.data.monthRefunds.paise)} hint={`${summary.data.monthRefunds.n} refunds`} />
          <Stat label="Failed (7 days)" value={summary.data.failedLast7} />
        </div>
      )}
      <div className="mb-4">
        <label htmlFor={`${id}-s`} className="label">
          Status
        </label>
        <select id={`${id}-s`} value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="field w-56">
          <option value="">All</option>
          {['created', 'pending', 'paid', 'failed', 'cancelled', 'refund_pending', 'refunded', 'partially_refunded'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <p role="status" className="mb-2 text-sm text-brand-700">
        {msg}
      </p>
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <DataTable
            caption="Orders"
            rows={data.items}
            rowKey={(o: any) => o._id}
            columns={[
              { key: 'n', label: 'Order', render: (o: any) => o.number },
              { key: 's', label: 'Student', render: (o: any) => o.studentId?.fullName ?? '—' },
              { key: 'p', label: 'Programme', render: (o: any) => `${o.programTitle} (${o.batchCode ?? ''})` },
              { key: 'a', label: 'Amount', render: (o: any) => formatInr(o.totalPaise) },
              { key: 'st', label: 'Status', render: (o: any) => o.status + (o.provider === 'mock' ? ' (test)' : '') },
              { key: 'd', label: 'Date', render: (o: any) => dt(o.createdAt, true) },
              {
                key: 'r',
                label: 'Action',
                render: (o: any) =>
                  o.status === 'paid' && can(me, 'refunds:write') ? (
                    <button
                      type="button"
                      className="text-sm font-semibold text-accent underline"
                      onClick={async () => {
                        const reason = window.prompt(`Refund ${formatInr(o.totalPaise)} for order ${o.number}? Enter a reason (at least 5 characters) to confirm.`);
                        if (reason === null) return;
                        if (reason.trim().length < 5) {
                          setMsg('Refund not requested: the reason must be at least 5 characters.');
                          return;
                        }
                        try {
                          await apiFetch(`/admin/finance/orders/${o._id}/refund`, { method: 'POST', json: { amountRupees: o.totalPaise / 100, reason } });
                          setMsg(`Refund requested for ${o.number}.`);
                          reload();
                        } catch (e) {
                          setMsg(e instanceof ApiError ? e.message : 'Refund failed.');
                        }
                      }}
                    >
                      Refund<span className="sr-only"> order {o.number}</span>
                    </button>
                  ) : null,
              },
            ]}
          />
          <Pager page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </>
  );
}

export function UsersView() {
  const id = useId();
  const me = useMe();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const qs = new URLSearchParams({ page: String(page), limit: '25', ...(q ? { q } : {}), ...(role ? { role } : {}) });
  const { data, error, reload } = useApi<any>(`/admin/users?${qs}`);
  const write = can(me, 'users:write');
  return (
    <>
      <PageTitle>Users</PageTitle>
      <p role="status" className={`mb-4 text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      {write && (
        <form
          className="card mb-8 grid gap-4 p-5 md:grid-cols-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            try {
              const r = await apiFetch<any>('/admin/users', { method: 'POST', json: { fullName: fd.get('fullName'), email: fd.get('email'), roles: fd.getAll('roles') } });
              setMsg({ ok: true, text: r.temporaryPassword ? `Created. Temporary password (shown once — share it privately and ask them to change it): ${r.temporaryPassword}` : 'Created.' });
              f.reset();
              reload();
            } catch (err) {
              setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not create user.' });
            }
          }}
        >
          <h2 className="text-xl md:col-span-4">Add staff member</h2>
          <div>
            <label htmlFor={`${id}-n`} className="label">
              Full name
            </label>
            <input id={`${id}-n`} name="fullName" required className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-e`} className="label">
              Email
            </label>
            <input id={`${id}-e`} name="email" type="email" required className="field" />
          </div>
          <fieldset className="md:col-span-2">
            <legend className="label">Roles</legend>
            <div className="flex flex-wrap gap-3">
              {ROLES.filter((r) => r !== 'student').map((r) => (
                <label key={r} className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" name="roles" value={r} className="size-4 accent-brand-700" /> {r}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <Button type="submit">Create</Button>
          </div>
        </form>
      )}
      <form
        role="search"
        className="mb-4 flex flex-wrap items-end gap-3"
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
          <input id={`${id}-q`} name="q" className="field w-60" />
        </div>
        <div>
          <label htmlFor={`${id}-r`} className="label">
            Role
          </label>
          <select id={`${id}-r`} value={role} onChange={(e) => (setRole(e.target.value), setPage(1))} className="field">
            <option value="">All</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <Button type="submit">Search</Button>
      </form>
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <DataTable
            caption="Users"
            rows={data.items}
            rowKey={(u: any) => u._id}
            columns={[
              { key: 'n', label: 'Name', render: (u: any) => u.fullName },
              { key: 'e', label: 'Email', render: (u: any) => u.email },
              { key: 'r', label: 'Roles', render: (u: any) => u.roles.join(', ') },
              { key: 'a', label: 'Active', render: (u: any) => (u.active === false ? 'Disabled' : 'Active') },
              { key: 'l', label: 'Last sign-in', render: (u: any) => dt(u.lastLoginAt, true) },
              {
                key: 'x',
                label: 'Action',
                render: (u: any) =>
                  write && u._id !== me.id ? (
                    <button
                      type="button"
                      className="text-sm font-semibold text-brand-700 underline"
                      onClick={() =>
                        apiFetch(`/admin/users/${u._id}`, { method: 'PATCH', json: { active: u.active === false } })
                          .then(() => (setMsg({ ok: true, text: `${u.fullName} ${u.active === false ? 'enabled' : 'disabled'}.` }), reload()))
                          .catch((e) => setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Failed.' }))
                      }
                    >
                      {u.active === false ? 'Enable' : 'Disable'}
                      <span className="sr-only"> {u.fullName}</span>
                    </button>
                  ) : null,
              },
            ]}
          />
          <Pager page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </>
  );
}

const SYSTEM_TABS = [
  ['notifications', 'Email notifications'],
  ['jobs', 'Background jobs'],
  ['audit', 'Audit log'],
  ['imports', 'Imports'],
] as const;

export function SystemView() {
  const [tab, setTab] = useState<(typeof SYSTEM_TABS)[number][0]>('notifications');
  const [page, setPage] = useState(1);
  const path = { notifications: '/admin/system/notifications', jobs: '/admin/system/jobs', audit: '/admin/system/audit-logs', imports: '/admin/system/import-jobs' }[tab];
  const { data, error, reload } = useApi<any>(`${path}?page=${page}&limit=30`);
  const [msg, setMsg] = useState('');
  const cols: Record<string, any[]> = {
    notifications: [
      { key: 't', label: 'Template', render: (n: any) => n.template },
      { key: 'to', label: 'To', render: (n: any) => n.to },
      { key: 's', label: 'Status', render: (n: any) => n.status },
      { key: 'a', label: 'Attempts', render: (n: any) => n.attempts ?? 0 },
      { key: 'e', label: 'Last error', render: (n: any) => n.lastError ?? '' },
      { key: 'd', label: 'Created', render: (n: any) => dt(n.createdAt, true) },
      {
        key: 'r',
        label: 'Action',
        render: (n: any) =>
          n.status === 'failed' ? (
            <button type="button" className="text-sm font-semibold text-brand-700 underline" onClick={() => apiFetch(`/admin/system/notifications/${n._id}/retry`, { method: 'POST' }).then(() => (setMsg('Queued for retry.'), reload()))}>
              Retry
            </button>
          ) : null,
      },
    ],
    jobs: [
      { key: 'n', label: 'Job', render: (j: any) => j.name },
      { key: 's', label: 'Status', render: (j: any) => j.status },
      { key: 'a', label: 'Attempts', render: (j: any) => `${j.attempts}/${j.maxAttempts}` },
      { key: 'e', label: 'Last error', render: (j: any) => j.lastError ?? '' },
      { key: 'u', label: 'Updated', render: (j: any) => dt(j.updatedAt, true) },
    ],
    audit: [
      { key: 'a', label: 'Action', render: (l: any) => l.action },
      { key: 'w', label: 'Who', render: (l: any) => l.actorId?.fullName ?? 'system' },
      { key: 's', label: 'Summary', render: (l: any) => l.summary },
      { key: 'd', label: 'When', render: (l: any) => dt(l.createdAt, true) },
    ],
    imports: [
      { key: 'k', label: 'Kind', render: (j: any) => j.kind },
      { key: 's', label: 'Status', render: (j: any) => j.status },
      { key: 'c', label: 'Result', render: (j: any) => `${j.succeeded ?? 0} ok / ${j.failed ?? 0} failed of ${j.total ?? 0}` },
      { key: 'd', label: 'When', render: (j: any) => dt(j.createdAt, true) },
    ],
  };
  return (
    <>
      <PageTitle>System</PageTitle>
      <TabList label="System logs" tabs={SYSTEM_TABS} active={tab} onChange={(k) => (setTab(k), setPage(1))} idPrefix="sys" />
      <p role="status" className="mb-2 text-sm text-brand-700">
        {msg}
      </p>
      <TabPanel idPrefix="sys" active={tab}>
        {!data ? (
          <Loading error={error} />
        ) : (
          <>
            <DataTable caption={SYSTEM_TABS.find(([k]) => k === tab)![1]} rows={data.items} rowKey={(r: any) => r._id} columns={cols[tab]} />
            <Pager page={data.page} pages={data.pages} onPage={setPage} />
          </>
        )}
      </TabPanel>
    </>
  );
}

export function SettingsView() {
  const { data, error, reload } = useApi<any>('/admin/system/settings');
  const me = useMe();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!data) return <Loading error={error} />;
  const keys = ['contact', 'gstRate', 'homepage', 'analytics', 'announcementBar', 'socialLinks', 'leadRouting'];
  const byKey = Object.fromEntries(data.items.map((s: any) => [s.key, s.value]));
  return (
    <>
      <PageTitle>Settings</PageTitle>
      <p className="mb-4 text-sm text-ink-muted">Secrets (payment keys, database, email credentials) are set in environment variables on the server — never here.</p>
      <p role="status" className={`mb-4 text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      <div className="space-y-6">
        {keys.map((k) => (
          <form
            key={k}
            className="card p-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const raw = String(new FormData(e.currentTarget).get('value') ?? '');
              try {
                await apiFetch(`/admin/system/settings/${k}`, { method: 'PUT', json: { value: JSON.parse(raw || 'null') } });
                setMsg({ ok: true, text: `${k} saved.` });
                reload();
              } catch (err) {
                setMsg({ ok: false, text: err instanceof SyntaxError ? `${k}: not valid JSON.` : err instanceof ApiError ? err.message : 'Save failed.' });
              }
            }}
          >
            <label htmlFor={`set-${k}`} className="label">
              {k} (JSON)
            </label>
            <textarea id={`set-${k}`} name="value" rows={4} defaultValue={byKey[k] === undefined ? '' : JSON.stringify(byKey[k], null, 2)} spellCheck={false} className="field font-mono text-xs" readOnly={!can(me, 'settings:write')} />
            {can(me, 'settings:write') && (
              <Button type="submit" size="sm" className="mt-3">
                Save {k}
              </Button>
            )}
          </form>
        ))}
      </div>
    </>
  );
}

export function SupportAdmin() {
  const { data, error, reload } = useApi<any>('/admin/system/support?limit=50');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Student support</PageTitle>
      <p role="status" className={`mb-4 text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      <ul className="space-y-4">
        {data.items.length === 0 && <li className="text-ink-muted">No support requests.</li>}
        {data.items.map((t: any) => (
          <li key={t._id} className="card p-5">
            <p className="flex justify-between gap-3">
              <span className="font-semibold">
                {t.subject} — {t.studentId?.fullName}
              </span>
              <span className="text-sm text-ink-muted">
                {t.status} · {dt(t.updatedAt, true)}
              </span>
            </p>
            <ol className="mt-3 space-y-2 text-sm">
              {t.messages.map((m: any, i: number) => (
                <li key={i} className={`rounded-lg p-3 ${m.staff ? 'bg-brand-50' : 'bg-tint'}`}>
                  <span className="font-semibold">{m.staff ? 'Staff' : 'Student'}:</span> {m.body}
                </li>
              ))}
            </ol>
            <form
              className="mt-3 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = e.currentTarget;
                try {
                  await apiFetch(`/admin/system/support/${t._id}/reply`, { method: 'POST', json: Object.fromEntries(new FormData(f)) });
                  f.reset();
                  setMsg({ ok: true, text: `Reply sent to ${t.studentId?.fullName ?? 'the student'}.` });
                  reload();
                } catch (err) {
                  setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Reply could not be sent.' });
                }
              }}
            >
              <label htmlFor={`rep-${t._id}`} className="sr-only">
                Reply to {t.studentId?.fullName}
              </label>
              <input id={`rep-${t._id}`} name="body" required className="field" placeholder="Reply" />
              <Button type="submit" size="sm">
                Send
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
