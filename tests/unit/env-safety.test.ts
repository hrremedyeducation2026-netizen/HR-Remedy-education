import { describe, expect, it } from 'vitest';
import { loadEnv } from '@hrri/core';

const prod = {
  APP_ENV: 'production',
  NODE_ENV: 'production',
  SESSION_SECRET: 'x'.repeat(48),
  REVALIDATE_SECRET: 'y'.repeat(32),
  MONGODB_URI: 'mongodb+srv://cluster.example.net/hrri',
  PAYMENT_PROVIDER: 'razorpay',
  RAZORPAY_KEY_ID: 'rzp_live_x',
  RAZORPAY_KEY_SECRET: 's',
  RAZORPAY_WEBHOOK_SECRET: 'w',
  EMAIL_PROVIDER: 'emailjs',
  EMAILJS_SERVICE_ID: 'a',
  EMAILJS_PUBLIC_KEY: 'b',
  EMAILJS_PRIVATE_KEY: 'c',
  EMAILJS_TEMPLATE_STAFF: 'd',
  STORAGE_DRIVER: 's3',
};

describe('production environment safety', () => {
  it('accepts a complete production configuration', () => {
    expect(() => loadEnv(prod as NodeJS.ProcessEnv)).not.toThrow();
  });
  it.each([
    ['simulated payments', { PAYMENT_PROVIDER: 'mock' }, /PAYMENT_PROVIDER=mock/],
    ['captured email', { EMAIL_PROVIDER: 'capture' }, /EMAIL_PROVIDER=capture/],
    ['development secrets', { SESSION_SECRET: 'dev-only-session-secret-change-me-0123456789' }, /SESSION_SECRET/],
    ['a local database', { MONGODB_URI: 'mongodb://127.0.0.1:27017/x' }, /local database/],
    ['local file storage', { STORAGE_DRIVER: 'local' }, /STORAGE_DRIVER=local/],
    ['missing webhook secret', { RAZORPAY_WEBHOOK_SECRET: undefined }, /RAZORPAY_WEBHOOK_SECRET/],
  ])('refuses %s', (_label, override, message) => {
    expect(() => loadEnv({ ...prod, ...override } as NodeJS.ProcessEnv)).toThrow(message);
  });
});
