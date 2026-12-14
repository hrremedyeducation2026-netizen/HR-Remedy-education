import { describe, expect, it } from 'vitest';
import { spamScore } from '@hrri/core';
import { enquirySchema } from '@hrri/shared';

const base = enquirySchema.parse({ fullName: 'Asha Patil', mobile: '9876543210', email: 'a@example.com', consent: true, elapsedMs: 12_000 });

describe('spam scoring', () => {
  it('lets a normal enquiry through', () => expect(spamScore(base)).toBeLessThan(3));
  it('drops filled honeypots', () => expect(spamScore({ ...base, website: 'x' })).toBeGreaterThanOrEqual(3));
  it('drops instant submissions', () => expect(spamScore({ ...base, elapsedMs: 400 })).toBeGreaterThanOrEqual(3));
  it('drops link-stuffed spam messages', () => expect(spamScore({ ...base, message: 'cheap seo services http://a.example http://b.example' })).toBeGreaterThanOrEqual(3));
});
