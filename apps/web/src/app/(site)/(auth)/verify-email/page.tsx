import { Suspense } from 'react';
import { VerifyEmail } from '@/components/portal/AuthForms';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Verify your email', description: 'Confirming your email address.', path: '/verify-email', noindex: true });

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Verify your email</h1>
      <p className="mt-2 mb-8 text-ink-soft">Confirming your email address.</p>
      <Suspense>
        <VerifyEmail />
      </Suspense>
    </>
  );
}
