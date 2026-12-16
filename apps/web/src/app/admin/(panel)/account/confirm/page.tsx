import { ConfirmIdentityForm } from '@/components/admin/AuthForms';
import { PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Confirm it’s you' };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  await requireStaff();
  const { next } = await searchParams;
  const safe = next && /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : '/admin';
  return (
    <>
      <PageHeader title="Confirm it’s you" description="Changing staff access needs a recent sign-in. Enter your password to continue." />
      <ConfirmIdentityForm next={safe} />
    </>
  );
}
