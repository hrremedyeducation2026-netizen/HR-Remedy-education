import { notFound } from 'next/navigation';
import { EntryEditor } from '@/components/admin/EntryEditor';
import { Notice, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { HOME_PAGE_DEFAULT, isContentKind, KIND_META } from '@/lib/cms/kinds';

export const metadata = { title: 'New content' };

export default async function NewEntryPage({ searchParams }: { searchParams: Promise<{ kind?: string; parent?: string }> }) {
  const { kind = '', parent } = await searchParams;
  if (!isContentKind(kind)) notFound();
  const staff = await requireStaff(kind === 'setting' ? 'settings.edit' : 'content.edit');
  const meta = KIND_META[kind];
  let categories: { id: string; label: string }[] = [];
  if (kind === 'programme') {
    const { data } = await staff.db.from('content_entries').select('id, slug, content_drafts(data)').eq('kind', 'category').neq('status', 'archived').order('sort_order');
    categories = (data ?? []).map((c: any) => ({ id: c.id, label: (Array.isArray(c.content_drafts) ? c.content_drafts[0] : c.content_drafts)?.data?.name ?? c.slug }));
  }
  const parentId = parent && categories.some((c) => c.id === parent) ? parent : undefined;
  const initial = kind === 'page' ? { ...HOME_PAGE_DEFAULT, slug: '', path: '', title: '', sections: [] } : { slug: '', sortOrder: 0, featured: false };

  return (
    <>
      <PageHeader title={`New ${meta.singular}`} crumbs={[{ href: '/admin', label: 'Dashboard' }]} description="Creates a private draft. Nothing appears on the website until a content manager publishes it." />
      {kind === 'programme' ? (
        parentId ? null : (
          <div className="mb-6 space-y-3">
            <Notice kind="info" title="Choose the training category first" />
            <ul className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <a className="inline-block rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold underline-offset-2 hover:underline" href={`/admin/entries/new?kind=programme&parent=${c.id}`}>
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      ) : null}
      {kind !== 'programme' || parentId ? <EntryEditor mode="create" kind={kind} parentId={parentId} fields={meta.fields} initial={initial} canEdit canPublish={false} hasUnpublished /> : null}
    </>
  );
}
