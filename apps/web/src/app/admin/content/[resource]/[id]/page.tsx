'use client';

import { useParams } from 'next/navigation';
import { ResourceEditor } from '@/components/admin/ResourceManager';
import { resourceByKey } from '@/components/admin/resources';

export default function Page() {
  const { resource, id } = useParams<{ resource: string; id: string }>();
  const def = resourceByKey(resource);
  if (!def) return <p>Unknown section.</p>;
  return <ResourceEditor key={`${def.key}-${id}`} def={def} id={id} />;
}
