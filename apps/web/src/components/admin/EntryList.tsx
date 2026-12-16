import Link from 'next/link';
import { moveAction } from '@/lib/admin/actions/content';
import { can } from '@/lib/admin/permissions';
import type { Staff } from '@/lib/admin/auth';
import { docTitle, KIND_META, type ContentKind } from '@/lib/cms/kinds';
import { Badge, btn, EmptyState, inputCls, ist, Pagination, Table, Td, Th } from './ui';

const PAGE_SIZE = 50;

export interface ListParams {
  q?: string;
  status?: string;
  page?: string;
  parent?: string;
}

/**
 * Server-rendered, paginated list of CMS entries of one kind. Reads through the staff user's
 * own client, so RLS decides what is visible.
 */
export async function EntryList({ staff, kind, params, basePath, parentFilter }: { staff: Staff; kind: ContentKind; params: ListParams; basePath: string; parentFilter?: { id: string; label: string }[] }) {
  const page = Math.max(1, Number(params.page) || 1);
  const meta = KIND_META[kind];
  let q = staff.db
    .from('content_entries')
    .select('id, slug, path, status, sort_order, published_version, published_at, parent_id, updated_at, content_drafts!inner(data, version, updated_at, search)', { count: 'exact' })
    .eq('kind', kind)
    .order('sort_order')
    .order('slug')
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (params.status && ['draft', 'published', 'archived'].includes(params.status)) q = q.eq('status', params.status as 'draft');
  else q = q.neq('status', 'archived');
  if (params.parent && /^[0-9a-f-]{36}$/.test(params.parent)) q = q.eq('parent_id', params.parent);
  if (params.q?.trim()) q = q.textSearch('content_drafts.search', params.q.trim().split(/\s+/).map((w) => `${w.replace(/[^\p{L}\p{N}-]/gu, '')}:*`).filter((w) => w.length > 2).join(' & ') || 'x', { config: 'simple' });
  const { data, count, error } = await q;
  const rows = (data ?? []) as any[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const qs = (extra: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: params.q, status: params.status, parent: params.parent, ...extra })) if (v !== undefined && v !== '') u.set(k, String(v));
    return `${basePath}?${u}`;
  };
  const back = qs({ page });
  const canOrder = can(staff.roles, 'content.publish') && !params.q;
  const parents = new Map(parentFilter?.map((p) => [p.id, p.label]));

  return (
    <section aria-labelledby={`list-${kind}`} className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id={`list-${kind}`} className="text-lg font-semibold text-brand-950">
          {meta.label} <span className="text-sm font-normal text-ink-muted">({count ?? 0})</span>
        </h2>
        {can(staff.roles, kind === 'setting' ? 'settings.edit' : 'content.edit') ? (
          <Link className={btn('primary', 'sm')} href={`/admin/entries/new?kind=${kind}${params.parent ? `&parent=${params.parent}` : ''}`}>
            New {meta.singular}
          </Link>
        ) : null}
      </div>
      <form method="get" action={basePath} className="flex flex-wrap items-end gap-3" role="search" aria-label={`Filter ${meta.label.toLowerCase()}`}>
        <div>
          <label htmlFor={`q-${kind}`} className="mb-1 block text-xs font-semibold">
            Search
          </label>
          <input id={`q-${kind}`} name="q" defaultValue={params.q} className={`${inputCls} w-56`} />
        </div>
        <div>
          <label htmlFor={`st-${kind}`} className="mb-1 block text-xs font-semibold">
            Status
          </label>
          <select id={`st-${kind}`} name="status" defaultValue={params.status ?? ''} className={`${inputCls} w-40`}>
            <option value="">Draft & published</option>
            <option value="draft">Draft only</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        {parentFilter ? (
          <div>
            <label htmlFor={`pa-${kind}`} className="mb-1 block text-xs font-semibold">
              Category
            </label>
            <select id={`pa-${kind}`} name="parent" defaultValue={params.parent ?? ''} className={`${inputCls} w-56`}>
              <option value="">All categories</option>
              {parentFilter.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <button type="submit" className={btn('secondary', 'sm')}>
          Apply filters
        </button>
      </form>
      {error ? <p role="alert" className="text-sm text-[#9a3412]">This list could not be loaded. Refresh to try again.</p> : null}
      <Table
        caption={meta.label}
        head={
          <>
            <Th>Title</Th>
            {parentFilter ? <Th>Category</Th> : null}
            <Th>Status</Th>
            <Th>Last edited</Th>
            <Th className="w-24">Order</Th>
          </>
        }
        empty={rows.length === 0 && !error ? <EmptyState title={params.q || params.status ? 'Nothing matches these filters.' : `No ${meta.label.toLowerCase()} yet.`}>{params.q || params.status ? 'Clear the filters to see everything.' : 'Create the first one, or run the content importer.'}</EmptyState> : null}
      >
        {rows.map((r, i) => {
          const d = Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts;
          const changed = r.status === 'published' && d?.version !== r.published_version;
          return (
            <tr key={r.id} className="hover:bg-brand-50/50">
              <Td>
                <Link href={`/admin/entries/${r.id}`} className="font-semibold text-brand-900 underline-offset-2 hover:underline">
                  {docTitle(kind, d?.data)}
                </Link>
                <span className="block text-xs text-ink-muted">{r.path ?? r.slug}</span>
              </Td>
              {parentFilter ? <Td>{parents.get(r.parent_id) ?? '—'}</Td> : null}
              <Td>
                <span className="flex flex-wrap gap-1">
                  <Badge value={r.status} />
                  {changed ? <Badge value="changes" label="unpublished changes" /> : null}
                </span>
              </Td>
              <Td className="whitespace-nowrap text-ink-soft">{ist(d?.updated_at)}</Td>
              <Td>
                {canOrder && r.status !== 'archived' ? (
                  <span className="flex gap-1">
                    {(['up', 'down'] as const).map((dir) => (
                      <form key={dir} action={moveAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <input type="hidden" name="back" value={back} />
                        <button type="submit" className={btn('secondary', 'sm')} disabled={(dir === 'up' && i === 0 && page === 1) || (dir === 'down' && i === rows.length - 1 && page === pages)} aria-label={`Move ${docTitle(kind, d?.data)} ${dir}`}>
                          {dir === 'up' ? '↑' : '↓'}
                        </button>
                      </form>
                    ))}
                  </span>
                ) : (
                  <span className="text-ink-muted">{r.sort_order}</span>
                )}
              </Td>
            </tr>
          );
        })}
      </Table>
      <Pagination page={page} pages={pages} href={(p) => qs({ page: p })} />
    </section>
  );
}
