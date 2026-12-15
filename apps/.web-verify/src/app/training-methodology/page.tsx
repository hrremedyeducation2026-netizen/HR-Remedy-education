import { MethodologyClient } from '@/components/proto/PagesClient';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Training Methodology',
  description: 'How HR Remedy India’s practical training works: eight stages from understanding the concept to workplace readiness.',
  path: '/training-methodology',
});

export default function TrainingMethodologyPage() {
  return <MethodologyClient />;
}
