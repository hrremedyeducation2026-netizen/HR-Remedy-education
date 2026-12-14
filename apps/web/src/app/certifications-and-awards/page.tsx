import { CertsClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Certifications, Awards & Recognition',
  description: 'Original award documents and registration marks from HR Remedy India’s website, and the completion certificate learners receive.',
  path: '/certifications-and-awards',
});

export default function CertificationsAndAwardsPage() {
  return <CertsClient />;
}
