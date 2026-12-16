import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/portal/AuthForms';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Set a new password', description: 'Choose a new password for your account.', path: '/reset-password', noindex: true });

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Set a new password</h1>
      <p className="mt-2 mb-8 text-ink-soft">Choose a new password for your account.</p>
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
