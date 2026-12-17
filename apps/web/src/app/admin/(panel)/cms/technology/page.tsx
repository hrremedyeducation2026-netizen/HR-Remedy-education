import Link from 'next/link';
import { Badge, btn, Notice, PageHeader, Table, Td, Th } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { getSharedCopy } from '@/lib/cms/visual/server';
import { CATEGORIES } from '@/lib/proto/site';
import { SOFTWARE } from '@/lib/proto/software';
import type { TechAreaCopy, TechToolCopy } from '@/lib/proto/technology';

export const metadata = { title: 'Technology library' };

const EDITOR = '/admin/cms/edit?page=t%3Ashared-technology';

/** The published technology library: which mark each tool shows and where it appears. Changes are made in the visual editor. */
export default async function TechnologyLibrary() {
  const staff = await requireStaff('content.view');
  const { copy } = await getSharedCopy('shared-technology');
  const tools = [...(copy.technology.tools as TechToolCopy[])].sort((a, b) => a.name.localeCompare(b.name));
  const usedIn = new Map<string, string[]>();
  for (const a of copy['tech-areas'].areas as TechAreaCopy[]) {
    const label = CATEGORIES.find((c) => c.id === a.area)?.short ?? a.area;
    for (const id of [...a.named, ...a.common]) usedIn.set(id, [...(usedIn.get(id) ?? []), label]);
  }
  const pending = tools.filter((t) => !t.logo.src && !SOFTWARE[t.id]?.logo).length;
  const canEdit = can(staff.roles, 'settings.edit');
  return (
    <>
      <PageHeader title="Technology library" description="Every tool shown in “Tools & Technologies You’ll Explore”, as published." crumbs={[{ href: '/admin', label: 'Dashboard' }, { href: '/admin/cms', label: 'Content Management System' }]} />
      <div className="mb-4 space-y-3">
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            <Link className={btn('primary')} href={`${EDITOR}&section=technology`}>
              Add, edit or reorder tools
            </Link>
            <Link className={btn('secondary')} href={`${EDITOR}&section=tech-areas`}>
              Assign tools to training areas and programmes
            </Link>
          </div>
        ) : (
          <Notice kind="info">Owners and content managers can change the library.</Notice>
        )}
        <Notice kind="info" title={`${pending} tools show an icon instead of a logo`}>
          Logos are trademarks of their owners and identify software only. Upload an official logo to the media library, with permission to use it, and choose it for the tool. Until then the tool shows a professional icon and its full name. Built-in marks come from the open Simple Icons collection (CC0).
        </Notice>
      </div>
      <Table
        caption="Tools and their marks"
        head={
          <>
            <Th>Mark</Th>
            <Th>Tool</Th>
            <Th>Mark used</Th>
            <Th>Shown in</Th>
            <Th>Purpose</Th>
          </>
        }
      >
        {tools.map((t) => {
          const mark = SOFTWARE[t.id]?.logo;
          return (
            <tr key={t.id}>
              <Td>
                {t.logo.src ? (
                  <img src={t.logo.src} alt="" width={28} height={28} className="size-7 object-contain" />
                ) : mark ? (
                  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                    <path d={mark.path} fill={`#${mark.hex}`} />
                  </svg>
                ) : (
                  <span className="text-xs text-ink-muted">icon: {t.icon}</span>
                )}
              </Td>
              <th scope="row" className="px-3 py-2 text-left align-top font-semibold text-brand-950">{t.name}</th>
              <Td>
                {!t.visible ? <Badge value="archived" label="hidden" /> : t.logo.src ? <Badge value="published" label="uploaded logo" /> : mark ? <Badge value="published" label="official mark (CC0 collection)" /> : <Badge value="draft" label="icon, artwork pending" />}
              </Td>
              <Td className="text-xs">{(usedIn.get(t.id) ?? ['not shown']).join(', ')}</Td>
              <Td className="text-xs text-ink-muted">{t.purpose}</Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
