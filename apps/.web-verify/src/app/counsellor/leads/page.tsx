'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LeadList } from '@/components/portal/counsellor';

function Inner() {
  const sp = useSearchParams();
  return <LeadList initialStatus={sp.get('status') ?? undefined} />;
}
export default function Page() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
