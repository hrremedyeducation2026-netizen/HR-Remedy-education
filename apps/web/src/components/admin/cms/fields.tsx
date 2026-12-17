'use client';

import { useId, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, ImageIcon, Plus, Trash2 } from 'lucide-react';
import { btn, inputCls, labelCls } from '@/components/admin/ui';
import type { FieldSpec, ImageValue, LinkValue, VideoValue } from '@/lib/cms/visual/spec';

/** Typed inputs for the visual editor inspector. Every input is labelled and shows its own error. */

type Errors = Record<string, string>;
export interface FieldProps {
  spec: FieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
  path: string;
  errors: Errors;
  disabled?: boolean;
  onPickImage?: (apply: (v: { url: string; alt: string }) => void) => void;
}

const errFor = (errors: Errors, path: string) => errors[path] ?? Object.entries(errors).find(([k]) => k.startsWith(`${path}.`))?.[1];

function Counter({ value, max }: { value: string; max?: number }) {
  if (!max) return null;
  const over = value.length > max;
  return (
    <>
      <span className={`text-xs ${over ? 'font-semibold text-[#9a3412]' : 'text-ink-muted'}`} aria-hidden="true">
        {value.length}/{max}
      </span>
      <span className="sr-only" aria-live="polite">
        {over ? `${value.length - max} characters over the ${max} limit` : ''}
      </span>
    </>
  );
}

