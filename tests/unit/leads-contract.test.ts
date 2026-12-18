import { describe, expect, it } from 'vitest';
import { NOT_SURE_PROGRAMME, normaliseIndianMobile, normaliseSubmission, safeRoute, STAFF_RECIPIENT, staffTemplateParams, studentTemplateParams } from '../../apps/web/src/lib/leads/contract';
import { csvCell, toCsv } from '../../apps/web/src/lib/leads/csv';
import { campaignFrom } from '../../apps/web/src/lib/leads/client';

const key = '1b4e28ba-2fa1-41d2-883f-0016d3cca427';
const counsellor = { form: 'counsellor', name: '  Asha   Patil ', mobile: '98765 43210', callbackTime: 'evening', consent: true, idempotencyKey: key, elapsedMs: 9000 };

describe('Indian mobile normalisation', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765-43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['09876543210', '+919876543210'],
  ])('%s → %s', (raw, out) => expect(normaliseIndianMobile(raw)).toBe(out));
  it.each(['5876543210', '98765', '+1 415 555 0100', ''])('rejects %s', (raw) => expect(normaliseIndianMobile(raw)).toBeNull());
});

describe('enquiry validation', () => {
  it('normalises a valid counsellor enquiry and strips unknown fields', () => {
    const r = normaliseSubmission({ ...counsellor, role: 'owner', status: 'enrolled' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lead.fullName).toBe('Asha Patil');
    expect(r.lead.mobileE164).toBe('+919876543210');
    expect(r.lead.callbackWindow).toBe('evening');
    expect(r.lead.enquiryType).toBe('counselling');
    expect(r.lead).not.toHaveProperty('role');
    expect(r.lead).not.toHaveProperty('status');
  });
  it('requires the callback time and explicit consent the counsellor form asks for', () => {
    const r = normaliseSubmission({ ...counsellor, callbackTime: '', consent: false });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors).sort()).toEqual(['callbackTime', 'consent']);
  });
  it('treats "anytime" as no choice on the counsellor form but accepts it on the call-back form', () => {
    expect(normaliseSubmission({ ...counsellor, callbackTime: 'anytime' }).ok).toBe(false);
    expect(normaliseSubmission({ ...counsellor, form: 'callback', email: 'a@example.com', callbackTime: 'anytime' }).ok).toBe(true);
  });
  it('requires an email on the call-back form only, and validates it when present', () => {
    expect(normaliseSubmission({ ...counsellor, form: 'callback' }).ok).toBe(false);
    const bad = normaliseSubmission({ ...counsellor, email: 'not-an-email' });
    expect(bad.ok === false && bad.errors.email).toBeTruthy();
  });
  it('rejects a missing or malformed idempotency key', () => {
    expect(normaliseSubmission({ ...counsellor, idempotencyKey: '123' }).ok).toBe(false);
  });
  it('maps legacy learning-mode values and rejects unknown ones', () => {
    const r = normaliseSubmission({ ...counsellor, learningMode: 'online' });
    expect(r.ok && r.lead.learningMode).toBe('Live online');
    expect(normaliseSubmission({ ...counsellor, learningMode: 'Teleport' }).ok).toBe(false);
  });
  it('flags a filled honeypot without failing validation', () => {
    const r = normaliseSubmission({ ...counsellor, website: 'https://spam.example' });
    expect(r.ok && r.honeypot).toBe(true);
  });
  it('keeps only a clean same-site path as the source route', () => {
    expect(safeRoute('/training/hr?utm_source=x&email=a@b.c')).toBe('/training/hr');
    expect(safeRoute('https://evil.example/x')).toBeNull();
    expect(safeRoute('/<script>')).toBeNull();
  });
  it('keeps only known campaign keys', () => {
    const r = normaliseSubmission({ ...counsellor, campaign: { utm_source: 'google', utm_medium: 'cpc', password: 'x', landing_path: '/blog/a?x=1' } });
    expect(r.ok && r.lead.campaign).toEqual({ utm_source: 'google', utm_medium: 'cpc', landing_path: '/blog/a' });
  });
  it('builds the campaign in the server shape from browser attribution', () => {
    expect(campaignFrom({ utmSource: 'google', landingPage: '/blog/a', referrer: 'https://www.google.com', ctaLocation: 'blog_a' })).toEqual({ utm_source: 'google', landing_path: '/blog/a', referrer_host: 'www.google.com', cta_location: 'blog_a' });
  });
});

