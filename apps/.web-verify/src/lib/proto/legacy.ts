import RAW from './data/companies.json';

export type Relationship = 'client' | 'recruitment-client' | 'alumni-employer' | 'award-recognition';
export interface Company {
  id: string; name: string; displayName: string; industry: string; relationships: Relationship[]; evidence: string[];
  originalUrl: string; originalFile: string; sourcePages: string[]; sourceHeading: string;
  logo: string; logoW: number; logoH: number; dispW: number; dispH: number; originalSize: string; imageQuality: string;
  status: 'listed' | 'historical'; verification: 'source-listed' | 'requires-review'; homepage: boolean; notes: string[]; alt: string; row: number; order: number;
}

/** Every company found on the original site (including ones held back for management review). */
export const ALL_COMPANIES = RAW as Company[];
/** Companies cleared for public display: relationship stated by the source and name readable. */
export const COMPANIES = ALL_COMPANIES.filter((c) => c.verification !== 'requires-review');
export const companyById = (id: string) => ALL_COMPANIES.find((c) => c.id === id);


export const REL_LABEL: Record<Relationship, string> = {
  client: 'Listed client',
  'recruitment-client': 'Shown on recruitment services page',
  'alumni-employer': 'Learners have worked here',
  'award-recognition': 'Named in an award',
};
export const REL_FILTERS = [
  { id: 'all', label: 'All organisations' },
  { id: 'client', label: 'Listed clients' },
  { id: 'alumni-employer', label: 'Where learners have worked' },
] as const;

export const INDUSTRIES = [...new Set(COMPANIES.map((c) => c.industry))].sort((a, b) => (a === 'Unclassified' ? 1 : b === 'Unclassified' ? -1 : a.localeCompare(b)));
export const industryLabel = (i: string) => (i === 'Unclassified' ? 'Other / unclassified' : i);

export const COUNTS = {
  all: COMPANIES.length,
  discovered: ALL_COMPANIES.length,
  clients: ALL_COMPANIES.filter((c) => c.relationships.includes('client')).length,
  alumni: ALL_COMPANIES.filter((c) => c.relationships.includes('alumni-employer')).length,
  industries: INDUSTRIES.filter((i) => i !== 'Unclassified').length,
};


export * from './legacy-content';
