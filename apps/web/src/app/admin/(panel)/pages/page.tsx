import { BuiltInPages } from '@/components/admin/BuiltInPages';
import { EntryList, type ListParams } from '@/components/admin/EntryList';
import { PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Pages' };

export default async function PagesHub({ searchParams }: { searchParams: Promise<ListParams> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Pages" description="The homepage (headings, calls to action, the three hero facts, section order and visibility), the landing pages, and the guides that still use their built-in text. The approved hero design and animation are kept automatically." />
      <div className="space-y-10">
        <EntryList staff={staff} kind="page" params={sp} basePath="/admin/pages" />
        <EntryList staff={staff} kind="landing_page" params={sp} basePath="/admin/pages" />
        <BuiltInPages staff={staff} />
      </div>
    </>
  );
}
