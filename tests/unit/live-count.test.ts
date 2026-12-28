import { describe, expect, it } from 'vitest';
import { getLandingPage, HR_COUNT, LANDING_PAGES, PROGRAMMES, withLiveHrProgrammes } from '@hrri/content';

const all = PROGRAMMES.filter((p) => p.status === 'published');
const PATHS = ['/hr-courses', '/hr-courses-in-pune', '/hr-training-institute-pune', '/hr-training-online-classes', '/hr-courses-pune'];
const SAID = /\b([a-z]+|\d+) (?:published )?HR programmes\b/gi;
const pages = (live: typeof all) => PATHS.map((path) => JSON.stringify(withLiveHrProgrammes(getLandingPage(path)!, live)));

describe('number of HR programmes in the page texts', () => {
  it('is the number published in the repository when the CMS is off', () => {
    expect(all.filter((p) => p.categorySlug === 'hr')).toHaveLength(12);
    expect(HR_COUNT).toBe('twelve');
    for (const t of pages(all)) expect(t).toMatch(/twelve (published )?HR programmes/i);
  });

  it('follows the programmes that are published now, and lists no other programme', () => {
    const live = all.filter((p) => p.slug !== 'generalist');
    for (const t of pages(live)) {
      expect(t).toMatch(/eleven (published )?HR programmes/i);
      expect(t).not.toMatch(/twelve/i);
      const bullets = [...t.matchAll(/"bullets":\[.*?\]/g)].join(' ');
      expect(bullets).not.toMatch(/"(\w+: )?HR Generalist Practical Training/);
      expect(t).not.toContain('including HR Generalist');
    }
  });

  it('leaves the text alone when no HR programme could be read', () => {
    expect(withLiveHrProgrammes(getLandingPage('/hr-courses')!, [])).toEqual(getLandingPage('/hr-courses'));
  });

  it('also corrects the number in a text that is stored in the CMS, and keeps capitals', () => {
    const live = all.filter((p) => p.slug !== 'generalist');
    expect(withLiveHrProgrammes({ a: 'Twelve HR programmes are published.', b: ['All twelve published HR programmes', 'twelve workplace skills'] }, live)).toEqual({ a: 'Eleven HR programmes are published.', b: ['All eleven published HR programmes', 'twelve workplace skills'] });
  });

  it('is not typed by hand in any other page', () => {
    const typed = LANDING_PAGES.filter((p) => !PATHS.includes(p.path) && [...JSON.stringify(p).matchAll(SAID)].some((m) => /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen)$/i.test(m[1])));
    expect(typed.map((p) => p.path)).toEqual([]);
  });
});
