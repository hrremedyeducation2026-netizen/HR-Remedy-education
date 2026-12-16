import { ButtonLink } from '@/components/ui/Button';
import { IconCheck } from '@/components/ui/icons';
import { Section } from '@/components/ui/Section';
import { IS_DEMO_MODE } from '@/config/app';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({ title: 'Enrolment confirmed', description: 'Your enrolment is confirmed.', path: '/checkout/success', noindex: true });

export default function Page() {
  return (
    <Section>
      <div className="mx-auto max-w-xl text-center">
        <IconCheck size={48} className="mx-auto text-brand-700" />
        <h1 className="mt-4 text-4xl">{IS_DEMO_MODE ? 'Demo enrolment preview confirmed' : 'Enrolment confirmed'}</h1>
        <p className="mt-4 text-ink-soft">
          {IS_DEMO_MODE
            ? 'Frontend demonstration only: no real payment was charged, no invoice was issued, and no real enrolment was created.'
            : 'Payment received. A confirmation email and invoice are on their way. Your batch details are in your student dashboard.'}
        </p>
        <ButtonLink href="/dashboard" size="lg" className="mt-8">
          Go to student dashboard{IS_DEMO_MODE ? ' demo' : ''}
        </ButtonLink>
      </div>
    </Section>
  );
}
