import { describe, expect, it } from 'vitest';
import { enquirySchema, hasPermission, homeForRoles, passwordSchema, registerSchema } from '@hrri/shared';

const valid = { type: 'counselling', fullName: 'Asha Patil', mobile: '+91 98765 43210', email: 'Asha@Example.com', consent: true };

describe('enquiry validation', () => {
  it('accepts a normal enquiry and normalises fields', () => {
    const r = enquirySchema.parse(valid);
    expect(r.email).toBe('asha@example.com');
    expect(r.mobile).toMatch(/9876543210$/);
  });
  it('requires consent and a valid Indian mobile', () => {
    expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, mobile: '12345' }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, mobile: '5876543210' }).success).toBe(false);
  });
  it('never rejects a filled honeypot (spam is dropped silently server-side)', () => {
    expect(enquirySchema.safeParse({ ...valid, website: 'http://bot.example' }).success).toBe(true);
  });
});

describe('accounts and roles', () => {
  it('enforces password strength', () => {
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('onlyletterslong').success).toBe(false);
    expect(passwordSchema.safeParse('letters-and-123').success).toBe(true);
  });
  it('requires explicit consent to register', () => {
    expect(registerSchema.safeParse({ fullName: 'Asha Patil', email: 'a@b.co', mobile: '9876543210', password: 'letters-and-123', consent: false }).success).toBe(false);
  });
  it('grants permissions by role and routes users home', () => {
    expect(hasPermission(['admin'], 'anything:delete')).toBe(true);
    expect(hasPermission(['counsellor'], 'leads:write')).toBe(true);
    expect(hasPermission(['counsellor'], 'orders:read')).toBe(false);
    expect(hasPermission(['student'], 'leads:read')).toBe(false);
    expect(homeForRoles(['student'])).toBe('/dashboard');
    expect(homeForRoles(['counsellor'])).toBe('/counsellor');
  });
});
