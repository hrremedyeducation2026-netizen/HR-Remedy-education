import Link from 'next/link';
import { btn, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { getSharedCopy } from '@/lib/cms/visual/server';
import { BRANDING_COPY } from '@/lib/proto/shared-copy';

export const metadata = { title: 'Logos & branding' };

type Logo = { src: string; alt: string };

export default async function BrandingPage() {
  const staff = await requireStaff('content.view');
  const [shared, { count: orgs }, { count: certs }, { count: awards }, { count: logos }] = await Promise.all([
    getSharedCopy('shared-branding').catch(() => null),
    staff.db.from('organisations').select('id', { count: 'exact', head: true }),
    staff.db.from('content_entries').select('id', { count: 'exact', head: true }).eq('kind', 'certification').neq('status', 'archived'),
    staff.db.from('content_entries').select('id', { count: 'exact', head: true }).eq('kind', 'award').neq('status', 'archived'),
    staff.db.from('media_assets').select('id', { count: 'exact', head: true }).eq('folder', 'logos'),
  ]);
  const b = { ...BRANDING_COPY, ...((shared?.copy?.branding as Partial<typeof BRANDING_COPY> | undefined) ?? {}) } as { headerLogo: Logo; footerLogo: Logo };
  const groups: [string, string, string, string][] = [
    ['/admin/organisations', 'Client and employer logos', `${orgs ?? 0} organisations. Upload, replace, hide or reorder each logo on its own.`, 'Manage organisation logos'],
    ['/admin/cms/technology', 'Training partner and tool logos', 'Software and partner marks shown with “Tools & Technologies”.', 'Manage tool logos'],
    ['/admin/content?kind=certification', 'Certification marks', `${certs ?? 0} certifications with their marks and wording.`, 'Manage certifications'],
    ['/admin/content?kind=award', 'Award images', `${awards ?? 0} awards, each with an optional image.`, 'Manage awards'],
    ['/admin/media?folder=logos', 'Logo files in the media library', `${logos ?? 0} files in the Logos folder. New logos are uploaded and approved here first.`, 'Open logo files'],
  ];
  return (
    <>
      <PageHeader title="Logos & branding" crumbs={[{ href: '/admin', label: 'Dashboard' }]} description="Each logo is managed on its own: replacing one never changes the others." />
      <section aria-labelledby="h-site" className="mb-8 rounded-lg border border-line bg-white p-5">
        <h2 id="h-site" className="mb-3 font-sans text-base font-semibold text-brand-950">Website logo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {([['Header logo', b.headerLogo], ['Footer logo', b.footerLogo]] as const).map(([label, l]) => (
            <figure key={label} className="m-0 space-y-2">
              <div className="flex h-24 items-center justify-center rounded border border-line bg-paper p-3">
                <img src={l.src} alt={`${label}: ${l.alt}`} className="max-h-full max-w-full object-contain" />
              </div>
              <figcaption className="text-sm">
                <span className="font-semibold">{label}</span>
                <span className="block text-xs text-ink-muted">{l.src === BRANDING_COPY.headerLogo.src ? 'Original logo' : 'Replaced in the CMS'}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Link className={`${btn('primary', 'sm')} mt-4`} href="/admin/cms/edit?page=t%3Ashared-branding">Replace or edit the website logos</Link>
      </section>
      <ul className="grid gap-4 sm:grid-cols-2">
        {groups.map(([href, title, hint, cta]) => (
          <li key={href} className="rounded-lg border border-line bg-white p-4">
            <h2 className="font-sans text-base font-semibold text-brand-950">{title}</h2>
            <p className="mt-1 text-sm text-ink-soft">{hint}</p>
            <Link className={`${btn('secondary', 'sm')} mt-3`} href={href}>{cta}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
