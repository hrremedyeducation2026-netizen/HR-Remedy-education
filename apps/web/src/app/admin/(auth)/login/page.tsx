import { redirect } from 'next/navigation';
import { SignInForm } from '@/components/admin/AuthForms';
import { Notice } from '@/components/admin/ui';
import { getStaff } from '@/lib/admin/auth';
import { adminStatus, configHint } from '@/lib/server/config';

export const metadata = { title: 'Staff sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const status = adminStatus();
  if (status.enabled && (await getStaff())) redirect('/admin');
  const { next } = await searchParams;
  return (
    <>
      <h1 className="mt-2 font-serif text-2xl text-brand-950">Staff sign in</h1>
      <p className="mt-1 text-sm text-ink-soft">For HR Remedy India staff. Accounts are created by an owner; there is no public registration.</p>
      <div className="mt-6">
        {status.enabled ? (
          <SignInForm next={next ?? '/admin'} />
        ) : (
          <Notice kind="warning" title="Staff sign-in is not available yet">
            Supabase Auth has not been configured for this deployment.{configHint(status.missing)}
          </Notice>
        )}
      </div>
    </>
  );
}
