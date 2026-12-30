import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EntryEditor } from '@/components/admin/EntryEditor';
import { RETIRED_ROWS } from '@/lib/data';
import { Badge, btn, ist, Notice, PageHeader } from '@/components/admin/ui';
import { duplicateAction, restoreAction, rollbackAction, setStatusAction } from '@/lib/admin/actions/content';
import { requireStaff, getStaff } from '@/lib/admin/auth';
import { builtInPage, editableDoc, type EntryRow } from '@/lib/admin/editable';
import { can } from '@/lib/admin/permissions';
import { docTitle, isContentKind, KIND_META } from '@/lib/cms/kinds';
import { builtInProgrammeMedia } from '@/lib/admin/programme-media';
import { DevicePreview } from '@/components/admin/DevicePreview';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaff();
  if (!staff || !/^[0-9a-f-]{36}$/.test(id)) return { title: 'Edit content' };
  const { data } = await staff.db.from('content_entries').select('kind, content_drafts(data)').eq('id', id).maybeSingle();
  const d = data as { kind: string; content_drafts: { data: Record<string, unknown> } | { data: Record<string, unknown> }[] } | null;
  const draft = Array.isArray(d?.content_drafts) ? d?.content_drafts[0] : d?.content_drafts;
  return { title: d && isContentKind(d.kind) && draft ? `Edit: ${docTitle(d.kind, draft.data)}` : 'Edit content' };
}

const HUB: Record<string, string> = { page: '/admin/pages', landing_page: '/admin/pages', category: '/admin/training', programme: '/admin/training', setting: '/admin/settings' };
const DONE: Record<string, string> = { archived: 'Archived. It is no longer on the website.', unpublished: 'Unpublished. The page is no longer on the website; the draft is kept.', restored: 'Restored as a draft.', 'rolled-back': 'Rolled back and published the selected version.', 'archived-redirected': 'Archived. Its old address now redirects to the page you chose.', 'archived-no-redirect': 'Archived, but the redirect could not be added (your role may not include SEO). Add it under SEO & redirects.' };

/** Outcomes after which a page with built-in text shows that text. */
const BACK_TO_BUILT_IN = ['archived', 'unpublished', 'archived-redirected', 'archived-no-redirect'];

