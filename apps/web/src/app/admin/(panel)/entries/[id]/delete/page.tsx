import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, btn, inputCls, Notice, PageHeader } from '@/components/admin/ui';
import { deleteEntryAction } from '@/lib/admin/actions/content';
import { requireStaff } from '@/lib/admin/auth';
import { builtInPage } from '@/lib/admin/editable';
import { effectiveMedia } from '@/lib/admin/programme-media';
import { docTitle, isContentKind, KIND_META, publicPathFor } from '@/lib/cms/kinds';

export const metadata = { title: 'Delete content' };

export default async function DeletePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const staff = await requireStaff('content.publish');
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: e } = await staff.db.from('content_entries').select('id, kind, slug, path, status, parent_id, first_published_at, content_drafts(data)').eq('id', id).maybeSingle();
  if (!e || !isContentKind(e.kind)) notFound();
  const draft = (e as any).content_drafts;
  const data = ((Array.isArray(draft) ? draft[0] : draft)?.data ?? {}) as Record<string, any>;
  const { data: parent } = e.parent_id ? await staff.db.from('content_entries').select('slug').eq('id', e.parent_id).maybeSingle() : { data: null };
  const url = e.path ? publicPath(e.path) : publicPathFor(e.kind, data, parent?.slug);
  const { data: deps } = await staff.db.rpc('cms_entry_dependencies', { p_entry_id: id });
  const media = e.kind === 'programme' ? effectiveMedia(parent?.slug ?? '', data) : null;
  const title = docTitle(e.kind, data);
  const neverPublished = !e.first_published_at;
  const builtIn = !!builtInPage(e.kind, e.path ?? data.path);
  const fallback = e.kind === 'programme' && parent?.slug ? publicPath(`/training/${parent.slug}`) : e.kind === 'article' ? '/blog' : '/';
  return (
    <>
      <PageHeader title={`Delete “${title}”?`} crumbs={[{ href: '/admin', label: 'Dashboard' }, { href: `/admin/entries/${id}`, label: title }]} description={`${KIND_META[e.kind].singular[0].toUpperCase()}${KIND_META[e.kind].singular.slice(1)} · check what this affects before you continue.`} />
      {sp.error ? <div className="mb-5"><Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice></div> : null}
      <div className="grid max-w-4xl gap-6">
        <section aria-labelledby="h-impact" className="space-y-3 rounded-lg border border-line bg-white p-5">
          <h2 id="h-impact" className="font-sans text-base font-semibold text-brand-950">What this affects</h2>
          <dl className="grid gap-2 text-sm sm:grid-cols-[12rem_1fr]">
            <dt className="font-semibold">Status</dt>
            <dd><Badge value={e.status} />{neverPublished ? ' · never published' : ''}</dd>
            <dt className="font-semibold">Public address</dt>
            <dd>{url ?? 'None'}{url && e.status === 'published' ? ' (live now; search engines may have indexed it)' : ''}</dd>
            {media ? (
              <>
                <dt className="font-semibold">Images</dt>
                <dd>
                  {media.thumbnail ? 'A thumbnail' : 'No thumbnail'} and {media.gallery.length} gallery photo{media.gallery.length === 1 ? '' : 's'}. The image files stay in the media library and on other pages that use them.
                </dd>
              </>
            ) : null}
            <dt className="font-semibold">Other content that uses it</dt>
            <dd>
              {deps?.length ? (
                <ul className="list-disc pl-5">
                  {deps.map((d) => (
                    <li key={`${d.ref_id}-${d.reason}`}>
                      <Link className="underline" href={`/admin/entries/${d.ref_id}`}>{d.ref_slug}</Link> ({(d.ref_kind ?? 'item').replace('_', ' ')}): {(d.reason ?? '').toLowerCase()}
                    </li>
                  ))}
                </ul>
              ) : (
                'Nothing links to it.'
              )}
            </dd>
          </dl>
        </section>

        <section aria-labelledby="h-archive" className="space-y-3 rounded-lg border border-line bg-white p-5">
          <h2 id="h-archive" className="font-sans text-base font-semibold text-brand-950">Archive (recommended)</h2>
          <p className="text-sm text-ink-soft">{builtIn ? 'The website shows the built-in text of this page, at the same address.' : 'The item leaves the website, sitemap and listings.'} Every version is kept, and it can be restored as a draft at any time.</p>
          <form action={deleteEntryAction} className="space-y-3">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="mode" value="archive" />
            {url && !neverPublished && !builtIn ? (
              <>
                <input type="hidden" name="source" value={url} />
                <div>
                  <label htmlFor="dest" className="mb-1 block text-sm font-semibold">Send visitors of {url} to</label>
                  <input id="dest" name="destination" defaultValue={fallback} className={`${inputCls} max-w-md`} aria-describedby="dest-hint" />
                  <p id="dest-hint" className="mt-1 text-xs text-ink-muted">A permanent redirect keeps old links and search results working. Leave empty for no redirect.</p>
                </div>
              </>
            ) : null}
            {deps?.length ? <Notice kind="warning">The content listed above still mentions this item. Update it after archiving so it does not point to a missing page.</Notice> : null}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirm" value="yes" required className="size-4 accent-accent" /> I want to archive “{title}”
            </label>
            <button type="submit" className={btn('danger', 'sm')}>Archive</button>
          </form>
        </section>

        {neverPublished ? (
          <section aria-labelledby="h-remove" className="space-y-3 rounded-lg border border-line bg-white p-5">
            <h2 id="h-remove" className="font-sans text-base font-semibold text-brand-950">Remove the draft for good</h2>
            <p className="text-sm text-ink-soft">Only for drafts that were never published and that nothing depends on. This cannot be undone. Images stay in the media library.</p>
            {deps?.length ? (
              <p className="text-sm text-[#9a3412]">Not available: other content uses this draft.</p>
            ) : (
              <form action={deleteEntryAction} className="space-y-3">
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="mode" value="remove" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="confirm" value="yes" required className="size-4 accent-accent" /> Remove “{title}” permanently (cannot be undone)
                </label>
                <button type="submit" className={btn('danger', 'sm')}>Remove permanently</button>
              </form>
            )}
          </section>
        ) : null}
        <p><Link href={`/admin/entries/${id}`} className="underline">Cancel and go back</Link></p>
      </div>
    </>
  );
}
