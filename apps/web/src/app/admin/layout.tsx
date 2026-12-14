import type { Metadata } from 'next';
import { RESOURCES } from '@/components/admin/resources';
import { PortalShell } from '@/components/portal/PortalShell';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

const NAV = [
  { href: '/admin', label: 'Dashboard', perm: 'reports:read' },
  ...RESOURCES.map((r) => ({ href: `/admin/content/${r.key}`, label: r.label, perm: r.perm })),
  { href: '/admin/media', label: 'Media library', perm: 'media:read' },
  { href: '/admin/seo', label: 'SEO audit & keywords', perm: 'reports:read' },
  { href: '/admin/finance', label: 'Payments', perm: 'orders:read' },
  { href: '/admin/users', label: 'Users', perm: 'users:read' },
  { href: '/admin/support', label: 'Student support', perm: 'support:read' },
  { href: '/admin/system', label: 'Notifications & logs', perm: 'audit:read' },
  { href: '/admin/settings', label: 'Settings', perm: 'settings:read' },
  { href: '/counsellor', label: 'Counsellor CRM', perm: 'leads:read' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell title="Admin" nav={NAV} allowRoles={['editor', 'seo', 'finance']}>
      {children}
    </PortalShell>
  );
}
