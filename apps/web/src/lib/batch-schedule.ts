import type { Article, LandingPage, Programme } from '@hrri/shared';

/** Shown where a visitor looks for the length of a programme that depends on the batch. */
export const BATCH_SCHEDULE = 'Contact the training team for the current batch schedule.';

/**
 * Programmes without a fixed length for visitors. Records, the CMS and its editor keep the stored text. The public pages leave
 * these two figures out, so any other length that staff publish is shown. Remove a programme here to show its stored length again.
 */
const BY_BATCH = new Set(['hr/pg-diploma-hrm', 'hr/generalist']);
const FIGURE = String.raw`(?:\b(?:0?9|nine)[\s-]*months?\b|\b100\+?\s*hours\b(?: of learning)?)`;
const HAS_FIGURE = new RegExp(FIGURE, 'i');
/** "…, and is published as 100+ hours of learning." or "… in 100+ hours of learning": the rest of the sentence stands on its own. */
const CLAUSE = new RegExp(String.raw`(?:,? and)? (?:is published as|in) ${FIGURE}(?: and)?(?=[ .,]|$)`, 'gi');

const strip = (text: string) =>
  HAS_FIGURE.test(text)
    ? text
        .replace(CLAUSE, '')
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => !HAS_FIGURE.test(sentence))
        .join(' ')
    : text;

const INSTEAD: Record<string, string> = { duration: '', q: 'How long is the programme?', a: BATCH_SCHEDULE };
/** For a name, heading or description that is one sentence with the figure: only the figure goes, so it never becomes empty. */
const bare = (text: string) => text.replace(new RegExp(FIGURE, 'gi'), ' ').replace(/\s+/g, ' ').trim() || 'Batch schedule';

/** The same content without the figures. A paragraph or bullet that held nothing else goes; a question or heading keeps its place. */
function withoutFigures<T>(value: T, key = ''): T {
  if (typeof value === 'string') {
    const text = strip(value);
    return (text || !value || !key ? text : (INSTEAD[key] ?? bare(value))) as T;
  }
  if (Array.isArray(value)) return value.map((x) => withoutFigures(x)).filter((x, i) => x !== '' || value[i] === '') as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutFigures(v, k)])) as T;
  return value;
}

/** The duration of such a programme becomes '', which means "by batch"; null still means "not set". */
export const programmeSchedule = <T extends Pick<Programme, 'categorySlug' | 'slug'>>(p: T): T => (BY_BATCH.has(`${p.categorySlug}/${p.slug}`) ? withoutFigures(p) : p);
export const landingSchedule = (p: LandingPage): LandingPage => (p.categorySlug === 'hr' ? withoutFigures(p) : p);
export const articleSchedule = (a: Article): Article => (a.category === 'hr-careers' ? withoutFigures(a) : a);
