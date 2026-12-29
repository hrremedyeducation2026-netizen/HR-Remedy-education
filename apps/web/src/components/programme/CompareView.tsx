'use client';

import { publicPath } from '@hrri/content/paths';
import { BATCH_SCHEDULE } from '@/lib/batch-schedule';
import Link from 'next/link';
import type { Programme } from '@hrri/shared';
import { useList } from '@/lib/saved';
import { buttonClass } from '../ui/Button';

type Lite = Pick<Programme, 'slug' | 'categorySlug' | 'title' | 'summary' | 'duration' | 'modes' | 'eligibility' | 'certificate' | 'tools'> & { modules: string[]; careers: string[] };

/** Comparison table and saved list. Data comes from the server; selection lives on this device. */
export function CompareView({ all, mode }: { all: Lite[]; mode: 'compare' | 'saved' }) {
  const list = useList(mode);
  const byKey = new Map(all.map((p) => [`${p.categorySlug}/${p.slug}`, p]));
  const chosen = list.items.map((k) => byKey.get(k)).filter(Boolean) as Lite[];
  // Removing a card/column unmounts the focused button: move focus to the page heading and say what happened.
  const remove = (p: Lite) => {
    list.toggle(`${p.categorySlug}/${p.slug}`);
    requestAnimationFrame(() => {
      const status = document.getElementById('list-status');
      if (status) status.textContent = `${p.title} removed.`;
      const h = document.querySelector<HTMLElement>('main h1');
      if (h) {
        h.tabIndex = -1;
        h.focus();
      }
    });
  };

  if (!chosen.length)
    return (
      <div className="card max-w-2xl p-8">
        <h2 className="text-2xl">{mode === 'compare' ? 'Nothing to compare yet' : 'No saved programmes yet'}</h2>
        <p className="mt-2 text-ink-soft">{mode === 'compare' ? 'Use the Compare button on up to three programmes, then return here.' : 'Use the Save button on any programme to keep it here on this device.'}</p>
        <Link href="/training" className={buttonClass('primary', 'md', 'mt-5')}>
          Browse practical training
        </Link>
      </div>
    );

  if (mode === 'saved')
    return (
      <ul className="grid gap-4 md:grid-cols-2">
        {chosen.map((p) => (
          <li key={p.slug} className="card flex flex-col p-6">
            <h2 className="text-xl">
              <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)} className="hover:underline">
                {p.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm text-ink-soft">{p.summary}</p>
            <div className="mt-4 flex gap-2">
              <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)} className={buttonClass('primary', 'sm')}>
                View<span className="sr-only"> {p.title}</span>
              </Link>
              <button type="button" onClick={() => remove(p)} className={buttonClass('secondary', 'sm')}>
                Remove<span className="sr-only"> {p.title}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    );

  const rows: [string, (p: Lite) => React.ReactNode][] = [
    ['Summary', (p) => p.summary],
    ['Duration', (p) => (p.duration === '' ? BATCH_SCHEDULE : (p.duration ?? 'Ask a counsellor'))],
    ['Modes', (p) => p.modes.join(', ') || '—'],
    ['Eligibility', (p) => p.eligibility || '—'],
    ['Modules', (p) => (p.modules.length ? <ul className="list-disc pl-5">{p.modules.slice(0, 8).map((m) => <li key={m}>{m}</li>)}</ul> : 'On request')],
    ['Tools', (p) => p.tools.join(', ') || '—'],
    ['Career paths', (p) => p.careers.join(', ') || '—'],
    ['Certificate', (p) => p.certificate || '—'],
  ];
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">Comparison of {chosen.length} programmes</caption>
          <thead>
            <tr className="bg-tint">
              <th scope="col" className="w-40 px-4 py-4">
                <span className="sr-only">Attribute</span>
              </th>
              {chosen.map((p) => (
                <th key={p.slug} scope="col" className="px-4 py-4 align-top">
                  <Link href={publicPath(`/training/${p.categorySlug}/${p.slug}`)} className="font-serif text-lg text-ink hover:underline">
                    {p.title}
                  </Link>
                  <button type="button" onClick={() => remove(p)} className="mt-2 block text-xs font-semibold text-accent underline">
                    Remove<span className="sr-only"> {p.title} from comparison</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(([label, fn]) => (
              <tr key={label}>
                <th scope="row" className="px-4 py-4 align-top font-semibold text-ink">
                  {label}
                </th>
                {chosen.map((p) => (
                  <td key={p.slug} className="px-4 py-4 align-top text-ink-soft">
                    {fn(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/counselling" className={buttonClass('primary')}>
          Discuss these with a counsellor
        </Link>
        <button type="button" onClick={list.clear} className={buttonClass('secondary')}>
          Clear comparison
        </button>
      </div>
    </div>
  );
}
