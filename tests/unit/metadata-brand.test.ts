import { describe, expect, it } from 'vitest';
import { buildMetadata } from '../../apps/web/src/lib/seo';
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
  it('keeps a brand that is part of the page subject and adds one only when asked', () => {
    expect(abs(buildMetadata({ ...seo, title: 'About HR Remedy India' }))).toBe('About HR Remedy India');
    expect(abs(buildMetadata({ ...seo, title: 'Contact & Location', brand: true }))).toBe('Contact & Location | HR Remedy India Education');
  });
  it('has no brand in any published programme or category title in the content registry', () => {
    for (const p of PROGRAMMES) expect(p.seoTitle ?? '', p.slug).not.toMatch(/HR Remedy/i);
    for (const c of CATEGORIES.filter((c) => c.status === 'published')) expect(c.seo.title, c.slug).not.toMatch(/HR Remedy/i);
  });
});
