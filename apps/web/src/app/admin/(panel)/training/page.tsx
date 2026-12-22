import { EntryList, type ListParams } from '@/components/admin/EntryList';
import Link from 'next/link';
import { btn, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Training' };

export default async function TrainingHub({ searchParams }: { searchParams: Promise<ListParams & { view?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const { data: cats } = await staff.db.from('content_entries').select('id, slug, content_drafts(data)').eq('kind', 'category').neq('status', 'archived').order('sort_order');
  const parents = (cats ?? []).map((c: any) => ({ id: c.id, label: (Array.isArray(c.content_drafts) ? c.content_drafts[0] : c.content_drafts)?.data?.name ?? c.slug, slug: c.slug as string }));
  return (
    <>
      <PageHeader
        title="Training programmes"
        description="Every programme with its thumbnail, status, SEO readiness and gallery. Drafts stay off the website until you publish them. Fees and placement wording must be verified before publishing."
        actions={
          <>
            <Link className={btn('secondary', 'sm')} href="/admin/training/thumbnails">Course thumbnails</Link>
            <Link className={btn('secondary', 'sm')} href="/admin/training/galleries">Course galleries</Link>
          </>
        }
      />
      <div className="space-y-10">
        <EntryList staff={staff} kind="programme" params={sp} basePath="/admin/training" parentFilter={parents} />
        <EntryList staff={staff} kind="category" params={{ ...sp, parent: undefined }} basePath="/admin/training" />
      </div>
    </>
  );
}
