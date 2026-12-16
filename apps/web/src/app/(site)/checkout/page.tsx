import { Suspense } from 'react';
import { Checkout } from '@/components/portal/Checkout';
import { Section } from '@/components/ui/Section';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Enrol and pay', description: 'Secure enrolment checkout.', path: '/checkout', noindex: true });

export default function Page() {
  return (
    <Section>
      <h1 className="mb-8 text-4xl">Enrol and pay</h1>
      <Suspense>
        <Checkout />
      </Suspense>
    </Section>
  );
}
