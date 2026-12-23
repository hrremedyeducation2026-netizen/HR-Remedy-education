import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { Fragment } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Search } from 'lucide-react';
import thumbs from '@/lib/cms/visual/thumbs.json';
import { Badge, btn, EmptyState, inputCls, ist, PageHeader, Pagination, Table, Td, Th } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { docTitle, isContentKind } from '@/lib/cms/kinds';
import type { TemplateGroup, TemplateSpec } from '@/lib/cms/visual/spec';
import { OTHER_ROUTES, TEMPLATES } from '@/lib/cms/visual/templates';

export const metadata = { title: 'Content Management System' };

const GROUPS: { id: TemplateGroup; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'shared', label: 'Shared areas (every page)' },
  { id: 'training', label: 'Practical training' },
  { id: 'information', label: 'Information pages' },
  { id: 'tools', label: 'Free student tools' },
  { id: 'articles', label: 'Articles' },
  { id: 'policies', label: 'Policies' },
];
const PAGE = 50;
const THUMBS = new Set<string>(thumbs);

type Row = { id: string; kind: string; slug: string; path: string | null; status: string; parent_id: string | null; published_version: number | null; updated_at: string; content_drafts: { data: Record<string, any>; version: number; updated_at: string; updated_by: string | null } | { data: Record<string, any>; version: number; updated_at: string; updated_by: string | null }[] | null };
const draftOf = (r: Row) => (Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts);
const pending = (r: Row) => r.status === 'published' && draftOf(r)?.version !== r.published_version;

function coverage(t: TemplateSpec) {
  const s = t.sections.filter((x) => !x.shared);
  return { editable: s.filter((x) => x.control === 'editable').length, partial: s.filter((x) => x.control === 'partial').length, code: s.filter((x) => x.control === 'code').length, total: s.length };
}

function StateBadge({ row }: { row?: Row | null }) {
  if (!row) return <Badge value="draft" label="code defaults" />;
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge value={row.status} />
      {pending(row) ? <Badge value="changes" label="unpublished changes" /> : null}
    </span>
  );
}

