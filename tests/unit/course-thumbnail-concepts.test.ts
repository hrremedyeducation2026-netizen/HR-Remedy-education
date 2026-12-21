import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROGRAMMES } from '@hrri/content';
import map from '../../packages/content/data/course-thumbnails.json';
import { CONCEPTS } from '../../scripts/course-thumbnails/concepts';

const keys = PROGRAMMES.map((p) => `${p.categorySlug}/${p.slug}`);

describe('course thumbnail concepts', () => {
  it('has exactly one concept per programme and none extra', () => {
    expect(Object.keys(CONCEPTS).sort()).toEqual([...keys].sort());
  });
  it('gives every course its own concept, composition, alt text and filename', () => {
    for (const f of ['concept', 'comp', 'alt'] as const) expect(new Set(Object.values(CONCEPTS).map((c) => c[f].toLowerCase())).size).toBe(keys.length);
    const files = Object.values(map as Record<string, { file: string }>).map((m) => m.file);
    expect(new Set(files).size).toBe(keys.length);
  });
  it('never repeats an accent colour inside one training area', () => {
    const seen = new Set<string>();
    for (const k of keys) {
      const hex = CONCEPTS[k].accent.match(/#[0-9A-F]{6}/i)?.[0];
      expect(hex, k).toBeTruthy();
      const id = `${k.split('/')[0]}|${hex!.toUpperCase()}`;
      expect(seen.has(id), `${id} repeated`).toBe(false);
      seen.add(id);
    }
  });
  it('alt text describes the picture, with no brand, no placeholder wording', () => {
    for (const c of Object.values(CONCEPTS)) expect(c.alt).toMatch(/^Illustration of /);
    for (const c of Object.values(CONCEPTS)) expect(c.alt).not.toMatch(/HR Remedy|placeholder|thumbnail/i);
  });
  it('marks an image ready only when its file exists (verify.ts checks size, format, uniqueness)', () => {
    for (const m of Object.values(map as Record<string, { file: string; ready: boolean }>)) {
      if (m.ready) expect(existsSync(path.resolve('apps/web/public/assets/course-thumbs', m.file)), m.file).toBe(true);
    }
  });
  it('has artwork code for every concept', async () => {
    const { svgFor } = await import('../../scripts/course-thumbnails/art/render');
    for (const k of keys) expect(svgFor(k), k).toContain('<svg');
    expect(new Set(keys.map((k) => svgFor(k))).size).toBe(keys.length);
  });
});
