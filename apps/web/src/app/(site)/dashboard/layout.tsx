import type { Metadata } from 'next';
import { PortalShell } from '@/components/portal/PortalShell';

export const metadata: Metadata = { title: 'Student portal', robots: { index: false, follow: false } };

const NAV = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/payments', label: 'Payments & invoices' },
  { href: '/dashboard/certificates', label: 'Certificates' },
  { href: '/dashboard/support', label: 'Support' },
  { href: '/dashboard/profile', label: 'Profile' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell title="Student portal" nav={NAV}>
      {children}
    </PortalShell>
  );
}
