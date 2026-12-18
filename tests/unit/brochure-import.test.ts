import { describe, expect, it } from 'vitest';
import { BROCHURE_OVERLAYS, PROGRAMMES, PUBLISHED_PROGRAMMES } from '@hrri/content';
import { validateDocument } from '../../apps/web/src/lib/cms/kinds';
import { planDraftUpdate } from '../../scripts/cms/brochure-sync';

const fieldsFor = (slug: string) => {
  const p = PROGRAMMES.find((x) => x.slug === slug)!;
  return Object.fromEntries(['modules', 'highlights', 'tools', 'projects', 'careerNote', 'assessment', 'brochureSource', 'duration', 'suits'].map((k) => [k, (p as any)[k] ?? null]));
};

describe('brochure content', () => {
  it('maps every overlay to one catalogue programme and keeps drafts unpublished', () => {
    expect(BROCHURE_OVERLAYS).toHaveLength(14);
    for (const o of BROCHURE_OVERLAYS) {
      const matches = PROGRAMMES.filter((p) => p.slug === o.slug);
      expect(matches, o.slug).toHaveLength(1);
      expect(matches[0].categorySlug).toBe(o.categorySlug);
      expect(matches[0].modules.length).toBeGreaterThan(0);
      if (o.action === 'new') {
        expect(matches[0].status).toBe('draft');
        expect(PUBLISHED_PROGRAMMES.some((p) => p.slug === o.slug)).toBe(false);
      }
    }
  });

  it('every programme is a valid CMS document', () => {
    for (const o of BROCHURE_OVERLAYS) {
      const { status, categorySlug, updatedAt, ...data } = PROGRAMMES.find((p) => p.slug === o.slug)! as any;
      const v = validateDocument('programme', { ...data, sortOrder: 0, featured: false });
      expect(v.ok, `${o.slug} ${JSON.stringify((v as any).errors ?? {})}`).toBe(true);
    }
  });

  it('keeps the brochure module hours', () => {
    const hours = (s: string) => PROGRAMMES.find((p) => p.slug === s)!.modules.map((m) => m.hours ?? 0);
    expect(hours('generalist')).toEqual([20, 22, 2, 24, 2]);
    expect(hours('pg-diploma-hrm')).toEqual([8, 20, 22, 2, 24, 2, 16, 18, 12, 6]);
    expect(hours('entrepreneurship-training')).toEqual([10, 10, 10, 10, 20, 10, 10, 20, 10, 20, 20]);
  });

  it('does not carry conflicting contacts, unverified fees or placement statistics into content', () => {
    const text = JSON.stringify(BROCHURE_OVERLAYS);
    expect(text).not.toMatch(/9689880306|hrremedyindi\.com|Enquiry@hrremedyindia|9175111624/i);
    expect(text).not.toMatch(/1,60,000|90%|1 lac|50,000\+|10,000\+/);
    for (const p of PROGRAMMES) expect(p.fee, p.slug).toBeNull();
  });

  it('never replaces a published duration', () => {
    expect(PROGRAMMES.find((p) => p.slug === 'generalist')!.duration).toBe('100+ hours of learning');
    expect(PROGRAMMES.find((p) => p.slug === 'pg-diploma-hrm')!.duration).toMatch(/9 months/);
    expect(PROGRAMMES.find((p) => p.slug === 'digital-marketing-with-ai')!.duration).toBe('3 Months');
  });
});

describe('draft sync guard', () => {
  const fields = fieldsFor('generalist');
  const fresh = { title: 'x', modules: [{ title: 'old', items: [] }], duration: '100+ hours of learning' };

  it('writes into an untouched first-time draft, keeping the existing duration', () => {
    const plan = planDraftUpdate(fresh, 1, null, fields);
    expect(plan.action).toBe('write');
    if (plan.action === 'write') {
      expect(plan.next.duration).toBe('100+ hours of learning');
      expect((plan.next.modules as unknown[]).length).toBe(5);
      expect(plan.next.title).toBe('x');
    }
  });

  it('second run changes nothing', () => {
    const first = planDraftUpdate(fresh, 1, null, fields);
    if (first.action !== 'write') throw new Error('expected a write');
    expect(planDraftUpdate(first.next, 2, null, fields).action).toBe('same');
  });

  it('leaves editor changes alone, before and after an import', () => {
    expect(planDraftUpdate(fresh, 3, 'user-1', fields).action).toBe('skip-edited');
    const first = planDraftUpdate(fresh, 1, null, fields);
    if (first.action !== 'write') throw new Error('expected a write');
    const edited = { ...first.next, highlights: ['Edited by an editor'] };
    expect(planDraftUpdate(edited, 3, 'user-1', { ...fields, tools: ['New tool'] }).action).toBe('skip-edited');
  });

  it('a CMS re-save that only fills blank optional fields is not an edit', () => {
    const first = planDraftUpdate(fresh, 1, null, fields);
    if (first.action !== 'write') throw new Error('expected a write');
    const resaved = { ...first.next, modules: (first.next.modules as any[]).map((m) => ({ hours: null, objective: '', groups: [], keyTopics: [], tools: [], ...m })), title: 'Edited heading' };
    expect(planDraftUpdate(resaved, 3, 'user-1', fields).action).toBe('same');
  });

  it('applies a changed overlay to a draft nobody edited', () => {
    const first = planDraftUpdate(fresh, 1, null, fields);
    if (first.action !== 'write') throw new Error('expected a write');
    const again = planDraftUpdate(first.next, 2, null, { ...fields, tools: ['Updated tool'] });
    expect(again.action).toBe('write');
  });
});
