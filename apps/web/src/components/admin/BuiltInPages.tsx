import Link from 'next/link';
import type { Staff } from '@/lib/admin/auth';
import { listBuiltInPages } from '@/lib/admin/editable';
import { can } from '@/lib/admin/permissions';
import { Badge, btn, Notice, Table, Td, Th } from './ui';

/** Pages that show their built-in text. Editing one starts a CMS record with that text; the website changes only when it is published. */
export async function BuiltInPages({ staff }: { staff: Staff }) {
  const pages = await listBuiltInPages(staff.db);
  if (pages && !pages.length) return null;
  const edit = can(staff.roles, 'content.edit');
  return (
    <section aria-labelledby="built-in" className="space-y-3">
      <div>
        <h2 id="built-in" className="text-lg font-semibold text-brand-950">
          Guides and pages with built-in text {pages ? <span className="text-sm font-normal text-ink-muted">({pages.length})</span> : null}
        </h2>
        <p className="max-w-[70ch] text-sm text-ink-soft">These pages are live, and their text is not in the CMS yet. {edit ? 'Choose Edit to open a draft filled with the current text. Visitors see your version after it is published. The heading and the address stay the same.' : null}</p>
      </div>
      {pages ? (
        <Table
          caption="Guides and pages with built-in text"
          head={
            <>
              <Th>Page</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </>
          }
        >
          {pages.map((p) => (
            <tr key={p.path} className="hover:bg-brand-50/50">
              <Td>
                <span className="font-semibold text-brand-900">{p.title}</span>
                <span className="block text-xs text-ink-muted">{p.path}</span>
              </Td>
              <Td>{p.entry ? <Badge value={p.entry.status} label={p.entry.status === 'archived' ? 'built-in text live, record archived' : 'built-in text live, draft saved'} /> : <Badge value="published" label="built-in text live" />}</Td>
              <Td>
                <span className="flex flex-wrap gap-1">
                  {p.entry ? (
                    <Link className={btn('secondary', 'sm')} href={`/admin/entries/${p.entry.id}`}>
                      Open {p.entry.status === 'archived' ? 'record' : 'draft'}
                      <span className="sr-only"> of {p.title}</span>
                    </Link>
                  ) : edit ? (
                    <Link className={btn('secondary', 'sm')} href={`/admin/entries/new?kind=landing_page&page=${p.path}`}>
                      Edit<span className="sr-only"> {p.title}</span>
                    </Link>
                  ) : null}
                  <a className={btn('ghost', 'sm')} href={p.path} target="_blank" rel="noreferrer">
                    View<span className="sr-only"> {p.title} (new tab)</span>
                  </a>
                </span>
              </Td>
            </tr>
          ))}
        </Table>
      ) : (
        <Notice kind="error">This list could not be loaded. Refresh to try again.</Notice>
      )}
    </section>
  );
}
