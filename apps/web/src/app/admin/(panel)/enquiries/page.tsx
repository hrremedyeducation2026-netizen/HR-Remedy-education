import Link from 'next/link';
import { Badge, btn, EmptyState, inputCls, ist, Pagination, PageHeader, Table, Td, Th } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { applyLeadFilters, LEAD_STATUSES, PAGE_SIZE, STATUS_LABEL, WINDOW_LABEL, type LeadFilters } from './shared';

export const metadata = { title: 'Enquiries' };

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<LeadFilters> }) {
  const staff = await requireStaff('leads.view');
  const f = await searchParams;
  const page = Math.max(1, Number(f.page) || 1);
  let q = staff.db
    .from('leads')
    .select('id, reference, full_name, mobile_e164, programme_label, callback_window, status, created_at, next_follow_up_at, assignee_id, likely_duplicate_of, source_form', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  q = applyLeadFilters(q, f, staff.id);
  const [{ data, count, error }, counts] = await Promise.all([q, Promise.all(LEAD_STATUSES.map(([s]) => staff.db.from('leads').select('id', { count: 'exact', head: true }).eq('status', s)))]);
  const rows = data ?? [];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const qs = (extra: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, page: undefined, ...extra })) if (v !== undefined && v !== '') u.set(k, String(v));
    return `/admin/enquiries?${u}`;
  };
  const isCounsellorOnly = !can(staff.roles, 'leads.assign');

  return (
    <>
      <PageHeader
        title="Enquiries"
        description={isCounsellorOnly ? 'Enquiries assigned to you. Times are India Standard Time.' : 'Every saved enquiry, newest first. Times are India Standard Time.'}
        actions={can(staff.roles, 'leads.export') ? <a className={btn('secondary', 'sm')} href={`/admin/enquiries/export?${new URLSearchParams(Object.entries(f).filter(([k, v]) => v && k !== 'page') as [string, string][])}`}>Export CSV</a> : null}
      />
      <nav aria-label="Enquiry status" className="mb-4 overflow-x-auto">
        <ul className="flex gap-1 whitespace-nowrap">
          <li>
            <Link href={qs({ status: undefined })} aria-current={!f.status ? 'page' : undefined} className="inline-block rounded-full px-3 py-1.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 aria-[current=page]:bg-brand-700 aria-[current=page]:text-white">
              All
            </Link>
          </li>
          {LEAD_STATUSES.map(([s, label], i) => (
            <li key={s}>
              <Link href={qs({ status: s })} aria-current={f.status === s ? 'page' : undefined} className="inline-block rounded-full px-3 py-1.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 aria-[current=page]:bg-brand-700 aria-[current=page]:text-white">
                {label} <span className="font-normal">({counts[i].count ?? 0})</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <form method="get" action="/admin/enquiries" role="search" aria-label="Filter enquiries" className="mb-4 flex flex-wrap items-end gap-3">
        {f.status ? <input type="hidden" name="status" value={f.status} /> : null}
        <div>
          <label htmlFor="lq" className="mb-1 block text-xs font-semibold">Name, mobile, email or reference</label>
          <input id="lq" name="q" defaultValue={f.q} className={`${inputCls} w-64`} />
        </div>
        <div>
          <label htmlFor="lp" className="mb-1 block text-xs font-semibold">Programme</label>
          <input id="lp" name="programme" defaultValue={f.programme} className={`${inputCls} w-48`} />
        </div>
        <div>
          <label htmlFor="lf" className="mb-1 block text-xs font-semibold">From</label>
          <input id="lf" name="from" type="date" defaultValue={f.from} className={`${inputCls} w-40`} />
        </div>
        <div>
          <label htmlFor="lt" className="mb-1 block text-xs font-semibold">To</label>
          <input id="lt" name="to" type="date" defaultValue={f.to} className={`${inputCls} w-40`} />
        </div>
        {!isCounsellorOnly ? (
          <div className="flex items-center gap-2 pb-2">
            <input id="lm" name="mine" type="checkbox" value="1" defaultChecked={!!f.mine} className="size-4 accent-brand-700" />
            <label htmlFor="lm" className="text-sm">Assigned to me</label>
          </div>
        ) : null}
        <button type="submit" className={btn('secondary', 'sm')}>Apply filters</button>
        <Link href="/admin/enquiries" className="pb-2 text-sm underline">Clear</Link>
      </form>
      {error ? <p role="alert" className="mb-3 text-sm text-[#9a3412]">Enquiries could not be loaded. Refresh to try again.</p> : null}
      <Table
        caption={`Enquiries${f.status ? `: ${STATUS_LABEL[f.status]}` : ''} (${count ?? 0})`}
        head={
          <>
            <Th>Received</Th>
            <Th>Learner</Th>
            <Th>Programme</Th>
            <Th>Callback</Th>
            <Th>Status</Th>
            <Th>Follow-up</Th>
          </>
        }
        empty={rows.length === 0 && !error ? <EmptyState title={Object.keys(f).length ? 'No enquiries match these filters.' : 'No enquiries yet.'}>{isCounsellorOnly ? 'New enquiries appear here once an owner assigns them to you.' : 'Enquiries from the website forms appear here as soon as they are saved.'}</EmptyState> : null}
      >
        {rows.map((l) => (
          <tr key={l.id} className="hover:bg-brand-50/50">
            <Td className="whitespace-nowrap">{ist(l.created_at)}</Td>
            <Td>
              <Link href={`/admin/enquiries/${l.id}`} className="font-semibold text-brand-900 underline-offset-2 hover:underline">{l.full_name}</Link>
              <span className="block text-xs text-ink-muted">{l.reference} · {l.mobile_e164.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')}</span>
              {l.likely_duplicate_of ? <span className="mt-1 inline-block"><Badge value="warning" label="repeat enquiry" /></span> : null}
            </Td>
            <Td>{l.programme_label}</Td>
            <Td className="whitespace-nowrap">{l.callback_window ? WINDOW_LABEL[l.callback_window] : '—'}</Td>
            <Td><Badge value={l.status} label={STATUS_LABEL[l.status]} /></Td>
            <Td className="whitespace-nowrap">{l.next_follow_up_at ? <span className={new Date(l.next_follow_up_at) < new Date() ? 'font-semibold text-[#9a3412]' : ''}>{ist(l.next_follow_up_at)}{new Date(l.next_follow_up_at) < new Date() ? ' (due)' : ''}</span> : '—'}</Td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pages={pages} href={(p) => qs({ page: p })} />
    </>
  );
}
