import Link from 'next/link';
import { ThumbnailManager } from '@/components/admin/ThumbnailManager';
import { Badge, btn, inputCls, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { imageUrl, listProgrammeMedia } from '@/lib/admin/programme-media';
import { can } from '@/lib/admin/permissions';

export const metadata = { title: 'Course thumbnails' };

export default async function ThumbnailsPage({ searchParams }: { searchParams: Promise<{ q?: string; missing?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80);
  const all = await listProgrammeMedia(staff.db);
  const rows = all.filter((r) => (!q || `${r.title} ${r.category}`.toLowerCase().includes(q)) && (!sp.missing || !r.thumbnail));
  const canEdit = can(staff.roles, 'content.edit');
  return (
    <>
      <PageHeader
        title="Course thumbnails"
        crumbs={[{ href: '/admin', label: 'Dashboard' }, { href: '/admin/training', label: 'Training programmes' }]}
        description="The image on each programme card, in related programmes and in category listings. It is separate from the course gallery: changing one never changes the other. New images are uploaded and approved in the media library first."
        actions={<Link className={btn('secondary', 'sm')} href="/admin/media">Upload images</Link>}
      />
      <form method="get" role="search" aria-label="Filter thumbnails" className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="tq" className="mb-1 block text-xs font-semibold">Programme or category</label>
          <input id="tq" name="q" defaultValue={sp.q} className={`${inputCls} w-64`} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="missing" value="1" defaultChecked={Boolean(sp.missing)} className="size-4" /> Only programmes without a thumbnail
        </label>
        <button type="submit" className={btn('secondary', 'sm')}>Apply</button>
      </form>
      <p className="mb-3 text-sm text-ink-soft">
        {rows.length} of {all.length} programmes · {all.filter((r) => !r.thumbnail).length} without a thumbnail.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 rounded-lg border border-line bg-white p-3">
            <div>
              <Link href={`/admin/entries/${r.id}`} className="font-semibold text-brand-900 underline-offset-2 hover:underline">{r.title}</Link>
              <p className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
                {r.category} <Badge value={r.status} /> {r.changed ? <Badge value="changes" label="unpublished changes" /> : null} {r.thumbnail && !r.own.thumbnail ? <span>· built-in artwork</span> : null}
              </p>
            </div>
            {canEdit ? <ThumbnailManager id={r.id} title={r.title} current={r.thumbnail} canPublish={can(staff.roles, 'content.publish')} /> : r.thumbnail ? <img src={imageUrl(r.thumbnail.src)} alt="" className="aspect-video w-full rounded object-cover" /> : <p className="text-sm text-ink-muted">No thumbnail.</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
