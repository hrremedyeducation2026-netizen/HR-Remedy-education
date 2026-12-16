import Link from 'next/link';
import { btn, inputCls, ist, Notice, PageHeader } from '@/components/admin/ui';
import { requireStaff } from '@/lib/admin/auth';
import { can, ROLE_LABEL } from '@/lib/admin/permissions';
import { docTitle } from '@/lib/cms/kinds';
import { STATUS_LABEL } from './enquiries/shared';

export const metadata = { title: 'Dashboard' };

const RANGES = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days' } as const;
/** Request-time window (this page is dynamic, so it is computed per request). */
function windowFor(days: number) {
  const now = new Date();
  return { now: now.toISOString(), since: new Date(now.getTime() - days * 864e5).toISOString() };
}

function Stat({ label, value, href, note }: { label: string; value: number | string; href?: string; note?: string }) {
  const body = (
    <>
      <span className="block text-3xl font-semibold tabular-nums text-brand-950">{value}</span>
      <span className="mt-1 block text-sm font-semibold text-ink-soft">{label}</span>
      {note ? <span className="block text-xs text-ink-muted">{note}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-lg border border-line bg-white p-4 hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500">
      {body}
    </Link>
  ) : (
    <div className="rounded-lg border border-line bg-white p-4">{body}</div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: string; denied?: string }> }) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const range = (sp.range && sp.range in RANGES ? sp.range : '30') as keyof typeof RANGES;
  const { since, now } = windowFor(Number(range));
  const leads = can(staff.roles, 'leads.view');
  const content = can(staff.roles, 'content.view');
  const head = { count: 'exact' as const, head: true };

  const [total, fresh, due, byProgramme, failed, published, drafts, recent] = await Promise.all([
    leads ? staff.db.from('leads').select('id', head).gte('created_at', since) : null,
    leads ? staff.db.from('leads').select('id', head).eq('status', 'new') : null,
    leads ? staff.db.from('leads').select('id', head).lte('next_follow_up_at', now).not('status', 'in', '(enrolled,closed,invalid)') : null,
    leads ? staff.db.from('leads').select('programme_label').gte('created_at', since).limit(2000) : null,
    can(staff.roles, 'leads.retry') ? staff.db.from('notification_outbox').select('id', head).in('status', ['failed', 'uncertain']) : null,
    content ? staff.db.from('content_entries').select('id', head).eq('status', 'published') : null,
    content ? staff.db.from('content_entries').select('id', head).eq('status', 'draft') : null,
    content ? staff.db.from('content_drafts').select('entry_id, updated_at, data, content_entries!inner(kind, status)').order('updated_at', { ascending: false }).limit(8) : null,
  ]);
  const top = Object.entries(
    (byProgramme?.data ?? []).reduce<Record<string, number>>((acc, r) => {
      acc[r.programme_label] = (acc[r.programme_label] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <>
      <PageHeader
        title={`Welcome${staff.displayName ? `, ${staff.displayName}` : ''}`}
        description={`Signed in as ${staff.roles.map((r) => ROLE_LABEL[r]).join(', ')}. Times are India Standard Time.`}
        actions={
          leads ? (
            <form method="get" className="flex items-end gap-2">
              <div>
                <label htmlFor="range" className="mb-1 block text-xs font-semibold">Period</label>
                <select id="range" name="range" defaultValue={range} className={`${inputCls} w-40`}>
                  {Object.entries(RANGES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <button type="submit" className={btn('secondary', 'sm')}>Show</button>
            </form>
          ) : null
        }
      />
      {sp.denied ? <div className="mb-5"><Notice kind="warning" role="alert">Your role does not include that area. Ask an owner if you need access.</Notice></div> : null}
      {!staff.mfa.enrolled ? <div className="mb-5"><Notice kind="info">Two-step verification is not set up for your account. <Link className="underline" href="/admin/account">Set it up in Account</Link>.</Notice></div> : null}

      {leads ? (
        <section aria-labelledby="h-leads" className="mb-10">
          <h2 id="h-leads" className="mb-3 text-lg font-semibold text-brand-950">Enquiries</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={`Received, ${RANGES[range].toLowerCase()}`} value={total?.count ?? 0} href="/admin/enquiries" />
            <Stat label={STATUS_LABEL.new} value={fresh?.count ?? 0} href="/admin/enquiries?status=new" note="Not yet contacted" />
            <Stat label="Follow-ups due" value={due?.count ?? 0} href="/admin/enquiries?status=follow_up" note="Date reached, still open" />
            {failed ? <Stat label="Emails needing attention" value={failed.count ?? 0} note="Failed or delivery unknown" /> : null}
          </div>
          {top.length ? (
            <div className="mt-6 rounded-lg border border-line bg-white p-4">
              <h3 className="mb-2 font-sans text-base font-semibold leading-snug text-brand-950">Most requested programmes, {RANGES[range].toLowerCase()}</h3>
              <ol className="space-y-1 text-sm">
                {top.map(([label, n]) => (
                  <li key={label} className="flex justify-between gap-4 border-b border-line py-1 last:border-0">
                    <Link className="underline-offset-2 hover:underline" href={`/admin/enquiries?programme=${encodeURIComponent(label)}`}>{label}</Link>
                    <span className="tabular-nums">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </section>
      ) : null}

      {content ? (
        <section aria-labelledby="h-content">
          <h2 id="h-content" className="mb-3 text-lg font-semibold text-brand-950">Website content</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Published items" value={published?.count ?? 0} />
            <Stat label="Drafts not yet published" value={drafts?.count ?? 0} href="/admin/pages?status=draft" />
          </div>
          {recent?.data?.length ? (
            <div className="mt-6 rounded-lg border border-line bg-white p-4">
              <h3 className="mb-2 font-sans text-base font-semibold leading-snug text-brand-950">Recently edited</h3>
              <ul className="space-y-1 text-sm">
                {recent.data.map((r: any) => (
                  <li key={r.entry_id} className="flex justify-between gap-4 border-b border-line py-1 last:border-0">
                    <Link href={`/admin/entries/${r.entry_id}`} className="underline-offset-2 hover:underline">{docTitle(r.content_entries.kind, r.data)}</Link>
                    <span className="whitespace-nowrap text-ink-muted">{ist(r.updated_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
