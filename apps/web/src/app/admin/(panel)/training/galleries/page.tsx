import Link from 'next/link';
import { Badge, btn, inputCls, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { imageUrl, listProgrammeMedia } from '@/lib/admin/programme-media';

export const metadata = { title: 'Course galleries' };

export default async function GalleriesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80);
  const all = await listProgrammeMedia(staff.db);
  const rows = all.filter((r) => !q || `${r.title} ${r.category}`.toLowerCase().includes(q));
  return (
    <>
      <PageHeader
        title="Course galleries"
        crumbs={[{ href: '/admin', label: 'Dashboard' }, { href: '/admin/training', label: 'Training programmes' }]}
        description="Training photos on each programme page. Open a gallery to add, replace, remove or reorder photos and to write their descriptions. Removing a photo from a gallery never deletes the file from the media library."
        actions={<Link className={btn('secondary', 'sm')} href="/admin/media">Upload images</Link>}
      />
      <form method="get" role="search" aria-label="Filter galleries" className="mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="gq" className="mb-1 block text-xs font-semibold">Programme or category</label>
          <input id="gq" name="q" defaultValue={sp.q} className={`${inputCls} w-64`} />
        </div>
        <button type="submit" className={btn('secondary', 'sm')}>Apply</button>
      </form>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 rounded-lg border border-line bg-white p-3">
            <p className="font-semibold text-brand-900">{r.title}</p>
            <p className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
              {r.category} <Badge value={r.status} /> · {r.gallery.length} photo{r.gallery.length === 1 ? '' : 's'}
              {r.gallery.length && !r.own.gallery ? ' (built-in)' : ''}
            </p>
            {r.gallery.length ? (
              <ul className="grid grid-cols-4 gap-1" aria-label={`First photos in the ${r.title} gallery`}>
                {r.gallery.slice(0, 4).map((g, i) => (
                  <li key={`${g.src}-${i}`}>
                    <img src={imageUrl(g.src)} alt={g.alt} loading="lazy" className="aspect-square w-full rounded object-cover" style={{ objectPosition: `${g.focalX}% ${g.focalY}%` }} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">No photos yet.</p>
            )}
            <Link className={btn('secondary', 'sm')} href={`/admin/entries/${r.id}#edit-gallery`}>
              Edit gallery<span className="sr-only"> of {r.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
