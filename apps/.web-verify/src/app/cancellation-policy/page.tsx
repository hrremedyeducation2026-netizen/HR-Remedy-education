import { PolicyView, policyMetadata } from '@/components/landing/PolicyView';

export const metadata = policyMetadata('cancellation-policy');
export default function Page() {
  return <PolicyView slug="cancellation-policy" />;
}
