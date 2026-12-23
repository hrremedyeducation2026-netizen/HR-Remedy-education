import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { moveAction } from '@/lib/admin/actions/content';
import { can } from '@/lib/admin/permissions';
import type { Staff } from '@/lib/admin/auth';
import { docTitle, KIND_META, type ContentKind } from '@/lib/cms/kinds';
import { effectiveMedia } from '@/lib/admin/programme-media';
import { Badge, btn, EmptyState, inputCls, ist, Pagination, Table, Td, Th } from './ui';

const SORTS = { order: 'Display order', updated: 'Recently changed', name: 'Name (A–Z)' } as const;
/** SEO readiness shown in the list: the same two fields publishing requires. */
const seoState = (d: Record<string, any> | undefined) => {
  const miss = [!d?.seo?.title && 'title', !d?.seo?.description && 'description'].filter(Boolean);
  return miss.length ? `Missing ${miss.join(' and ')}` : 'Ready';
};

const PAGE_SIZE = 50;

export interface ListParams {
  q?: string;
  status?: string;
  page?: string;
  parent?: string;
  sort?: string;
}

/**
 * Server-rendered, paginated list of CMS entries of one kind. Reads through the staff user's
 * own client, so RLS decides what is visible.
 */
export async function EntryList({ staff, kind, params, basePath, parentFilter }: { staff: Staff; kind: ContentKind; params: ListParams; basePath: string; parentFilter?: { id: string; label: string; slug?: string }[] }) {
  const page = Math.max(1, Number(params.page) || 1);
  const meta = KIND_META[kind];
  const sort = (params.sort && params.sort in SORTS ? params.sort : 'order') as keyof typeof SORTS;
  const media = kind === 'programme';
  let q = staff.db
    .from('content_entries')
    .select('id, slug, path, status, sort_order, published_version, published_at, parent_id, updated_at, content_drafts!inner(data, version, updated_at, search)', { count: 'exact' })
    .eq('kind', kind);
  q = (sort === 'updated' ? q.order('updated_at', { ascending: false }) : sort === 'name' ? q.order('slug') : q.order('sort_order').order('slug')).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (params.status && ['draft', 'published', 'archived'].includes(params.status)) q = q.eq('status', params.status as 'draft');
  else q = q.neq('status', 'archived');
  if (params.parent && /^[0-9a-f-]{36}$/.test(params.parent)) q = q.eq('parent_id', params.parent);
  if (params.q?.trim()) q = q.textSearch('content_drafts.search', params.q.trim().split(/\s+/).map((w) => `${w.replace(/[^\p{L}\p{N}-]/gu, '')}:*`).filter((w) => w.length > 2).join(' & ') || 'x', { config: 'simple' });
  const { data, count, error } = await q;
  const rows = (data ?? []) as any[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const qs = (extra: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: params.q, status: params.status, parent: params.parent, sort: params.sort, ...extra })) if (v !== undefined && v !== '') u.set(k, String(v));
    return `${basePath}?${u}`;
  };
  const back = qs({ page });
  const canOrder = can(staff.roles, 'content.publish') && !params.q && sort === 'order';
  const parents = new Map(parentFilter?.map((p) => [p.id, p.label]));
  const parentSlug = new Map(parentFilter?.map((p) => [p.id, p.slug ?? '']));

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
        <div>
          <label htmlFor={`so-${kind}`} className="mb-1 block text-xs font-semibold">
            Sort by
          </label>
          <select id={`so-${kind}`} name="sort" defaultValue={sort} className={`${inputCls} w-44`}>
            {Object.entries(SORTS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btn('secondary', 'sm')}>
          Apply filters
        </button>
      </form>
      {error ? <p role="alert" className="text-sm text-[#9a3412]">This list could not be loaded. Refresh to try again.</p> : null}
      <Table
        caption={meta.label}
        head={
          <>
            {media ? <Th className="w-28">Thumbnail</Th> : null}
            <Th>Title</Th>
            {parentFilter ? <Th>Category</Th> : null}
            <Th>Status</Th>
            {media ? <Th>SEO</Th> : null}
            {media ? <Th>Gallery</Th> : null}
            <Th>Last edited</Th>
            <Th className="w-24">Order</Th>
            {media ? <Th>Actions</Th> : null}
          </>
        }
        empty={rows.length === 0 && !error ? <EmptyState title={params.q || params.status ? 'Nothing matches these filters.' : `No ${meta.label.toLowerCase()} yet.`}>{params.q || params.status ? 'Clear the filters to see everything.' : 'Create the first one, or run the content importer.'}</EmptyState> : null}
      >
        {rows.map((r, i) => {
          const d = Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts;
          const changed = r.status === 'published' && d?.version !== r.published_version;
          const m = media ? effectiveMedia(parentSlug.get(r.parent_id) ?? '', d?.data ?? {}) : null;
          const thumb = m?.thumbnail ? (m.thumbnail.src.includes('/') ? m.thumbnail.src : `/assets/images/${m.thumbnail.src}-640.webp`) : null;
          const title = docTitle(kind, d?.data);
          return (
            <tr key={r.id} className="hover:bg-brand-50/50">
              {media ? (
                <Td>
                  {thumb ? <img src={thumb} alt="" loading="lazy" className="aspect-video w-24 rounded border border-line object-cover" style={{ objectPosition: `${m!.thumbnail!.focalX}% ${m!.thumbnail!.focalY}%` }} /> : <span className="text-xs text-ink-muted">None</span>}
                </Td>
              ) : null}
              <Td>
                <Link href={`/admin/entries/${r.id}`} className="font-semibold text-brand-900 underline-offset-2 hover:underline">
                  {title}
                </Link>
                <span className="block text-xs text-ink-muted">{r.path ? publicPath(r.path) : r.slug}</span>
              </Td>
              {parentFilter ? <Td>{parents.get(r.parent_id) ?? '—'}</Td> : null}
              <Td>
                <span className="flex flex-wrap gap-1">
                  <Badge value={r.status} />
                  {changed ? <Badge value="changes" label="unpublished changes" /> : null}
                </span>
              </Td>
              {media ? <Td className="text-sm">{seoState(d?.data) === 'Ready' ? 'Ready' : <span className="text-[#9a3412]">{seoState(d?.data)}</span>}</Td> : null}
              {media ? <Td className="text-sm tabular-nums">{m!.gallery.length ? `${m!.gallery.length} photo${m!.gallery.length === 1 ? '' : 's'}` : 'None'}</Td> : null}
              <Td className="whitespace-nowrap text-ink-soft">{ist(d?.updated_at)}</Td>
              <Td>
                {canOrder && r.status !== 'archived' ? (
                  <span className="flex gap-1">
                    {(['up', 'down'] as const).map((dir) => (
                      <form key={dir} action={moveAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <input type="hidden" name="back" value={back} />
                        <button type="submit" className={btn('secondary', 'sm')} disabled={(dir === 'up' && i === 0 && page === 1) || (dir === 'down' && i === rows.length - 1 && page === pages)} aria-label={`Move ${title} ${dir}`}>
                          {dir === 'up' ? '↑' : '↓'}
                        </button>
                      </form>
                    ))}
                  </span>
                ) : (
                  <span className="text-ink-muted">{r.sort_order}</span>
                )}
              </Td>
              {media ? (
                <Td>
                  <span className="flex flex-wrap gap-1">
                    <Link className={btn('secondary', 'sm')} href={`/admin/entries/${r.id}`}>
                      Edit<span className="sr-only"> {title}</span>
                    </Link>
                    <a className={btn('ghost', 'sm')} href={`/admin/preview?id=${r.id}`} target="_blank" rel="noreferrer">
                      Preview<span className="sr-only"> {title} (new tab)</span>
                    </a>
                  </span>
                </Td>
              ) : null}
            </tr>
          );
        })}
      </Table>
      <Pagination page={page} pages={pages} href={(p) => qs({ page: p })} />
    </section>
  );
}
