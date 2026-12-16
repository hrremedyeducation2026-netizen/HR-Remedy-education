import { ResetForm, TotpEnrol } from '@/components/admin/AuthForms';
import { Notice, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { ROLE_LABEL } from '@/lib/admin/permissions';

export const metadata = { title: 'Account & security' };

export default async function AccountPage() {
  const staff = await requireStaff();
  return (
    <>
      <PageHeader title="Account & security" description={`${staff.email} · ${staff.roles.map((r) => ROLE_LABEL[r]).join(', ')}`} />
      <div className="grid max-w-3xl gap-8">
        <section aria-labelledby="h-mfa" className="space-y-3 rounded-lg border border-line bg-white p-5">
          <h2 id="h-mfa" className="font-sans text-base font-semibold leading-snug text-brand-950">Two-step verification</h2>
          {staff.mfa.enrolled ? (
            <Notice kind="success">Two-step verification is on. You will be asked for a code from your authenticator app when you sign in.</Notice>
          ) : (
            <>
              <p className="text-sm text-ink-soft">Adds a 6-digit code from an authenticator app (for example Google Authenticator or Microsoft Authenticator) to every sign-in. Owners should always use it.</p>
              <TotpEnrol />
            </>
          )}
        </section>
        <section aria-labelledby="h-pw" className="space-y-3 rounded-lg border border-line bg-white p-5">
          <h2 id="h-pw" className="font-sans text-base font-semibold leading-snug text-brand-950">Change password</h2>
          <div className="max-w-sm">
            <ResetForm />
          </div>
        </section>
      </div>
    </>
  );
}
