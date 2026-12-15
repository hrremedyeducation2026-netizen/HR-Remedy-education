'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/client';
import { can, DataTable, dt, Loading, PageTitle, Pager, useApi, useMe } from '../portal/PortalShell';
import { Button, buttonClass } from '../ui/Button';
import { type Field, type ResourceDef } from './resources';

 

const resName = (def: ResourceDef) => def.perm.split(':')[0];
const STATUS_TONE: Record<string, string> = { published: 'bg-brand-50 text-brand-800', draft: 'bg-tint text-ink-soft', in_review: 'bg-gold-300/40 text-ink', scheduled: 'bg-blue-50 text-blue-900', archived: 'bg-gray-100 text-gray-600' };

export function StatusPill({ status }: { status?: string }) {
  if (!status) return null;
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_TONE[status] ?? 'bg-tint'}`}>{status.replace('_', ' ')}</span>;
}

export function ResourceList({ def }: { def: ResourceDef }) {
  const id = useId();
  const me = useMe();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [trash, setTrash] = useState(false);
  const qs = new URLSearchParams({ page: String(page), limit: '25', ...(q ? { q } : {}), ...(status ? { status } : {}), ...(trash ? { trash: '1' } : {}) });
  const { data, error, reload } = useApi<any>(`/admin/${def.key}?${qs}`);
  const [note, setNote] = useState('');
  const listStatusRef = useRef<HTMLParagraphElement>(null);
  const write = can(me, `${resName(def)}:write`);
  return (
    <>
      <PageTitle
        actions={
          write && (
            <Link href={`/admin/content/${def.key}/new`} className={buttonClass('primary')}>
              New {def.singular}
            </Link>
          )
        }
      >
        {def.label}
      </PageTitle>
      <form
        role="search"
        className="mb-5 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setQ(String(new FormData(e.currentTarget).get('q') ?? ''));
          setPage(1);
        }}
      >
        <div>
          <label htmlFor={`${id}-q`} className="label">
            Search
          </label>
          <input id={`${id}-q`} name="q" defaultValue={q} className="field w-64" />
        </div>
        {def.publishable && (
          <div>
            <label htmlFor={`${id}-s`} className="label">
              Status
            </label>
            <select id={`${id}-s`} value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="field">
              <option value="">All</option>
              {['draft', 'in_review', 'scheduled', 'published', 'archived'].map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        )}
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={trash} onChange={(e) => (setTrash(e.target.checked), setPage(1))} className="size-4 accent-brand-700" /> Show deleted
        </label>
        <Button type="submit">Search</Button>
      </form>
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <p ref={listStatusRef} tabIndex={-1} role="status" className="mb-2 text-sm text-ink-muted outline-none">
            {note && <span className="font-semibold text-brand-700">{note} </span>}
            {data.total} {def.label.toLowerCase()}
          </p>
          <DataTable
            caption={def.label}
            rows={data.items}
            rowKey={(d: any) => d._id}
            columns={[
              ...def.columns.map((c, i) => ({
                key: c.key,
                label: c.label,
                render: (d: any) =>
                  i === 0 ? (
                    <Link href={`/admin/content/${def.key}/${d._id}`} className="font-semibold text-brand-700 hover:underline">
                      {String(c.get(d) ?? '(untitled)')}
                    </Link>
                  ) : (
                    String(c.get(d) ?? '')
                  ),
              })),
              ...(def.publishable ? [{ key: 'status', label: 'Status', render: (d: any) => <StatusPill status={d.status} /> }] : []),
              { key: 'upd', label: 'Updated', render: (d: any) => dt(d.updatedAt) },
              ...(trash && write
                ? [
                    {
                      key: 'restore',
                      label: 'Action',
                      render: (d: any) => (
                        <button type="button" className="text-sm font-semibold text-brand-700 underline" onClick={() =>
                            apiFetch(`/admin/${def.key}/${d._id}/restore`, { method: 'POST' })
                              .then(() => setNote('Item restored.'))
                              .catch((e) => setNote(e instanceof ApiError ? e.message : 'Restore failed.'))
                              .finally(() => (reload(), requestAnimationFrame(() => listStatusRef.current?.focus())))
                          }
                        >
                          Restore<span className="sr-only"> {String(def.columns[0]?.get(d) ?? '')}</span>
                        </button>
                      ),
                    },
                  ]
                : []),
            ]}
          />
          <Pager page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </>
  );
}

const getPath = (o: any, path: string) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o: any, path: string, v: unknown) {
  const ks = path.split('.');
  let cur = o;
  ks.slice(0, -1).forEach((k) => (cur = cur[k] ??= {}));
  cur[ks[ks.length - 1]] = v;
}
const toLocal = (v: any, withTime: boolean) => {
  if (!v) return '';
  const d = new Date(v);
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return withTime ? `${date}T${pad(d.getHours())}:${pad(d.getMinutes())}` : date;
};

function RefSelect({ field, value, id, err }: { field: Field; value: any; id: string; err?: string }) {
  const { data } = useApi<any>(`/admin/${field.ref!.resource}?limit=100`);
  const valKey = field.ref!.value ?? '_id';
  return (
    <select id={id} name={field.name} defaultValue={value ?? ''} key={data ? 'loaded' : 'loading'} className="field" aria-invalid={err ? true : undefined} aria-describedby={err ? `${id}-err` : undefined}>
      <option value="">{data ? '— Select —' : 'Loading…'}</option>
      {data?.items.map((d: any) => (
        <option key={d._id} value={d[valKey]}>
          {d[field.ref!.label]}
        </option>
      ))}
    </select>
  );
}

function FieldInput({ field, doc, errors }: { field: Field; doc: any; errors: Record<string, string> }) {
  const base = useId();
  const id = `${base}-${field.name.replace(/\./g, '-')}`;
  const v = getPath(doc, field.name);
  const err = errors[field.name] ?? errors[field.name.split('.')[0]];
  const desc = [field.hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined;
  const common = { id, name: field.name, 'aria-invalid': err ? true : undefined, 'aria-describedby': desc, required: field.required } as const;
  let input: React.ReactNode;
  switch (field.type) {
    case 'textarea':
      input = <textarea {...common} defaultValue={v ?? ''} rows={4} className="field" />;
      break;
    case 'number':
      input = <input {...common} type="number" step="any" defaultValue={v ?? ''} className="field" />;
      break;
    case 'bool':
      return (
        <div className={field.wide ? 'md:col-span-2' : ''}>
          <label className="flex items-center gap-3 font-medium">
            <input {...common} type="checkbox" defaultChecked={!!v} className="size-5 accent-brand-700" /> {field.label}
          </label>
          {field.hint && (
            <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
              {field.hint}
            </p>
          )}
        </div>
      );
    case 'select':
      input = (
        <select {...common} defaultValue={v == null ? '' : String(v)} className="field">
          <option value="">—</option>
          {field.options!.map((o) => (
            <option key={o} value={o}>
              {o.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      );
      break;
    case 'multiselect':
      return (
        <fieldset className={field.wide ? 'md:col-span-2' : ''} aria-describedby={desc}>
          <legend className="label">{field.label}</legend>
          <div className="flex flex-wrap gap-3">
            {field.options!.map((o) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={field.name} value={o} defaultChecked={(v ?? []).includes(o)} className="size-4 accent-brand-700" /> {o.replace(/_/g, ' ')}
              </label>
            ))}
          </div>
          {err && (
            <p id={`${id}-err`} className="mt-1 text-sm font-medium text-accent">
              {err}
            </p>
          )}
        </fieldset>
      );
    case 'lines':
      input = <textarea {...common} defaultValue={(v ?? []).join('\n')} rows={4} className="field" />;
      break;
    case 'json':
      input = <textarea {...common} defaultValue={v == null ? '' : JSON.stringify(v, null, 2)} rows={10} spellCheck={false} className="field font-mono text-xs" />;
      break;
    case 'date':
      input = <input {...common} type="date" defaultValue={toLocal(v, false)} className="field" />;
      break;
    case 'datetime':
      input = <input {...common} type="datetime-local" defaultValue={toLocal(v, true)} className="field" />;
      break;
    case 'ref':
      input = <RefSelect field={field} value={v} id={id} err={err} />;
      break;
    default:
      input = <input {...common} type="text" defaultValue={v ?? ''} className="field" />;
  }
  return (
    <div className={field.wide || field.type === 'json' ? 'md:col-span-2' : ''}>
      <label htmlFor={id} className="label">
        {field.label}
        {field.required && <span aria-hidden="true"> *</span>}
        {field.type === 'lines' && <span className="font-normal text-ink-muted"> (one per line)</span>}
      </label>
      {field.hint && (
        <p id={`${id}-hint`} className="mb-1.5 text-sm text-ink-muted">
          {field.hint}
        </p>
      )}
      {input}
      {err && (
        <p id={`${id}-err`} className="mt-1.5 text-sm font-medium text-accent">
          {err}
        </p>
      )}
    </div>
  );
}

function collect(form: HTMLFormElement, fields: Field[]): { body: any; errors: Record<string, string> } {
  const fd = new FormData(form);
  const body: any = {};
  const errors: Record<string, string> = {};
  for (const f of fields) {
    const raw = fd.get(f.name);
    let v: unknown;
    switch (f.type) {
      case 'bool':
        v = raw === 'on';
        break;
      case 'multiselect':
        v = fd.getAll(f.name).map(String);
        break;
      case 'lines':
        v = String(raw ?? '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        break;
      case 'number':
        v = raw === '' || raw == null ? null : Number(raw);
        break;
      case 'json':
        if (!String(raw ?? '').trim()) v = undefined;
        else
          try {
            v = JSON.parse(String(raw));
          } catch {
            errors[f.name] = 'Not valid JSON. Check brackets, quotes and commas.';
          }
        break;
      case 'date':
      case 'datetime':
        v = raw ? new Date(String(raw)).toISOString() : undefined;
        break;
      case 'select':
        v = raw === '' ? undefined : f.name === 'code' && /^\d+$/.test(String(raw)) ? Number(raw) : raw;
        break;
      default:
        v = raw == null ? undefined : String(raw);
    }
    if (v !== undefined) setPath(body, f.name, v);
  }
  return { body, errors };
}

export function ResourceEditor({ def, id: docId }: { def: ResourceDef; id: string }) {
  const router = useRouter();
  const me = useMe();
  const isNew = docId === 'new';
  const { data, error, reload } = useApi<any>(isNew ? null : `/admin/${def.key}/${docId}`);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [showRev, setShowRev] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const doc = useMemo(() => (isNew ? { status: 'draft', seo: { includeInSitemap: true } } : data?.item ? (def.fromDoc ? def.fromDoc(data.item) : data.item) : null), [isNew, data, def]);
  const write = can(me, `${resName(def)}:write`);
  const publish = can(me, `${resName(def)}:publish`);

  const announce = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    requestAnimationFrame(() => statusRef.current?.focus());
  };
  const call = async (fn: () => Promise<any>, ok: string) => {
    setBusy(true);
    try {
      const r = await fn();
      setErrors({});
      announce(true, ok);
      return r;
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fields ?? {});
        announce(false, e.message);
      } else announce(false, 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  if (!isNew && !doc) return <Loading error={error} />;
  const publicPath = !isNew && def.publicPath ? def.publicPath(data.item) : null;

  return (
    <>
      <PageTitle
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={data?.item?.status} />
            {publicPath && data?.item?.status === 'published' && (
              <a href={publicPath} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-700 underline">
                View live<span className="sr-only"> (opens in new tab)</span>
              </a>
            )}
          </div>
        }
      >
        {isNew ? `New ${def.singular}` : (doc?.title ?? doc?.name ?? doc?.path ?? doc?.keyword ?? doc?.code ?? doc?.from ?? doc?.q ?? def.singular)}
      </PageTitle>
      <p className="mb-4 text-sm">
        <Link href={`/admin/content/${def.key}`} className="text-brand-700 underline">
          ← All {def.label.toLowerCase()}
        </Link>
      </p>
      <div ref={statusRef} tabIndex={-1} className="mb-4 outline-none">
        {msg && (
          <div className={`rounded-xl p-4 text-sm ${msg.ok ? 'bg-brand-50 text-brand-900' : 'border-2 border-accent bg-orange-50'}`}>
            <p className="font-semibold">{msg.text}</p>
            {!msg.ok && Object.keys(errors).length > 0 && (
              <ul className="mt-2 list-disc pl-5">
                {Object.entries(errors).map(([k, v]) => (
                  <li key={k}>
                    <a
                      href={`#field-${k}`}
                      className="underline"
                      onClick={(e) => {
                        e.preventDefault();
                        (document.getElementsByName(k)[0] ?? document.querySelector(`[name^="${k}."]`))?.focus?.();
                      }}
                    >
                      {def.fields.find((f) => f.name === k || f.name.startsWith(`${k}.`))?.label ?? k}: {v}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <form
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (!write || busy) return;
          const { body, errors: local } = collect(e.currentTarget, def.fields);
          if (Object.keys(local).length) {
            setErrors(local);
            announce(false, 'Please fix the highlighted fields.');
            return;
          }
          const r = await call(() => apiFetch<any>(isNew ? `/admin/${def.key}` : `/admin/${def.key}/${docId}`, { method: isNew ? 'POST' : 'PATCH', json: body }), 'Saved.');
          if (r?.item && isNew) router.replace(`/admin/content/${def.key}/${r.item._id}`);
          else if (r) reload();
        }}
      >
        <fieldset disabled={!write} className="grid gap-5 md:grid-cols-2">
          <legend className="sr-only">{def.singular} details</legend>
          {def.fields.map((f) => (
            <FieldInput key={`${f.name}-${data?.item?.updatedAt ?? 'new'}`} field={f} doc={doc} errors={errors} />
          ))}
        </fieldset>
        {write && (
          <div data-sticky-actions className="sticky bottom-0 mt-8 flex flex-wrap gap-3 border-t border-line bg-paper/95 py-4 backdrop-blur">
            <Button type="submit">
              {busy ? 'Saving…' : 'Save'}
            </Button>
            {!isNew && def.publishable && publish && data?.item?.status !== 'published' && (
              <Button type="button" variant="gold" onClick={() => call(() => apiFetch(`/admin/${def.key}/${docId}/publish`, { method: 'POST', json: {} }), 'Published. The live page will refresh shortly.').then(reload)}>
                Publish
              </Button>
            )}
            {!isNew && def.publishable && publish && data?.item?.status === 'published' && (
              <Button type="button" variant="secondary" onClick={() => call(() => apiFetch(`/admin/${def.key}/${docId}/unpublish`, { method: 'POST', json: {} }), 'Unpublished.').then(reload)}>
                Unpublish
              </Button>
            )}
            {!isNew && (
              <Button
                type="button"
                variant="ghost"
                onClick={async () => {
                  if (!window.confirm(`Delete this ${def.singular}? Soft-deleted items can be restored from “Show deleted”.`)) return;
                  const r = await call(() => apiFetch(`/admin/${def.key}/${docId}`, { method: 'DELETE' }), 'Deleted.');
                  if (r) router.push(`/admin/content/${def.key}`);
                }}
              >
                Delete
              </Button>
            )}
            {!isNew && def.revisions && (
              <Button type="button" variant="ghost" aria-expanded={showRev} onClick={() => setShowRev(!showRev)}>
                Version history
              </Button>
            )}
          </div>
        )}
      </form>
      {showRev && <Revisions key={docId} def={def} docId={docId} onRestored={reload} />}
    </>
  );
}

function Revisions({ def, docId, onRestored }: { def: ResourceDef; docId: string; onRestored: () => void }) {
  const { data, error, reload } = useApi<any>(`/admin/${def.key}/${docId}/revisions`);
  const [msg, setMsg] = useState('');
  if (!data) return <Loading error={error} />;
  return (
    <section aria-labelledby="rev-title" className="mt-8">
      <h2 id="rev-title" className="text-2xl">
        Version history
      </h2>
      <p role="status" className="text-sm text-brand-700">
        {msg}
      </p>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
        {data.items.length === 0 && <li className="p-4 text-ink-muted">No earlier versions.</li>}
        {data.items.map((r: any) => (
          <li key={r.version} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <span>
              v{r.version} · {dt(r.createdAt, true)} · {r.authorId?.fullName ?? 'system'} {r.note && `— ${r.note}`}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                apiFetch(`/admin/${def.key}/${docId}/revisions/${r.version}/restore`, { method: 'POST' })
                  .then(() => {
                    setMsg(`Restored version ${r.version} as a draft.`);
                    onRestored();
                    reload();
                  })
                  .catch((e) => setMsg(e instanceof ApiError ? e.message : 'Restore failed.'))
              }
            >
              Restore v{r.version}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
