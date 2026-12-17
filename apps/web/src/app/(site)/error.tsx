'use client';

import { useEffect } from 'react';
import { ContactPhone } from '@/components/cms/SiteContent';
import { Button } from '@/components/ui/Button';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error.digest ?? error.message);
  }, [error]);
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className="mt-4 text-ink-soft">
        Please try again. If it keeps happening, call <ContactPhone className="font-semibold text-brand-700 underline" />.
      </p>
      <Button onClick={reset} className="mt-8">
        Try again
      </Button>
    </div>
  );
}