export default async function CmsPage({ searchParams }: { searchParams: Promise<{ view?: string; q?: string; open?: string; page?: string; status?: string; kind?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const db = staff.db;
  const view = sp.view === 'table' ? 'table' : 'tree';
  const q = (sp.q ?? '').trim().slice(0, 80);
  const open = new Set((sp.open ?? '').split(',').filter((x) => /^[a-z0-9:-]{1,80}$/.test(x)).slice(0, 20));
  const toggleHref = (id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    const p = new URLSearchParams({ ...(q ? { q } : {}), ...(next.size ? { open: [...next].join(',') } : {}) });
    return `/admin/cms${p.size ? `?${p}` : ''}#n-${id.replace(/:/g, '-')}`;
  };

  // Real totals (server-side counts; nothing is fetched in bulk).
  const counted = async (kind: string, status?: string) => {
    let c = db.from('content_entries').select('id', { count: 'exact', head: true }).eq('kind', kind as never).neq('status', 'archived');
    if (status) c = c.eq('status', status as never);
    return (await c).count ?? 0;
  };
  const [cats, progs, progsLive, arts, landings, pagesRes, dir] = await Promise.all([
    // One query with an embedded programme count per category (no per-category round trips).
    db.from('content_entries').select('id, kind, slug, path, status, parent_id, published_version, updated_at, content_drafts(data, version, updated_at, updated_by), programmes:content_entries!parent_id(count)').eq('kind', 'category').neq('status', 'archived').neq('programmes.status', 'archived').order('sort_order').limit(200),
    counted('programme'),
    counted('programme', 'published'),
    counted('article'),
    counted('landing_page'),
    db.from('content_entries').select('id, kind, slug, path, status, parent_id, published_version, updated_at, content_drafts(data, version, updated_at, updated_by)').in('kind', ['page', 'setting']).neq('status', 'archived').limit(500),
    db.rpc('staff_directory'),
  ]);
  const names = new Map((dir.data ?? []).map((d) => [d.user_id, d.display_name]));
  const pageRows = (pagesRes.data ?? []) as Row[];
  const rowFor = (t: TemplateSpec) => pageRows.find((r) => (t.binding === 'shared' ? r.kind === 'setting' && r.slug === t.id : r.kind === 'page' && (r.path === t.route || r.slug === t.id))) ?? null;
  const catRows = (cats.data ?? []) as Row[];

  const progCounts = new Map<string, number>(catRows.map((c) => [c.id, ((c as unknown as { programmes?: { count: number }[] }).programmes?.[0]?.count ?? 0)]));

  const templatePages = TEMPLATES.filter((t) => t.binding !== 'entity');
  const totalSections = TEMPLATES.reduce((n, t) => n + coverage(t).total, 0);
  const editableSections = TEMPLATES.reduce((n, t) => n + coverage(t).editable, 0);
  const partialSections = TEMPLATES.reduce((n, t) => n + coverage(t).partial, 0);
  const canEditShared = can(staff.roles, 'settings.edit');

  const match = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase());
  const editHref = (key: string) => `/admin/cms/edit?page=${encodeURIComponent(key)}`;

  const templateNode = (t: TemplateSpec, row: Row | null) => {
    const cov = coverage(t);
    const d = row ? draftOf(row) : null;
    return (
      <li className="flex gap-3 rounded-md px-2 py-2 hover:bg-brand-50/60">
        {/* Screenshots are made by scripts/cms/thumbs.mts; a page without one shows nothing. */}
        {THUMBS.has(t.id) ? (
          <Link href={editHref(`t:${t.id}`)} tabIndex={-1} aria-hidden="true" className="hidden shrink-0 sm:block">
            <img src={`/assets/cms-thumbs/${t.id}.webp`} alt="" width={128} height={80} loading="lazy" className="rounded border border-line bg-white" />
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <Link href={editHref(`t:${t.id}`)} className="font-semibold text-brand-950 underline-offset-2 hover:underline">
            {t.label}
          </Link>
          <span className="font-mono text-xs text-ink-muted">{t.binding === 'shared' ? 'used on every page' : t.route}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          <StateBadge row={row} />
          <span title="Sections: fully editable / copy editable / code-controlled">
            {cov.editable} editable · {cov.partial} copy · {cov.code} code
          </span>
          {d ? <span>Updated {ist(d.updated_at)}{d.updated_by && names.get(d.updated_by) ? ` by ${names.get(d.updated_by)}` : ''}</span> : null}
          {t.binding === 'shared' && !canEditShared ? <span>Publishers only</span> : null}
        </div>
        <details className="mt-1 text-xs">
          <summary className="inline-block cursor-pointer rounded py-1 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-gold-700">
            Sections<span className="sr-only"> of {t.label}</span> ({cov.total})
          </summary>
          <ol className="mt-1 list-decimal space-y-2 pl-5">
            {t.sections.filter((s) => !s.shared && s.kind !== 'Slot').map((s) => (
              <li key={s.id}>
                <Link href={`${editHref(`t:${t.id}`)}&section=${s.id}`} className="underline underline-offset-2">
                  {s.label}
                </Link>{' '}
                <span className="text-ink-muted">
                  {s.kind}
                  {s.control === 'code' ? ', code-controlled' : s.editIn && !s.fields.length ? ', edited in a shared area' : ''}
                </span>
              </li>
            ))}
          </ol>
        </details>
        </div>
      </li>
    );
  }

  const branch = ({ id, label, count, children, defaultOpen }: { id: string; label: string; count?: number; children: React.ReactNode; defaultOpen?: boolean }) => {
    const isOpen = defaultOpen || open.has(id) || !!q;
    const locked = defaultOpen || !!q; // search results show every branch open
    return (
      <li id={`n-${id.replace(/:/g, '-')}`} className="scroll-mt-4">
        <div className="flex items-center gap-1">
          {locked ? (
            <span className="inline-flex min-h-9 items-center px-1 font-semibold text-brand-950">{label}</span>
          ) : (
            <Link href={toggleHref(id)} aria-expanded={isOpen} className="inline-flex min-h-9 items-center gap-1 rounded px-1 font-semibold text-brand-950 focus-visible:outline-2 focus-visible:outline-gold-700">
              {isOpen ? <ChevronDown size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
              {label}
            </Link>
          )}
          {count !== undefined ? <span className="text-xs text-ink-muted">({count})</span> : null}
        </div>
        {isOpen ? <ul className="ml-4 border-l border-line pl-3">{children}</ul> : null}
      </li>
    );
  }

  const programmes = async (cat: Row) => {
    const page = Math.max(1, Number(sp.page) || 1);
    let pq = db.from('content_entries').select('id, kind, slug, path, status, parent_id, published_version, updated_at, content_drafts(data, version, updated_at, updated_by)').eq('kind', 'programme').eq('parent_id', cat.id).neq('status', 'archived').order('sort_order').order('slug').range((page - 1) * PAGE, page * PAGE - 1);
    if (q) pq = pq.ilike('slug', `%${q.replace(/[%_\\]/g, '\\$&').replace(/\s+/g, '-')}%`);
    const { data } = await pq;
    const rows = (data ?? []) as Row[];
    if (!rows.length) return <li className="px-2 py-1 text-sm text-ink-muted">{q ? 'No programmes match.' : 'No programmes yet.'}</li>;
    return (
      <>
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-sm">
            <Link href={editHref(`e:${r.id}`)} className="min-w-0 flex-1 underline-offset-2 hover:underline">
              {docTitle('programme', draftOf(r)?.data)}
            </Link>
            <span className="font-mono text-xs text-ink-muted">{r.path ? publicPath(r.path) : publicPath(`/training/${cat.slug}/${r.slug}`)}</span>
            <StateBadge row={r} />
          </li>
        ))}
        {(progCounts.get(cat.id) ?? 0) > page * PAGE ? (
          <li className="px-2 py-1 text-sm">
            <Link className="underline" href={`/admin/cms?open=${[...open].join(',')}&page=${page + 1}`}>
              Next {PAGE} programmes
            </Link>
          </li>
        ) : null}
      </>
    );
  }

  const entityList = async (kind: 'article' | 'landing_page', id: string) => {
    if (!open.has(id) && !q) return null;
    let eq = db.from('content_entries').select('id, kind, slug, path, status, parent_id, published_version, updated_at, content_drafts(data, version, updated_at, updated_by)').eq('kind', kind).neq('status', 'archived').order('updated_at', { ascending: false }).limit(PAGE);
    if (q) eq = eq.ilike('slug', `%${q.replace(/[%_\\]/g, '\\$&').replace(/\s+/g, '-')}%`);
    const rows = ((await eq).data ?? []) as Row[];
    if (!rows.length) return <li className="px-2 py-1 text-sm text-ink-muted">Nothing here yet.</li>;
    return (
      <>
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-sm">
            <Link href={kind === 'article' ? editHref(`e:${r.id}`) : `/admin/entries/${r.id}`} className="min-w-0 flex-1 underline-offset-2 hover:underline">
              {isContentKind(r.kind) ? docTitle(r.kind, draftOf(r)?.data) : r.slug}
            </Link>
            <span className="font-mono text-xs text-ink-muted">{r.path ? publicPath(r.path) : '—'}</span>
            <StateBadge row={r} />
          </li>
        ))}
      </>
    );
  }

  // ── Table view ─────────────────────────────────────────────────────────────
  const tableView = async () => {
    const page = Math.max(1, Number(sp.page) || 1);
    const size = 25;
    const kind = ['page', 'category', 'programme', 'article', 'landing_page', 'setting'].includes(sp.kind ?? '') ? sp.kind! : null;
    let tq = db.from('content_entries').select('id, kind, slug, path, status, parent_id, published_version, updated_at, content_drafts(data, version, updated_at, updated_by)', { count: 'exact' }).in('kind', kind ? [kind as never] : ['page', 'category', 'programme', 'article', 'landing_page', 'setting']).order('updated_at', { ascending: false }).order('id').range((page - 1) * size, page * size - 1);
    if (['draft', 'published', 'archived'].includes(sp.status ?? '')) tq = tq.eq('status', sp.status as never);
    else tq = tq.neq('status', 'archived');
    if (q) tq = tq.or(`slug.ilike.%${q.replace(/[%_\\,()]/g, '').replace(/\s+/g, '-')}%,path.ilike.%${q.replace(/[%_\\,()]/g, '')}%`);
    const { data, count } = await tq;
    const rows = (data ?? []) as Row[];
    const codeOnly = page === 1 && !sp.status && !kind ? templatePages.filter((t) => !rowFor(t) && match(`${t.label} ${t.route}`)) : [];
    const keyFor = (r: Row) => {
      if (['programme', 'category', 'article'].includes(r.kind)) return `e:${r.id}`;
      const t = templatePages.find((x) => (x.binding === 'shared' ? r.kind === 'setting' && r.slug === x.id : r.kind === 'page' && (r.path === x.route || r.slug === x.id)));
      return t ? `t:${t.id}` : null;
    };
    const p = (n: number) => `/admin/cms?${new URLSearchParams({ view: 'table', ...(q ? { q } : {}), ...(sp.status ? { status: sp.status } : {}), ...(kind ? { kind } : {}), page: String(n) })}`;
    return (
      <>
        <Table
          caption="Website pages and records"
          head={
            <>
              <Th>Title</Th>
              <Th>Route</Th>
              <Th>Template</Th>
              <Th>State</Th>
              <Th>Last editor</Th>
              <Th>Last update</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </>
          }
          empty={!rows.length && !codeOnly.length ? <EmptyState title="Nothing matches these filters.">Clear the search or choose another status.</EmptyState> : null}
        >
          {codeOnly.map((t) => (
            <tr key={t.id}>
              <Td className="font-semibold">{t.label}</Td>
              <Td className="font-mono text-xs">{t.binding === 'shared' ? 'every page' : t.route}</Td>
              <Td>{t.binding === 'shared' ? 'Shared area' : 'Page'}</Td>
              <Td>
                <StateBadge row={null} />
              </Td>
              <Td>—</Td>
              <Td>—</Td>
              <Td>
                <Link className={btn('secondary', 'sm')} href={editHref(`t:${t.id}`)}>
                  Edit<span className="sr-only"> {t.label}</span>
                </Link>
              </Td>
            </tr>
          ))}
          {rows.map((r) => {
            const d = draftOf(r);
            const key = keyFor(r);
            return (
              <tr key={r.id}>
                <Td className="font-semibold">{isContentKind(r.kind) ? docTitle(r.kind, d?.data) : r.slug}</Td>
                <Td className="font-mono text-xs">{r.path ? publicPath(r.path) : '—'}</Td>
                <Td>{r.kind.replace('_', ' ')}</Td>
                <Td>
                  <StateBadge row={r} />
                </Td>
                <Td>{(d?.updated_by && names.get(d.updated_by)) || '—'}</Td>
                <Td>{ist(d?.updated_at ?? r.updated_at)}</Td>
                <Td>
                  <span className="flex flex-wrap gap-2">
                    {key ? (
                      <Link className={btn('secondary', 'sm')} href={editHref(key)}>
                        Edit<span className="sr-only"> {isContentKind(r.kind) ? docTitle(r.kind, d?.data) : r.slug}</span>
                      </Link>
                    ) : null}
                    <Link className={btn('ghost', 'sm')} href={`/admin/entries/${r.id}`}>
                      All fields<span className="sr-only"> of {isContentKind(r.kind) ? docTitle(r.kind, d?.data) : r.slug}</span>
                    </Link>
                  </span>
                </Td>
              </tr>
            );
          })}
        </Table>
        <Pagination page={page} pages={Math.max(1, Math.ceil((count ?? 0) / size))} href={p} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Content Management System"
        description="How the website is organised, how each page is built and what will change before you publish. Select a page to edit it with a live preview."
        crumbs={[{ href: '/admin', label: 'Dashboard' }]}
      />

      <section aria-labelledby="cms-totals" className="mb-6">
        <h2 id="cms-totals" className="sr-only">
          Totals
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Page templates', templatePages.length],
            ['Training categories', catRows.length],
            ['Programmes', `${progs} (${progsLive} live)`],
            ['Articles', arts],
            ['SEO landing pages', landings],
            ['Editable sections', `${editableSections} of ${totalSections}`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-white px-3 py-2">
              <dt className="text-xs text-ink-muted">{k}</dt>
              <dd className="font-serif text-xl text-brand-950">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-ink-muted">
          Sections across all templates: {editableSections} fully editable, {partialSections} with editable copy around code-controlled content, {totalSections - editableSections - partialSections} code-controlled (listed with a reason). Counts exclude archived records.
        </p>
      </section>

      <nav aria-labelledby="cms-libraries" className="mb-6">
        <h2 id="cms-libraries" className="mb-2 text-sm font-semibold text-ink">Libraries used across pages</h2>
        <ul className="flex flex-wrap gap-2">
          {[
            ['/admin/statistics', 'Homepage statistics', 'The numbers on the green cards, with preview and publish'],
            ['/admin/branding', 'Logos & branding', 'Header and footer logos, client and partner logos'],
            ['/admin/cms/technology', 'Technology library', 'Tools, logos, descriptions and where each one is shown'],
            ['/admin/media', 'Media library', 'Images, alt text and where they are used'],
            ['/admin/organisations', 'Organisations', 'Client and employer logos'],
            ['/admin/content?kind=success_story', 'Student videos', 'YouTube stories and posters'],
            ['/admin/cms/edit?page=t%3Ashared-footer', 'Social accounts', 'Footer and Contact page links'],
            ['/admin/cms/edit?page=t%3Ashared-contact', 'Contact details', 'Phone, email, address and hours on every page'],
            ['/admin/content?kind=award', 'Awards', 'Awards by year'],
            ['/admin/content?kind=certification', 'Certifications', 'Registration marks and their status'],
            ['/admin/content?kind=testimonial', 'Testimonials', 'Client and learner quotes'],
            ['/admin/content?kind=faq', 'FAQs', 'Questions on the home and FAQ pages'],
          ].map(([href, label, hint]) => (
            <li key={href}>
              <Link href={href} className="block rounded-lg border border-line bg-white px-3 py-2 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-gold-700">
                <span className="block text-sm font-semibold text-brand-950">{label}</span>
                <span className="sr-only">: </span>
                <span className="block text-xs text-ink-muted">{hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <form role="search" className="flex flex-wrap items-end gap-2" action="/admin/cms">
          {view === 'table' ? <input type="hidden" name="view" value="table" /> : null}
          <div>
            <label htmlFor="cms-q" className="mb-1 block text-sm font-semibold text-ink">
              Find a page
            </label>
            <input id="cms-q" name="q" defaultValue={q} className={`${inputCls} w-72`} placeholder="Title, route or slug" />
          </div>
          {view === 'table' ? (
            <div>
              <label htmlFor="cms-status" className="mb-1 block text-sm font-semibold text-ink">
                Status
              </label>
              <select id="cms-status" name="status" defaultValue={sp.status ?? ''} className={inputCls}>
                <option value="">Draft and published</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          ) : null}
          <button className={btn('secondary')} type="submit">
            <Search size={16} aria-hidden /> Search
          </button>
        </form>
        <nav aria-label="Blueprint view" className="flex gap-1 rounded-md border border-line bg-white p-1">
          <Link href={`/admin/cms${q ? `?q=${encodeURIComponent(q)}` : ''}`} aria-current={view === 'tree' ? 'page' : undefined} className="rounded px-3 py-1.5 text-sm font-semibold aria-[current=page]:bg-brand-700 aria-[current=page]:text-white">
            Hierarchy
          </Link>
          <Link href={`/admin/cms?view=table${q ? `&q=${encodeURIComponent(q)}` : ''}`} aria-current={view === 'table' ? 'page' : undefined} className="rounded px-3 py-1.5 text-sm font-semibold aria-[current=page]:bg-brand-700 aria-[current=page]:text-white">
            Table
          </Link>
        </nav>
      </div>

      {view === 'table' ? (
        await tableView()
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
          <div className="rounded-lg border border-line bg-white p-4">
            <h2 className="mb-2 font-sans text-base font-semibold text-brand-950">Website blueprint</h2>
            <p className="mb-3 text-sm text-ink-soft">The hierarchy follows the page structure, not the menu order. Shared areas appear on every page; editing them once changes them everywhere.</p>
            <ul className="space-y-1">
              {GROUPS.map((g) => {
                const ts = TEMPLATES.filter((t) => t.group === g.id && match(`${t.label} ${t.route}`));
                if (g.id === 'training') {
                  return (
                    <Fragment key={g.id}>{branch({ id: "training", label: g.label, count: catRows.length + 1, defaultOpen: true, children: <>
                      {ts.filter((t) => t.binding !== 'entity').map((t) => (
                        <Fragment key={t.id}>{templateNode(t, rowFor(t))}</Fragment>
                      ))}
                      {catRows
                        .filter((c) => match(`${docTitle('category', draftOf(c)?.data)} ${c.slug}`) || !!q)
                        .map((c) => (
                          <Fragment key={c.id}>{branch({ id: `cat:${c.slug}`, label: docTitle('category', draftOf(c)?.data), count: progCounts.get(c.id), children: <>
                            <li className="flex flex-wrap items-center gap-3 px-2 py-1.5 text-sm">
                              <Link className="underline" href={editHref(`e:${c.id}`)}>
                                Category page
                              </Link>
                              <span className="font-mono text-xs text-ink-muted">{publicPath(`/training/${c.slug}`)}</span>
                              <StateBadge row={c} />
                            </li>
                            {programmes(c)}
                          </> })}</Fragment>
                        ))}
                    </> })}</Fragment>
                  );
                }
                if (g.id === 'articles') {
                  return (
                    <Fragment key={g.id}>{branch({ id: "articles", label: g.label, count: arts, children: <>
                      {entityList('article', 'articles')}
                    </> })}</Fragment>
                  );
                }
                if (!ts.length) return null;
                return (
                  <Fragment key={g.id}>{branch({ id: g.id, label: g.label, count: ts.length, defaultOpen: g.id === 'home' || g.id === 'shared' || g.id === 'information', children: <>
                    {ts.map((t) => (
                      <Fragment key={t.id}>{templateNode(t, rowFor(t))}</Fragment>
                    ))}
                  </> })}</Fragment>
                );
              })}
              {branch({ id: "landing", label: "SEO landing pages (existing)", count: landings, children: <>
                {entityList('landing_page', 'landing')}
              </> })}
              {branch({ id: "other", label: "Outside the visual CMS", count: OTHER_ROUTES.length, children: <>
                {OTHER_ROUTES.filter((r) => match(`${r.label} ${r.route}`)).map((r) => (
                  <li key={r.route} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-sm">
                    <span className="min-w-0 flex-1">{r.label}</span>
                    <span className="font-mono text-xs text-ink-muted">{r.route}</span>
                    <Badge value={r.status === 'utility' ? 'draft' : 'archived'} label={r.status === 'utility' ? 'code-controlled' : r.status} />
                    <span className="basis-full text-xs text-ink-muted">{r.reason}</span>
                  </li>
                ))}
              </> })}
            </ul>
          </div>
          <aside className="space-y-4 text-sm" aria-label="How editing works">
            <div className="rounded-lg border border-line bg-white p-4">
              <h2 className="font-sans text-base font-semibold text-brand-950">How editing works</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
                <li>Open a page. Its sections are listed in the order visitors see them.</li>
                <li>Select a section to edit it beside a live preview.</li>
                <li>Save a draft. Nothing changes on the website yet.</li>
                <li>Compare, then publish. Every published version is kept and can be restored.</li>
              </ol>
            </div>
            <div className="rounded-lg border border-line bg-white p-4">
              <h2 className="font-sans text-base font-semibold text-brand-950">Also in the admin</h2>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link className="underline" href="/admin/enquiries">
                    Enquiry inbox
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/admin/media">
                    Media library
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/admin/seo">
                    SEO and redirects
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/admin/staff">
                    Staff and permissions
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/admin/account">
                    Account security
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/admin/audit">
                    Audit trail
                  </Link>
                </li>
                <li>
                  <a className="inline-flex items-center gap-1 underline" href="/" target="_blank" rel="noreferrer">
                    Open the website <ExternalLink size={14} aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
