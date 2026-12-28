import { PROGRAMMES } from './programmes';

const WORDS = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
/** 11 → "eleven"; above twenty the digits are used. */
export const numberWord = (n: number) => WORDS[n] ?? String(n);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const HR = PROGRAMMES.filter((p) => p.categorySlug === 'hr' && p.status === 'published');
/** The number of HR programmes published in this repository, as a word: used when the site runs without the CMS. */
export const HR_COUNT = numberWord(HR.length);
export const HR_COUNT_CAPITAL = capital(HR_COUNT);

// "twelve" was typed into page texts that are also stored in the CMS.
const COUNT = new RegExp(`\\b(?:twelve|12|${HR_COUNT})(?= (?:published )?HR programmes\\b)`, 'gi');

/**
 * Page text with the number of HR programmes that are published right now. A programme that is not published is also
 * taken out of the lists of programmes, so that a list never shows more programmes than the number above it.
 */
export function withLiveHrProgrammes<T>(value: T, live: { slug: string; categorySlug: string }[]): T {
  const published = new Set(live.filter((p) => p.categorySlug === 'hr').map((p) => p.slug));
  if (!published.size) return value;
  const word = numberWord(published.size);
  const gone = HR.filter((p) => !published.has(p.slug)).map((p) => p.title);
  const listed = gone.length ? new RegExp(`^(?:\\w+: )?(?:${gone.join('|')})(?![\\w-])`) : null;
  const text = (s: string) => gone.reduce((t, title) => t.replace(`including ${title}, `, 'including '), s.replace(COUNT, (m) => (/^[A-Z]/.test(m) ? capital(word) : word)));
  const walk = (v: unknown, key = ''): unknown => {
    if (typeof v === 'string') return text(v);
    if (Array.isArray(v)) return (key === 'bullets' && listed ? v.filter((x) => typeof x !== 'string' || !listed.test(x)) : v).map((x) => walk(x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    return v;
  };
  return walk(value) as T;
}
