import { publicPath } from '@hrri/content/paths';
import type { FamilyId } from './types';

/** Maps prototype FamilyId <-> @hrri/content published categorySlug */
export const FAMILY_TO_CAT_SLUG: Partial<Record<FamilyId, string>> = {
  hr: 'hr',
  dm: 'digital-marketing',
  cr: 'clinical-research',
  pharma: 'pharmaceutical',
  ds: 'data-science',
  ent: 'entrepreneurship',
};

export const CAT_SLUG_TO_FAMILY: Record<string, FamilyId> = {
  hr: 'hr',
  'digital-marketing': 'dm',
  'clinical-research': 'cr',
  pharmaceutical: 'pharma',
  'data-science': 'ds',
  entrepreneurship: 'ent',
  finance: 'fin',
  'supply-chain-management': 'scm',
  marketing: 'mkt',
  'operations-management': 'ops',
  'healthcare-management': 'hcm',
  'international-business': 'ib',
  'information-technology': 'it',
  'artificial-intelligence': 'ai',
  'cloud-technology': 'cloud',
};

export const PUBLISHED_FAMILIES = new Set<FamilyId>(['hr', 'dm', 'cr', 'pharma', 'ds', 'ent']);

export function categoryHref(fam: FamilyId): string {
  const slug = FAMILY_TO_CAT_SLUG[fam];
  return slug ? publicPath(`/training/${slug}`) : `/counselling?area=${fam}`;
}

export function programmeHref(categorySlug: string, slug: string): string {
  return publicPath(`/training/${categorySlug}/${slug}`);
}
