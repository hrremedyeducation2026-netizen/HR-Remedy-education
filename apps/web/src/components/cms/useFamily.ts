'use client';

import { useMemo } from 'react';
import { EXPERTISE } from '@/lib/proto/expertise';
import { familyDefaults, type FamilyCopy } from '@/lib/proto/family-copy';
import { STAGE_EXAMPLES } from '@/lib/proto/methodology';
import { SPECIALISATIONS } from '@/lib/proto/placements';
import type { FamilyId } from '@/lib/proto/types';
import { useSiteContent } from './SiteContent';

/** Everything shown about one training area: the approved data with the CMS wording applied. */
export function useFamily(fam: FamilyId): FamilyCopy {
  const o = useSiteContent()?.copy[`fam-${fam}`];
  return useMemo(() => ({ ...familyDefaults(fam, { EXPERTISE, STAGE_EXAMPLES, SPECIALISATIONS }), ...o }), [fam, o]);
}
