import { PolicyView, policyMetadata } from '@/components/landing/PolicyView';

export const metadata = policyMetadata('privacy-policy');
export default function Page() {
  return <PolicyView slug="privacy-policy" />;
}
