import Link from 'next/link';
import { AdminNav, type AdminNavGroup } from '@/components/admin/AdminNav';
import { requireStaff } from '@/lib/admin/auth';
import { signOutAction } from '@/lib/admin/actions/auth';
import { can, ROLE_LABEL, type Permission } from '@/lib/admin/permissions';

const NAV: { label: string; items: { href: string; label: string; perm: Permission }[] }[] = [
  {
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', perm: 'content.view' },
      { href: '/admin/manage', label: 'Website Content Manager', perm: 'content.view' },
    ],
  },
  { label: 'Enquiries', items: [{ href: '/admin/enquiries', label: 'Enquiry inbox', perm: 'leads.view' }] },
  {
    label: 'Website management',
    items: [
      { href: '/admin/cms/edit?page=t%3Ahome', label: 'Homepage', perm: 'content.view' },
      { href: '/admin/cms', label: 'All pages', perm: 'content.view' },
      { href: '/admin/cms/edit?page=t%3Ashared-header', label: 'Navigation', perm: 'content.view' },
      { href: '/admin/statistics', label: 'Statistics', perm: 'content.view' },
    ],
  },
  {
    label: 'Training management',
    items: [
      { href: '/admin/training', label: 'All programmes', perm: 'content.view' },
      { href: '/admin/training#list-category', label: 'Categories', perm: 'content.view' },
      { href: '/admin/entries/new?kind=programme', label: 'Add programme', perm: 'content.edit' },
    ],
  },
  {
    label: 'Media management',
    items: [
      { href: '/admin/media', label: 'Media library', perm: 'media.upload' },
      { href: '/admin/training/thumbnails', label: 'Thumbnails', perm: 'content.view' },
      { href: '/admin/training/galleries', label: 'Galleries', perm: 'content.view' },
      { href: '/admin/branding', label: 'Logos & branding', perm: 'content.view' },
    ],
  },
  {
    label: 'Content management',
    items: [
      { href: '/admin/content?kind=success_story', label: 'Success stories & videos', perm: 'content.view' },
      { href: '/admin/content?kind=testimonial', label: 'Testimonials', perm: 'content.view' },
      { href: '/admin/content', label: 'FAQs, awards & more', perm: 'content.view' },
      { href: '/admin/organisations', label: 'Organisations', perm: 'content.view' },
      { href: '/admin/pages', label: 'Landing pages', perm: 'content.view' },
    ],
  },
  {
    label: 'SEO management',
    items: [
      { href: '/admin/seo', label: 'SEO pages & redirects', perm: 'content.view' },
      { href: '/sitemap.xml', label: 'Sitemap', perm: 'content.view' },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/audit', label: 'Activity history', perm: 'audit.view' },
      { href: '/admin/settings', label: 'Settings', perm: 'settings.edit' },
      { href: '/admin/staff', label: 'Staff', perm: 'staff.manage' },
      { href: '/admin/account', label: 'Admin profile', perm: 'content.view' },
    ],
  },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  // Counsellors have no content access: their dashboard is the enquiry inbox.
  const groups: AdminNavGroup[] = NAV.map((g) => ({
    label: g.label,
    items: g.items.filter((i) => can(staff.roles, i.perm) || (i.href === '/admin' && can(staff.roles, 'leads.view'))).map(({ href, label }) => ({ href, label })),
  })).filter((g) => g.items.length);

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-brand-950">
        Skip to content
      </a>
      <aside className="bg-brand-900 px-3 py-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:py-5">
        <div className="flex items-center justify-between gap-2 lg:block">
          <Link href="/admin" className="block rounded px-3 py-1 font-serif text-lg leading-tight text-white no-underline focus-visible:outline-2 focus-visible:outline-gold-300">
            HR Remedy <span className="block text-sm font-sans text-white/75">Staff admin</span>
          </Link>
          <div className="lg:mt-2">
            <AdminNav
              groups={groups}
              footer={
                <div className="space-y-2 px-3 text-sm">
                  <p className="text-white/80">
                    {staff.displayName}
                    <span className="block text-xs text-white/65">{staff.roles.map((r) => ROLE_LABEL[r]).join(', ')}</span>
                  </p>
                  <Link href="/admin/account" className="block text-white underline underline-offset-2">
                    Account & security
                  </Link>
                  <form action={signOutAction}>
                    <button type="submit" className="text-white underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-gold-300">
                      Sign out
                    </button>
                  </form>
                </div>
              }
            />
          </div>
        </div>
      </aside>
      <main id="admin-main" tabIndex={-1} className="min-w-0 [&_:focus]:scroll-mb-24 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}
