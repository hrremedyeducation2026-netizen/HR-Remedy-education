import { Badge, btn, inputCls, ist, labelCls, Notice, PageHeader, Table, Td, Th } from '@/components/admin/ui';
import { RetainingForm } from '@/components/admin/RetainingForm';
import { inviteStaffAction, saveStaffAction } from '@/lib/admin/actions/admin';
import { requireStaff } from '@/lib/admin/auth';
import { ROLE_LABEL, type StaffRole } from '@/lib/admin/permissions';

export const metadata = { title: 'Staff' };
const ROLES: StaffRole[] = ['owner', 'content_manager', 'editor', 'counsellor'];
const ROLE_HELP: Record<StaffRole, string> = {
  owner: 'Everything, including staff, enquiries and exports',
  content_manager: 'Edit and publish content, media, SEO and settings',
  editor: 'Edit drafts and upload media (cannot publish)',
  counsellor: 'Only the enquiries assigned to them',
};
const DONE: Record<string, string> = { invited: 'Invitation sent. The person sets their own password from the email.', updated: 'Staff access saved.' };

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const staff = await requireStaff('staff.manage');
  const sp = await searchParams;
  const [{ data: profiles }, { data: roles }] = await Promise.all([
    staff.db.from('staff_profiles').select('user_id, display_name, email, active, created_at, disabled_at').order('display_name').limit(500),
    staff.db.from('staff_roles').select('user_id, role').limit(2000),
  ]);
  const rolesBy = new Map<string, StaffRole[]>();
  for (const r of roles ?? []) rolesBy.set(r.user_id, [...(rolesBy.get(r.user_id) ?? []), r.role as StaffRole]);

  return (
    <>
      <PageHeader title="Staff" description="Only invited people can sign in. There is no public sign-up. Changes here need a sign-in from the last 15 minutes." />
      <div className="mb-5 space-y-3">
        {sp.done && DONE[sp.done] ? <Notice kind="success" role="status">{DONE[sp.done]}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 300)}</Notice> : null}
      </div>

      <section aria-labelledby="h-invite" className="mb-10 max-w-3xl rounded-lg border border-line bg-white p-5">
        <h2 id="h-invite" className="mb-3 font-sans text-base font-semibold leading-snug text-brand-950">Invite a staff member</h2>
        <RetainingForm id="invite-staff" action={inviteStaffAction} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inv-name" className={labelCls}>Name</label>
            <input id="inv-name" name="name" required maxLength={80} autoComplete="off" className={inputCls} />
          </div>
          <div>
            <label htmlFor="inv-email" className={labelCls}>Work email</label>
            <input id="inv-email" name="email" type="email" required maxLength={160} autoComplete="off" className={inputCls} />
          </div>
          <fieldset className="sm:col-span-2">
            <legend className={labelCls}>Roles</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {ROLES.map((r) => (
                <label key={r} className="flex items-start gap-2 rounded-md border border-line p-2 text-sm">
                  <input type="checkbox" name="roles" value={r} className="mt-0.5 size-4 accent-brand-700" />
                  <span><span className="font-semibold">{ROLE_LABEL[r]}</span><span className="block text-ink-muted">{ROLE_HELP[r]}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sm:col-span-2">
            <button type="submit" className={btn('primary')}>Send invitation</button>
          </div>
        </RetainingForm>
      </section>

      <Table caption="Staff members" head={<><Th>Person</Th><Th>Roles and access</Th><Th>Since</Th></>}>
        {(profiles ?? []).map((p) => {
          const mine = p.user_id === staff.id;
          const current = rolesBy.get(p.user_id) ?? [];
          return (
            <tr key={p.user_id}>
              <Td>
                <span className="font-semibold">{p.display_name}</span>
                <span className="block text-xs text-ink-muted">{p.email}</span>
                <span className="mt-1 inline-block">{p.active ? <Badge value="published" label="active" /> : <Badge value="archived" label="access off" />}</span>
              </Td>
              <Td>
                {mine ? (
                  <p className="text-sm text-ink-muted">{current.map((r) => ROLE_LABEL[r]).join(', ')}. You cannot change your own access; another owner can.</p>
                ) : (
                  <form action={saveStaffAction} className="space-y-2">
                    <input type="hidden" name="userId" value={p.user_id} />
                    <input type="hidden" name="name" value={p.display_name} />
                    <fieldset>
                      <legend className="sr-only">Roles for {p.display_name}</legend>
                      <div className="flex flex-wrap gap-3">
                        {ROLES.map((r) => (
                          <label key={r} className="flex items-center gap-1.5 text-sm">
                            <input type="checkbox" name="roles" value={r} defaultChecked={current.includes(r)} className="size-4 accent-brand-700" />
                            {ROLE_LABEL[r]}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label className="flex items-center gap-1.5 text-sm">
                      <input type="checkbox" name="active" defaultChecked={p.active} className="size-4 accent-brand-700" />
                      Can sign in
                    </label>
                    <button type="submit" className={btn('secondary', 'sm')}>Save access for {p.display_name}</button>
                  </form>
                )}
              </Td>
              <Td className="whitespace-nowrap">{ist(p.created_at, false)}{p.disabled_at ? <span className="block text-xs text-ink-muted">Off since {ist(p.disabled_at, false)}</span> : null}</Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
