import { EntryList, type ListParams } from '@/components/admin/EntryList';
import { Notice, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Site settings' };

export default async function SettingsHub({ searchParams }: { searchParams: Promise<ListParams> }) {
  const staff = await requireStaff('settings.edit');
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Site settings" description="Contact details, social links, counselling links and the official student-video playlist. Changes go live when published." />
      <div className="mb-6">
        <Notice kind="info">Provider keys (Supabase, EmailJS) are managed in the hosting provider’s secret store and are never shown or edited here.</Notice>
      </div>
      <EntryList staff={staff} kind="setting" params={sp} basePath="/admin/settings" />
    </>
  );
}
