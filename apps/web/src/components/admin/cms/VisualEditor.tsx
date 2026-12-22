'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Lock, Monitor, Plus, Share2, Smartphone, Tablet } from 'lucide-react';
import { Badge, btn, inputCls, ist, Notice } from '@/components/admin/ui';
import { affectedPages, deleteUnpublished, publishVisual, rollbackVisual, saveVisualDraft, searchMedia, type MediaItem, type Revision } from '@/lib/admin/actions/cms';
import { diffLayouts, newBlockId, validateLayout } from '@/lib/cms/visual/resolve';
import { CUSTOM_BLOCKS, type CustomBlockType, type ResolvedBlock, type SectionSpec, type TemplateSpec } from '@/lib/cms/visual/spec';
import { sameValue as same } from '@/lib/same-value';
import { Field } from './fields';

export interface EditorProps {
  pageKey: string;
  template: TemplateSpec;
  initial: ResolvedBlock[];
  published: ResolvedBlock[];
  version: number | null;
  status: string | null;
  publishedVersion: number | null;
  revisions: Revision[];
  previewSrc: string | null;
  livePath: string | null;
  entryId: string | null;
  canEdit: boolean;
  canPublish: boolean;
  /** Shared sections on this page link to their own editor. */
  sharedKeys: Record<string, string>;
  /** Section to open first (links from the blueprint). */
  section?: string;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'invalid' | 'conflict' | 'error';
const DEVICES = { desktop: { w: 1280, label: 'Desktop', Icon: Monitor }, tablet: { w: 820, label: 'Tablet', Icon: Tablet }, mobile: { w: 390, label: 'Phone', Icon: Smartphone } } as const;
type Device = keyof typeof DEVICES;
const show = (v: unknown) => (typeof v === 'string' ? v || '(empty)' : Array.isArray(v) ? `${v.length} item${v.length === 1 ? '' : 's'}${v.length && typeof v[0] === 'string' ? `: ${(v as string[]).slice(0, 3).join(' / ')}` : ''}` : v && typeof v === 'object' ? Object.values(v as object).filter((x) => typeof x === 'string' && x).join(' · ') || '(empty)' : String(v));

/** Native modal dialog: focus is trapped and restored by the browser, Escape closes it. */
export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={`${title}-h`.replace(/\W+/g, '-')} className={`m-auto ${wide ? 'w-[min(96vw,56rem)]' : 'w-[min(96vw,36rem)]'} max-h-[88vh] rounded-lg border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-brand-950/40`}>
      {open ? (
        <div className="flex max-h-[88vh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 id={`${title}-h`.replace(/\W+/g, '-')} className="font-serif text-xl text-brand-950">
              {title}
            </h2>
            <button type="button" className={btn('ghost', 'sm')} onClick={onClose}>
              Close
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}

const TEMPLATE_LABELS: Record<string, string> = {
  't:shared-sections': 'Reusable sections',
  't:shared-technology': 'Technology library',
  't:shared-expertise': 'Expert trainers and training areas',
  't:shared-people': 'Leadership, milestones and recognition',
  't:shared-contact': 'Contact details',
  't:shared-training': 'Programme and category page wording',
  't:shared-branding': 'Logos & branding',
};

export function VisualEditor(p: EditorProps) {
  const t = p.template;
  const router = useRouter();
  const specs = useMemo(() => new Map(t.sections.map((s) => [s.id, s])), [t]);
  const [blocks, setBlocks] = useState<ResolvedBlock[]>(p.initial);
  const [saved, setSaved] = useState<ResolvedBlock[]>(p.initial);
  const [version, setVersion] = useState(p.version);
  const [status, setStatus] = useState(p.status);
  const [revisions, setRevisions] = useState(p.revisions);
  const [selected, setSelected] = useState<string>(p.initial.find((b) => b.id === p.section)?.id ?? p.initial.find((b) => specs.get(b.id)?.control !== 'code' && !specs.get(b.id)?.shared)?.id ?? p.initial[0]?.id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<SaveState>('idle');
  const [message, setMessage] = useState('');
  const [conflict, setConflict] = useState<{ version: number; blocks: ResolvedBlock[]; updatedAt: string | null } | null>(null);
  const [pane, setPane] = useState<'outline' | 'preview' | 'edit'>('edit');
  const [device, setDevice] = useState<Device>('desktop');
  const [frameKey, setFrameKey] = useState(0);
  const [frameState, setFrameState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [found, setFound] = useState<string[]>([]);
  const [dialog, setDialog] = useState<null | 'compare' | 'publish' | 'history' | 'add' | 'media'>(null);
  const [announce, setAnnounceRaw] = useState('');
  const setAnnounce = (m: string) => {
    setAnnounceRaw('');
    requestAnimationFrame(() => setAnnounceRaw(m));
  };
  const [backup, setBackup] = useState<{ blocks: ResolvedBlock[]; at: string } | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const dragId = useRef<string | null>(null);
  const pickRef = useRef<((m: { url: string; alt: string }) => void) | null>(null);

  const dirty = !same(blocks, saved);
  const canEdit = p.canEdit && status !== 'archived';
  const storeKey = `hrri-cms:${p.pageKey}`;

  // ── Unsaved work: browser warning + local recovery copy ─────────────────
  useEffect(() => {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(storeKey) : null;
    if (!raw) return;
    try {
      const b = JSON.parse(raw) as { blocks: ResolvedBlock[]; at: string; version: number | null };
      if (!same(b.blocks, p.initial)) setBackup(b); // eslint-disable-line react-hooks/set-state-in-effect -- one-time recovery prompt on mount
    } catch {
      window.localStorage.removeItem(storeKey);
    }
  }, [storeKey, p.initial]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    const tm = window.setTimeout(() => window.localStorage.setItem(storeKey, JSON.stringify({ blocks, at: new Date().toISOString(), version })), 600);
    return () => {
      window.removeEventListener('beforeunload', h);
      window.clearTimeout(tm);
    };
  }, [dirty, blocks, storeKey, version]);
  // Keep focused controls clear of the sticky header and the phone action bar.
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.style.scrollPaddingBlock;
    el.style.scrollPaddingBlock = '8rem 5rem';
    return () => {
      el.style.scrollPaddingBlock = prev;
    };
  }, []);
  // In-app links (sidebar, breadcrumbs) also ask before discarding edits.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.closest('[data-cms-editor-keep]')) return;
      if (!window.confirm('You have unsaved changes. Leave this page and lose them?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener('click', h, true);
    return () => document.removeEventListener('click', h, true);
  }, [dirty]);

  // ── Preview frame bridge ────────────────────────────────────────────────
  const selectors = useMemo(() => blocks.map((b) => ({ id: b.id, selector: b.type ? `[data-cms-block="${b.id}"]` : (specs.get(b.id)?.selector ?? '') })).filter((s) => s.selector), [blocks, specs]);
  const post = useCallback((msg: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ source: 'hrri-cms-editor', ...msg }, window.location.origin), []);
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { source?: string; type?: string; id?: unknown; found?: unknown };
      if (d?.source !== 'hrri-cms-preview') return;
      if (d.type === 'loaded') post({ type: 'init', sections: selectors });
      if (d.type === 'ready') {
        setFrameState('ready');
        setFound(Array.isArray(d.found) ? (d.found as string[]) : []);
      }
      if (d.type === 'select' && typeof d.id === 'string' && blocks.some((b) => b.id === d.id)) {
        setSelected(d.id);
        toEdit();
        setAnnounce(`Selected ${labelOf(d.id)}`);
      }
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  });
  useEffect(() => {
    if (frameState === 'ready' && selected) post({ type: 'highlight', id: selected });
  }, [selected, frameState, post]);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, (el.clientWidth - 16) / DEVICES[device].w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [device]);
  const reloadPreview = () => {
    setFrameState('loading');
    setFrameKey((k) => k + 1);
  };

  // ── Helpers ─────────────────────────────────────────────────────────────
  function labelOf(id: string) {
    const b = blocks.find((x) => x.id === id);
    return b?.type ? `${CUSTOM_BLOCKS[b.type].label} (${b.id})` : (specs.get(id)?.label ?? id);
  }
  const update = (id: string, f: (b: ResolvedBlock) => ResolvedBlock) => {
    setBlocks((bs) => bs.map((b) => (b.id === id ? f(b) : b)));
    if (state === 'saved') setState('idle');
  };
  const move = (id: string, dir: -1 | 1) => {
    const i = blocks.findIndex((b) => b.id === id);
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    setBlocks(next);
    setAnnounce(`${labelOf(id)} moved to position ${j + 1} of ${blocks.length}`);
  };
  const movable = (b: ResolvedBlock) => (t.reorderable || !!b.type) && !specs.get(b.id)?.heading && !specs.get(b.id)?.shared;
  const drop = (target: string) => {
    const from = dragId.current;
    dragId.current = null;
    if (!from || from === target) return;
    const src = blocks.find((b) => b.id === from)!;
    const tgt = blocks.find((b) => b.id === target)!;
    if (!movable(src) || specs.get(tgt.id)?.heading || specs.get(tgt.id)?.shared) return;
    const rest = blocks.filter((b) => b.id !== from);
    rest.splice(rest.findIndex((b) => b.id === target), 0, src);
    setBlocks(rest);
    setAnnounce(`${labelOf(from)} moved before ${labelOf(target)}`);
  };

  // On small screens only one pane shows: move focus to the inspector so it is not lost on a hidden control.
  const toEdit = () => {
    setPane('edit');
    if (window.matchMedia('(max-width: 1023px)').matches) window.setTimeout(() => document.getElementById('cms-inspector-h')?.focus(), 30); // after a closing dialog restores focus
  };
  // ── Save, publish, restore ───────────────────────────────────────────────
  const focusFirstError = () => {
    setPane('edit');
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>('#cms-pane-edit [aria-invalid="true"]');
      for (let d = el?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; // folded list items
      el?.focus();
    }, 50);
  };
  async function save(base: ResolvedBlock[] = blocks, ver = version) {
    const check = validateLayout(t, base.filter((b) => !specs.get(b.id)?.shared));
    if (!check.ok) {
      setErrors(check.errors);
      setState('invalid');
      setMessage('Some fields need attention. Your changes are kept; fix the highlighted fields and save again.');
      const first = Object.keys(check.errors)[0]?.split('.')[0];
      if (first && base.some((b) => b.id === first)) setSelected(first);
      focusFirstError();
      return false;
    }
    setErrors({});
    setState('saving');
    setMessage('Saving draft…');
    try {
      const r = await saveVisualDraft({ pageKey: p.pageKey, version: ver, blocks: base.filter((b) => !specs.get(b.id)?.shared) });
      if (r.conflict) {
        setConflict(r.conflict);
        setState('conflict');
        setMessage(r.message);
        return false;
      }
      if (!r.ok) {
        setErrors(r.errors ?? {});
        if (r.errors) focusFirstError();
        setState(r.errors ? 'invalid' : 'error');
        setMessage(r.message);
        return false;
      }
      setVersion(r.version ?? null);
      setStatus(r.status ?? status);
      setSaved(base);
      setState('saved');
      setMessage(r.message);
      window.localStorage.removeItem(storeKey);
      if (r.entryId && !p.entryId) window.history.replaceState(null, '', window.location.href); // same key keeps working
      reloadPreview();
      return true;
    } catch {
      setState('error');
      setMessage('The connection failed. Your changes are still here and in this browser’s recovery copy. Try again.');
      return false;
    }
  }
  async function publish(note: string) {
    if (dirty && !(await save())) return;
    setState('saving');
    setMessage('Publishing…');
    try {
      const r = await publishVisual({ pageKey: p.pageKey, version: version ?? 0, note });
      setMessage(r.ok ? [r.message, ...(r.warnings ?? [])].join(' ') : r.message);
      setState(r.ok ? 'saved' : 'error');
      if (r.ok) {
        setStatus('published');
        if (r.revisions) setRevisions(r.revisions);
        setDialog(null);
        reloadPreview();
      }
    } catch {
      setState('error');
      setMessage('The connection failed before publishing finished. Reload to check whether the page was published.');
    }
  }
  async function restore(rev: Revision) {
    if (!window.confirm(`Restore version ${rev.version} and publish it now? Your current draft is replaced; every version stays in history.`)) return;
    const r = await rollbackVisual({ pageKey: p.pageKey, revisionId: rev.id });
    setMessage(r.message);
    setState(r.ok ? 'saved' : 'error');
    if (r.ok) window.location.reload();
  }

  const sel = blocks.find((b) => b.id === selected);
  const selSpec: SectionSpec | undefined = sel && !sel.type ? specs.get(sel.id) : undefined;
  const changes = useMemo(() => diffLayouts(t, p.published, blocks.filter((b) => !specs.get(b.id)?.shared)), [t, p.published, blocks, specs]);

  // ── Panes ────────────────────────────────────────────────────────────────
  const outline = (
    <nav aria-labelledby="cms-outline-h" className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <h2 id="cms-outline-h" className="font-sans text-sm font-semibold text-brand-950">
          Page sections
        </h2>
        {t.addable.length && canEdit ? (
          <button type="button" className={btn('secondary', 'sm')} onClick={() => setDialog('add')}>
            <Plus size={14} aria-hidden /> Add
          </button>
        ) : null}
      </div>
      <p className="px-3 pt-2 text-xs text-ink-muted">{t.reorderable ? 'Drag a handle, use the arrows, or press Alt+Up / Alt+Down on a section, to change the order.' : 'This page’s built-in order is fixed. Added sections appear after the page content.'}</p>
      <ol className="flex-1 space-y-1 overflow-y-auto p-2" aria-label="Sections in rendering order">
        {blocks.map((b, i) => {
          const s = specs.get(b.id);
          const isSel = b.id === selected;
          return (
            <li
              key={b.id}
              onDragOver={(e) => dragId.current && e.preventDefault()}
              onDrop={() => drop(b.id)}
              className={`group rounded-md border ${isSel ? 'border-gold-700 bg-[#fbf6ea]' : 'border-transparent hover:border-line'} ${b.archived ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-1 px-1 py-1">
                {movable(b) && canEdit ? (
                  <span draggable onDragStart={() => (dragId.current = b.id)} className="cursor-grab text-ink-muted" title="Drag to reorder" aria-hidden="true">
                    <GripVertical size={16} />
                  </span>
                ) : (
                  <span className="w-4 text-ink-muted" aria-hidden="true">
                    {s?.heading || s?.shared ? <Lock size={12} /> : null}
                  </span>
                )}
                <button
                  type="button"
                  aria-current={isSel ? 'true' : undefined}
                  aria-keyshortcuts={movable(b) && canEdit ? 'Alt+ArrowUp Alt+ArrowDown' : undefined}
                  onClick={() => {
                    setSelected(b.id);
                    toEdit();
                  }}
                  onKeyDown={(e) => {
                    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && movable(b) && canEdit) {
                      e.preventDefault();
                      move(b.id, e.key === 'ArrowUp' ? -1 : 1);
                    }
                  }}
                  className="min-w-0 flex-1 rounded px-1 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-gold-700"
                >
                  <span className="block truncate font-semibold text-brand-950">
                    {i + 1}. {labelOf(b.id)}
                  </span>
                  <span className="flex flex-wrap gap-1 text-[0.7rem] text-ink-muted">
                    <span>{b.type ? 'Added section' : s?.kind}</span>
                    {s?.shared ? <span>· shared</span> : null}
                    {s?.control === 'code' ? <span>· code-controlled</span> : s?.control === 'partial' ? <span>· copy editable</span> : null}
                    {!b.visible ? <span className="font-semibold text-[#9a3412]">· hidden</span> : null}
                    {b.archived ? <span>· archived</span> : null}
                    {frameState === 'ready' && !found.includes(b.id) && b.visible && !b.archived && s?.kind !== 'Slot' ? <span>· not on screen</span> : null}
                  </span>
                </button>
                {movable(b) && canEdit ? (
                  <span className="flex">
                    <button type="button" className="inline-flex size-8 items-center justify-center rounded hover:bg-brand-50 aria-disabled:opacity-30" aria-disabled={i === 0 || specs.get(blocks[i - 1]?.id)?.heading} aria-label={`Move ${labelOf(b.id)} up`} onClick={(e) => e.currentTarget.getAttribute('aria-disabled') !== 'true' && move(b.id, -1)}>
                      <ArrowUp size={14} aria-hidden />
                    </button>
                    <button type="button" className="inline-flex size-8 items-center justify-center rounded hover:bg-brand-50 aria-disabled:opacity-30" aria-disabled={i === blocks.length - 1 || !!specs.get(blocks[i + 1]?.id)?.shared} aria-label={`Move ${labelOf(b.id)} down`} onClick={(e) => e.currentTarget.getAttribute('aria-disabled') !== 'true' && move(b.id, 1)}>
                      <ArrowDown size={14} aria-hidden />
                    </button>
                  </span>
                ) : null}
                {(s?.optional || b.type) && canEdit && !b.archived ? (
                  <button type="button" className="inline-flex size-8 items-center justify-center rounded hover:bg-brand-50" aria-pressed={!b.visible} aria-label={`Hide ${labelOf(b.id)}`} onClick={() => {
                    update(b.id, (x) => ({ ...x, visible: !x.visible }));
                    setAnnounce(`${labelOf(b.id)} ${b.visible ? 'hidden' : 'shown'}. Save and publish to apply.`);
                  }}>
                    {b.visible ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  const DeviceButtons = (
    <div role="group" aria-label="Preview size" className="flex gap-1">
      {(Object.keys(DEVICES) as Device[]).map((d) => {
        const { Icon, label, w } = DEVICES[d];
        return (
          <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className="inline-flex min-h-9 items-center gap-1 rounded px-2 text-sm aria-pressed:bg-brand-700 aria-pressed:text-white hover:bg-brand-50 aria-pressed:hover:bg-brand-800">
            <Icon size={15} aria-hidden /> {label} <span className="sr-only">{w} pixels wide</span>
          </button>
        );
      })}
    </div>
  );

  const preview = (
    <section aria-labelledby="cms-preview-h" className="flex h-full min-h-[60vh] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
        <h2 id="cms-preview-h" className="font-sans text-sm font-semibold text-brand-950">
          Preview <span className="font-normal text-ink-muted">— {dirty ? 'shows the last saved draft; save to update it' : version ? 'saved draft' : 'current page (code defaults)'}</span>
        </h2>
        {DeviceButtons}
      </div>
      <div ref={stage} className="relative flex-1 overflow-auto bg-[#e9ece8] p-2">
        {p.previewSrc ? (
          <>
            {frameState === 'loading' ? <p className="absolute left-3 top-3 z-10 rounded bg-white px-2 py-1 text-xs shadow">Loading preview…</p> : null}
            {frameState === 'failed' ? (
              <Notice kind="error" title="The preview did not load.">
                <button type="button" className="underline" onClick={reloadPreview}>
                  Try again
                </button>{' '}
                or{' '}
                <a className="underline" href={p.previewSrc} target="_blank" rel="noreferrer">
                  open it in a new tab
                </a>
                .
              </Notice>
            ) : null}
            <div style={{ width: DEVICES[device].w * scale, height: 900 * scale + 2 }} className="mx-auto">
              <iframe
                key={frameKey}
                ref={frame}
                src={p.previewSrc}
                title={`Preview of ${t.label} (${DEVICES[device].label})`}
                onLoad={() => window.setTimeout(() => setFrameState((s) => (s === 'loading' ? 'failed' : s)), 8000)}
                style={{ width: DEVICES[device].w, height: 900, transform: `scale(${scale})`, transformOrigin: '0 0' }}
                className="rounded border border-line bg-white"
              />
            </div>
          </>
        ) : (
          <Notice kind="info">This template has no single page to preview. Open a record from the blueprint to preview it.</Notice>
        )}
      </div>
      <p className="border-t border-line px-3 py-1 text-xs text-ink-muted">
        Links and forms do nothing inside the preview. Click a section to edit it.{' '}
        {p.previewSrc ? (
          <a className="underline" href={p.previewSrc} target="_blank" rel="noreferrer" data-cms-editor-keep>
            Open preview in a new tab<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </p>
    </section>
  );

  const inspector = (
    <section aria-labelledby="cms-inspector-h" className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-2">
        <h2 id="cms-inspector-h" tabIndex={-1} className="font-sans focus:outline-none text-sm font-semibold text-brand-950">
          {sel ? labelOf(sel.id) : 'Select a section'}
        </h2>
        {selSpec ? <p className="text-xs text-ink-muted">{selSpec.kind} · {selSpec.component}</p> : null}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {!sel ? <p className="text-sm text-ink-muted">Choose a section in the list or click it in the preview.</p> : null}
        {selSpec?.shared ? (
          <Notice kind="info" title="Shared area">
            <p>This area appears on every page. Edit it once and every page changes when you publish it.</p>
            {p.sharedKeys[selSpec.shared] ? (
              <Link className="mt-2 inline-block underline" href={`/admin/cms/edit?page=${encodeURIComponent(p.sharedKeys[selSpec.shared])}`}>
                Edit the {selSpec.label.toLowerCase()}
              </Link>
            ) : null}
          </Notice>
        ) : null}
        {selSpec?.codeNote ? (
          <Notice kind={selSpec.control === 'code' ? 'warning' : 'info'} title={selSpec.control === 'code' ? 'Managed by developers' : selSpec.control === 'partial' ? 'Partly code-controlled' : 'Good to know'}>
            <p>{selSpec.codeNote}</p>
            {selSpec.control !== 'editable' ? <p className="mt-1 text-xs">Developer reference: {selSpec.component}. Changes there go through a reviewed Git pull request.</p> : null}
          </Notice>
        ) : null}
        {selSpec?.editIn ? (
          <Notice kind="info" title="Content used on several pages">
            <p>A change there updates every page that shows it.</p>
            <Link className="mt-2 inline-block underline" href={`/admin/cms/edit?page=${encodeURIComponent(selSpec.editIn)}`}>
              Edit it in {TEMPLATE_LABELS[selSpec.editIn] ?? 'its own editor'}
            </Link>
          </Notice>
        ) : null}
        {sel && !sel.visible ? <Notice kind="warning">This section is hidden. Visitors will not see it after you publish.</Notice> : null}
        {sel && (sel.type ? CUSTOM_BLOCKS[sel.type].fields : (selSpec?.fields ?? [])).map((f) => (
          <Field
            key={`${sel.id}.${f.id}`}
            spec={f}
            value={sel.fields[f.id]}
            path={`${sel.id}.${f.id}`}
            errors={errors}
            onErrors={setErrors}
            disabled={!canEdit}
            onPickImage={(apply) => {
              pickRef.current = apply;
              setDialog('media');
            }}
            onChange={(v) => update(sel.id, (b) => ({ ...b, fields: { ...b.fields, [f.id]: v } }))}
          />
        ))}
        {sel?.type && canEdit ? (
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <button type="button" className={btn('secondary', 'sm')} onClick={() => {
              const id = newBlockId(sel.type!, blocks.map((b) => b.id));
              const i = blocks.findIndex((b) => b.id === sel.id);
              setBlocks([...blocks.slice(0, i + 1), { ...JSON.parse(JSON.stringify(sel)), id }, ...blocks.slice(i + 1)]);
              setSelected(id);
              setAnnounce('Section duplicated');
            }}>
              Duplicate section
            </button>
            {sel.archived ? (
              <button type="button" className={btn('secondary', 'sm')} onClick={() => update(sel.id, (b) => ({ ...b, archived: false }))}>
                Restore section
              </button>
            ) : (
              <button type="button" className={btn('danger', 'sm')} onClick={() => window.confirm('Archive this section? It stops showing after you publish and can be restored from this list.') && update(sel.id, (b) => ({ ...b, archived: true }))}>
                Archive section
              </button>
            )}
          </div>
        ) : null}
        {t.note ? <p className="border-t border-line pt-3 text-xs text-ink-muted">{t.note}</p> : null}
      </div>
    </section>
  );

  const statusLine = { idle: dirty ? 'Unsaved changes' : version ? 'All changes saved' : 'Not saved yet: showing the code defaults', saving: message, saved: message, invalid: message, conflict: message, error: message }[state];

  return (
    <div className="-mx-4 -my-6 flex min-h-[calc(100dvh-2rem)] flex-col sm:-mx-6 lg:-mx-10 lg:-my-8" data-cms-editor>
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white/95 px-4 py-2 backdrop-blur">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
            <Link href="/admin/cms" className="underline-offset-2 hover:underline">
              Content Management System
            </Link>{' '}
            / {t.label}
          </nav>
          <h1 className="flex flex-wrap items-center gap-2 font-serif text-xl text-brand-950">
            {t.label}
            <Badge value={status ?? 'draft'} label={status ?? 'code defaults'} />
            {status === 'published' && version !== p.publishedVersion ? <Badge value="changes" label="unpublished changes" /> : null}
            {t.binding === 'shared' ? <Badge value="warning" label="shared: every page" /> : null}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Page actions">
          <button type="button" className={btn('primary', 'sm')} disabled={!canEdit || state === 'saving' || (!dirty && version !== null)} onClick={() => save()}>
            Save draft
          </button>
          <button type="button" className={btn('secondary', 'sm')} onClick={() => {
            reloadPreview();
            setPane('preview');
          }}>
            Preview
          </button>
          <button type="button" className={btn('secondary', 'sm')} onClick={() => setDialog('compare')}>
            Compare
          </button>
          <button type="button" className={btn('gold', 'sm')} disabled={!p.canPublish || !version || status === 'archived' || state === 'saving'} title={!p.canPublish ? 'Only owners and content managers can publish.' : undefined} onClick={() => setDialog('publish')}>
            Publish
          </button>
          <button type="button" className={btn('secondary', 'sm')} onClick={() => setDialog('history')}>
            History
          </button>
          {p.entryId ? (
            <Link className={btn('ghost', 'sm')} href={`/admin/entries/${p.entryId}`}>
              All fields
            </Link>
          ) : null}
        </div>
        <p role="status" aria-live="polite" className={`basis-full text-xs ${state === 'invalid' || state === 'error' || state === 'conflict' ? 'font-semibold text-[#9a3412]' : 'text-ink-muted'}`}>
          {statusLine}
          {!p.canEdit ? ' You can view this page but not change it.' : ''}
          {!p.canPublish ? ' Only owners and content managers can publish.' : ''}
        </p>
      </header>

      {backup ? (
        <div className="px-4 pt-3">
          <Notice kind="warning" title="Unsaved edits were found in this browser">
            <p>From {ist(backup.at)}. They were never saved to the website.</p>
            <div className="mt-2 flex gap-2">
              <button type="button" className={btn('secondary', 'sm')} onClick={() => {
                setBlocks(backup.blocks);
                setBackup(null);
              }}>
                Restore them
              </button>
              <button type="button" className={btn('ghost', 'sm')} onClick={() => {
                window.localStorage.removeItem(storeKey);
                setBackup(null);
              }}>
                Discard
              </button>
            </div>
          </Notice>
        </div>
      ) : null}
      {conflict ? (
        <div className="px-4 pt-3">
          <Notice kind="error" title="Someone else saved this page while you were editing">
            <p>Their version was saved {ist(conflict.updatedAt)}. Your edits are still here. {diffLayouts(t, conflict.blocks, blocks.filter((b) => !specs.get(b.id)?.shared)).length} fields differ.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={btn('secondary', 'sm')} onClick={async () => {
                const v = conflict.version;
                setConflict(null);
                await save(blocks, v);
              }}>
                Keep my version (save over theirs)
              </button>
              <button type="button" className={btn('secondary', 'sm')} onClick={() => {
                window.localStorage.setItem(storeKey, JSON.stringify({ blocks, at: new Date().toISOString(), version }));
                setBlocks(conflict.blocks);
                setSaved(conflict.blocks);
                setVersion(conflict.version);
                setConflict(null);
                setState('idle');
                reloadPreview();
              }}>
                Load their version (mine is kept for recovery)
              </button>
            </div>
          </Notice>
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {/* Small screens: one pane at a time. */}
      <div role="group" aria-label="Editor view" className="flex border-b border-line bg-white lg:hidden">
        {(['outline', 'preview', 'edit'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={pane === k} onClick={() => setPane(k)} className="min-h-11 flex-1 text-sm font-semibold aria-pressed:border-b-2 aria-pressed:border-gold-700 aria-pressed:text-brand-950">
            {k === 'outline' ? 'Outline' : k === 'preview' ? 'Preview' : 'Edit'}
          </button>
        ))}
      </div>
      <div className="grid flex-1 lg:grid-cols-[17rem_minmax(0,1fr)_22rem]">
        <div id="cms-pane-outline" className={`${pane === 'outline' ? 'block' : 'hidden'} border-r border-line bg-white pb-20 lg:block lg:pb-0 lg:max-h-[calc(100dvh-7rem)] lg:sticky lg:top-24`}>
          {outline}
        </div>
        <div id="cms-pane-preview" className={`${pane === 'preview' ? 'block' : 'hidden'} pb-20 lg:block lg:pb-0`}>
          {preview}
        </div>
        <div id="cms-pane-edit" className={`${pane === 'edit' ? 'block' : 'hidden'} border-l border-line bg-white pb-20 lg:block lg:max-h-[calc(100dvh-7rem)] lg:sticky lg:top-24 lg:pb-0`}>
          {inspector}
        </div>
      </div>

      {/* Phone action bar: always reachable. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white p-2 lg:hidden">
        <button type="button" className={`${btn('primary', 'sm')} flex-1`} disabled={!canEdit || state === 'saving' || (!dirty && version !== null)} onClick={() => save()}>
          Save draft
        </button>
        <button type="button" className={`${btn('gold', 'sm')} flex-1`} disabled={!p.canPublish || !version} onClick={() => setDialog('publish')}>
          Publish
        </button>
      </div>

      <Dialog open={dialog === 'compare'} onClose={() => setDialog(null)} title="Compare with the live page" wide>
        <ChangeList changes={changes} empty={status === 'published' ? 'No differences: the draft matches the live page.' : 'Not published yet. Everything below will be new when you publish.'} />
        {dirty ? <p className="mt-3 text-xs text-ink-muted">Includes unsaved changes.</p> : null}
      </Dialog>

      <PublishDialog open={dialog === 'publish'} onClose={() => setDialog(null)} onPublish={publish} changes={changes} shared={t.binding === 'shared'} dirty={dirty} busy={state === 'saving'} />

      <Dialog open={dialog === 'history'} onClose={() => setDialog(null)} title="Published versions">
        {revisions.length ? (
          <ol className="space-y-3 text-sm">
            {revisions.map((r) => (
              <li key={r.id} className="border-b border-line pb-2 last:border-0">
                <p className="font-semibold">
                  Version {r.version}: {r.note || (r.action === 'rollback' ? 'Restored an earlier version' : r.action === 'import' ? 'Imported' : 'Published')}
                </p>
                <p className="text-xs text-ink-muted">{ist(r.created_at)}</p>
                {p.canPublish && r.version !== p.publishedVersion ? (
                  <button type="button" className={btn('ghost', 'sm')} onClick={() => restore(r)}>
                    Restore version {r.version}
                  </button>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-ink-muted">Not published yet. Each publish is kept here with its note and can be restored.</p>
        )}
        {p.canPublish && p.entryId && !revisions.length ? (
          <div className="mt-4 border-t border-line pt-3 text-sm">
            <p className="font-semibold">Remove this unpublished draft</p>
            <p className="text-ink-soft">{t.binding === 'entity' ? 'It has never been live. Anything that links to it is checked first.' : 'The page goes back to its code defaults. Nothing on the website changes.'}</p>
            <button type="button" className={`${btn('danger', 'sm')} mt-2`} onClick={async () => {
              const check = await deleteUnpublished({ pageKey: p.pageKey, confirm: false });
              if (check.dependants?.length) {
                setMessage(`${check.message} ${check.dependants.map((d) => `${d.slug} (${d.reason.toLowerCase()})`).join(', ')}`);
                setState('error');
                return;
              }
              if (!window.confirm('Remove this draft permanently? This cannot be undone.')) return;
              const r = await deleteUnpublished({ pageKey: p.pageKey, confirm: true });
              setMessage(r.message);
              setState(r.ok ? 'saved' : 'error');
              if (r.ok) {
                window.localStorage.removeItem(storeKey);
                router.push('/admin/cms');
              }
            }}>
              Check and remove draft
            </button>
          </div>
        ) : null}
      </Dialog>

      <Dialog open={dialog === 'add'} onClose={() => setDialog(null)} title="Add a section">
        <ul className="space-y-2">
          {t.addable.map((type: CustomBlockType) => (
            <li key={type}>
              <button type="button" className="w-full rounded-md border border-line p-3 text-left hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-gold-700" onClick={() => {
                const id = newBlockId(type, blocks.map((b) => b.id));
                const fields = Object.fromEntries(CUSTOM_BLOCKS[type].fields.map((f) => [f.id, JSON.parse(JSON.stringify(f.default))]));
                const i = Math.max(blocks.findIndex((b) => b.id === selected), 0);
                const at = specs.get(blocks[i + 1]?.id)?.shared ? i + 1 : Math.min(i + 1, blocks.length);
                const next = [...blocks];
                next.splice(specs.get(next[at - 1]?.id)?.shared && at === blocks.length ? at - 1 : at, 0, { id, type, visible: true, fields });
                setBlocks(next);
                setSelected(id);
                setDialog(null);
                toEdit();
                setAnnounce(`${CUSTOM_BLOCKS[type].label} added after ${labelOf(blocks[i]?.id)}`);
              }}>
                <span className="block font-semibold text-brand-950">{CUSTOM_BLOCKS[type].label}</span>
                <span className="text-sm text-ink-soft">{CUSTOM_BLOCKS[type].description}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>

      <MediaDialog open={dialog === 'media'} onClose={() => setDialog(null)} onPick={(m) => {
        pickRef.current?.({ url: m.url, alt: m.alt });
        setDialog(null);
      }} />
    </div>
  );
}

function ChangeList({ changes, empty }: { changes: ReturnType<typeof diffLayouts>; empty: string }) {
  if (!changes.length) return <p className="text-sm text-ink-muted">{empty}</p>;
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Changes between the live page and this draft</caption>
      <thead className="bg-brand-50 text-xs">
        <tr>
          <th scope="col" className="px-2 py-1">Section</th>
          <th scope="col" className="px-2 py-1">Field</th>
          <th scope="col" className="px-2 py-1">Live</th>
          <th scope="col" className="px-2 py-1">Draft</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {changes.map((c, i) => (
          <tr key={i}>
            <td className="px-2 py-1 align-top">{c.section}</td>
            <td className="px-2 py-1 align-top">{c.field}</td>
            <td className="px-2 py-1 align-top text-ink-soft">
              <del>{show(c.before)}</del>
            </td>
            <td className="px-2 py-1 align-top">
              <ins className="no-underline">{show(c.after)}</ins>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PublishDialog({ open, onClose, onPublish, changes, shared, dirty, busy }: { open: boolean; onClose: () => void; onPublish: (note: string) => void; changes: ReturnType<typeof diffLayouts>; shared: boolean; dirty: boolean; busy: boolean }) {
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [q, setQ] = useState('');
  const [pages, setPages] = useState<{ total: number; items: string[] } | null>(null);
  useEffect(() => {
    if (!open || !shared) return;
    const tm = window.setTimeout(() => affectedPages({ q }).then((r) => ('error' in r ? null : setPages(r))), 200);
    return () => window.clearTimeout(tm);
  }, [open, shared, q]);
  const highImpact = shared || changes.some((c) => c.field === 'Section order' || c.field === 'Visibility' || c.field === 'Section');
  return (
    <Dialog open={open} onClose={onClose} title="Publish this page" wide>
      <div className="space-y-4">
        <p className="text-sm">{changes.length ? `${changes.length} change${changes.length === 1 ? '' : 's'} will go live.` : 'No field changes compared with the live page.'} {dirty ? 'Your unsaved changes are saved first.' : ''}</p>
        <ChangeList changes={changes.slice(0, 40)} empty="Nothing differs from the live page." />
        {shared ? (
          <div className="rounded-md border border-gold-700/40 bg-[#fff8e6] p-3 text-sm">
            <p className="font-semibold">Shared area: this changes {pages ? `${pages.total} known pages` : 'every page'} at once.</p>
            <label htmlFor="cms-aff-q" className="mt-2 block text-xs font-semibold">
              Search affected pages
            </label>
            <input id="cms-aff-q" className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} />
            <ul className="mt-2 max-h-40 overflow-y-auto font-mono text-xs">
              {pages?.items.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        ) : null}
        <div>
          <label htmlFor="cms-note" className="mb-1 block text-sm font-semibold">
            Version name (shown in History)
          </label>
          <input id="cms-note" className={inputCls} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Updated hero copy for January batch" />
        </div>
        {highImpact ? (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-1" />
            <span>I have checked the preview. {shared ? 'I understand this changes every page.' : 'This changes the page structure (order or visibility).'}</span>
          </label>
        ) : null}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn('secondary')} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={btn('gold')} disabled={busy || (highImpact && !confirm)} onClick={() => onPublish(note)}>
            Publish now
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export function MediaDialog({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [res, setRes] = useState<{ items: MediaItem[]; total: number } | { error: string } | null>(null);
  useEffect(() => {
    if (!open) return;
    const tm = window.setTimeout(() => searchMedia({ q, page }).then(setRes).catch(() => setRes({ error: 'The media library could not be reached. Check the connection and try again.' })), 200);
    return () => window.clearTimeout(tm);
  }, [open, q, page]);
  return (
    <Dialog open={open} onClose={onClose} title="Choose an image" wide>
      <div className="space-y-3">
        <div>
          <label htmlFor="cms-media-q" className="mb-1 block text-sm font-semibold">
            Search approved images
          </label>
          <input id="cms-media-q" className={inputCls} value={q} onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }} />
        </div>
        {!res ? <p role="status" className="text-sm">Loading…</p> : 'error' in res ? <Notice kind="error">{res.error}</Notice> : res.items.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No approved images match. Upload and approve images in the{' '}
            <Link className="underline" href="/admin/media" target="_blank">
              media library<span className="sr-only"> (opens in a new tab)</span>
            </Link>
            .
          </p>
        ) : (
          <>
            <p role="status" className="text-xs text-ink-muted">
              {res.total} image{res.total === 1 ? '' : 's'}, page {page} of {Math.max(1, Math.ceil(res.total / 24))}
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {res.items.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick(m)} className="w-full rounded-md border border-line p-1 text-left hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-gold-700">
                    <img src={m.url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded object-cover" />
                    <span className="mt-1 block truncate text-xs">{m.title || m.alt || 'Untitled image'}</span>
                    {!m.alt ? <span className="block text-[0.7rem] text-[#9a3412]">No description yet</span> : null}
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between text-sm">
              <button type="button" className={btn('secondary', 'sm')} disabled={page === 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span>
                Page {page} of {Math.max(1, Math.ceil(res.total / 24))}
              </span>
              <button type="button" className={btn('secondary', 'sm')} disabled={page * 24 >= res.total} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}

export type { Share2 };
