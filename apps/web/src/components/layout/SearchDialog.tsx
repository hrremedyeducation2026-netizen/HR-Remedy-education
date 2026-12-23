'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { IS_DEMO_MODE } from '@/config/app';
import { track } from '@/lib/analytics';
import { IconClose, IconSearch } from '../ui/icons';

export interface SearchIndex {
  programmes: { slug: string; categorySlug: string; title: string; summary?: string; keywords?: string }[];
  articles: { slug: string; title: string }[];
  pages: { path: string; title: string }[];
}

interface Results {
  programmes: { slug: string; categorySlug: string; title: string; summary?: string }[];
  articles: { slug: string; title: string }[];
  pages: { path: string; seo?: { h1?: string } }[];
}

/** Modal search using the native <dialog> element (built-in focus trap, Escape, and top layer). */
export function SearchDialog({ open, onClose, searchIndex }: { open: boolean; onClose: () => void; searchIndex: SearchIndex }) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [remoteResults, setRemoteResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const statusId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  const localResults = useMemo<Results | null>(() => {
    const ql = q.trim().toLowerCase();
    if (ql.length < 2) return null;
    return {
      programmes: searchIndex.programmes
        .filter((p) => `${p.title} ${p.summary ?? ''} ${p.keywords ?? ''}`.toLowerCase().includes(ql))
        .slice(0, 8),
      articles: searchIndex.articles.filter((a) => a.title.toLowerCase().includes(ql)).slice(0, 4),
      pages: searchIndex.pages
        .filter((p) => p.title.toLowerCase().includes(ql))
        .slice(0, 4)
        .map((p) => ({ path: p.path, seo: { h1: p.title } })),
    };
  }, [q, searchIndex]);

  useEffect(() => {
    if (IS_DEMO_MODE || q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/public/search?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal });
        if (res.ok) setRemoteResults(await res.json());
      } catch {
        /* fall back to local results */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const results = q.trim().length < 2 ? null : IS_DEMO_MODE ? localResults : (remoteResults ?? localResults);
  const count = results ? results.programmes.length + results.articles.length + results.pages.length : 0;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Search"
      className="m-auto mt-[10vh] w-[min(40rem,calc(100%-2rem))] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-brand-950/50"
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim().length < 2) return;
          track('search', { search_term: q.trim() });
          onClose();
          router.push(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
        className="flex items-center gap-3 border-b border-line px-4"
      >
        <IconSearch className="text-ink-muted" />
        <label htmlFor="site-search" className="sr-only">
          Search programmes, guides and pages
        </label>
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search: payroll, SEO, pharmacovigilance…"
          autoComplete="off"
          aria-describedby={statusId}
          className="h-14 flex-1 bg-transparent text-base outline-none"
        />
        <button type="button" onClick={onClose} className="inline-flex size-9 items-center justify-center rounded-full hover:bg-tint" aria-label="Close search">
          <IconClose size={18} />
        </button>
      </form>
      <p id={statusId} role="status" className="sr-only">
        {loading ? 'Searching' : results ? `${count} results` : ''}
      </p>
      <div className="max-h-[60vh] overflow-y-auto p-2">
        {!results && <p className="px-3 py-6 text-sm text-ink-muted">Type at least two letters. Press Enter to see all results.</p>}
        {results && count === 0 && (
          <p className="px-3 py-6 text-sm text-ink-muted">
            No matches. Try a broader word, or{' '}
            <Link href="/counselling" onClick={onClose} className="font-semibold text-brand-700 underline">
              ask a counsellor
            </Link>
            .
          </p>
        )}
        {results && results.programmes.length > 0 && (
          <div className="py-2">
            <p className="eyebrow px-3 pb-1">Practical training</p>
            <ul>
              {results.programmes.map((p) => (
                <li key={`${p.categorySlug}/${p.slug}`}>
                  <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)} onClick={onClose} className="block rounded-lg px-3 py-2.5 hover:bg-tint focus:bg-tint">
                    <span className="font-medium text-ink">{p.title}</span>
                    {p.summary && <span className="mt-0.5 line-clamp-1 block text-sm text-ink-muted">{p.summary}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {results && results.articles.length > 0 && (
          <div className="py-2">
            <p className="eyebrow px-3 pb-1">Guides</p>
            <ul>
              {results.articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} onClick={onClose} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-tint">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {results && results.pages.length > 0 && (
          <div className="py-2">
            <p className="eyebrow px-3 pb-1">Pages &amp; tools</p>
            <ul>
              {results.pages.map((p) => (
                <li key={p.path}>
                  <Link href={p.path} onClick={onClose} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-tint">
                    {p.seo?.h1 ?? p.path}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </dialog>
  );
}
