import { MediaUploader } from '@/components/admin/MediaUploader';
import { Badge, btn, EmptyState, inputCls, ist, Notice, PageHeader, Pagination } from '@/components/admin/ui';
import { approveMediaAction, deleteMediaAction, updateMediaAction } from '@/lib/admin/actions/admin';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { FOLDERS } from '@/lib/media/inspect';

export const metadata = { title: 'Media library' };
const PAGE = 24;
const DONE: Record<string, string> = { saved: 'Details saved.', approved: 'Approved and published to the website storage.', deleted: 'File deleted.' };
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ q?: string; folder?: string; approval?: string; page?: string; done?: string; error?: string }> }) {
  const staff = await requireStaff('media.upload');
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const term = (sp.q ?? '').replace(/[%_,()\\]/g, '').trim().slice(0, 80);
  let q = staff.db.from('media_assets').select('id, bucket, object_path, folder, mime_type, size_bytes, width, height, title, alt_text, caption, tags, approval, public_url, created_at', { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  if (term) q = q.or(`title.ilike.%${term}%,alt_text.ilike.%${term}%`);
  if (sp.folder && sp.folder in FOLDERS) q = q.eq('folder', sp.folder);
  if (sp.approval && ['pending', 'approved', 'rejected'].includes(sp.approval)) q = q.eq('approval', sp.approval as 'pending');
  const { data, count } = await q;
  const drafts = (data ?? []).filter((a) => a.bucket === 'media-drafts' && a.mime_type.startsWith('image/'));
  const signed = drafts.length ? (await staff.db.storage.from('media-drafts').createSignedUrls(drafts.map((d) => d.object_path), 600)).data ?? [] : [];
  const preview = new Map(signed.map((s) => [s.path, s.signedUrl]));
  const params = (extra: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: term, folder: sp.folder, approval: sp.approval, page, ...extra })) if (v !== undefined && v !== '') u.set(k, String(v));
    return `/admin/media?${u}`;
  };
  const here = params({});
  const approver = can(staff.roles, 'media.approve');

  return (
    <>
      <PageHeader title="Media library" description="New uploads stay private until approved. Approved files are copied to public website storage. Files in use cannot be deleted." />
      <div className="mb-5 space-y-3">
        {sp.done && DONE[sp.done] ? <Notice kind="success" role="status">{DONE[sp.done]}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
      </div>
      <section aria-labelledby="h-up" className="mb-8 rounded-lg border border-line bg-white p-5">
        <h2 id="h-up" className="mb-3 font-sans text-base font-semibold leading-snug text-brand-950">Upload files</h2>
        <MediaUploader folders={Object.entries(FOLDERS).map(([value, f]) => ({ value, label: f.label }))} />
      </section>

      <form method="get" role="search" aria-label="Filter media" className="mb-4 flex flex-wrap items-end gap-3">
        <div><label htmlFor="mq" className="mb-1 block text-xs font-semibold">Title or alt text</label><input id="mq" name="q" defaultValue={term} className={`${inputCls} w-56`} /></div>
        <div>
          <label htmlFor="mf" className="mb-1 block text-xs font-semibold">Folder</label>
          <select id="mf" name="folder" defaultValue={sp.folder ?? ''} className={`${inputCls} w-52`}>
            <option value="">All folders</option>
            {Object.entries(FOLDERS).map(([v, f]) => <option key={v} value={v}>{f.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ma" className="mb-1 block text-xs font-semibold">Approval</label>
          <select id="ma" name="approval" defaultValue={sp.approval ?? ''} className={`${inputCls} w-40`}>
            <option value="">Any</option><option value="pending">Waiting</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
          </select>
        </div>
        <button type="submit" className={btn('secondary', 'sm')}>Apply filters</button>
      </form>

      <p className="mb-3 text-sm text-ink-soft">{count ?? 0} files.</p>
      {data?.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((a) => {
            const src = a.public_url ?? preview.get(a.object_path);
            return (
              <li key={a.id} className="space-y-3 rounded-lg border border-line bg-white p-3">
                <div className="flex aspect-video items-center justify-center overflow-hidden rounded bg-paper">
                  {src && a.mime_type.startsWith('image/') ? <img src={src} alt={a.alt_text || ''} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-ink-muted">{a.mime_type === 'application/pdf' ? 'PDF document' : 'No preview'}</span>}
                </div>
                <p className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
                  <Badge value={a.approval === 'pending' ? 'draft' : a.approval} label={a.approval === 'pending' ? 'waiting for approval' : a.approval} />
                  {FOLDERS[a.folder as keyof typeof FOLDERS]?.label ?? a.folder} · {kb(a.size_bytes)}{a.width ? ` · ${a.width}×${a.height}` : ''} · {ist(a.created_at, false)}
                </p>
                <form action={updateMediaAction} className="space-y-2">
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="back" value={here} />
                  <div><label htmlFor={`t-${a.id}`} className="block text-xs font-semibold">Title</label><input id={`t-${a.id}`} name="title" defaultValue={a.title} maxLength={160} className={inputCls} /></div>
                  <div><label htmlFor={`a-${a.id}`} className="block text-xs font-semibold">Alt text <span className="font-normal text-ink-muted">(what the image shows)</span></label><input id={`a-${a.id}`} name="alt" defaultValue={a.alt_text} maxLength={300} className={inputCls} /></div>
                  <div><label htmlFor={`g-${a.id}`} className="block text-xs font-semibold">Tags <span className="font-normal text-ink-muted">(comma separated)</span></label><input id={`g-${a.id}`} name="tags" defaultValue={a.tags.join(', ')} className={inputCls} /></div>
                  <input type="hidden" name="caption" value={a.caption} />
                  <button type="submit" className={btn('secondary', 'sm')}>Save details<span className="sr-only"> for {a.title}</span></button>
                </form>
                {approver ? (
                  <div className="flex flex-wrap gap-2 border-t border-line pt-2">
                    {a.approval !== 'approved' ? (
                      <form action={approveMediaAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="back" value={here} />
                        <button type="submit" className={btn('primary', 'sm')}>Approve<span className="sr-only"> {a.title}</span></button>
                      </form>
                    ) : a.public_url ? (
                      <a href={a.public_url} target="_blank" rel="noreferrer" className={btn('ghost', 'sm')}>Open public file<span className="sr-only"> for {a.title} (new tab)</span></a>
                    ) : null}
                    <form action={deleteMediaAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="back" value={here} />
                      <label className="flex items-center gap-1.5 text-xs">
                        <input type="checkbox" name="confirm" value="yes" required className="size-4 accent-accent" />
                        Delete permanently<span className="sr-only"> {a.title}</span> (cannot be undone)
                      </label>
                      <button type="submit" className={btn('danger', 'sm')}>Delete<span className="sr-only"> {a.title}</span></button>
                    </form>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title={term || sp.folder || sp.approval ? 'No files match these filters.' : 'No files yet.'}>Upload images or documents above.</EmptyState>
      )}
      <Pagination page={page} pages={Math.max(1, Math.ceil((count ?? 0) / PAGE))} href={(p) => params({ page: p })} />
    </>
  );
}
