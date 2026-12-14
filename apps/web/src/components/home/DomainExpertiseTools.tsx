'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '../ui/Section';
import { IconArrowRight, IconCheck } from '../ui/icons';

export interface DomainItem {
  slug: string;
  name: string;
  shortName: string;
  summary: string;
  methods: string[];
  tools: string[];
  roles: string[];
}

export function DomainExpertiseTools({ domains }: { domains: DomainItem[] }) {
  const [selectedSlug, setSelectedSlug] = useState(domains[0]?.slug ?? 'hr');
  const active = domains.find((d) => d.slug === selectedSlug) ?? domains[0];
  if (!active) return null;

  return (
    <div>
      <div role="tablist" aria-label="Select training domain" className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {domains.map((d) => {
          const isSelected = d.slug === active.slug;
          return (
            <button
              key={d.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedSlug(d.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${isSelected ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white text-ink-soft hover:border-brand-700 hover:text-brand-800'}`}
            >
              {d.shortName}
            </button>
          );
        })}
      </div>

      <div className="card grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Badge tone="brand">Industry Practitioners</Badge>
          <h3 className="mt-3 text-2xl sm:text-3xl">{active.name}</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{active.summary}</p>
          <ul className="mt-5 space-y-2 text-sm text-ink-soft">
            {active.methods.slice(0, 4).map((m) => (
              <li key={m} className="flex gap-2.5">
                <IconCheck size={16} className="mt-0.5 shrink-0 text-brand-700" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
          <Link href={`/training/${active.slug}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            Explore {active.shortName} programmes <IconArrowRight size={15} />
          </Link>
        </div>

        <div className="rounded-2xl bg-tint p-5 sm:p-6 lg:col-span-6">
          <p className="eyebrow">Tools, Formats &amp; Target Roles</p>
          <h4 className="mt-2 font-serif text-xl text-ink">What learners work with</h4>
          {active.tools.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {active.tools.slice(0, 14).map((tool) => (
                <li key={tool}>
                  <span className="inline-flex rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink">
                    {tool}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">Domain-specific templates, checklists and case formats shared in class.</p>
          )}
          {active.roles.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Target career roles</p>
              <p className="mt-1.5 text-sm text-ink-soft">{active.roles.join(' · ')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
