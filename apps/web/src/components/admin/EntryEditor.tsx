'use client';

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from 'react';
import { createEntryAction, publishAction, saveDraftAction, type EditorState } from '@/lib/admin/actions/content';
import type { FieldDef } from '@/lib/cms/kinds';
import { FormMessage, SubmitButton } from './forms';
import { btn, inputCls, labelCls } from './ui';

type Doc = Record<string, any>;

const get = (o: Doc, path: string) => path.split('.').reduce<any>((v, k) => (v == null ? undefined : v[k]), o);
function set(o: Doc, path: string, value: unknown) {
  const keys = path.split('.');
  let cur = o;
  keys.slice(0, -1).forEach((k) => {
    if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {};
    cur = cur[k];
  });
  cur[keys[keys.length - 1]] = value;
}
const toText = (f: FieldDef, v: unknown) => {
  if (f.type === 'lines') return Array.isArray(v) ? v.join('\n') : '';
  if (f.type === 'json') return v === undefined ? '' : JSON.stringify(v, null, 2);
  if (v === null || v === undefined) return '';
  return String(v);
};

export function EntryEditor({
  mode,
  id,
  kind,
  parentId,
  fields,
  initial,
  version,
  canPublish,
  canEdit,
  hasUnpublished,
}: {
  mode: 'create' | 'edit';
  id?: string;
  kind: string;
  parentId?: string | null;
  fields: FieldDef[];
  initial: Doc;
  version?: number;
  canPublish: boolean;
  canEdit: boolean;
  hasUnpublished: boolean;
}) {
  const [saveState, saveAct, saving] = useActionState(mode === 'create' ? createEntryAction : saveDraftAction, { version } as EditorState);
  const [pubState, pubAct] = useActionState(publishAction, { version } as EditorState);
  const [dirty, setDirty] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const currentVersion = Math.max(saveState.version ?? version ?? 1, pubState.version ?? 0);

  // The last successful save clears the unsaved-changes state.
  const [lastSave, setLastSave] = useState(saveState);
  if (lastSave !== saveState) {
    setLastSave(saveState);
    if (saveState.ok) setDirty(false);
  }

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const errors = { ...(saveState.errors ?? {}), ...clientErrors };
  const errorFor = (name: string) => Object.entries(errors).find(([k]) => k === name || k.startsWith(`${name}.`))?.[1];

  // Submitted through onSubmit + startTransition rather than <form action>: React resets a form after a
  // function action completes, which would put every field back to the copy loaded with the page and
  // make the next save silently undo this one.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const doc: Doc = structuredClone(initial);
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const key = `f:${f.name}`;
      if (f.type === 'bool') {
        set(doc, f.name, fd.get(key) === 'on');
        continue;
      }
      const raw = String(fd.get(key) ?? '');
      if (f.type === 'lines') set(doc, f.name, raw.split('\n').map((s) => s.trim()).filter(Boolean));
      else if (f.type === 'number') set(doc, f.name, raw.trim() === '' ? null : Number(raw));
      else if (f.type === 'json') {
        try {
          set(doc, f.name, raw.trim() === '' ? null : JSON.parse(raw));
        } catch {
          errs[f.name] = 'This is not valid structured data. Check brackets, quotes and commas.';
        }
      } else set(doc, f.name, raw);
    }
    setClientErrors(errs);
    if (Object.keys(errs).length) return;
    fd.set('payload', JSON.stringify(doc));
    startTransition(() => saveAct(fd));
  }

  return (
    <div className="space-y-6">
      <form ref={formRef} onSubmit={onSubmit} onInput={() => setDirty(true)} noValidate className="space-y-5" aria-describedby="editor-help">
        <p id="editor-help" className="text-sm text-ink-muted">
          Text is shown exactly as typed. HTML, scripts and styles are not allowed.
        </p>
        <FormMessage state={Object.keys(clientErrors).length ? { message: `Fix these fields before saving: ${fields.filter((f) => clientErrors[f.name]).map((f) => f.label).join(', ')}.` } : saveState} />
        <input type="hidden" name="kind" value={kind} />
        {id ? <input type="hidden" name="id" value={id} /> : null}
        {parentId ? <input type="hidden" name="parentId" value={parentId} /> : null}
        <input type="hidden" name="version" value={currentVersion} />
        <fieldset disabled={!canEdit} className="grid gap-5 md:grid-cols-2">
          <legend className="sr-only">Content fields</legend>
          {fields.map((f) => {
            const fid = `fld-${f.name.replace(/\W/g, '-')}`;
            const err = errorFor(f.name);
            const value = get(initial, f.name);
            const describedBy = [f.hint ? `${fid}-hint` : '', err ? `${fid}-err` : ''].filter(Boolean).join(' ') || undefined;
            const common = { id: fid, name: `f:${f.name}`, 'aria-invalid': err ? true : undefined, 'aria-describedby': describedBy } as const;
            const wide = f.wide || f.type === 'json' || f.type === 'textarea' || f.type === 'lines';
            return (
              <div key={f.name} className={wide ? 'md:col-span-2' : ''}>
                {f.type === 'bool' ? (
                  <div className="flex items-center gap-2">
                    <input {...common} type="checkbox" defaultChecked={Boolean(value)} className="size-5 accent-brand-700" />
                    <label htmlFor={fid} className="text-sm font-semibold">
                      {f.label}
                    </label>
                  </div>
                ) : (
                  <>
                    <label htmlFor={fid} className={labelCls}>
                      {f.label}
                    </label>
                    {f.type === 'select' ? (
                      <select {...common} defaultValue={toText(f, value)} className={inputCls}>
                        {f.options?.map((o) => (
                          <option key={o} value={o}>
                            {o || '(none)'}
                          </option>
                        ))}
                      </select>
                    ) : f.type === 'textarea' || f.type === 'lines' || f.type === 'json' ? (
                      <textarea {...common} defaultValue={toText(f, value)} rows={f.type === 'json' ? 10 : f.type === 'lines' ? 5 : 4} spellCheck={f.type !== 'json'} className={`${inputCls} ${f.type === 'json' ? 'font-mono text-xs' : ''}`} />
                    ) : (
                      <input {...common} type={f.type === 'number' ? 'number' : 'text'} defaultValue={toText(f, value)} className={inputCls} />
                    )}
                  </>
                )}
                {f.hint ? (
                  <p id={`${fid}-hint`} className="mt-1 text-xs text-ink-muted">
                    {f.hint}
                  </p>
                ) : null}
                {err ? (
                  <p id={`${fid}-err`} className="mt-1 text-sm font-medium text-[#9a3412]">
                    {err}
                  </p>
                ) : null}
              </div>
            );
          })}
        </fieldset>
        {canEdit ? (
          <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 px-1 py-3">
            <button type="submit" className={btn('primary', 'md')} aria-disabled={saving || undefined} onClick={(e) => saving && e.preventDefault()}>
              {saving ? 'Saving…' : mode === 'create' ? 'Create draft' : 'Save draft'}
            </button>
            <span className="text-sm text-ink-muted" aria-live="polite">
              {dirty ? 'Unsaved changes' : mode === 'edit' ? `Saved · version ${currentVersion}` : ''}
            </span>
          </div>
        ) : (
          <p className="text-sm text-ink-muted">You can view this item but your role cannot edit it.</p>
        )}
      </form>

      {mode === 'edit' && canPublish ? (
        <form action={pubAct} className="space-y-3 rounded-lg border border-line bg-white p-4">
          <h2 className="font-sans text-base font-semibold leading-snug text-brand-950">Publish</h2>
          <FormMessage state={pubState} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="version" value={currentVersion} />
          <label htmlFor="pub-note" className={labelCls}>
            What changed? <span className="font-normal text-ink-muted">(optional, kept in history)</span>
          </label>
          <input id="pub-note" name="note" maxLength={300} className={inputCls} />
          {dirty ? <p className="text-sm text-[#9a3412]">Save your changes before publishing.</p> : null}
          {!dirty && !hasUnpublished && pubState.status !== 'published' ? <p className="text-sm text-ink-muted">The live version matches this draft.</p> : null}
          <fieldset disabled={dirty}>
            <SubmitButton variant="gold" pending="Publishing…">
              Publish this version
            </SubmitButton>
          </fieldset>
        </form>
      ) : null}
    </div>
  );
}
