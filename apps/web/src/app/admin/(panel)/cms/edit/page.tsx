import Link from 'next/link';
import { notFound } from 'next/navigation';
import { VisualEditor } from '@/components/admin/cms/VisualEditor';
import { Notice, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { loadSnapshot, parsePageKey } from '@/lib/cms/visual/editor-data';
import { resolveDoc } from '@/lib/cms/visual/server';
import { TEMPLATE_BY_ID } from '@/lib/cms/visual/templates';

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const key = String((await searchParams).page ?? '');
  const t = key.startsWith('t:') ? TEMPLATE_BY_ID[key.slice(2)] : null;
  return { title: `${t ? t.label : 'Edit page'} · Visual editor` };
}

export default async function CmsEditPage({ searchParams }: { searchParams: Promise<{ page?: string; section?: string }> }) {
  const staff = await requireStaff('content.view');
  const key = String((await searchParams).page ?? '').slice(0, 80);
  const k = await parsePageKey(staff.db, key);
  if (!k) notFound();
  if (k.t.binding === 'shared' && !can(staff.roles, 'settings.edit')) {
    return (
      <>
        <PageHeader title={k.t.label} crumbs={[{ href: '/admin/cms', label: 'Content Management System' }]} />
        <Notice kind="warning">Shared areas are managed by owners and content managers.</Notice>
      </>
    );
  }
  const snap = await loadSnapshot(staff.db, k);
  const { data: revisions } = k.entryId ? await staff.db.from('content_revisions').select('id, version, action, note, created_at').eq('entry_id', k.entryId).order('created_at', { ascending: false }).limit(30) : { data: [] };

  // Shared areas appear in the outline as read-only rows (header first, footer last) that link to their own editor.
  const shared = k.t.binding === 'layout' ? k.t.sections.filter((s) => s.shared).map((s) => ({ id: s.id, visible: true, fields: {} })) : [];
  const blocks = [...shared.filter((b) => b.id === 'site-header'), ...snap.draft, ...shared.filter((b) => b.id !== 'site-header')];
  const published = k.entryId ? snap.published : resolveDoc(k.t, null);

  // Entities preview through the existing draft-preview route; layout pages by template key.
  const previewSrc = k.t.binding === 'entity' ? (k.entryId ? `/admin/preview?id=${k.entryId}` : null) : k.t.binding === 'shared' ? `/admin/preview?key=${k.t.preview ?? 't:home'}` : `/admin/preview?key=t:${k.t.id}`;
  const canEdit = can(staff.roles, k.t.binding === 'shared' ? 'settings.edit' : 'content.edit');

  return (
    <>
      <noscript>
        <Notice kind="warning">
          The visual editor needs JavaScript. You can still edit every field on the <Link href={k.entryId ? `/admin/entries/${k.entryId}` : '/admin/content'}>standard form</Link>.
        </Notice>
      </noscript>
      <VisualEditor
        pageKey={key}
        template={k.t}
        initial={blocks}
        published={published}
        version={snap.version}
        status={snap.status}
        publishedVersion={snap.publishedVersion}
        revisions={revisions ?? []}
        previewSrc={previewSrc}
        livePath={snap.path}
        entryId={k.entryId}
        canEdit={canEdit}
        canPublish={can(staff.roles, 'content.publish')}
        sharedKeys={{ header: 't:shared-header', footer: 't:shared-footer' }}
        section={String((await searchParams).section ?? '').slice(0, 60)}
      />
    </>
  );
}
