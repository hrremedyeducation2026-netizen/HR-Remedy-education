import Link from 'next/link';
import { Badge, btn, inputCls, ist, labelCls, Notice, PageHeader, Pagination, Table, Td, Th } from '@/components/admin/ui';
import { RetainingForm } from '@/components/admin/RetainingForm';
import { saveRedirectAction, toggleRedirectAction } from '@/lib/admin/actions/admin';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { docTitle, publicPathFor, type ContentKind } from '@/lib/cms/kinds';

export const metadata = { title: 'SEO & redirects' };
const PAGE = 50;
const KINDS: ContentKind[] = ['page', 'landing_page', 'category', 'programme', 'article'];

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ page?: string; done?: string; error?: string; q?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = (sp.q ?? '').replace(/[^A-Za-z0-9/_.-]/g, '').slice(0, 100);
  let rq = staff.db.from('redirects').select('id, source_path, destination, status_code, active, reason, created_at', { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (q) rq = rq.or(`source_path.ilike.%${q}%,destination.ilike.%${q}%`);
  const [{ data: redirects, count }, { data: entries }] = await Promise.all([
    rq,
    staff.db.from('content_entries').select('id, kind, path, status, content_drafts(data)').in('kind', KINDS).neq('status', 'archived').limit(2000),
  ]);
  // Keyword map: each primary keyword should be owned by exactly one URL.
  const byKeyword = new Map<string, { id: string; title: string; path: string; status: string }[]>();
  for (const e of (entries ?? []) as any[]) {
    const d = (Array.isArray(e.content_drafts) ? e.content_drafts[0] : e.content_drafts)?.data ?? {};
    const kw = String(d.seo?.primaryKeyword ?? '').trim().toLowerCase();
    if (!kw) continue;
    byKeyword.set(kw, [...(byKeyword.get(kw) ?? []), { id: e.id, title: docTitle(e.kind, d), path: e.path ?? publicPathFor(e.kind, d) ?? '', status: e.status }]);
  }
  const keywords = [...byKeyword.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const conflicts = keywords.filter(([, v]) => v.length > 1).length;
  const canEdit = can(staff.roles, 'seo.edit');

  return (
    <>
      <PageHeader title="SEO & redirects" description="Search titles and descriptions are edited on each page. Here you manage redirects and check that every primary keyword points at one page." />
      <div className="mb-5 space-y-3">
        {sp.done ? <Notice kind="success" role="status">Redirect saved. It takes effect immediately.</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
        <Notice kind="info">The live website is open to search engines. Single pages are hidden with the noindex setting in their own record, and policies stay hidden until management approves them. Google Search Console is verified with the file /googlede3553f73dfe7877.html, which is part of the code and not managed here.</Notice>
      </div>

      {canEdit ? (
        <section aria-labelledby="h-new" className="mb-8 max-w-4xl rounded-lg border border-line bg-white p-5">
          <h2 id="h-new" className="mb-3 font-sans text-base font-semibold leading-snug text-brand-950">Add a redirect</h2>
          <RetainingForm id="add-redirect" action={saveRedirectAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_10rem]">
            <div>
              <label htmlFor="r-src" className={labelCls}>Old URL path</label>
              <input id="r-src" name="source" required placeholder="/old-page" pattern="/[A-Za-z0-9/_.\-]*" className={inputCls} />
            </div>
            <div>
              <label htmlFor="r-dst" className={labelCls}>New URL (path or https:// address)</label>
              <input id="r-dst" name="destination" required placeholder="/training/hr" className={inputCls} />
            </div>
            <div>
              <label htmlFor="r-code" className={labelCls}>Type</label>
              <select id="r-code" name="code" defaultValue="308" className={inputCls}>
                <option value="308">Permanent (308)</option>
                <option value="301">Permanent (301)</option>
                <option value="307">Temporary (307)</option>
                <option value="302">Temporary (302)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="r-why" className={labelCls}>Reason <span className="font-normal text-ink-muted">(optional)</span></label>
              <input id="r-why" name="reason" maxLength={200} className={inputCls} />
            </div>
            <div className="self-end">
              <button type="submit" className={btn('primary')}>Add redirect</button>
            </div>
          </RetainingForm>
          <p className="mt-3 text-xs text-ink-muted">Loops, chains, self-redirects and redirects away from a published page are refused. Admin, API and Google verification paths cannot be redirected.</p>
        </section>
      ) : null}

      <section aria-labelledby="h-red" className="mb-10 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="h-red" className="text-lg font-semibold text-brand-950">Redirects <span className="text-sm font-normal text-ink-muted">({count ?? 0})</span></h2>
          <form method="get" role="search" aria-label="Search redirects" className="flex items-end gap-2">
            <label htmlFor="rq" className="sr-only">Search redirects</label>
            <input id="rq" name="q" defaultValue={q} placeholder="Path contains…" className={`${inputCls} w-56`} />
            <button type="submit" className={btn('secondary', 'sm')}>Search</button>
          </form>
        </div>
        <Table caption="Redirects" head={<><Th>From</Th><Th>To</Th><Th>Type</Th><Th>Status</Th><Th>Added</Th></>}>
          {(redirects ?? []).map((r) => (
            <tr key={r.id}>
              <Td className="break-all font-mono text-xs">{r.source_path}</Td>
              <Td className="break-all font-mono text-xs">{r.destination}{r.reason ? <span className="block font-sans text-ink-muted">{r.reason}</span> : null}</Td>
              <Td>{r.status_code}</Td>
              <Td>
                <Badge value={r.active ? 'published' : 'archived'} label={r.active ? 'active' : 'off'} />
                {canEdit ? (
                  <form action={toggleRedirectAction} className="mt-1">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="active" value={r.active ? '0' : '1'} />
                    <input type="hidden" name="back" value={`/admin/seo?page=${page}`} />
                    <button type="submit" className={btn('ghost', 'sm')}>{r.active ? 'Turn off' : 'Turn on'}<span className="sr-only"> redirect from {r.source_path}</span></button>
                  </form>
                ) : null}
              </Td>
              <Td className="whitespace-nowrap">{ist(r.created_at, false)}</Td>
            </tr>
          ))}
        </Table>
        <Pagination page={page} pages={Math.max(1, Math.ceil((count ?? 0) / PAGE))} href={(p) => `/admin/seo?${new URLSearchParams({ page: String(p), ...(q ? { q } : {}) })}`} />
      </section>

      <section aria-labelledby="h-kw" className="space-y-3">
        <h2 id="h-kw" className="text-lg font-semibold text-brand-950">Primary keywords <span className="text-sm font-normal text-ink-muted">({keywords.length})</span></h2>
        {conflicts ? <Notice kind="warning">{conflicts} keyword{conflicts === 1 ? ' is' : 's are'} claimed by more than one page. Give each page its own primary keyword so they do not compete in search.</Notice> : <p className="text-sm text-ink-muted">No conflicts: every primary keyword belongs to one page.</p>}
        <Table caption="Primary keyword to page map" head={<><Th>Keyword</Th><Th>Page</Th></>}>
          {keywords.map(([kw, pages]) => (
            <tr key={kw} className={pages.length > 1 ? 'bg-[#fff8e6]' : ''}>
              <Td className="font-semibold">{kw}{pages.length > 1 ? <span className="mt-1 block"><Badge value="warning" label={`${pages.length} pages`} /></span> : null}</Td>
              <Td>
                <ul className="space-y-1">
                  {pages.map((p) => (
                    <li key={p.id}>
                      <Link href={`/admin/entries/${p.id}`} className="underline-offset-2 hover:underline">{p.title}</Link> <span className="text-xs text-ink-muted">{p.path}</span> {p.status !== 'published' ? <Badge value={p.status} /> : null}
                    </li>
                  ))}
                </ul>
              </Td>
            </tr>
          ))}
        </Table>
      </section>
    </>
  );
}