describe('EmailJS template parameters (agreed mapping)', () => {
  const stored = { reference: 'HRE-TEST1234', full_name: 'Asha Patil', mobile_e164: '+919876543210', email: null, programme_label: '', learning_mode: null, city: null, callback_window: 'morning' as const, message: null, consent_given: true, created_at: '2026-12-16T05:00:00Z' };
  it('sends exactly the staff template fields, with ten-digit phone and IST time', () => {
    const p = staffTemplateParams(stored);
    expect(Object.keys(p).sort()).toEqual(['callback_time', 'city', 'consent', 'email', 'from_name', 'learning_mode', 'message', 'mobile', 'name', 'phone', 'programme', 'reference', 'reply_to', 'source', 'subject', 'time', 'to_email']);
    expect(p.to_email).toBe('training@hrremedyindia.com');
    expect(p.reply_to).toBe(STAFF_RECIPIENT);
    expect(p.city).toBe('Not provided');
    expect(p.subject).toBe('New Training Enquiry | Not sure yet - Need counselling' + ' | Asha Patil | HRE-TEST1234');
    expect(p.phone).toBe('9876543210');
    expect(p.mobile).toBe(p.phone);
    expect(p.source).toBe('');
    expect(staffTemplateParams({ ...stored, full_name: 'A\r\nBcc: x@y.z' }).subject).not.toMatch(/[\r\n]/);
    expect(staffTemplateParams({ ...stored, source_form: 'Contact page', source_route: '/contact' }).source).toBe('Contact page · /contact');
    expect(p.programme).toBe('Not sure yet - Need counselling');
    expect(p.learning_mode).toBe('No preference');
    expect(p.callback_time).toBe('Morning 10 am–1 pm IST');
    expect(p.consent).toBe('Confirmed');
    expect(p.time).toMatch(/10:30.*IST$/i);
    expect(Object.values(p).some((v) => v === 'undefined' || v === 'null')).toBe(false);
  });
  it('gives the learner template no internal or staff-only data', () => {
    const p = studentTemplateParams({ ...stored, email: 'a@example.com', message: 'private', city: 'Pune' });
    expect(Object.keys(p).sort()).toEqual(['callback_time', 'email', 'from_name', 'name', 'programme', 'reference', 'reply_to', 'subject', 'time', 'to_email']);
    expect(p.to_email).toBe('a@example.com');
    expect(p.reply_to).toBe('training@hrremedyindia.com');
  });
  it('always sends the staff template to the fixed training desk', () => {
    expect(STAFF_RECIPIENT).toBe('training@hrremedyindia.com');
    expect(staffTemplateParams({ ...stored, email: 'a@example.com' }).to_email).toBe(STAFF_RECIPIENT);
    expect(staffTemplateParams({ ...stored, email: 'bad\nBcc: x@y.z' }).reply_to).toBe(STAFF_RECIPIENT);
  });
});

describe('CSV export', () => {
  it.each(['=HYPERLINK("x")', '+cmd', '-2+3', '@SUM(A1)', '\tx', '\rx'])('neutralises formula %j', (v) => expect(csvCell(v).startsWith(`"'`)).toBe(true));
  it('quotes and escapes ordinary cells', () => {
    expect(csvCell('Asha "A" Patil')).toBe('"Asha ""A"" Patil"');
    expect(csvCell(null)).toBe('""');
  });
  it('starts with a UTF-8 BOM and uses CRLF rows', () => {
    const csv = toCsv(['Name'], [['Asha']]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1)).toBe('"Name"\r\n"Asha"\r\n');
  });
});
