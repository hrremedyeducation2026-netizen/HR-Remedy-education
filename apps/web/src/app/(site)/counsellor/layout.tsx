import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';

export const metadata: Metadata = { title: 'Counsellor workspace', robots: { index: false, follow: false } };

const NAV = [
  { href: '/counsellor', label: "Today's tasks" },
  { href: '/counsellor/leads', label: 'Leads' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell title="Counsellor workspace" nav={NAV} allowRoles={['counsellor']}>
      {children}
    </PortalShell>
  );
}
