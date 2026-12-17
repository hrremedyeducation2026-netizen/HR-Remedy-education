/**
 * Visual CMS coverage inventory. Offline and read-only: reads the manifest and the source tree,
 * writes docs/cms-admin/visual-cms/CMS-COVERAGE.csv.
 *   npx tsx scripts/cms/inventory.ts           # write the CSV and print totals
 *   npx tsx scripts/cms/inventory.ts --check   # exit 1 if a public route file is not classified
 *
 * Denominators (printed and written to the CSV's first data rows):
 *  - routes: every page.tsx under apps/web/src/app/(site), dynamic routes counted once as a pattern;
 *  - sections: every section of every template in the manifest (shared header/footer counted once).
 */
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { ARTICLES, CATEGORIES, LANDING_PAGES, PROGRAMMES, POLICIES, STUDENT_TOOLS } from '@hrri/content';
import { OTHER_ROUTES, TEMPLATES } from '../../apps/web/src/lib/cms/visual/templates';

const SITE = 'apps/web/src/app/(site)';
const OUT = 'docs/cms-admin/visual-cms/CMS-COVERAGE.csv';

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? pages(p) : n === 'page.tsx' ? [p] : [];
  });
}
const routeOf = (file: string) => '/' + relative(SITE, dirname(file)).split(/[\\/]/).filter((s) => s && !/^\(.*\)$/.test(s)).join('/');

// CSV cells are sanitised against spreadsheet formula injection.
const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const records: Record<string, number> = {
  '/training/[category]': CATEGORIES.length,
  '/training/[category]/[slug]': PROGRAMMES.length,
  '/blog/[slug]': ARTICLES.length,
  '/practical-training/[slug]': LANDING_PAGES.length,
  '/free-student-tools/[tool]': STUDENT_TOOLS.length,
};

const routeFiles = pages(SITE).map((f) => ({ file: f.replace(/\\/g, '/'), route: routeOf(f) }));
const policyRoutes = new Set(POLICIES.map((p) => `/${p.slug}`));
const matchOther = (r: string) => OTHER_ROUTES.find((o) => o.route === r || (o.route.endsWith('/*') && r.startsWith(o.route.slice(0, -2))));
const layoutFor = (r: string) => TEMPLATES.find((t) => t.binding === 'layout' && t.route === r);
const entityFor = (r: string) =>
  r === '/training/[category]' ? TEMPLATES.find((t) => t.id === 'category') : r === '/training/[category]/[slug]' ? TEMPLATES.find((t) => t.id === 'programme') : r === '/blog/[slug]' ? TEMPLATES.find((t) => t.id === 'article') : undefined;

const E2E = 'tests/e2e/cms/visual-cms.spec.ts';
const EVIDENCE: Record<string, string> = {
  home: `${E2E} (edit/publish/revert; keyboard reorder)`, about: `${E2E} (edit/publish/revert)`, training: `${E2E} (edit/publish/revert)`,
  leadership: `${E2E} (edit/publish/revert)`, contact: `${E2E} (edit/publish/revert; mobile tabs)`, placements: `${E2E} (draft, publish, history, conflict)`,
  'shared-footer': `${E2E} (two routes + affected pages)`, programme: `${E2E} (heading, photo, video, rollback)`,
  'tool-career-path-finder': `${E2E} (edit/publish/revert)`, 'policy-privacy-policy': `${E2E} (edit/publish/revert)`,
};
const rows: string[][] = [];
const unclassified: string[] = [];
let routesVisual = 0;
for (const { file, route } of routeFiles.sort((a, b) => a.route.localeCompare(b.route))) {
  const t = layoutFor(route) ?? entityFor(route) ?? (route === '/free-student-tools/[tool]' ? TEMPLATES.find((x) => x.id.startsWith('tool-')) : undefined) ?? (policyRoutes.has(route) ? TEMPLATES.find((x) => x.id === `policy-${route.slice(1)}`) : undefined);
  const other = matchOther(route);
  const status = t ? 'visual-cms' : other ? other.status : 'unclassified';
  if (status === 'visual-cms') routesVisual++;
  if (status === 'unclassified') unclassified.push(route);
  rows.push(['route', route, t?.id ?? '', '', '', t?.label ?? other?.label ?? '', file + (records[route] ? ` (${records[route]} records)` : ''), t ? (t.binding === 'entity' ? '/admin/cms' : `/admin/cms/edit?page=t:${t.id}`) : '', '', status, t ? EVIDENCE[t.id] ?? '' : '', t ? (t.note ?? '') : (other?.reason ?? 'Not yet classified')].map(String));
}

let sections = 0;
const control = { editable: 0, partial: 0, code: 0 };
const sharedSeen = new Set<string>();
for (const t of TEMPLATES) {
  for (const s of t.sections) {
    if (s.shared) {
      if (sharedSeen.has(s.id)) continue;
      sharedSeen.add(s.id);
    }
    sections++;
    control[s.control]++;
    const editor = t.binding === 'entity' ? '/admin/cms (open the record)' : `/admin/cms/edit?page=t:${t.id}`;
    const scope = s.shared ? 'every page' : t.binding === 'shared' ? 'every page' : t.binding === 'entity' ? 'per record' : 'this page';
    const evidence = EVIDENCE[t.id] ?? 'tests/unit/visual-cms.test.ts (defaults validate)';
    if (!s.fields.length) rows.push(['section', t.binding === 'shared' ? 'every page' : t.route, t.id, s.id, '', s.label, s.control === 'code' ? 'code (component)' : 'shared template', editor, scope, s.control, evidence, s.codeNote ?? (s.shared ? 'Edited once in its own shared template.' : '')]);
    for (const f of s.fields) rows.push(['field', t.binding === 'shared' ? 'every page' : t.route, t.id, s.id, f.id, `${s.label}: ${f.label}`, t.binding === 'entity' ? 'CMS record' : 'code default, CMS override when published', editor, scope, s.control, evidence, s.control === 'partial' ? (s.codeNote ?? '') : '']);
  }
}

const header = ['type', 'route_or_template', 'template', 'section', 'field', 'label', 'current_source', 'editor_link', 'shared_scope', 'status', 'test_evidence', 'remaining_reason'];
const totals0 = [
  ['denominator', 'routes', '', '', `${routeFiles.length} public route files under app/(site)`, `${routesVisual} in visual CMS`, '', '', '', `${routeFiles.length - routesVisual - unclassified.length} utility/legacy/private with a stated reason; ${unclassified.length} unclassified`],
  ['denominator', 'sections', '', '', `${sections} template sections (shared header/footer counted once)`, `${control.editable} editable / ${control.partial} copy-editable / ${control.code} code-controlled`, '', '', '', 'Per-template rows follow.'],
];
const totals = totals0.map((r) => [r[0], r[1], '', '', '', r[4], '', '', '', r[5], '', r[9]]);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, [header, ...totals, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n');
console.log(`routes ${routeFiles.length} (visual ${routesVisual}, unclassified ${unclassified.length}); sections ${sections} (${control.editable} editable, ${control.partial} partial, ${control.code} code) -> ${OUT}`);
if (unclassified.length) console.log('unclassified:', unclassified.join(' '));
if (process.argv.includes('--check') && unclassified.length) process.exit(1);
