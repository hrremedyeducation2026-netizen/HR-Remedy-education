import { IndustryClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 600;
export const metadata = buildMetadata({
  title: 'Industry Connections — Organisations We Have Worked With',
  description: 'Searchable directory of organisations listed as clients on HR Remedy India’s website and organisations where its learners have worked.',
  path: '/industry-connections',
});

export default async function IndustryConnectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; rel?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const rel = sp.rel ?? (sp.type === 'historical_client' ? 'client' : sp.type === 'learner_employer' ? 'alumni-employer' : 'all');
  return <IndustryClient initialQ={sp.q ?? ''} initialRel={rel} />;
}
