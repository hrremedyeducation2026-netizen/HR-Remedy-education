'use client';

import { InvoiceView } from '@/components/portal/student';
import { useParams } from 'next/navigation';
export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <InvoiceView id={id} />;
}
