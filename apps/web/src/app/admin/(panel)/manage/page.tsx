import Link from 'next/link';
import { PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { MANAGE_AREAS } from '@/lib/admin/manage-areas';
import { can } from '@/lib/admin/permissions';

export const metadata = { title: 'Website Content Manager' };

export default async function ManagePage() {
  const staff = await requireStaff('content.view');
  const areas = MANAGE_AREAS.filter((a) => can(staff.roles, a.perm));
  return (
    <>
      <PageHeader title="Website Content Manager" description="Choose what you want to change. Every change is saved as a draft first; it reaches the website when you publish it, without any code or redeployment." />
      <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {areas.map((a, i) => (
          <li key={a.href}>
            <Link href={a.href} className="flex h-full flex-col rounded-lg border border-line bg-white p-4 hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700">
              <span className="text-xs font-semibold text-ink-muted" aria-hidden="true">{i + 1}</span>
              <span className="font-semibold text-brand-950">{a.label}</span>
              <span className="mt-1 text-sm text-ink-soft">{a.hint}</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
