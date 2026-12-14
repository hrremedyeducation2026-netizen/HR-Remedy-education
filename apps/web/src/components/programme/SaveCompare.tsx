'use client';

import Link from 'next/link';
import { useState } from 'react';
import { track } from '@/lib/analytics';
import { useList } from '@/lib/saved';
import { IconBookmark, IconScale } from '../ui/icons';

/** Save and Compare toggles. Uses aria-pressed and announces the result in a live region. */
export function SaveCompare({ programmeKey, title, size = 'sm' }: { programmeKey: string; title: string; size?: 'sm' | 'md' }) {
  const saved = useList('saved');
  const compare = useList('compare');
  const [msg, setMsg] = useState('');
  const isSaved = saved.has(programmeKey);
  const inCompare = compare.has(programmeKey);
  const btn = size === 'sm' ? 'h-9 px-3 text-xs' : 'h-11 px-4 text-sm';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={isSaved}
        onClick={() => {
          const r = saved.toggle(programmeKey);
          setMsg(r.ok ? (isSaved ? `${title} removed from saved programmes` : `${title} saved`) : r.reason!);
          if (r.ok && !isSaved) track('programme_save', { programme: programmeKey });
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${btn} ${isSaved ? 'border-brand-700 bg-brand-700 text-white' : 'border-[#7c847e] bg-white text-brand-800 hover:border-brand-700'}`}
      >
        <IconBookmark size={16} filled={isSaved} /> {isSaved ? 'Saved' : 'Save'}
        <span className="sr-only"> {title}</span>
      </button>
      <button
        type="button"
        aria-pressed={inCompare}
        onClick={() => {
          const r = compare.toggle(programmeKey);
          setMsg(r.ok ? (inCompare ? `${title} removed from comparison` : `${title} added to comparison (${compare.items.length + 1} of 3)`) : r.reason!);
          if (r.ok && !inCompare) track('programme_compare', { programme: programmeKey });
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${btn} ${inCompare ? 'border-brand-700 bg-brand-50 text-brand-800' : 'border-[#7c847e] bg-white text-brand-800 hover:border-brand-700'}`}
      >
        <IconScale size={16} /> {inCompare ? 'Comparing' : 'Compare'}
        <span className="sr-only"> {title}</span>
      </button>
      {inCompare && compare.items.length > 1 && (
        <Link href="/compare" className="text-xs font-semibold text-brand-700 underline">
          View comparison
        </Link>
      )}
      <span role="status" className="sr-only">
        {msg}
      </span>
    </div>
  );
}
