import { ForgotForm } from '@/components/admin/AuthForms';
import { Notice } from '@/components/admin/ui';

export const metadata = { title: 'Reset your password' };

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  const { expired } = await searchParams;
  return (
    <>
      <h1 className="mt-2 font-serif text-2xl text-brand-950">Reset your password</h1>
      <p className="mt-1 text-sm text-ink-soft">We will email a one-time link to your staff address.</p>
      <div className="mt-6 space-y-4">
        {expired ? <Notice kind="warning">That link has expired or was already used. Request a new one.</Notice> : null}
        <ForgotForm />
      </div>
    </>
  );
}
