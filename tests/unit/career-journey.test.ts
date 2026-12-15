import { describe, expect, it } from 'vitest';
import { CHAPTERS, NUMERIC_KEYS, QUALITY } from '../../apps/web/src/animations/three/journeyConfig';
import { SCENE_COUNT } from '../../apps/web/src/animations/three/sceneData';
import { SPECIALISATIONS, skillId, skillItems } from '../../apps/web/src/lib/proto/placements';

describe('Career Journey chapters', () => {
  it('has one chapter per homepage scene, in order', () => {
    expect(CHAPTERS).toHaveLength(SCENE_COUNT);
    CHAPTERS.forEach((c, i) => expect(c.scene).toBe(i));
  });

  it('keeps every animated value finite and emphasis values within 0 … 1', () => {
    const unit = ['laptop', 'cap', 'capLift', 'chart', 'icons', 'bulb', 'books', 'path', 'gold', 'warm', 'presence'] as const;
    for (const c of CHAPTERS) {
      for (const k of NUMERIC_KEYS) expect(Number.isFinite(c[k])).toBe(true);
      for (const k of unit) {
        expect(c[k]).toBeGreaterThanOrEqual(0);
        expect(c[k]).toBeLessThanOrEqual(1);
      }
      expect(c.screenMode).toBeGreaterThanOrEqual(0);
      expect(c.screenMode).toBeLessThanOrEqual(2);
    }
  });

  it('completes the gold career path at the enquiry and grows the chart by placements', () => {
    expect(CHAPTERS.at(-1)!.gold).toBe(1);
    expect(CHAPTERS.find((c) => c.section === 'placements')!.chart).toBe(1);
    expect(CHAPTERS.find((c) => c.section === 'training-explorer')!.laptop).toBe(1);
    expect(CHAPTERS.find((c) => c.section === 'student-success')!.cap).toBe(1);
  });

  it('never renders while idle and caps the pixel ratio', () => {
    for (const q of Object.values(QUALITY)) {
      expect(q.idle).toBe(false);
      expect(q.dpr).toBeLessThanOrEqual(1.5);
    }
  });
});

describe('skill items', () => {
  it('lists every Human Resources skill alike, with no highlighted skill', () => {
    const hr = SPECIALISATIONS.find((s) => s.id === 'hr');
    const items = skillItems(hr);
    expect(items.map((s) => s.label)).toEqual(hr!.skills);
    expect(items.every((s) => Object.keys(s).sort().join() === 'id,label')).toBe(true);
  });

  it('builds stable ids', () => {
    expect(skillId('Payroll in Excel')).toBe('payroll-in-excel');
    expect(skillId('CI/CD')).toBe('ci-cd');
  });
});
