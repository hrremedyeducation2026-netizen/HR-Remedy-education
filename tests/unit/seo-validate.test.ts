import { expect, it } from 'vitest';
import { checkPage, checkSite, parsePage } from '../../scripts/seo/validate';

const ORIGIN = 'https://www.example.test';
const faq = { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Is it live?', acceptedAnswer: { '@type': 'Answer', text: 'Yes, it is.' } }] };
const html = ({ title = 'Title', description = 'd'.repeat(120), canonical = `${ORIGIN}/a`, body = '', ld = faq as object } = {}) =>
  `<html lang="en"><head><title>${title}</title><meta name="description" content="${description}"><meta property="og:image" content="/x.png"><link rel="canonical" href="${canonical}"><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
   <body><main><h1>${title}</h1><h2>Is it live?</h2><p>Yes, it is.</p><p>${'word '.repeat(220)}</p>${body}</main></body></html>`;
const messages = (h: string, status = 200, to = '') => checkPage(parsePage('/a', status, to, h), ORIGIN).map((f) => `${f.level} ${f.message}`);

it('accepts a sound page', () => expect(messages(html())).toEqual([]));

it('reports what would harm a page in search', () => {
  expect(messages('', 404)).toEqual(['error answers 404']);
  expect(messages(html({ canonical: `${ORIGIN}/b` })).join()).toContain('canonical is');
  expect(messages(html({ description: 'd'.repeat(170) }))).toEqual(['warn description has 170 characters']);
  expect(messages(html({ body: '<h1>Two</h1><img src="/p.png"><h4>Deep</h4><p>To be confirmed</p>' })).join()).toMatch(/2 H1.*no alt.*staff wording/s);
  expect(messages(html({ ld: { ...faq, mainEntity: [{ '@type': 'Question', name: 'Hidden question?', acceptedAnswer: { text: 'No.' } }] } })).join()).toContain('FAQ is not visible');
  expect(messages(html({ ld: { '@type': 'Course', name: 'x', description: 'y', provider: {}, hasCourseInstance: { courseWorkload: '3 months' }, aggregateRating: { ratingValue: 5 } } })).join()).toMatch(/aggregateRating.*ISO 8601/s);
});

it('reports two pages with the same title', () => {
  const pages = ['/a', '/b'].map((p) => parsePage(p, 200, '', html()));
  expect(checkSite(pages).filter((f) => f.level === 'error').map((f) => f.message).join()).toMatch(/same title as \/b.*same description.*same H1/s);
});
