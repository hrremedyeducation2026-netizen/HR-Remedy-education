'use client';

import { useParams } from 'next/navigation';
import { TrainerBatch } from '@/components/portal/trainer';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <TrainerBatch batchId={id} />;
}
