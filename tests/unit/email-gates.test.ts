import { afterEach, describe, expect, it, vi } from 'vitest';
import { isDemoFlag } from '../../apps/web/src/config/app';
import { emailConfig, isProductionDeployment } from '../../apps/web/src/lib/server/config';

describe('demonstration mode is opt-in only', () => {
  it.each([
    [undefined, undefined, false],
    ['', undefined, false],
    ['false', undefined, false],
    [' FALSE ', undefined, false],
    ['0', undefined, false],
    ['true', undefined, true],
    [' True ', 'preview', true],
    ['true', 'production', false],
  ])('flag %j on %j → %s', (flag, vercelEnv, expected) => expect(isDemoFlag(flag, vercelEnv)).toBe(expected));
});

describe('email delivery gate', () => {
  afterEach(() => vi.unstubAllEnvs());
  const full = { EMAILJS_SERVICE_ID: 's', EMAILJS_PUBLIC_KEY: 'p', EMAILJS_PRIVATE_KEY: 'k', EMAILJS_TEMPLATE_STAFF: 't1', EMAILJS_TEMPLATE_STUDENT: 't2' };
  const stub = (env: Record<string, string>) => {
    vi.stubEnv('VITEST', '');
    for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  };

  it('treats the Vercel production deployment as production without APP_ENV', () => {
    stub({ VERCEL_ENV: 'production', APP_ENV: '' });
    expect(isProductionDeployment()).toBe(true);
  });
  it('never treats a preview as production, even with APP_ENV=production', () => {
    stub({ VERCEL_ENV: 'preview', APP_ENV: 'production', EMAIL_PROVIDER: 'emailjs', ...full });
    expect(isProductionDeployment()).toBe(false);
    expect(emailConfig().mode).toBe('capture');
  });
  it('sends with EmailJS in production when all five keys are present', () => {
    stub({ VERCEL_ENV: 'production', EMAIL_PROVIDER: 'emailjs', ...full });
    expect(emailConfig().mode).toBe('emailjs');
  });
  it('keeps production events pending (never suppressed) when the provider is missing', () => {
    stub({ VERCEL_ENV: 'production', EMAIL_PROVIDER: '' });
    expect(emailConfig()).toEqual({ mode: 'disabled', missing: ['EMAIL_PROVIDER'] });
  });
  it('reports missing key names when EmailJS is incomplete', () => {
    stub({ VERCEL_ENV: 'production', EMAIL_PROVIDER: 'emailjs', ...full, EMAILJS_PRIVATE_KEY: '' });
    expect(emailConfig()).toEqual({ mode: 'disabled', missing: ['EMAILJS_PRIVATE_KEY'] });
  });
  it('still sends staff alerts when only the student template is missing', () => {
    stub({ VERCEL_ENV: 'production', EMAIL_PROVIDER: 'emailjs', ...full, EMAILJS_TEMPLATE_STUDENT: '' });
    const c = emailConfig();
    expect(c.mode).toBe('emailjs');
    expect(c.templateStudent).toBeUndefined();
  });
});
