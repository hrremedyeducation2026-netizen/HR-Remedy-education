import { redirect } from 'next/navigation';
import { TotpChallengeForm } from '@/components/admin/AuthForms';
import { getStaff } from '@/lib/admin/auth';

export const metadata = { title: 'Two-step verification' };

export default async function MfaPage() {
  const staff = await getStaff();
  if (!staff) redirect('/admin/login');
  if (!staff.mfa.enrolled || staff.mfa.level === 'aal2') redirect('/admin');
  return (
    <>
      <h1 className="mt-2 font-serif text-2xl text-brand-950">Two-step verification</h1>
      <p className="mt-1 text-sm text-ink-soft">Enter the code from your authenticator app to continue.</p>
      <div className="mt-6">
        <TotpChallengeForm />
      </div>
    </>
  );
}
