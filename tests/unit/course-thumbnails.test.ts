import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PROGRAMMES } from '@hrri/content';

const map = JSON.parse(readFileSync(path.resolve(__dirname, '../../packages/content/data/course-thumbnails.json'), 'utf8')) as Record<string, { file: string; alt: string; ready: boolean }>;
const dir = path.resolve(__dirname, '../../apps/web/public/assets/course-thumbs');

describe('course thumbnail mapping', () => {
  it('maps every programme (published and draft) to its own thumbnail file', () => {
    for (const p of PROGRAMMES) expect(map[`${p.categorySlug}/${p.slug}`], `${p.categorySlug}/${p.slug}`).toBeDefined();
    expect(Object.keys(map)).toHaveLength(PROGRAMMES.length);
  });

  it('never reuses a file name and has descriptive alt text', () => {
    const files = Object.values(map).map((v) => v.file);
    expect(new Set(files).size).toBe(files.length);
    for (const v of Object.values(map)) {
      expect(v.file).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.webp$/);
      expect(v.alt.length).toBeGreaterThan(15);
    }
  });

  it('only marks artwork ready when the file exists, and only then exposes it on the programme', () => {
    for (const p of PROGRAMMES) {
      const m = map[`${p.categorySlug}/${p.slug}`];
      if (m.ready) expect(existsSync(path.join(dir, m.file)), m.file).toBe(true);
      expect(Boolean(p.thumbnail), `${p.slug} thumbnail only when ready`).toBe(m.ready);
    }
  });

  it('keeps the original photos as a separate gallery (published programmes)', () => {
    for (const p of PROGRAMMES.filter((x) => x.status === 'published')) {
      expect(p.gallery?.length ?? 0, p.slug).toBeGreaterThan(0);
      expect(p.gallery).not.toContain(p.thumbnail?.src);
    }
  });
});