export default async function EntryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; done?: string; error?: string }> }) {
  const staff = await requireStaff('content.view');
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: e } = await staff.db.from('content_entries').select('id, kind, slug, path, status, parent_id, published, published_version, published_at, content_drafts(data, version, updated_at)').eq('id', id).maybeSingle();
  if (!e || !isContentKind(e.kind)) notFound();
  const draft = (e as any).content_drafts;
  const d = (Array.isArray(draft) ? draft[0] : draft) as { data: Record<string, unknown>; version: number; updated_at: string };
  const meta = KIND_META[e.kind];
  // A programme without its own thumbnail or gallery shows the built-in ones: load those, so the editor shows what is live.
  const { doc, filled } = editableDoc(e as unknown as EntryRow, d.data);
  const retired = e.kind === 'landing_page' && RETIRED_ROWS.has(String(e.path ?? d.data.path));
  const builtIn = builtInPage(e.kind, e.path ?? (d.data.path as string));
  let initial = doc;
  let mediaNote: string | null = null;
  if (e.kind === 'programme') {
    const { data: parent } = e.parent_id ? await staff.db.from('content_entries').select('slug').eq('id', e.parent_id).maybeSingle() : { data: null };
    const m = builtInProgrammeMedia(parent?.slug ?? '', doc);
    initial = m.data;
    if (m.filled.length) mediaNote = `The ${m.filled.join(' and ')} below ${m.filled.length > 1 ? 'are' : 'is'} the built-in one${m.filled.length > 1 ? 's' : ''} currently on the website. Saving keeps ${m.filled.length > 1 ? 'them' : 'it'} unless you change ${m.filled.length > 1 ? 'them' : 'it'}.`;
  }
  const { data: revisions } = await staff.db.from('content_revisions').select('id, version, action, note, created_at, path').eq('entry_id', id).order('created_at', { ascending: false }).limit(20);
  const canEdit = can(staff.roles, e.kind === 'setting' ? 'settings.edit' : 'content.edit') && e.status !== 'archived';
  const canPublish = can(staff.roles, 'content.publish');
  const hub = HUB[e.kind] ?? `/admin/content?kind=${e.kind}`;
  const previewable = ['page', 'landing_page', 'category', 'programme', 'article'].includes(e.kind);

  return (
    <>
      <PageHeader
        title={docTitle(e.kind, d.data)}
        crumbs={[
          { href: '/admin', label: 'Dashboard' },
          { href: hub, label: meta.label },
        ]}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Badge value={e.status} />
            {e.status === 'published' && d.version !== e.published_version ? <Badge value="changes" label="unpublished changes" /> : null}
            {e.path ? <span>Live URL: {e.status === 'published' ? <a className="underline" href={e.path} target="_blank" rel="noreferrer">{e.path}<span className="sr-only"> (new tab)</span></a> : e.path}</span> : null}
            {e.published_at ? <span>Published {ist(e.published_at)}</span> : null}
          </span>
        }
        actions={
          <>
            {previewable && e.status !== 'archived' ? (
              <a className={btn('secondary', 'sm')} href={`/admin/preview?id=${e.id}`} target="_blank" rel="noreferrer">
                Preview draft<span className="sr-only"> (new tab)</span>
              </a>
            ) : null}
            {can(staff.roles, 'content.edit') && e.kind !== 'setting' ? (
              <form action={duplicateAction}>
                <input type="hidden" name="id" value={e.id} />
                <button className={btn('secondary', 'sm')} type="submit">
                  Duplicate as draft
                </button>
              </form>
            ) : null}
          </>
        }
      />
      <div className="mb-5 space-y-3">
        {sp.created ? <Notice kind="success" role="status">Draft created. Nothing is live until it is published.</Notice> : null}
        {sp.done && DONE[sp.done] ? <Notice kind="success" role="status">{builtIn && BACK_TO_BUILT_IN.includes(sp.done) ? 'Done. The website shows the built-in text of this page. The record and its versions are kept.' : DONE[sp.done]}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
        {e.status === 'archived' ? <Notice kind="warning">This item is archived. Restore it to edit or publish it again.</Notice> : null}
        {mediaNote ? <Notice kind="info">{mediaNote}</Notice> : null}
        {retired ? <Notice kind="warning">The website no longer uses this record. Edit the current page on the <Link className="underline" href="/admin/pages">Pages</Link> screen instead.</Notice> : null}
        {filled && !retired ? <Notice kind="info">{filled === 'page' ? 'The form holds the text that the website shows now, which is newer than this record.' : 'The form includes the extra sections, questions and links that the website adds to this page.'} After you save and publish, the page shows exactly what is in this form, so anything you remove stays removed.</Notice> : null}
        {builtIn && e.status === 'published' ? <Notice kind="info">The heading, the title and the address of this page are fixed. If you unpublish or archive this record, the website shows the built-in text of the page.</Notice> : null}
      </div>
      <div className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <EntryEditor mode="edit" id={e.id} kind={e.kind} fields={meta.fields} initial={initial} version={d.version} canEdit={canEdit} canPublish={canPublish && e.status !== 'archived'} hasUnpublished={d.version !== e.published_version} />
        <aside className="space-y-6" aria-label="Status and history">
          {canPublish ? (
            <div className="space-y-2 rounded-lg border border-line bg-white p-4">
              <h2 className="font-sans text-base font-semibold leading-snug text-brand-950">Visibility</h2>
              {e.status === 'published' ? (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="status" value="draft" />
                  <button className={btn('secondary', 'sm')} type="submit">
                    Unpublish
                  </button>
                </form>
              ) : null}
              {e.status !== 'archived' ? (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="status" value="archived" />
                  <button className={btn('danger', 'sm')} type="submit">
                    Archive
                  </button>
                </form>
              ) : (
                <form action={restoreAction}>
                  <input type="hidden" name="id" value={e.id} />
                  <button className={btn('secondary', 'sm')} type="submit">
                    Restore as draft
                  </button>
                </form>
              )}
              <p className="text-xs text-ink-muted">Archiving keeps all versions. Nothing is deleted.</p>
              {e.status !== 'archived' && e.kind !== 'setting' ? (
                <Link href={`/admin/entries/${e.id}/delete`} className={btn('ghost', 'sm')}>
                  Delete…
                </Link>
              ) : null}
            </div>
          ) : null}
          {previewable && e.status !== 'archived' ? <DevicePreview src={`/admin/preview?id=${e.id}`} title={docTitle(e.kind, d.data)} /> : null}
          <div className="rounded-lg border border-line bg-white p-4">
            <h2 className="font-sans text-base font-semibold leading-snug text-brand-950">Published versions</h2>
            {revisions?.length ? (
              <ol className="mt-2 space-y-3 text-sm">
                {revisions.map((r) => (
                  <li key={r.id} className="border-b border-line pb-2 last:border-0">
                    <p>
                      Version {r.version} · {r.action} · {ist(r.created_at)}
                    </p>
                    {r.note ? <p className="text-ink-soft">{r.note}</p> : null}
                    {canPublish && r.version !== e.published_version && e.status !== 'archived' ? (
                      <form action={rollbackAction} className="mt-1">
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="revisionId" value={r.id} />
                        <button type="submit" className={btn('ghost', 'sm')}>
                          Roll back to version {r.version}
                        </button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">Not published yet.</p>
            )}
          </div>
          <p className="text-sm">
            <Link href={hub} className="underline">
              Back to {meta.label.toLowerCase()}
            </Link>
          </p>
        </aside>
      </div>
    </>
  );
}
