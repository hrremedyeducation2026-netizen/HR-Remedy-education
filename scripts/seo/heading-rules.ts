/**
 * Rules of the heading audit (scripts/seo/heading-audit.ts). Pure functions.
 * The expected wording comes from docs/seo/approved-headings.csv, never from the renderer that is being tested.
 */
import { headingProblems } from '@hrri/shared';

export type PageClass = 'indexable' | 'noindex' | 'query-state' | 'alias' | 'draft' | 'private' | 'error';

export interface Head {
  /** Document titles (SVG titles are not counted). */
  titles: string[];
  /** H1 elements inside <main> that a visitor can see. */
  h1s: string[];
  /** Every H1 in the document, also hidden ones and ones outside <main>. */
  h1Total: number;
  titleInHead: boolean;
  ogTitles: string[];
  twitterTitles: string[];
  canonicals: string[];
  robots: string;
  /** Names in structured data that must repeat the heading (WebPage.name, Article.headline). */
  schemaNames: string[];
}

export const normalise = (s: string) => s.replace(/[\s\u00a0\u200b]+/g, ' ').trim();

/** Problems that make a title or heading wrong on its own: the same rule that stops staff from publishing it in the CMS. */
export const titleProblems = headingProblems;

/** Ambiguous wording that a person must look at. It does not fail the audit. */
export function reviewNotes(title: string): string[] {
  const out: string[] = [];
  if (/[:/]/.test(title)) out.push('colon or slash');
  if (/\b(best|top|no\.? ?1|leading|guaranteed)\b/i.test(title)) out.push('superlative or promise');
  if (title.length > 65) out.push(`long (${title.length} characters)`);
  return out;
}

const same = (list: string[], expected: string) => list.length === 1 && normalise(list[0]) === expected;

/** Compares one document (server HTML or browser DOM) with the approved heading. */
export function headProblems(where: string, h: Head, expected: string): string[] {
  const out: string[] = [];
  const check = (name: string, list: string[]) => {
    if (list.length !== 1) out.push(`${where}: ${list.length} ${name}`);
    else if (!same(list, expected)) out.push(`${where}: ${name} is "${normalise(list[0])}"`);
  };
  check('document title', h.titles);
  check('visible H1 in main', h.h1s);
  if (h.h1Total !== 1) out.push(`${where}: ${h.h1Total} H1 elements in the document`);
  check('og:title', h.ogTitles);
  check('twitter:title', h.twitterTitles);
  for (const n of h.schemaNames) if (normalise(n) !== expected) out.push(`${where}: structured data name is "${normalise(n)}"`);
  for (const p of titleProblems(expected)) out.push(`approved heading: ${p}`);
  return out;
}

// ── CSV (quoted fields, doubled quotes; cells are guarded against spreadsheet formulas) ──
export const csvCell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (columns: string[], rows: Record<string, unknown>[]) => [columns.join(','), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  const body = text.replace(/^\ufeff/, '');
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quoted) {
      if (ch === '"' && body[i + 1] === '"') (cell += '"'), i++;
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',' || ch === '\n') {
      rows.at(-1)!.push(cell);
      cell = '';
      if (ch === '\n') rows.push([]);
    } else if (ch !== '\r') cell += ch;
  }
  if (cell || rows.at(-1)!.length) rows.at(-1)!.push(cell);
  const [head, ...rest] = rows.filter((r) => r.some(Boolean));
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
