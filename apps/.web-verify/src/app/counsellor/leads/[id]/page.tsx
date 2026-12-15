'use client';

import { useParams } from 'next/navigation';
import { LeadDetail } from '@/components/portal/counsellor';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <LeadDetail leadId={id} />;
}
