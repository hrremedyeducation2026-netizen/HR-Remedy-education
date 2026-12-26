import { Suspense } from 'react';
import { RegisterForm } from '@/components/portal/AuthForms';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Create your student account', description: 'Enrol online, join classes and track your progress.', path: '/register', noindex: true });

export default function Page() {
  return (
    <>
      <h1 className="text-4xl">Create your student account</h1>
      <p className="mt-2 mb-8 text-ink-soft">Enrol online, join classes and track your progress.</p>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </>
  );
}
