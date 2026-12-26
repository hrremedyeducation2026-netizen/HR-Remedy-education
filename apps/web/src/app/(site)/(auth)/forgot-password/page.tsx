import { Suspense } from 'react';
import { ForgotPasswordForm } from '@/components/portal/AuthForms';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Reset your password', description: 'Enter your email and we will send you a reset link.', path: '/forgot-password', noindex: true });

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Reset your password</h1>
      <p className="mt-2 mb-8 text-ink-soft">Enter your email and we will send you a reset link.</p>
      <Suspense>
        <ForgotPasswordForm />
      </Suspense>
    </>
  );
}
