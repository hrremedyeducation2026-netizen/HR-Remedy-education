// Website-wide terminology: management asked that customer-facing text never says "course"/"courses".
// Migrated original content is rewritten at render time with these rules; the untouched originals
// stay in sources/ for the record. Rules run in order: specific phrases first, generic fallbacks last.

type Rule = [RegExp, string];

const RULES: Rule[] = [
  // idioms and non-educational uses
  [/\bof course\b/gi, 'certainly'],
  [/\bcourse of action\b/gi, 'plan of action'],
  [/\b(?:in|during) the course of\b/gi, 'during'],
  [/\bcoursework\b/gi, 'training modules'],
  [/\bcourse correction\b/gi, 'correction'],
  // management's mapping
  [/\bexplore courses\b/gi, 'explore practical training'],
  [/\ball courses\b/gi, 'all practical training'],
  [/\bpopular courses\b/gi, 'popular practical training programmes'],
  [/\bcourse details\b/gi, 'practical training details'],
  [/\bcourse duration\b/gi, 'training duration'],
  [/\bcourse curriculum\b/gi, 'practical training curriculum'],
  [/\bcourse syllabus\b/gi, 'training syllabus'],
  [/\bcourse content\b/gi, 'training content'],
  [/\bcourse fees?\b/gi, 'training fees'],
  [/\bcourse categor(?:y|ies)\b/gi, 'practical training categories'],
  [/\bcourse comparison\b/gi, 'compare practical training'],
  [/\bmy courses\b/gi, 'my practical training'],
  [/\brecommended courses\b/gi, 'recommended practical training'],
  [/\bsearch courses\b/gi, 'search practical training'],
  [/\bview course\b/gi, 'explore training'],
  [/\bcourse enquiry\b/gi, 'training enquiry'],
  [/\bcourse enrol(?:l)?ment\b/gi, 'training enrolment'],
  [/\bcourse (completion|certificate|certification|modules?|materials?|outline|structure|overview|highlights|objectives?|benefits)\b/gi, 'training $1'],
  [/\bhuman resources? (?:management )?courses?\b/gi, 'practical HR training'],
  [/\bhr courses?\b/gi, 'practical HR training'],
  [/\bdigital marketing courses?\b/gi, 'practical digital marketing training'],
  [/\bclinical research courses?\b/gi, 'practical clinical research training'],
  [/\bdata science courses?\b/gi, 'practical data science training'],
  [/\bdata analytics courses?\b/gi, 'practical data analytics training'],
  [/\b(pharma|pharmaceutical) courses?\b/gi, 'practical pharmaceutical training'],
  [/\bonline courses\b/gi, 'online practical training'],
  [/\bonline course\b/gi, 'online practical training'],
  [/\bcertificate courses\b/gi, 'certificate programmes'],
  [/\bcertificate course\b/gi, 'certificate programme'],
  [/\bcertification courses\b/gi, 'certification programmes'],
  [/\bcertification course\b/gi, 'certification programme'],
  [/\bshort[- ]term courses?\b/gi, 'short practical training'],
  [/\b(the|this|that|our|your|each|every|which|any) course\b/gi, '$1 training'],
  [/\b(these|those|our|your|many|other|several|related|similar|best|top) courses\b/gi, '$1 practical training programmes'],
  [/\ba course\b/gi, 'a practical training programme'],
  [/\bcourses\b/gi, 'practical training programmes'],
  [/\bcourse\b/gi, 'practical training'],
];

function matchCase(src: string, out: string) {
  if (src.length > 1 && src === src.toUpperCase() && /[A-Z]/.test(src)) return out.toUpperCase();
  // title case when every word of the source starts with a capital
  const words = src.split(/\s+/);
  if (words.length > 1 && words.every((w) => /^[A-Z0-9]/.test(w))) return out.replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bHr\b/g, 'HR');
  if (/^[A-Z]/.test(src)) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

/** Rewrite educational "course" wording into "practical training" with natural grammar. */
export function pt(text: string): string;
export function pt(text: string | undefined): string | undefined;
export function pt(text: string | undefined) {
  if (!text || !/course/i.test(text)) return text;
  let s = text;
  for (const [re, rep] of RULES) {
    s = s.replace(re, (...m) => {
      const src = m[0] as string;
      const groups = m.slice(1, -2) as string[];
      const filled = rep.replace(/\$(\d)/g, (_, i) => groups[Number(i) - 1] ?? '');
      return matchCase(src, filled.replace(/\bhr\b/gi, 'HR'));
    });
  }
  return s.replace(/\bpractical practical\b/gi, 'practical').replace(/\btraining training\b/gi, 'training');
}

/** Same rule for a whole migrated document. */

/** Claims audit (final review §19): migrated original text keeps its meaning, but unverifiable
 *  outcome promises and superlatives are neutralised before display. Raw sources stay untouched. */
const CLAIM_RULES: [RegExp, string][] = [
  [/\b100\s?%\s*(job|placement)s?\s*(assistance|support|assurance|guarantee)\b/gi, '$1 assistance'],
  [/\b100\s?%\s*(job|placement)s?\b/gi, '$1 support'],
  [/\bguaranteed?\s+(job|placement|salary|employment)s?\b/gi, '$1 support'],
  [/\b(job|placement|salary|employment)\s+guarantee(d)?\b/gi, '$1 support'],
  [/\bIndia[\u2019']s\s+(No\.?\s?1|number\s+one|first|best|largest|leading|top)\s+/gi, ''],
  [/\b(No\.?\s?1|number\s+one)\s+/gi, ''],
  [/\b(the\s+)?(best|top|leading|top-rated|top rated)\s+(?=(hr|human resources|digital marketing|clinical research|data science|training|course|courses|diploma|institute|classes|certification|seo|payroll|pharma|online)\b)/gi, '$1'],
];
export function claims(text: string): string;
export function claims(text: string | undefined): string | undefined;
export function claims(text: string | undefined) {
  if (!text) return text;
  let s = text;
  for (const [re, rep] of CLAIM_RULES) s = s.replace(re, (...m) => {
    const groups = m.slice(1, -2) as (string | undefined)[];
    const out = rep.replace(/\$(\d)/g, (_, i) => groups[Number(i) - 1] ?? '');
    const src = m[0] as string;
    return /^[A-Z]/.test(src) && out ? out[0].toUpperCase() + out.slice(1) : out;
  });
  return s.replace(/\s{2,}/g, ' ');
}

export function ptDoc<T extends { title: string; desc?: string; blocks: any[] }>(d: T): T {
  return {
    ...d,
    title: claims(pt(d.title)),
    desc: claims(pt(d.desc)),
    blocks: d.blocks.map((b) => (b.t === 'ul' ? { ...b, items: b.items.map((x: string) => claims(pt(x))) } : b.t === 'img' ? { ...b, alt: claims(pt(b.alt)) } : { ...b, x: claims(pt(b.x)) })),
  };
}
