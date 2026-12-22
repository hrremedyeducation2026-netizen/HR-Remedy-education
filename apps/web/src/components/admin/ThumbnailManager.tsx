'use client';

import Link from 'next/link';
import { useRef, useState, useTransition } from 'react';
import { setProgrammeMediaAction, type EditorState } from '@/lib/admin/actions/content';
import type { MediaItem } from '@/lib/admin/actions/cms';
import { MediaDialog } from './cms/VisualEditor';
import { btn } from './ui';

type Img = { src: string; alt: string; decorative: boolean; caption: string; focalX: number; focalY: number };
const url = (src: string) => (src.includes('/') ? src : `/assets/images/${src}-640.webp`);

/**
 * One programme's card thumbnail: replace it from the media library or remove it, then save as a draft or
 * publish straight away. Alt text, caption and focal point are edited in the programme editor.
 */
export function ThumbnailManager({ id, title, current, canPublish }: { id: string; title: string; current: Img | null; canPublish: boolean }) {
  const [shown, setShown] = useState<Img | null>(current);
  const [pending, setPending] = useState<Img | null | undefined>(undefined); // undefined: nothing to save
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<EditorState>({});
  const [busy, start] = useTransition();
  // Buttons that disappear (Remove, Publish, Cancel) hand focus back to "Replace image".
  const replaceRef = useRef<HTMLButtonElement>(null);
  const refocus = () => requestAnimationFrame(() => replaceRef.current?.focus());
  const save = (publish: boolean) =>
    start(async () => {
      const r = await setProgrammeMediaAction({ id, field: 'thumbnail', value: pending, publish });
      setState(r);
      if (r.ok) {
        setShown(pending ?? null);
        setPending(undefined);
        refocus();
      }
    });
  const img = pending === undefined ? shown : pending;
  return (
    <div className="space-y-2">
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded border border-line bg-paper">
        {img ? <img src={url(img.src)} alt={img.alt ? `Current thumbnail: ${img.alt}` : `Thumbnail of ${title}`} loading="lazy" className="size-full object-cover" style={{ objectPosition: `${img.focalX}% ${img.focalY}%` }} /> : <span className="text-sm text-ink-muted">No thumbnail. The card shows the category photo.</span>}
      </div>
      <div className="flex flex-wrap gap-1">
        <button ref={replaceRef} type="button" className={btn('secondary', 'sm')} disabled={busy} onClick={() => setOpen(true)}>
          Replace image<span className="sr-only"> for {title}</span>
        </button>
        {img ? (
          <button type="button" className={btn('ghost', 'sm')} disabled={busy} onClick={() => {
              setPending(null);
              refocus();
            }}>
            Remove<span className="sr-only"> thumbnail of {title}</span>
          </button>
        ) : null}
        <Link className={btn('ghost', 'sm')} href={`/admin/entries/${id}#edit-thumbnail`}>
          Alt text & focal point<span className="sr-only"> for {title}</span>
        </Link>
      </div>
      {pending !== undefined ? (
        <div className="flex flex-wrap gap-1">
          {canPublish ? (
            <button type="button" className={btn('gold', 'sm')} disabled={busy} onClick={() => save(true)}>
              {busy ? 'Publishing…' : 'Publish change'}
            </button>
          ) : null}
          <button type="button" className={btn('secondary', 'sm')} disabled={busy} onClick={() => save(false)}>
            Save draft
          </button>
          <button type="button" className={btn('ghost', 'sm')} disabled={busy} onClick={() => {
              setPending(undefined);
              refocus();
            }}>
            Cancel
          </button>
        </div>
      ) : null}
      <p role="status" aria-live="polite" className={`text-xs ${pending !== undefined || !state.ok ? 'font-semibold text-[#9a3412]' : 'text-brand-800'}`}>
        {pending !== undefined ? `Not saved yet: ${pending ? 'new image chosen' : 'thumbnail will be removed'}.` : state.message}
      </p>
      <MediaDialog
        open={open}
        onClose={() => setOpen(false)}
        onPick={(m: MediaItem) => {
          setPending({ src: m.url, alt: m.alt || img?.alt || '', decorative: false, caption: '', focalX: 50, focalY: 50 });
          setOpen(false);
        }}
      />
    </div>
  );
}
