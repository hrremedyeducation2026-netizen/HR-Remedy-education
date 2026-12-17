'use client';

import { useMemo } from 'react';
import { COMPANIES, COUNTS, type Company } from '@/lib/proto/legacy';
import { orgHidden, orgLogo, type OrganisationOverride } from '@/lib/proto/site-content';
import { useSharedCopy } from './SiteContent';

const NO_ORGS: OrganisationOverride = {};
/** The verified organisation list with CMS additions and removals. */
export function useCompanies() {
  const o = useSharedCopy('organisations', NO_ORGS);
  return useMemo(() => {
    if (!o.added && !o.hidden) return { companies: COMPANIES, counts: { all: COUNTS.all, clients: COUNTS.clients, alumni: COUNTS.alumni } };
    const gone = COMPANIES.filter((c) => orgHidden(o, c.displayName || c.name));
    const added: Company[] = (o.added ?? []).filter((x) => x.logo.src).map((x, i) => {
      const l = orgLogo(x);
      return { ...l, displayName: x.name, industry: x.industry || 'Unclassified', relationships: [...(x.client ? (['client'] as const) : []), ...(x.learners ? (['alumni-employer'] as const) : [])], evidence: [], originalUrl: '', originalFile: '', sourcePages: [], sourceHeading: '', logoW: l.dispW, logoH: l.dispH, originalSize: '', imageQuality: '', status: 'listed', verification: 'source-listed', homepage: false, notes: [], alt: x.logo.alt || x.name, row: 0, order: COMPANIES.length + i };
    });
    const delta = (r: Company['relationships'][number]) => added.filter((c) => c.relationships.includes(r)).length - gone.filter((c) => c.relationships.includes(r)).length;
    return {
      companies: [...COMPANIES.filter((c) => !gone.includes(c)), ...added],
      counts: { all: COUNTS.all + added.length - gone.length, clients: COUNTS.clients + delta('client'), alumni: COUNTS.alumni + delta('alumni-employer') },
    };
  }, [o]);
}
