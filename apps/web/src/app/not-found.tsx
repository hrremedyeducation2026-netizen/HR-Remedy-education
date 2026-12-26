import { NOT_FOUND_METADATA } from '@/lib/seo';
import SiteLayout from './(site)/layout';
import NotFound from './(site)/not-found';

export const metadata = NOT_FOUND_METADATA;

/** Addresses that match no route: there is no site layout around this one yet. */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
