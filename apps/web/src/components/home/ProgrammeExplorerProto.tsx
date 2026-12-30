'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { PaperAccent } from '@/components/paper/PaperAccent';
import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { TrainingCategory } from '@hrri/shared';
import type { ExplorerProgramme } from '@/lib/programme-props';
import { CAT_SLUG_TO_FAMILY } from '@/lib/proto/routes';
import { catById } from '@/lib/proto/site';
import { CourseCard } from '@/components/proto/CourseCard';
import { Tabs } from '@/components/proto/ui';

export interface ExplorerCopy {
  eyebrow: string;
  heading: string;
  searchLabel: string;
  placeholder: string;
  featured: string;
  all: string;
  compare: { label: string; href: string };
}

export function ProgrammeExplorerProto({
  categories,
  programmes,
  copy,
}: {
  copy: ExplorerCopy;
  categories: Pick<TrainingCategory, 'slug' | 'name' | 'shortName'>[];
  programmes: ExplorerProgramme[];
}) {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');

  const catBySlugMap = useMemo(() => new Map(categories.map((c) => [c.slug, c])), [categories]);

  const list = useMemo(() => {
    let l =
      tab === 'all'
        ? programmes.filter(
            (p) =>
              p.verification === 'source_checked' ||
              ['pg-diploma-hrm', 'medical-coding', 'pharmacovigilance', 'python-data-science'].includes(p.slug) ||
              p.featured,
          )
        : programmes.filter((p) => p.categorySlug === tab);

    if (q.trim()) {
      const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      l = programmes.filter((p) => {
        const hay = `${p.title} ${p.shortTitle ?? ''} ${p.summary} ${p.keywords.join(' ')} ${p.tools.join(' ')} ${p.learn.join(' ')}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      });
    }
    return l.slice(0, 6);
  }, [tab, q, programmes]);

  const activeCategory = tab !== 'all' ? catBySlugMap.get(tab) : undefined;

  return (
    <section id="explorer" className="section band-paper" aria-labelledby="pe-h">
      <div className="wrap">
        <div className="section-head">
          <div>
            {copy.eyebrow && <span className="eyebrow">{copy.eyebrow}</span>}
            <h2 id="pe-h">
              {copy.heading.replace('{programmeCount}', String(programmes.length)).replace('{categoryCount}', String(categories.length))}
            </h2>
          </div>
          <div>
            <PaperAccent variant="portfolio" size={146} className="pe-art" />
            <label htmlFor="pe-q" className="small" style={{ fontWeight: 600 }}>
              {copy.searchLabel}
            </label>
            <div style={{ position: 'relative', marginTop: 6 }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--ink-500)' }} aria-hidden />
              <input
                id="pe-q"
                className="input"
                style={{ paddingLeft: 42 }}
                placeholder={copy.placeholder}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
        </div>
        {!q && (
          <Tabs
            label="Practical Training Categories"
            idPrefix="pe-"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'all', label: copy.featured },
              ...categories.map((c) => {
                const fam = CAT_SLUG_TO_FAMILY[c.slug] ?? 'hr';
                return {
                  id: c.slug,
                  label: (
                    <>
                      <span className="fam-dot" style={{ ['--fam' as string]: catById(fam).color }} />
                      {c.shortName || c.name}
                    </>
                  ),
                };
              }),
            ]}
          />
        )}
        <div role="tabpanel" id={`pe-panel-${tab}`} aria-labelledby={q ? undefined : `pe-tab-${tab}`} aria-label={q ? 'Search results' : undefined}>
          <p className="sr-only" role="status">
            {list.length} programmes shown
          </p>
          {list.length === 0 ? (
            <p style={{ marginTop: 24 }}>
              No programme matches “{q}”. <Link href="/counselling">Ask a counsellor</Link> or{' '}
              <button type="button" className="link-btn" onClick={() => setQ('')}>
                clear the search
              </button>
              .
            </p>
          ) : (
            <div className="grid g3" style={{ marginTop: 28 }}>
              {list.map((p) => (
                <CourseCard key={`${p.categorySlug}/${p.slug}`} p={p} categoryName={catBySlugMap.get(p.categorySlug)?.name} />
              ))}
            </div>
          )}
        </div>
        <div className="row" style={{ marginTop: 32, justifyContent: 'center' }}>
          <Link
            className="btn btn-ghost"
            href={q ? `/search?q=${encodeURIComponent(q)}` : tab === 'all' ? '/training' : publicPath(`/training/${tab}`)}
          >
            {q ? 'See all results' : tab === 'all' ? copy.all : `Explore ${activeCategory?.name ?? ''}`}
            <ArrowRight size={16} className="arr" />
          </Link>
          {copy.compare.label && copy.compare.href && (
            <Link className="btn btn-soft" href={copy.compare.href}>
              {copy.compare.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
