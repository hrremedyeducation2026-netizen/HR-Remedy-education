import { Badge, btn, EmptyState, inputCls, labelCls, Notice, PageHeader, Pagination } from '@/components/admin/ui';
import { RetainingForm } from '@/components/admin/RetainingForm';
import { saveOrganisationAction, updateOrganisationAction } from '@/lib/admin/actions/admin';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';

export const metadata = { title: 'Organisations' };
const PAGE = 48;
const REL: Record<string, string> = { client: 'Training client', employer: 'Learner employer', recruiter: 'Recruiter', training_partner: 'Training partner', placement_partner: 'Placement partner', academic_partner: 'Academic partner', tool_vendor: 'Tool vendor' };

export default async function OrganisationsPage({ searchParams }: { searchParams: Promise<{ q?: string; rel?: string; status?: string; page?: string; done?: string; error?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const term = (sp.q ?? '').replace(/[%_,()\\]/g, '').trim().slice(0, 80);
  // Bounded, indexed queries: one page of 48 at a time, however many thousands of logos exist.
  let q = staff.db
    .from('organisations')
    .select(`id, name, slug, logo_url, status, featured, sector, organisation_relationships${sp.rel && REL[sp.rel] ? '!inner' : ''}(relationship)`, { count: 'exact' })
    .order('featured', { ascending: false })
    .order('sort_order')
    .order('name')
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (term) q = q.ilike('name', `%${term}%`);
  if (sp.rel && REL[sp.rel]) q = q.eq('organisation_relationships.relationship', sp.rel as 'client');
  if (sp.status && ['draft', 'published', 'archived'].includes(sp.status)) q = q.eq('status', sp.status as 'draft');
  const { data, count, error } = await q;
  const params = (extra: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: term, rel: sp.rel, status: sp.status, page, ...extra })) if (v !== undefined && v !== '') u.set(k, String(v));
    return `/admin/organisations?${u}`;
  };
  const here = params({});
  const publisher = can(staff.roles, 'content.publish');

  return (
    <>
      <PageHeader title="Organisations" description="Companies shown in the logo showcase and placement pages. Only published organisations appear on the website." />
      <div className="mb-5 space-y-3">
        {sp.done ? <Notice kind="success" role="status">{sp.done === 'created' ? 'Organisation added as a draft.' : 'Changes saved.'}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
      </div>

      {can(staff.roles, 'content.edit') ? (
        <details className="mb-6 max-w-4xl rounded-lg border border-line bg-white p-4">
          <summary className="cursor-pointer font-semibold">Add an organisation</summary>
          <RetainingForm id="add-organisation" action={saveOrganisationAction} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="o-name" className={labelCls}>Name</label><input id="o-name" name="name" required maxLength={140} className={inputCls} /></div>
            <div><label htmlFor="o-web" className={labelCls}>Website <span className="font-normal text-ink-muted">(optional)</span></label><input id="o-web" name="website" type="url" placeholder="https://" className={inputCls} /></div>
            <div><label htmlFor="o-logo" className={labelCls}>Logo URL <span className="font-normal text-ink-muted">(approved media library file)</span></label><input id="o-logo" name="logoUrl" className={inputCls} /></div>
            <div><label htmlFor="o-sec" className={labelCls}>Sector <span className="font-normal text-ink-muted">(optional)</span></label><input id="o-sec" name="sector" maxLength={80} className={inputCls} /></div>
            <fieldset className="sm:col-span-2">
              <legend className={labelCls}>Relationship</legend>
              <div className="flex flex-wrap gap-3">
                {Object.entries(REL).map(([v, l]) => (
                  <label key={v} className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="relationships" value={v} className="size-4 accent-brand-700" />{l}</label>
                ))}
              </div>
            </fieldset>
            <div><button type="submit" className={btn('primary')}>Add as draft</button></div>
          </RetainingForm>
        </details>
      ) : null}

      <form method="get" role="search" aria-label="Filter organisations" className="mb-4 flex flex-wrap items-end gap-3">
        <div><label htmlFor="oq" className="mb-1 block text-xs font-semibold">Name</label><input id="oq" name="q" defaultValue={term} className={`${inputCls} w-56`} /></div>
        <div>
          <label htmlFor="orel" className="mb-1 block text-xs font-semibold">Relationship</label>
          <select id="orel" name="rel" defaultValue={sp.rel ?? ''} className={`${inputCls} w-48`}>
            <option value="">Any</option>
            {Object.entries(REL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ost" className="mb-1 block text-xs font-semibold">Status</label>
          <select id="ost" name="status" defaultValue={sp.status ?? ''} className={`${inputCls} w-40`}>
            <option value="">Any</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option>
          </select>
        </div>
        <button type="submit" className={btn('secondary', 'sm')}>Apply filters</button>
      </form>
      {error ? <p role="alert" className="mb-3 text-sm text-[#9a3412]">Organisations could not be loaded. Refresh to try again.</p> : null}

      <form action={updateOrganisationAction}>
        <input type="hidden" name="back" value={here} />
        <p className="mb-3 text-sm text-ink-soft">{count ?? 0} organisations{count ? `, showing ${(page - 1) * PAGE + 1}–${Math.min(page * PAGE, count)}` : ''}.</p>
        {data?.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.map((o: any) => (
              <li key={o.id} className="flex gap-3 rounded-lg border border-line bg-white p-3">
                {publisher ? <input type="checkbox" name="ids" value={o.id} aria-label={`Select ${o.name}`} className="mt-1 size-4 shrink-0 accent-brand-700" /> : null}
                <div className="flex size-14 shrink-0 items-center justify-center rounded border border-line bg-paper p-1">
                  {o.logo_url ? <img src={o.logo_url} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-ink-muted">No logo</span>}
                </div>
                <div className="min-w-0 text-sm">
                  <p className="line-clamp-2 break-words font-semibold">{o.name}</p>
                  <p className="text-xs text-ink-muted">{(o.organisation_relationships ?? []).map((r: any) => REL[r.relationship] ?? r.relationship).join(', ') || 'No relationship set'}</p>
                  <p className="mt-1 flex flex-wrap gap-1"><Badge value={o.status} />{o.featured ? <Badge value="changes" label="featured" /> : null}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No organisations match these filters.">Clear the filters, or add one above.</EmptyState>
        )}
        {publisher && data?.length ? (
          <fieldset className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-2 border-t border-line bg-paper/95 py-3">
            <legend className="sr-only">Change selected organisations</legend>
            <span className="text-sm font-semibold">Selected:</span>
            <button type="submit" name="op" value="status" formAction={async (fd) => { 'use server'; fd.set('value', 'published'); await updateOrganisationAction(fd); }} className={btn('primary', 'sm')}>Publish</button>
            <button type="submit" formAction={async (fd) => { 'use server'; fd.set('op', 'status'); fd.set('value', 'draft'); await updateOrganisationAction(fd); }} className={btn('secondary', 'sm')}>Unpublish</button>
            <button type="submit" formAction={async (fd) => { 'use server'; fd.set('op', 'featured'); fd.set('value', '1'); await updateOrganisationAction(fd); }} className={btn('secondary', 'sm')}>Feature</button>
            <button type="submit" formAction={async (fd) => { 'use server'; fd.set('op', 'featured'); fd.set('value', '0'); await updateOrganisationAction(fd); }} className={btn('secondary', 'sm')}>Stop featuring</button>
            <button type="submit" formAction={async (fd) => { 'use server'; fd.set('op', 'status'); fd.set('value', 'archived'); await updateOrganisationAction(fd); }} className={btn('danger', 'sm')}>Archive</button>
          </fieldset>
        ) : null}
      </form>
      <Pagination page={page} pages={Math.max(1, Math.ceil((count ?? 0) / PAGE))} href={(p) => params({ page: p })} />
    </>
  );
}
