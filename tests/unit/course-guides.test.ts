import { describe, expect, it } from 'vitest';
import { ARTICLES, CATEGORIES, KEYWORD_PAGES, LANDING_PAGES, MOVED_PAGES, COURSE_GUIDE_PAGES, PROGRAMMES, SUPPORT_CONTENT, TOPIC_GUIDE_PAGES, cataloguePath, getLandingPage, keywordPath, publicPath, withSupport } from '@hrri/content';

const ARTICLE = 'digital-marketing-career-scope';
const GUIDES = [...COURSE_GUIDE_PAGES, ...TOPIC_GUIDE_PAGES];

/** Every section heading and question on a page. */
function textsOf(page: string): string[] {
  const l = getLandingPage(page);
  if (l) return [...l.sections.map((s) => s.heading), ...l.faqs.map((f) => f.q)];
  const [, , area, slug] = (cataloguePath(page) ?? page).split('/');
  const own = slug ? PROGRAMMES.find((p) => p.categorySlug === area && p.slug === slug) : CATEGORIES.find((c) => c.slug === area);
  const shown = withSupport({ sections: own?.sections, faqs: own?.faqs ?? [] }, page);
  return [...(shown.sections ?? []).map((s) => s.heading), ...shown.faqs.map((f) => f.q)];
}

describe('course guide pages', () => {
  it('are 29 published pages whose title, H1 and address are the keyword', () => {
    expect(GUIDES).toHaveLength(29);
    expect(KEYWORD_PAGES).toEqual(expect.arrayContaining(GUIDES));
    for (const p of GUIDES) {
      expect([p.status, p.seo.title, p.path]).toEqual(['published', p.seo.h1, keywordPath(p.seo.h1)]);
      expect(p.seo.description.length, p.path).toBeGreaterThanOrEqual(120);
      expect(p.seo.description.length, p.path).toBeLessThanOrEqual(160);
      for (const slug of p.programmeSlugs) expect(PROGRAMMES.find((x) => x.categorySlug === p.categorySlug && x.slug === slug)?.status, `${p.path} ${slug}`).toBe('published');
    }
  });

  it('are linked from at least one other page besides their area page', () => {
    const linked = new Set([...LANDING_PAGES.flatMap((p) => (p.related ?? []).filter((r) => r !== p.path)), ...Object.values(SUPPORT_CONTENT).flatMap((x) => x.related ?? [])]);
    for (const p of GUIDES) expect(linked, p.path).toContain(p.path);
  });

  it('keep "in" only in the registered addresses', () => {
    expect(keywordPath('HR Analytics Course in Pune')).toBe('/hr-analytics-course-in-pune');
    expect(keywordPath('QA QC Course in Pune')).toBe('/qa-qc-course-in-pune');
    expect(keywordPath('Payroll Training in Pune')).toBe('/payroll-training-pune');
  });
});

it('keeps the career article a draft until it is published in the CMS, and links to it nowhere', () => {
  expect(ARTICLES.find((a) => a.slug === ARTICLE)?.status).toBe('draft');
  expect(JSON.stringify([LANDING_PAGES, SUPPORT_CONTENT, PROGRAMMES, CATEGORIES, ARTICLES.filter((a) => a.slug !== ARTICLE)])).not.toContain(ARTICLE);
});

it('sends both old HR Training in Pune addresses straight to the page', () => {
  for (const from of ['/hr-training-in-pune', '/training/hr/pune']) {
    expect(MOVED_PAGES.filter((m) => m.source === from)).toEqual([{ source: from, destination: '/hr-training-pune' }]);
    expect(publicPath(publicPath(from))).toBe('/hr-training-pune');
  }
});

it('describes programmes in plain words, and leaves the length of the two HR programmes to the training desk', () => {
  const copy = JSON.stringify([LANDING_PAGES, SUPPORT_CONTENT, CATEGORIES, ARTICLES]);
  expect(copy).not.toMatch(/\b(nine|9)[ -]months?\b|100\+ hours/i);
  expect(copy).not.toMatch(/(is|are|was|,|;) published as|official (page|site|syllabus|programme page)|as published/i);
});

describe('support text', () => {
  it('belongs to pages that exist, and links only to pages that exist', () => {
    for (const [page, x] of Object.entries(SUPPORT_CONTENT)) {
      expect(getLandingPage(page)?.status === 'published' || !!cataloguePath(page) || PROGRAMMES.some((p) => p.status === 'published' && page === `/training/${p.categorySlug}/${p.slug}`), page).toBe(true);
      for (const r of x.related ?? []) expect((getLandingPage(r) ?? ARTICLES.find((a) => r === `/blog/${a.slug}`))?.status, `${page} > ${r}`).toBe('published');
    }
  });

  it('links every page about an outside certificate to the pages its facts were read on, also after staff save the page', () => {
    for (const path of ['/digital-marketing-certification', '/medical-coding-certification', '/shrm-certification-india', '/corporate-hr-training-programs', '/hplc-training-course-guide', '/computer-system-validation-training-guide', '/courses-after-b-pharmacy', '/clinical-research-vs-pharmacovigilance', '/clinical-sas-course-guide', '/hrms-training-guide']) {
      const page = getLandingPage(path)!;
      expect(page.sources?.length, path).toBeGreaterThan(0);
      expect(withSupport({ ...page, sources: undefined, supportInCms: true }, path).sources).toEqual(page.sources);
    }
    for (const x of Object.values(SUPPORT_CONTENT).flatMap((y) => y.sources ?? [])) expect(x.url).toMatch(/^https:\/\//);
  });

  it('is on a page once, however often it is added', () => {
    for (const p of LANDING_PAGES.filter((x) => SUPPORT_CONTENT[x.path])) {
      expect(withSupport(p, p.path)).toEqual(p);
      const texts = textsOf(p.path);
      expect(new Set(texts).size, p.path).toBe(texts.length);
    }
  });

  it('carries no internal notes, fees, percentages or promises', () => {
    const copy = JSON.stringify([GUIDES, SUPPORT_CONTENT, ARTICLES.find((a) => a.slug === ARTICLE)]);
    expect(copy).not.toMatch(/hrremedyindia\.com|hrremedy\.com|as per the|published as|sourced from|original website|trainer confirmation|to be confirmed|localhost/i);
    expect(copy).not.toMatch(/₹|\bRs\.?\s?\d|\d+\s?lpa|\d+%|100% placement|guaranteed (job|placement)/i);
  });
});
