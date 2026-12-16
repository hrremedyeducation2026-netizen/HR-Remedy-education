import { inputCls, ist, Pagination, PageHeader, Table, Td, Th, btn } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Audit trail' };
const PAGE = 100;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string; action?: string }> }) {
  const staff = await requireStaff('audit.view');
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const action = (sp.action ?? '').replace(/[^a-z_.]/g, '').slice(0, 40);
  let q = staff.db.from('audit_events').select('id, occurred_at, actor_id, action, entity_type, entity_id, summary', { count: 'exact' }).order('id', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (action) q = q.like('action', `${action}%`);
  const [{ data, count }, { data: people }] = await Promise.all([q, staff.db.rpc('staff_directory')]);
  const names = new Map((people ?? []).map((p) => [p.user_id, p.display_name]));
  return (
    <>
      <PageHeader title="Audit trail" description="Every staff change to content, enquiries, media, redirects and access. Entries cannot be edited or deleted. Contact details and passwords are never recorded here." />
      <form method="get" className="mb-4 flex items-end gap-3" role="search" aria-label="Filter the audit trail">
        <div>
          <label htmlFor="act" className="mb-1 block text-xs font-semibold">Action starts with</label>
          <input id="act" name="action" defaultValue={action} placeholder="e.g. content." className={`${inputCls} w-56`} />
        </div>
        <button type="submit" className={btn('secondary', 'sm')}>Filter</button>
      </form>
      <Table caption={`Audit entries (${count ?? 0})`} head={<><Th>When (IST)</Th><Th>Who</Th><Th>Action</Th><Th>Item</Th><Th>Details</Th></>}>
        {(data ?? []).map((e) => (
          <tr key={e.id}>
            <Td className="whitespace-nowrap">{ist(e.occurred_at)}</Td>
            <Td>{e.actor_id ? (names.get(e.actor_id) ?? 'Former staff member') : 'System'}</Td>
            <Td className="font-mono text-xs">{e.action}</Td>
            <Td className="text-xs">{e.entity_type}{e.entity_id ? <span className="block break-all text-ink-muted">{e.entity_id}</span> : null}</Td>
            <Td className="max-w-md break-words font-mono text-xs text-ink-soft">{JSON.stringify(e.summary).slice(0, 300)}</Td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pages={Math.max(1, Math.ceil((count ?? 0) / PAGE))} href={(p) => `/admin/audit?${new URLSearchParams({ page: String(p), ...(action ? { action } : {}) })}`} />
    </>
  );
}
