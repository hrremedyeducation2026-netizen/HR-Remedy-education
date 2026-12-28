/** Approved brand facts. Change here only with management approval. */
export const BRAND = {
  siteName: 'HR Remedy India Education',
  company: 'HR Remedy India',
  shortName: 'HRRI Education',
  foundingYear: 2007,
  phoneDisplay: '+91 9921004643',
  phoneE164: '+919921004643',
  email: 'training@hrremedyindia.com',
  officialWebsite: 'https://www.hrremedyindia.com/',
  /** Address as shown on the approved prototype. Listed in CONTENT-REVIEW-QUEUE for confirmation. */
  address: {
    street: '3rd Floor, Unity Commercial, Main Road, Baner',
    locality: 'Pune',
    region: 'Maharashtra',
    postalCode: '411045',
    country: 'IN',
  },
  tagline: 'Practical training taught by industry experts',
  logo: { src: '/media/brand/hr-remedy-logo.png', width: 172, height: 78 },
} as const;

/** The approved way to say how long the company has worked: the founding year, never a count such as "20+ years". */
export const SINCE = `Since ${BRAND.foundingYear}`;

/**
 * Texts saved in the CMS may still count the years, with the old {heritage} token or in words. They state the founding
 * year instead: "{heritage} of practical learning" → "Since 2007: practical learning".
 */
export function withFoundingYear(text: string): string {
  return text
    .replace(/^\{heritage\} of /, `${SINCE}: `)
    .replace(/\b(?:for|over|from) (?:\{heritage\}|(?:1[89]|2\d)\+ years)(?! of )/g, SINCE.toLowerCase())
    .replaceAll('{heritage}', SINCE);
}

/**
 * Year of operation, counting the founding year as year one (management: "now in our 20th year" in 2026),
 * so 2026 → 20. Used by the statistics cards only. Pass `now` for deterministic tests.
 */
export function yearsOfHeritage(now: Date = new Date()): number {
  return Math.max(1, now.getUTCFullYear() - BRAND.foundingYear + 1);
}

/** Preferred terminology — used by copy lint in the SEO audit. */
export const DISCOURAGED_NAV_TERMS = [/\bcourses?\b/i];