function Shell({ id, label, hint, error, children, counter, required }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode; counter?: React.ReactNode; required?: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className={labelCls + ' mb-0'}>
          {label}
          {required ? <span className="text-[#9a3412]"> *</span> : null}
        </label>
        {counter}
      </div>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-err`} className="text-xs font-semibold text-[#9a3412]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
const describedBy = (id: string, hint?: string, error?: string) => [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;

export function Field(p: FieldProps) {
  const id = useId();
  const { spec, value, onChange, errors, path, disabled } = p;
  const error = errFor(errors, path);
  const common = { id, disabled, 'aria-required': spec.required || undefined, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy(id, spec.hint, error), className: inputCls } as const;
  switch (spec.type) {
    case 'text':
      return (
        <Shell id={id} label={spec.label} hint={spec.hint} error={error} required={spec.required} counter={<Counter value={String(value ?? '')} max={spec.max} />}>
          <input {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
        </Shell>
      );
    case 'textarea':
      return (
        <Shell id={id} label={spec.label} hint={spec.hint} error={error} required={spec.required} counter={<Counter value={String(value ?? '')} max={spec.max} />}>
          <textarea {...common} rows={Math.min(8, Math.max(3, Math.ceil(String(value ?? '').length / 70)))} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
        </Shell>
      );
    case 'lines': {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <Shell id={id} label={spec.label} hint={spec.hint ?? 'One per line.'} error={error} required={spec.required} counter={<span className="text-xs text-ink-muted">{arr.length}{spec.max ? `/${spec.max}` : ''} lines</span>}>
          <textarea {...common} rows={Math.min(10, Math.max(3, arr.length + 1))} value={arr.join('\n')} onChange={(e) => onChange(e.target.value === '' ? [] : e.target.value.split('\n'))} />
        </Shell>
      );
    }
    case 'bool':
      return (
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={!!value} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {spec.label}
        </label>
      );
    case 'link':
      return <LinkInput {...p} error={error} />;
    case 'image':
      return <ImageInput {...p} error={error} />;
    case 'video':
      return <VideoInput {...p} error={error} />;
    case 'items':
      return <ItemsInput {...p} error={error} />;
  }
}

function LinkInput({ spec, value, onChange, disabled, error }: FieldProps & { error?: string }) {
  const id = useId();
  const v = (value ?? { label: '', href: '' }) as LinkValue;
  return (
    <fieldset className="space-y-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">
        {spec.label}
        {spec.required ? <span className="text-[#9a3412]"> *</span> : null}
      </legend>
      <div>
        <label htmlFor={`${id}-l`} className="text-xs font-semibold">
          Button text
        </label>
        <input id={`${id}-l`} className={inputCls} disabled={disabled} value={v.label} aria-required={spec.required || undefined} aria-invalid={error ? true : undefined} aria-describedby={[spec.hint ? `${id}-hint` : '', error ? `${id}-e` : ''].filter(Boolean).join(' ') || undefined} onChange={(e) => onChange({ ...v, label: e.target.value })} />
      </div>
      <div>
        <label htmlFor={`${id}-h`} className="text-xs font-semibold">
          Destination
        </label>
        <input id={`${id}-h`} className={inputCls} disabled={disabled} value={v.href} placeholder="/training or https://…" aria-required={spec.required || undefined} aria-invalid={error ? true : undefined} aria-describedby={[spec.hint ? `${id}-hint` : '', error ? `${id}-e` : ''].filter(Boolean).join(' ') || undefined} onChange={(e) => onChange({ ...v, href: e.target.value.trim() })} />
      </div>
      {spec.hint ? <p id={`${id}-hint`} className="text-xs text-ink-muted">{spec.hint}</p> : null}
      {error ? (
        <p id={`${id}-e`} className="text-xs font-semibold text-[#9a3412]">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

const CROPS: [string, string][] = [
  ['Wide', '16 / 9'],
  ['Standard', '4 / 3'],
  ['Phone', '3 / 4'],
];
function ImageInput({ spec, value, onChange, disabled, error, onPickImage }: FieldProps & { error?: string }) {
  const id = useId();
  const v = (value ?? { src: '', alt: '', decorative: false, caption: '', focalX: 50, focalY: 50 }) as ImageValue;
  const url = v.src ? (v.src.includes('/') ? v.src : `/assets/images/${v.src}-640.webp`) : '';
  return (
    <fieldset className="space-y-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{spec.label}</legend>
      {url ? (
        <div className="grid grid-cols-3 gap-2" aria-label="Crop preview at common screen shapes" role="group">
          {CROPS.map(([l, r]) => (
            <figure key={l} className="m-0">
              <img src={url} alt="" className="w-full rounded border border-line object-cover" style={{ aspectRatio: r, objectPosition: `${v.focalX}% ${v.focalY}%` }} />
              <figcaption className="text-center text-[0.7rem] text-ink-muted">{l}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink-muted">No image selected.</p>
      )}
      <p className="text-xs text-ink-muted">Current: {v.src || 'none'}</p>
      {onPickImage ? (
        <button type="button" className={btn('secondary', 'sm')} disabled={disabled} onClick={() => onPickImage((m) => onChange({ ...v, src: m.url, alt: v.alt || m.alt }))}>
          <ImageIcon size={16} aria-hidden /> Choose from media library
        </button>
      ) : null}
      {spec.hint ? <p id={`${id}-hint`} className="text-xs text-ink-muted">{spec.hint}</p> : null}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={v.decorative} disabled={disabled} onChange={(e) => onChange({ ...v, decorative: e.target.checked })} /> Decorative (screen readers skip it)
      </label>
      {!v.decorative ? (
        <div>
          <label htmlFor={`${id}-alt`} className="text-xs font-semibold">
            Alternative text
          </label>
          <input id={`${id}-alt`} className={inputCls} disabled={disabled} value={v.alt} maxLength={300} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => onChange({ ...v, alt: e.target.value })} />
        </div>
      ) : null}
      <div>
        <label htmlFor={`${id}-cap`} className="text-xs font-semibold">
          Caption
        </label>
        <input id={`${id}-cap`} className={inputCls} disabled={disabled} value={v.caption} maxLength={500} onChange={(e) => onChange({ ...v, caption: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['focalX', 'focalY'] as const).map((k) => (
          <div key={k}>
            <label htmlFor={`${id}-${k}`} className="text-xs font-semibold">
              Focal point {k === 'focalX' ? 'left–right' : 'top–bottom'} ({v[k]}%)
            </label>
            <input id={`${id}-${k}`} type="range" min={0} max={100} step={5} className="w-full" disabled={disabled} value={v[k]} onChange={(e) => onChange({ ...v, [k]: Number(e.target.value) })} />
          </div>
        ))}
      </div>
      {error ? (
        <p id={`${id}-e`} className="text-xs font-semibold text-[#9a3412]">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function VideoInput({ spec, value, onChange, disabled, error }: FieldProps & { error?: string }) {
  const id = useId();
  const v = (value ?? { youtubeId: '', title: '', transcriptUrl: '' }) as VideoValue;
  return (
    <fieldset className="space-y-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{spec.label}</legend>
      {[
        ['youtubeId', 'YouTube video ID', '11 characters, e.g. JGflvEWEcFM'],
        ['title', 'Video title (also its accessible name)', ''],
        ['transcriptUrl', 'Transcript or captions link (https)', ''],
      ].map(([k, l, ph]) => (
        <div key={k}>
          <label htmlFor={`${id}-${k}`} className="text-xs font-semibold">
            {l}
          </label>
          <input id={`${id}-${k}`} className={inputCls} disabled={disabled} placeholder={ph} value={(v as unknown as Record<string, string>)[k]} aria-invalid={error && (k !== 'title' || /title/i.test(error)) ? true : undefined} aria-describedby={[spec.hint ? `${id}-hint` : '', error ? `${id}-e` : ''].filter(Boolean).join(' ') || undefined} onChange={(e) => onChange({ ...v, [k]: e.target.value.trim() === '' ? '' : k === 'title' ? e.target.value : e.target.value.trim() })} />
        </div>
      ))}
      {v.youtubeId ? (
        <a className="text-sm underline" href={`https://www.youtube.com/watch?v=${encodeURIComponent(v.youtubeId)}`} target="_blank" rel="noreferrer">
          Check this video on YouTube<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : null}
      {spec.hint ? <p id={`${id}-hint`} className="text-xs text-ink-muted">{spec.hint}</p> : null}
      {error ? (
        <p id={`${id}-e`} className="text-xs font-semibold text-[#9a3412]">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function ItemsInput({ spec, value, onChange, path, errors, disabled, error, onPickImage }: FieldProps & { error?: string }) {
  const list = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
  const [announce, setAnnounce] = useState('');
  const sub = spec.itemFields ?? [];
  const blank = () => Object.fromEntries(sub.map((f) => [f.id, JSON.parse(JSON.stringify(f.default))]));
  // Stable keys that follow each item through moves, so focus stays on the item that moved.
  const id = useId();
  const [ids, setIds] = useState<number[]>(() => list.map((_, i) => i));
  if (ids.length !== list.length) setIds(list.map((_, i) => ids[i] ?? Math.max(-1, ...ids) + 1 + i)); // list replaced from outside
  const keyOf = (n: number) => `${id}-${n}`;
  const set = (next: Record<string, unknown>[], msg: string, nextIds: number[], focus?: { key: number; dir: 'up' | 'down' }) => {
    setIds(nextIds);
    onChange(next);
    setAnnounce(msg);
    if (focus)
      window.setTimeout(() => {
        const row = document.querySelector(`[data-item-key="${CSS.escape(keyOf(focus.key))}"]`);
        const want = row?.querySelector<HTMLButtonElement>(`[data-move="${focus.dir}"]`);
        (want?.getAttribute('aria-disabled') === 'true' ? row?.querySelector<HTMLButtonElement>(`[data-move="${focus.dir === 'up' ? 'down' : 'up'}"]`) : want)?.focus();
      }, 0);
  };
  const swap = <T,>(a: T[], i: number, j: number) => a.map((x, k) => (k === i ? a[j] : k === j ? a[i] : x));
  const fresh = () => Math.max(-1, ...ids) + 1;
  const name = spec.itemLabel ?? 'item';
  const fixed = spec.min !== undefined && spec.min === spec.max;
  return (
    <fieldset className="space-y-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">
        {spec.label} <span className="font-normal text-ink-muted">({list.length}{spec.max ? ` of up to ${spec.max}` : ''})</span>
      </legend>
      {spec.hint ? <p id={`${id}-hint`} className="text-xs text-ink-muted">{spec.hint}</p> : null}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <ol className="space-y-3">
        {list.map((item, i) => (
          <li key={keyOf(ids[i] ?? i)} data-item-key={keyOf(ids[i] ?? i)} className="rounded-md border border-line bg-paper/40 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-brand-900">
                {name[0].toUpperCase() + name.slice(1)} {i + 1}
              </span>
              <span className="flex gap-1">
                <button type="button" className={btn('ghost', 'sm')} data-move="up" disabled={disabled} aria-disabled={i === 0} aria-label={`Move ${name} ${i + 1} up`} onClick={() => i > 0 && set(swap(list, i, i - 1), `${name} moved to position ${i}`, swap(ids, i, i - 1), { key: ids[i], dir: 'up' })}>
                  <ArrowUp size={14} aria-hidden />
                </button>
                <button type="button" className={btn('ghost', 'sm')} data-move="down" disabled={disabled} aria-disabled={i === list.length - 1} aria-label={`Move ${name} ${i + 1} down`} onClick={() => i < list.length - 1 && set(swap(list, i, i + 1), `${name} moved to position ${i + 2}`, swap(ids, i, i + 1), { key: ids[i], dir: 'down' })}>
                  <ArrowDown size={14} aria-hidden />
                </button>
                {!fixed ? (
                  <>
                    <button type="button" className={btn('ghost', 'sm')} disabled={disabled || (spec.max !== undefined && list.length >= spec.max)} aria-label={`Duplicate ${name} ${i + 1}`} onClick={() => set([...list.slice(0, i + 1), JSON.parse(JSON.stringify(item)), ...list.slice(i + 1)], `${name} duplicated`, [...ids.slice(0, i + 1), fresh(), ...ids.slice(i + 1)])}>
                      <Copy size={14} aria-hidden />
                    </button>
                    <button type="button" className={btn('ghost', 'sm')} disabled={disabled || list.length <= (spec.min ?? 0)} aria-label={`Remove ${name} ${i + 1}`} onClick={() => set(list.filter((_, j) => j !== i), `${name} ${i + 1} removed`, ids.filter((_, j) => j !== i))}>
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </>
                ) : null}
              </span>
            </div>
            <div className="space-y-2">
              {sub.map((f) => (
                <Field key={f.id} spec={f} value={item[f.id]} path={`${path}.${i}.${f.id}`} errors={errors} disabled={disabled} onPickImage={onPickImage} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [f.id]: v } : x)))} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      {!fixed ? (
        <button type="button" className={btn('secondary', 'sm')} disabled={disabled || (spec.max !== undefined && list.length >= spec.max)} onClick={() => set([...list, blank()], `${name} added`, [...ids, fresh()])}>
          <Plus size={14} aria-hidden /> Add {name}
        </button>
      ) : null}
      {error && !errors[path] ? null : error ? <p className="text-xs font-semibold text-[#9a3412]">{error}</p> : null}
    </fieldset>
  );
}
