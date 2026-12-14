import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';

export const metadata: Metadata = { title: 'Trainer dashboard', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell title="Trainer" nav={[{ href: '/trainer', label: 'My batches' }]} allowRoles={['trainer']}>
      {children}
    </PortalShell>
  );
}
