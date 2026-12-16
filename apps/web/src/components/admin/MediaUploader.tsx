'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { createUploadAction, finaliseUploadAction } from '@/lib/admin/actions/admin';
import { btn, inputCls, labelCls } from './ui';

type Row = { name: string; progress: number; state: 'waiting' | 'uploading' | 'checking' | 'done' | 'error'; message?: string };

/** Uploads straight to private draft storage with progress, then asks the server to inspect each file. */
export function MediaUploader({ folders }: { folders: { value: string; label: string }[] }) {
  const id = useId();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [folder, setFolder] = useState(folders[0]?.value ?? 'general');
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  function put(url: string, file: File, onProgress: (p: number) => void) {
    return new Promise<boolean>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
      xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
      xhr.onerror = () => resolve(false);
      const body = new FormData();
      body.append('cacheControl', '3600');
      body.append('', file);
      xhr.send(body);
    });
  }

  async function upload() {
    if (busy) return;
    const files = [...(input.current?.files ?? [])].slice(0, 50);
    if (!files.length) {
      setNote('Choose at least one file to upload.');
      input.current?.focus();
      return;
    }
    setNote('');
    setBusy(true);
    setRows(files.map((f) => ({ name: f.name, progress: 0, state: 'waiting' })));
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      set(i, { state: 'uploading' });
      const ticket = await createUploadAction({ name: f.name, type: f.type, size: f.size, folder });
      if (!ticket.ok || !ticket.signedUrl || !ticket.path) {
        set(i, { state: 'error', message: ticket.message ?? 'Could not start the upload.' });
        continue;
      }
      const ok = await put(ticket.signedUrl, f, (p) => set(i, { progress: p }));
      if (!ok) {
        set(i, { state: 'error', message: 'The upload was interrupted. Try again.' });
        continue;
      }
      set(i, { state: 'checking', progress: 100 });
      const r = await finaliseUploadAction({ path: ticket.path, claimedType: f.type, folder, title: f.name });
      set(i, { state: r.ok ? 'done' : 'error', message: r.message });
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    router.refresh();
  }

  const done = rows.filter((r) => r.state === 'done').length;
  const failed = rows.filter((r) => r.state === 'error').length;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-folder`} className={labelCls}>Folder</label>
          <select id={`${id}-folder`} value={folder} onChange={(e) => !busy && setFolder(e.target.value)} className={`${inputCls} w-56`} aria-disabled={busy || undefined}>
            {folders.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-files`} className={labelCls}>Files <span className="font-normal text-ink-muted">(up to 50 at a time, 20 MB each)</span></label>
          <input ref={input} id={`${id}-files`} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml,application/pdf" aria-describedby={note ? `${id}-note` : undefined} aria-invalid={note ? true : undefined} className="block text-sm file:mr-3 file:rounded-md file:border file:border-line file:bg-white file:px-3 file:py-2 file:font-semibold" />
        </div>
        <button type="button" onClick={upload} className={btn('primary')} aria-disabled={busy || undefined}>
          {busy ? 'Uploading…' : 'Upload'}
        </button>
      </div>
      <p id={`${id}-note`} className={note ? 'text-sm text-[#9a3412]' : 'sr-only'} role="status">{note || (busy ? `Uploading ${rows.length} files` : rows.length ? `${done} uploaded, ${failed} not uploaded` : '')}</p>
      {rows.length ? (
        <ul className="space-y-2 text-sm" aria-label="Upload progress">
          {rows.map((r, i) => (
            <li key={i} className="rounded-md border border-line bg-white p-2">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-semibold">{r.name}</span>
                <span className={r.state === 'error' ? 'text-[#9a3412]' : 'text-ink-muted'}>{r.state === 'uploading' ? `${r.progress}%` : r.state === 'checking' ? 'Checking…' : r.state === 'done' ? 'Added' : r.state === 'error' ? 'Not added' : 'Waiting'}</span>
              </div>
              {r.state === 'uploading' ? <progress max={100} value={r.progress} className="mt-1 h-1.5 w-full accent-brand-700" aria-label={`${r.name} upload progress`} /> : null}
              {r.message ? <p className="mt-1 text-xs text-ink-soft">{r.message}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
