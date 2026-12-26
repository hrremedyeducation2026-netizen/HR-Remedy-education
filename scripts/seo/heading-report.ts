/**
 * Joins the "before" and "after" results of heading-audit.ts into docs/seo/heading-audit/url-audit.csv:
 * one row per address and environment. A baseline address that is gone after the change keeps its row.
 *   npx tsx scripts/seo/heading-report.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { toCsv, type Head } from './heading-rules';

interface Row {
  path: string; sources: string[]; template: string; contentId: string; class: string; status: number; hops: string[]; finalPath: string;
  expected: string; server: Head | null; browser: Head | null; inSitemap: boolean; result: string; problems: string[]; review: string[];
}
const load = (env: string, phase: string): Map<string, Row> => {
  const f = `docs/seo-audit/data/headings-${env}-${phase}.json`;
  return new Map(existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')).rows as Row[]).map((r) => [r.path, r]) : []);
};
/** Baseline rows that are not pages of the website. */
const EXCLUDED: Record<string, string> = {
  '/_global-error': 'internal page of the framework, not an address for visitors',
  '/_not-found': 'internal page of the framework, not an address for visitors',
  '/practical-training/category/unknown-area': 'sample address made up by the first version of the audit; the rule is now tested with a real area',
};
const one = (list?: string[]) => [...new Set(list ?? [])].join(' || ');
const COLUMNS = ['environment', 'url', 'discovery_sources', 'route_template', 'content_id', 'class', 'status', 'redirects', 'final_url', 'old_title', 'old_h1', 'expected_heading', 'server_title', 'server_h1', 'browser_title', 'browser_h1', 'og_title', 'twitter_title', 'canonical', 'robots', 'in_sitemap', 'title_or_h1_changed', 'result', 'reason'];

const rows: Record<string, unknown>[] = [];
const totals: Record<string, Record<string, number>> = {};
// Production is the live site, not yet deployed: "now" shows what it still sends against the approved list.
for (const [env, phase] of [['local', 'after'], ['production', 'now']]) {
  const before = load(env, 'before');
  const after = load(env, phase);
  for (const path of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const b = before.get(path);
    const r = after.get(path) ?? b!;
    const gone = !after.has(path);
    const page = !r.hops.length;
    const changed = !gone && b && page && !b.hops.length ? (one(b.server?.titles) !== one(r.server?.titles) || one(b.server?.h1s) !== one(r.server?.h1s) ? 'yes' : 'no') : '';
    const result = !gone ? r.result : EXCLUDED[path] ? 'excluded' : 'not discovered again';
    rows.push({
      environment: env, url: path, discovery_sources: r.sources.join(' '), route_template: r.template, content_id: r.contentId, class: r.class, status: r.status, redirects: r.hops.join(' > '), final_url: r.finalPath,
      old_title: page ? one(b?.server?.titles) : '', old_h1: page ? one(b?.server?.h1s) : '', expected_heading: r.expected,
      server_title: one(r.server?.titles), server_h1: one(r.server?.h1s), browser_title: one(r.browser?.titles), browser_h1: one(r.browser?.h1s),
      og_title: one(r.server?.ogTitles), twitter_title: one(r.server?.twitterTitles), canonical: one(r.server?.canonicals), robots: r.server?.robots ?? '', in_sitemap: r.inSitemap ? 'yes' : 'no',
      title_or_h1_changed: changed, result, reason: gone && EXCLUDED[path] ? EXCLUDED[path] : [...r.problems, ...r.review].join('; '),
    });
    const t = (totals[`${env} ${r.class}`] ??= {});
    t[result] = (t[result] ?? 0) + 1;
    if (changed === 'yes') t.changed = (t.changed ?? 0) + 1;
    if (!b) t.new = (t.new ?? 0) + 1;
  }
}
writeFileSync('docs/seo/heading-audit/url-audit.csv', toCsv(COLUMNS, rows));
console.log(`${rows.length} rows`);
console.table(totals);
