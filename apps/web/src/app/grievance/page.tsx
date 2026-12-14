import { PolicyView, policyMetadata } from '@/components/landing/PolicyView';

export const metadata = policyMetadata('grievance');
export default function Page() {
  return <PolicyView slug="grievance" />;
}
