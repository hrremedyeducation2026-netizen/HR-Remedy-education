'use client';

import { useParams } from 'next/navigation';
import { ResourceList } from '@/components/admin/ResourceManager';
import { resourceByKey } from '@/components/admin/resources';

export default function Page() {
  const { resource } = useParams<{ resource: string }>();
  const def = resourceByKey(resource);
  if (!def) return <p>Unknown section.</p>;
  return <ResourceList key={def.key} def={def} />;
}
