import { PolicyView, policyMetadata } from '@/components/landing/PolicyView';

export const metadata = policyMetadata('refund-policy');
export default function Page() {
  return <PolicyView slug="refund-policy" />;
}
