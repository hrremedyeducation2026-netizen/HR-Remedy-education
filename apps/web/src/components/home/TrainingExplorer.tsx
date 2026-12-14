'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { TrainingCategory } from '@hrri/shared';
import type { ProgrammeView } from '@/lib/data';
import { ProgrammeCard } from '../programme/ProgrammeCard';
import { buttonClass } from '../ui/Button';
import { IconArrowRight, IconSearch } from '../ui/icons';

type TabSlug = 'featured' | string;

export function TrainingExplorer({ categories, programmes }: { categories: TrainingCategory[]; programmes: ProgrammeView[] }) {
  const [activeCat, setActiveCat] = useState<TabSlug>('featured');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'all' | 'classroom' | 'online'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return programmes.filter((p) => {
      if (!q && activeCat === 'featured' && !p.featured) return false;
      if (activeCat !== 'featured' && p.categorySlug !== activeCat) return false;
      if (mode !== 'all' && !p.modes.includes(mode)) return false;
      if (q) {
        const hay = `${p.title} ${p.shortTitle ?? ''} ${p.summary} ${p.keywords.join(' ')} ${p.tools.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [programmes, activeCat, query, mode]);

  const shown = query.trim() || activeCat !== 'featured' ? filtered.slice(0, 9) : filtered.slice(0, 6);
  const hasFilters = activeCat !== 'featured' || query.trim() !== '' || mode !== 'all';

  const clearFilters = () => {
    setActiveCat('featured');
    setQuery('');
    setMode('all');
  };

  return (
    <div>
      {/* Search + Mode Filter row */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <IconSearch size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted" />
          <label htmlFor="home-prog-search" className="sr-only">
            Search practical training programmes
          </label>
          <input
            id="home-prog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search: payroll, SEO, pharmacovigilance, Python…"
            className="field pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by training mode">
          {(
            [
              ['all', 'All modes'],
              ['classroom', 'Classroom (Pune)'],
              ['online', 'Live online'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              aria-pressed={mode === val}
              onClick={() => setMode(val)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${mode === val ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-700 hover:text-brand-800'}`}
            >
              {label}
            </button>
          ))}
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="px-2 py-1 text-xs font-semibold text-accent underline underline-offset-4">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Category tabs */}
      <div role="tablist" aria-label="Training categories" className="mb-6 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          role="tab"
          aria-selected={activeCat === 'featured'}
          onClick={() => setActiveCat('featured')}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${activeCat === 'featured' ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-700 hover:text-brand-800'}`}
        >
          Featured
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            aria-selected={activeCat === c.slug}
            onClick={() => setActiveCat(c.slug)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${activeCat === c.slug ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-700 hover:text-brand-800'}`}
          >
            {c.shortName || c.name}
          </button>
        ))}
      </div>

      {/* Results grid or empty state */}
      {shown.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="font-serif text-2xl text-ink">No matching programmes found</p>
          <p className="mt-2 text-sm text-ink-soft">Try another keyword, switch category tabs, or ask a counsellor to guide you.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={clearFilters} className={buttonClass('secondary', 'sm')}>
              Clear filters
            </button>
            <Link href="/counselling" className={buttonClass('primary', 'sm')}>
              Talk to a Counsellor
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.code}>
              <ProgrammeCard p={p} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <Link href={activeCat !== 'featured' ? `/training/${activeCat}` : '/training'} className={buttonClass('primary')}>
            {activeCat !== 'featured' ? 'View category overview' : 'Explore all practical training'} <IconArrowRight size={16} />
          </Link>
          <Link href="/compare" className={buttonClass('secondary')}>
            Compare programmes
          </Link>
        </div>
        {filtered.length > shown.length && (
          <Link href={activeCat !== 'featured' ? `/training/${activeCat}` : '/training'} className="text-sm font-semibold text-brand-700 underline underline-offset-4">
            See more in this area <IconArrowRight size={14} className="inline" />
          </Link>
        )}
      </div>
    </div>
  );
}
