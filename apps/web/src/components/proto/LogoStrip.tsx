'use client';

import Link from 'next/link';
import { useCompanies } from '@/components/cms/useCompanies';
import type { Company } from '@/lib/proto/legacy';
import { CompanyLogo } from './LogoShowcase';

export function LogoStrip({ filter, max = 18, title, to }: { filter: (c: Company) => boolean; max?: number; title: string; to: string }) {
  const list = useCompanies().companies.filter(filter).sort((a, b) => (a.row || 9) - (b.row || 9) || a.order - b.order);
  return (
    <div className="lstrip">
      <h3 className="lgroup">{title}</h3>
      <ul className="lgrid">
        {list.slice(0, max).map((c) => (
          <li key={c.id}>
            <CompanyLogo c={c} scale={0.9} />
          </li>
        ))}
      </ul>
      <Link href={to} className="btn btn-soft btn-sm">
        See all {list.length} in the directory <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
