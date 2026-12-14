/**
 * Price calculation used by the API (authoritative) and mirrored in the checkout UI (display only).
 * All amounts are integer paise to avoid floating point errors.
 */
export interface CouponRule {
  code: string;
  kind: 'percent' | 'flat';
  value: number; // percent (1-100) or paise
  maxDiscountPaise?: number | null;
  minAmountPaise?: number | null;
}

export interface PriceBreakdown {
  basePaise: number;
  discountPaise: number;
  taxablePaise: number;
  gstPaise: number;
  totalPaise: number;
  gstRate: number;
}

export function applyCoupon(basePaise: number, coupon?: CouponRule | null): number {
  if (!coupon) return 0;
  if (coupon.minAmountPaise && basePaise < coupon.minAmountPaise) return 0;
  let discount = coupon.kind === 'percent' ? Math.floor((basePaise * Math.min(Math.max(coupon.value, 0), 100)) / 100) : coupon.value;
  if (coupon.maxDiscountPaise) discount = Math.min(discount, coupon.maxDiscountPaise);
  return Math.max(0, Math.min(discount, basePaise));
}

/** gstRate is configurable (siteSettings.gstRate). Fees are treated as GST-exclusive unless gstInclusive. */
export function calculatePrice(basePaise: number, coupon: CouponRule | null, gstRate = 0.18, gstInclusive = false): PriceBreakdown {
  if (!Number.isInteger(basePaise) || basePaise < 0) throw new Error('Invalid base amount');
  const discountPaise = applyCoupon(basePaise, coupon);
  const afterDiscount = basePaise - discountPaise;
  if (gstInclusive) {
    const taxablePaise = Math.round(afterDiscount / (1 + gstRate));
    return { basePaise, discountPaise, taxablePaise, gstPaise: afterDiscount - taxablePaise, totalPaise: afterDiscount, gstRate };
  }
  const gstPaise = Math.round(afterDiscount * gstRate);
  return { basePaise, discountPaise, taxablePaise: afterDiscount, gstPaise, totalPaise: afterDiscount + gstPaise, gstRate };
}

export function formatInr(paise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100);
}
