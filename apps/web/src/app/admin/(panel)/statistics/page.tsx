import Link from 'next/link';
import { DevicePreview } from '@/components/admin/DevicePreview';
import { FocusHash } from '@/components/admin/FocusHash';
import { SubmitButton } from '@/components/admin/forms';
import { Badge, btn, inputCls, labelCls, Notice, PageHeader } from '@/components/admin/ui';
import { moveAction, publishStatisticsAction, saveStatisticAction } from '@/lib/admin/actions/content';
import { requireStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { CLAIM_USAGE } from '@/lib/proto/stats';

export const metadata = { title: 'Homepage statistics' };

const DONE: Record<string, string> = { saved: 'Card saved as a draft. Check the preview, then publish.', published: 'Published. The homepage, About and Placements pages show the new statistics now.', nothing: 'Nothing to publish: the website already shows these cards.' };
const AUTO: Record<string, string> = { alumni: 'Count the organisations listed on the industry connections page', programmes: 'Count the published programmes automatically' };

export default async function StatisticsPage({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const staff = await requireStaff('content.view');
  const sp = await searchParams;
  const { data } = await staff.db.from('content_entries').select('id, slug, status, sort_order, published_version, content_drafts(data, version)').eq('kind', 'metric').neq('status', 'archived').order('sort_order').order('slug');
  const rows = ((data ?? []) as any[]).map((r) => {
    const d = Array.isArray(r.content_drafts) ? r.content_drafts[0] : r.content_drafts;
    return { ...r, d: d?.data ?? {}, version: d?.version, changed: r.status !== 'published' || d?.version !== r.published_version };
  });
  const canEdit = can(staff.roles, 'content.edit');
  const canPublish = can(staff.roles, 'content.publish');
  const pending = rows.filter((r) => r.changed).length;
  return (
    <>
      <PageHeader
        title="Homepage statistics"
        crumbs={[{ href: '/admin', label: 'Dashboard' }]}
        description="The green statistics cards on the homepage (also on About and Placements). Edit a card, save it, check the preview, then publish. A typed figure is shown only when it is verified with evidence; until then the card shows the number counted from this website, or stays hidden. Internal notes stay in the admin panel and never appear on the website."
        actions={
          canPublish ? (
            <form action={publishStatisticsAction}>
              <SubmitButton variant="gold" size="sm" pending="Publishing…">
                {pending ? `Publish changes (${pending})` : 'Publish changes'}
              </SubmitButton>
            </form>
          ) : null
        }
      />
      <FocusHash />
      <div className="mb-5 space-y-3">
        {sp.done && DONE[sp.done] ? <Notice kind="success" role="status">{DONE[sp.done]}</Notice> : null}
        {sp.error ? <Notice kind="error" role="alert">{sp.error.slice(0, 600)}</Notice> : null}
      </div>
      <div className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <ol className="space-y-4">
          {rows.map((r, i) => {
            const d = r.d as Record<string, any>;
            const id = `s-${r.id}`;
            const auto = d.mode === 'computed';
            // What the website really shows for this card (same rule as applyClaims in lib/proto/stats.ts).
            const typed = !auto && d.verification === 'verified';
            const shown = d.visible === false ? 'hidden' : !(r.slug in CLAIM_USAGE) ? 'not used' : typed ? 'shown' : AUTO[r.slug] || auto ? 'counted number shown' : 'hidden until verified';
            return (
              <li key={r.id} id={id} tabIndex={-1} className="scroll-mt-20 outline-none focus-visible:outline-2 focus-visible:outline-brand-700 rounded-lg border border-line bg-white p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-sans text-base font-semibold text-brand-950">
                    {i + 1}. {d.label || r.slug}{' '}
                    <span className="text-sm font-normal text-ink-muted">
                      {auto ? '(counted automatically)' : `${d.prefix ?? ''}${d.value || '—'}${d.suffix ?? ''}${typed ? '' : ' (typed figure, not shown)'}`}
                    </span>
                  </h2>
                  <span className="flex flex-wrap items-center gap-1">
                    <Badge value={shown === 'shown' || shown === 'counted number shown' ? 'published' : 'archived'} label={shown} />
                    {r.changed ? <Badge value="changes" label="unpublished changes" /> : null}
                    {canPublish
                      ? (['up', 'down'] as const).map((dir) => (
                          <form key={dir} action={moveAction}>
                            <input type="hidden" name="id" value={r.id} />
                            <input type="hidden" name="dir" value={dir} />
                            <input type="hidden" name="back" value={`/admin/statistics#${id}-${dir}`} />
                            <button id={`${id}-${dir}`} type="submit" className={btn('secondary', 'sm')} disabled={(dir === 'up' && i === 0) || (dir === 'down' && i === rows.length - 1)} aria-label={`Move ${d.label || r.slug} ${dir}`}>
                              {dir === 'up' ? '↑' : '↓'}
                            </button>
                          </form>
                        ))
                      : null}
                  </span>
                </div>
                <form action={saveStatisticAction} className="grid gap-3 md:grid-cols-6">
                  <input type="hidden" name="id" value={r.id} />
                  <fieldset disabled={!canEdit} className="contents">
                    <div className="md:col-span-2">
                      <label htmlFor={`${id}-v`} className={labelCls}>Number</label>
                      <input id={`${id}-v`} name="value" defaultValue={d.value ?? ''} inputMode="decimal" className={inputCls} aria-describedby={`${id}-vh`} />
                      <p id={`${id}-vh`} className="mt-1 text-xs text-ink-muted">Digits only, e.g. 20, 2.5 or 100.</p>
                    </div>
                    <div className="md:col-span-1">
                      <label htmlFor={`${id}-u`} className={labelCls}>Unit</label>
                      <input id={`${id}-u`} name="suffix" defaultValue={d.suffix ?? ''} maxLength={20} className={inputCls} aria-describedby={`${id}-uh`} />
                      <p id={`${id}-uh`} className="mt-1 text-xs text-ink-muted">“+” or “ Lakh”.</p>
                    </div>
                    <div className="md:col-span-3">
                      <label htmlFor={`${id}-l`} className={labelCls}>Heading</label>
                      <input id={`${id}-l`} name="label" defaultValue={d.label ?? ''} maxLength={120} required className={inputCls} />
                    </div>
                    <div className="md:col-span-6">
                      <label htmlFor={`${id}-n`} className={labelCls}>Supporting text <span className="font-normal text-ink-muted">(shown under the heading; leave empty for the standard wording, if the card has one)</span></label>
                      <input id={`${id}-n`} name="note" defaultValue={d.note ?? ''} maxLength={200} className={inputCls} />
                    </div>
                    {AUTO[r.slug] ? (
                      <label className="flex items-center gap-2 text-sm md:col-span-6">
                        <input type="checkbox" name="auto" defaultChecked={auto} className="size-4 accent-brand-700" /> {AUTO[r.slug]}. Untick to show the number typed above.
                      </label>
                    ) : null}
                    <div className="md:col-span-2">
                      <label htmlFor={`${id}-s`} className={labelCls}>Source of the figure</label>
                      <select id={`${id}-s`} name="verification" defaultValue={d.verification ?? 'pending'} className={inputCls}>
                        <option value="management">Supplied by management (not shown until verified)</option>
                        <option value="verified">Verified with evidence</option>
                        <option value="pending">Not confirmed (typed figure not used)</option>
                      </select>
                    </div>
                    <div className="md:col-span-4">
                      <label htmlFor={`${id}-e`} className={labelCls}>Internal note <span className="font-normal text-ink-muted">(evidence; never shown on the website)</span></label>
                      <input id={`${id}-e`} name="evidence" defaultValue={d.evidence ?? ''} maxLength={400} className={inputCls} />
                    </div>
                    <label className="flex items-center gap-2 text-sm md:col-span-3">
                      <input type="checkbox" name="visible" defaultChecked={d.visible !== false} className="size-4 accent-brand-700" /> Show this card on the website
                    </label>
                    <div className="flex flex-wrap items-center justify-end gap-2 md:col-span-3">
                      <Link href={`/admin/entries/${r.id}`} className={btn('ghost', 'sm')}>All fields</Link>
                      {canEdit ? <SubmitButton size="sm" variant="secondary" pending="Saving…">Save draft</SubmitButton> : null}
                    </div>
                  </fieldset>
                </form>
                <p className="mt-2 text-xs text-ink-muted">Shown on: {(CLAIM_USAGE[r.slug as keyof typeof CLAIM_USAGE] ?? ['not on a public page']).join(', ')}</p>
              </li>
            );
          })}
        </ol>
        <aside className="space-y-4">
          <DevicePreview src="/admin/preview?key=t:home#statistics" title="Homepage statistics" />
          <Notice kind="info">The founding year, the training programmes and the training areas come from the website itself. To publish a typed figure, choose “Verified with evidence” and add the review date and the reviewer under “All fields”.</Notice>
        </aside>
      </div>
    </>
  );
}
