import { describe, expect, it } from 'vitest';
import { buildMetadata } from '../../apps/web/src/lib/seo';
import { HOME_PAGE_DEFAULT } from '../../apps/web/src/lib/cms/kinds';
import { TEMPLATE_BY_ID } from '../../apps/web/src/lib/cms/visual/templates';
import { CATEGORIES, PROGRAMMES } from '@hrri/content';

const seo = { description: 'A description long enough for the test.', path: '/training/hr/payroll' };
const abs = (m: ReturnType<typeof buildMetadata>) => (m.title as { absolute: string }).absolute;

describe('brand-free keyword titles', () => {
  it('emits the page title as is, with no brand suffix', () => {
    const m = buildMetadata({ ...seo, title: 'Payroll Training in Pune – Advanced Payroll Certification' });
    expect(abs(m)).toBe('Payroll Training in Pune – Advanced Payroll Certification');
    expect(m.openGraph?.title).toBe(abs(m));
    expect(m.twitter?.title).toBe(abs(m));
  });
  it.each(['HR Remedy India Education', 'HR Remedy India', 'HR Remedy'])('drops a trailing "| %s"', (b) => {
    expect(abs(buildMetadata({ ...seo, title: `HR Audit Training | ${b}` }))).toBe('HR Audit Training');
  });
  it('keeps a brand that is part of the page subject', () => {
    expect(abs(buildMetadata({ ...seo, title: 'About HR Remedy India' }))).toBe('About HR Remedy India');
  });
  it('keeps the brand in the homepage title', () => {
    expect(abs(buildMetadata({ ...seo, path: '/', title: HOME_PAGE_DEFAULT.seo.title }))).toBe('Practical Training Institute in Pune – HR Remedy India');
  });
  it.each([
    ['training', 'Practical Training Programmes'],
    ['about', 'About HR Remedy India'],
    ['contact', 'Contact Us'],
    ['faq', 'Frequently Asked Questions'],
    ['blog', 'Career Guides and Practical Advice'],
    ['placements', 'Placements & Career Support'],
    ['counselling', 'Free Career Counselling'],
    ['industry-connections', 'Industry Connections'],
    ['certifications', 'Certifications, Awards and Recognition'],
    ['methodology', 'Training Methodology'],
    ['experts', 'Industry Expert Trainers'],
    ['leadership', 'Leadership and Company History'],
    ['tools', 'Free Career Tools for Students'],
  ])('gives the %s page one approved text for its H1 and SEO title', (id, text) => {
    const t = TEMPLATE_BY_ID[id];
    const h1 = t.sections.find((s) => s.id === 'hero')!.fields.find((f) => f.id === 'title')!.default;
    expect([h1, t.seo.title]).toEqual([text, text]);
  });
  it('has no brand in any published programme or category title in the content registry', () => {
    for (const p of PROGRAMMES) expect(p.seo.title, p.slug).not.toMatch(/HR Remedy/i);
    for (const c of CATEGORIES.filter((c) => c.status === 'published')) expect(c.seo.title, c.slug).not.toMatch(/HR Remedy/i);
  });
});
