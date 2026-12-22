'use client';

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from 'react';
import { createEntryAction, publishAction, saveDraftAction, type EditorState } from '@/lib/admin/actions/content';
import type { FieldDef } from '@/lib/cms/kinds';
import { FormMessage, SubmitButton } from './forms';
import { Field } from './cms/fields';
import { MediaDialog } from './cms/VisualEditor';
import type { MediaItem } from '@/lib/admin/actions/cms';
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

const EMPTY_IMAGE = { src: '', alt: '', decorative: false, caption: '', focalX: 50, focalY: 50 };
/** Gallery photos are stored as a plain list of images; the list input edits items of one image field. */
const photoList = (f: FieldDef) => f.spec?.type === 'items' && f.spec.itemFields?.length === 1 && f.spec.itemFields[0].type === 'image';
function toVisual(f: FieldDef, v: unknown) {
  if (photoList(f)) return (Array.isArray(v) ? v : []).map((x) => ({ [f.spec!.itemFields![0].id]: typeof x === 'string' ? { ...EMPTY_IMAGE, src: x } : { ...EMPTY_IMAGE, ...(x as Doc) } }));
  if (f.spec?.type === 'image') return v ? { ...EMPTY_IMAGE, ...(v as Doc) } : null;
  return v;
}
function fromVisual(f: FieldDef, v: unknown) {
  if (photoList(f)) return (Array.isArray(v) ? v : []).map((x: Doc) => x[f.spec!.itemFields![0].id]).filter((x: Doc | undefined) => x?.src);
  if (f.spec?.type === 'image') return (v as Doc | null)?.src ? v : null;
  return v;
}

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
  // Visual fields (thumbnail, gallery) are controlled; everything else stays an uncontrolled form input.
  const [visual, setVisual] = useState<Doc>(() => Object.fromEntries(fields.filter((f) => f.type === 'visual').map((f) => [f.name, toVisual(f, get(initial, f.name))])));
  const [picker, setPicker] = useState<null | ((m: MediaItem) => void)>(null);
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
      if (f.type === 'visual') {
        set(doc, f.name, fromVisual(f, visual[f.name]));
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
            const wide = f.wide || f.type === 'json' || f.type === 'textarea' || f.type === 'lines' || f.type === 'visual';
            if (f.type === 'visual' && f.spec)
              return (
                <div key={f.name} id={`edit-${f.name}`} tabIndex={-1} className="scroll-mt-20 md:col-span-2">
                  <Field
                    spec={f.spec}
                    value={visual[f.name]}
                    path={f.name}
                    errors={errors}
                    disabled={!canEdit}
                    onChange={(v) => {
                      setVisual((cur) => ({ ...cur, [f.name]: v }));
                      setDirty(true);
                    }}
                    onPickImage={(apply) => setPicker(() => (m: MediaItem) => apply({ url: m.url, alt: m.alt }))}
                  />
                  {f.spec.type === 'image' && visual[f.name]?.src && canEdit ? (
                    <button type="button" className={`${btn('ghost', 'sm')} mt-2`} onClick={() => {
                      setVisual((cur) => ({ ...cur, [f.name]: null }));
                      setDirty(true);
                      // The button disappears with the image: keep keyboard focus in this field.
                      requestAnimationFrame(() => document.getElementById(`edit-${f.name}`)?.focus());
                    }}>
                      Remove {f.label.toLowerCase()}
                    </button>
                  ) : null}
                  {err ? <p className="mt-1 text-sm font-medium text-[#9a3412]">{err}</p> : null}
                </div>
              );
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

      <MediaDialog
        open={picker !== null}
        onClose={() => setPicker(null)}
        onPick={(m) => {
          picker?.(m);
          setPicker(null);
        }}
      />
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
