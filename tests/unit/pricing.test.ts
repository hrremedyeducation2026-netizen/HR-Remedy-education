import { describe, expect, it } from 'vitest';
import { applyCoupon, calculatePrice, formatInr } from '@hrri/shared';

describe('pricing (integer paise)', () => {
  it('adds GST on a GST-exclusive fee', () => {
    expect(calculatePrice(10_000, null, 0.18)).toEqual({ basePaise: 10_000, discountPaise: 0, taxablePaise: 10_000, gstPaise: 1_800, totalPaise: 11_800, gstRate: 0.18 });
  });
  it('applies a percent coupon before GST', () => {
    const p = calculatePrice(10_000, { code: 'T10', kind: 'percent', value: 10 }, 0.18);
    expect(p.discountPaise).toBe(1_000);
    expect(p.totalPaise).toBe(10_620);
  });
  it('splits GST out of an inclusive fee without losing a paisa', () => {
    const p = calculatePrice(11_800, null, 0.18, true);
    expect(p.totalPaise).toBe(11_800);
    expect(p.taxablePaise + p.gstPaise).toBe(11_800);
  });
  it('caps discounts and respects minimum amounts', () => {
    expect(applyCoupon(5_000, { code: 'F', kind: 'flat', value: 9_000 })).toBe(5_000);
    expect(applyCoupon(5_000, { code: 'P', kind: 'percent', value: 50, maxDiscountPaise: 1_000 })).toBe(1_000);
    expect(applyCoupon(5_000, { code: 'M', kind: 'flat', value: 500, minAmountPaise: 10_000 })).toBe(0);
    expect(applyCoupon(5_000, { code: 'X', kind: 'percent', value: 250 })).toBe(5_000);
  });
  it('rejects non-integer or negative amounts', () => {
    expect(() => calculatePrice(100.5, null)).toThrow();
    expect(() => calculatePrice(-1, null)).toThrow();
  });
  it('formats rupees for India', () => {
    expect(formatInr(1_00_000_00)).toBe('₹1,00,000');
    expect(formatInr(10_650)).toBe('₹106.50');
  });
});
