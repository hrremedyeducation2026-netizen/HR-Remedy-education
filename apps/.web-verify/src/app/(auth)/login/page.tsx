import { Suspense } from 'react';
import { LoginForm } from '@/components/portal/AuthForms';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Sign in', description: 'Access your student portal, classes and certificates.', path: '/login', noindex: true });

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Sign in</h1>
      <p className="mt-2 mb-8 text-ink-soft">Access your student portal, classes and certificates.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
