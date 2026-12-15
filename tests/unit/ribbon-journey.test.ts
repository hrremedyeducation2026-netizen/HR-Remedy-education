import { describe, expect, it } from 'vitest';
import { CAMERA_KEYS, CHAPTERS, GOLD_KEYS, cameraOffset, interpolate, linkOrder } from '../../apps/web/src/components/career-journey/chapters';
import { lightAt, parseField, renderGold } from '../../apps/web/src/components/career-journey/goldLight';
import { ART } from '../../apps/web/src/components/career-journey/geometry';

describe('Unfolding Career Journey timeline', () => {
  it('splits 0…1 into contiguous chapters in story order', () => {
    const order = ['intro', 'technology', 'healthcare', 'supplyChain', 'business', 'complete'] as const;
    let at = 0;
    for (const id of order) {
      expect(CHAPTERS[id][0]).toBeCloseTo(at);
      expect(CHAPTERS[id][1]).toBeGreaterThan(CHAPTERS[id][0]);
      at = CHAPTERS[id][1];
    }
    expect(at).toBe(1);
  });

  it('moves the gold light forward only, from the top curl past the lower tail', () => {
    let prev = -Infinity;
    for (let p = 0; p <= 1.0001; p += 0.01) {
      const v = interpolate(GOLD_KEYS, p);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
    expect(interpolate(GOLD_KEYS, 0)).toBeLessThan(0.05);
    expect(interpolate(GOLD_KEYS, 1)).toBeGreaterThan(1);
  });

  it('keeps the camera restrained and the sculpture in frame', () => {
    for (const k of CAMERA_KEYS) {
      expect(k.scale).toBeGreaterThan(0.98);
      expect(k.scale).toBeLessThanOrEqual(1.05);
      const [dx, dy] = cameraOffset(k.focus, k.scale, [ART.width, ART.height]);
      // Never shift by more than the extra margin the zoom creates.
      expect(Math.abs(dx)).toBeLessThanOrEqual((ART.width * Math.abs(k.scale - 1)) / 2 + 1e-6);
      expect(Math.abs(dy)).toBeLessThanOrEqual((ART.height * Math.abs(k.scale - 1)) / 2 + 1e-6);
    }
    cameraOffset([533, 410.5], 1.04, [1066, 821]).forEach((v) => expect(v).toBeCloseTo(0));
  });

  it('develops every network link exactly once, starting at the console', () => {
    const order = linkOrder(ART.network.links, ART.network.origin);
    expect(new Set(order).size).toBe(ART.network.links.length);
    expect(ART.network.links[order[0]]).toContain(ART.network.origin);
  });
});

describe('gold edge light', () => {
  it('peaks at the head and leaves a soft trail behind it, nothing ahead', () => {
    expect(lightAt(0.5, 0.5)).toBe(1);
    expect(lightAt(0.3, 0.5)).toBeGreaterThan(0.15);
    expect(lightAt(0.3, 0.5)).toBeLessThan(0.3);
    expect(lightAt(0.8, 0.5)).toBeLessThan(0.001);
  });

  it('parses the field and writes alpha only where the ribbon edge glows', () => {
    // 3 pixels: no glow, glow at t=0, glow at t=1.
    const src = new Uint8ClampedArray([0, 0, 0, 255, 0, 255, 0, 255, 255, 128, 0, 255]);
    const field = parseField(src, 3, 1);
    expect(field.offsets.length).toBe(2);
    const out = new Uint8ClampedArray(12);
    renderGold(field, out, 0, 1);
    expect(out[3]).toBe(0);
    expect(out[7]).toBe(255);
    expect(out[11]).toBe(0);
    renderGold(field, out, 0, 0);
    expect(out[7]).toBe(0);
  });

  it('downsamples by glow-weighted position, so dark fringes never shift the light', () => {
    // 2x1 image, one block: a glowing pixel at t=1 next to a dark pixel (position 0, no glow).
    const src = new Uint8ClampedArray([255, 200, 0, 255, 0, 0, 0, 255]);
    const field = parseField(src, 2, 1, 2);
    expect(field.width).toBe(1);
    expect(field.offsets.length).toBe(1);
    expect(field.position[0]).toBeCloseTo(1);
    expect(field.strength[0]).toBeCloseTo(100 / 255);
  });
});
