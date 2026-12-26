import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { NOT_FOUND_METADATA } from '@/lib/seo';

export const metadata = NOT_FOUND_METADATA;

/** Shown inside the site layout, which adds the header, <main> and footer. */
export default function NotFound() {
  return (
    <Section>
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-4xl">Page not found</h1>
        <p className="mt-4 text-ink-soft">We could not find that page. It may have moved. Try practical training, or search for what you need.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/training">Browse practical training</ButtonLink>
          <ButtonLink href="/search" variant="secondary">
            Search
          </ButtonLink>
        </div>
        <p className="mt-8 text-sm">
          <Link href="/contact" className="text-brand-700 underline">
            Contact the training desk
          </Link>
        </p>
      </div>
    </Section>
  );
}
