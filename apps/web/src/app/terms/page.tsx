import { PolicyView, policyMetadata } from '@/components/landing/PolicyView';

export const metadata = policyMetadata('terms');
export default function Page() {
  return <PolicyView slug="terms" />;
}
