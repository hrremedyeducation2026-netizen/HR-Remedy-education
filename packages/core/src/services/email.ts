import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BRAND, type EmailTemplate } from '@hrri/shared';
import { EmailNotification } from '../models';
import { env, fromRoot } from '../env';
import { logger } from '../logger';
import { enqueue, registerJob } from './jobs';

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(title: string, rows: [string, unknown][], intro: string, cta?: { label: string; href: string }) {
  const table = rows
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#626a65;font-size:14px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#222825;font-size:14px">${esc(v)}</td></tr>`)
    .join('');
  const button = cta
    ? `<p style="margin:24px 0"><a href="${esc(cta.href)}" style="background:#066246;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">${esc(cta.label)}</a></p>`
    : '';
  const html = `<!doctype html><html><body style="margin:0;background:#f1f5ef;font-family:Segoe UI,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#064a35;color:#fff;padding:16px 24px;font-size:16px;font-weight:600">${esc(BRAND.siteName)}</td></tr>
<tr><td style="padding:24px">
<h1 style="font-family:Georgia,serif;font-size:22px;color:#222825;margin:0 0 12px">${esc(title)}</h1>
<p style="font-size:15px;color:#414843;line-height:1.6;margin:0 0 16px">${esc(intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0">${table}</table>${button}
</td></tr>
<tr><td style="padding:16px 24px;background:#f7f8f7;color:#626a65;font-size:12px">${esc(BRAND.company)} · ${esc(BRAND.phoneDisplay)} · ${esc(BRAND.email)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${title}\n\n${intro}\n\n${rows
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')}${cta ? `\n\n${cta.label}: ${cta.href}` : ''}\n\n— ${BRAND.siteName}, ${BRAND.phoneDisplay}`;
  return { html, text };
}

/** Professional templates. Params are plain data; everything is escaped. */
export function renderEmail(template: EmailTemplate, p: Record<string, any>): RenderedEmail {
  const site = env().SITE_URL;
  const enquiryRows: [string, unknown][] = [
    ['Name', p.fullName],
    ['Mobile', p.mobile],
    ['Email', p.email],
    ['Programme', p.programme],
    ['Preferred callback', p.callbackTime],
    ['Mode', p.mode],
    ['Message', p.message],
    ['Landing page', p.landingPage],
    ['CTA', p.ctaLocation],
    ['UTM', [p.utmSource, p.utmMedium, p.utmCampaign].filter(Boolean).join(' / ')],
  ];
  switch (template) {
    case 'new_enquiry':
      return { subject: `New enquiry: ${p.programme || 'General'} — ${p.fullName}`, ...layout('New student enquiry', enquiryRows, 'A new enquiry was saved on the website.', { label: 'Open in CRM', href: `${site}/counsellor/leads/${p.leadId}` }) };
    case 'counselling_request':
      return { subject: `Counselling request — ${p.fullName}`, ...layout('Counselling request', enquiryRows, 'A visitor asked to talk to a counsellor.', { label: 'Open in CRM', href: `${site}/counsellor/leads/${p.leadId}` }) };
    case 'brochure_request':
      return { subject: `Brochure/syllabus request — ${p.programme || 'General'}`, ...layout('Brochure or syllabus request', enquiryRows, 'A visitor requested programme details.', { label: 'Open in CRM', href: `${site}/counsellor/leads/${p.leadId}` }) };
    case 'student_acknowledgement':
      return {
        subject: `We received your enquiry — ${BRAND.siteName}`,
        ...layout(
          `Thank you, ${p.firstName ?? 'there'}`,
          [['Programme', p.programme], ['Preferred callback', p.callbackTime]],
          'Your enquiry has reached our training desk. A counsellor will call you, usually within one working day. You can also call us directly.',
          { label: 'Explore practical training', href: `${site}/training` },
        ),
      };
    case 'enrolment_confirmation':
      return { subject: `Enrolment confirmed: ${p.programme}`, ...layout('Your enrolment is confirmed', [['Programme', p.programme], ['Batch', p.batch], ['Starts', p.startDate]], 'Welcome! Your enrolment is active. Class links and materials are in your student dashboard.', { label: 'Open dashboard', href: `${site}/dashboard` }) };
    case 'payment_confirmation':
      return { subject: `Payment received — ${p.orderNumber}`, ...layout('Payment received', [['Order', p.orderNumber], ['Amount', p.amount], ['Invoice', p.invoiceNumber]], 'We have verified your payment. Your receipt is available in your dashboard.', { label: 'View receipt', href: `${site}/dashboard/payments` }) };
    case 'batch_information':
      return { subject: `Batch information: ${p.programme}`, ...layout('Batch information', [['Programme', p.programme], ['Batch', p.batch], ['Starts', p.startDate], ['Schedule', p.schedule], ['Mode', p.mode]], p.note ?? 'Here are the details for your upcoming batch.') };
    case 'email_verification':
      return { subject: 'Verify your email address', ...layout('Verify your email', [], 'Confirm your email address to finish setting up your student account. The link expires in 48 hours.', { label: 'Verify email', href: p.url }) };
    case 'password_reset':
      return { subject: 'Reset your password', ...layout('Reset your password', [], 'We received a request to reset your password. The link expires in 1 hour. If you did not ask for this, ignore this email.', { label: 'Reset password', href: p.url }) };
  }
}

export interface EmailProvider {
  name: string;
  send(msg: { to: string; audience: 'staff' | 'student'; email: RenderedEmail }): Promise<{ status: 'sent' | 'captured'; detail?: string }>;
}

/** Development adapter: writes each email to ./dev-mail as .html and .json. Never "delivers". */
export const captureProvider: EmailProvider = {
  name: 'capture',
  async send({ to, email }) {
    const dir = fromRoot(process.env.DEV_MAIL_DIR ?? 'dev-mail');
    await mkdir(dir, { recursive: true });
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await writeFile(path.join(dir, `${id}.html`), email.html);
    await writeFile(path.join(dir, `${id}.json`), JSON.stringify({ to, subject: email.subject, text: email.text }, null, 2));
    return { status: 'captured', detail: `${dir}/${id}.html` };
  },
};

/**
 * EmailJS REST adapter (https://www.emailjs.com/docs/rest-api/send/). Requires "Allow EmailJS API for
 * non-browser applications" and a private key (accessToken). Templates receive subject/html/text params.
 */
export const emailJsProvider: EmailProvider = {
  name: 'emailjs',
  async send({ to, audience, email }) {
    const e = env();
    const templateId = audience === 'staff' ? e.EMAILJS_TEMPLATE_STAFF : e.EMAILJS_TEMPLATE_STUDENT ?? e.EMAILJS_TEMPLATE_STAFF;
    if (!e.EMAILJS_SERVICE_ID || !e.EMAILJS_PUBLIC_KEY || !templateId) throw new Error('EmailJS is not configured');
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        service_id: e.EMAILJS_SERVICE_ID,
        template_id: templateId,
        user_id: e.EMAILJS_PUBLIC_KEY,
        accessToken: e.EMAILJS_PRIVATE_KEY,
        template_params: { to_email: to, subject: email.subject, html: email.html, message: email.text, reply_to: BRAND.email },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const body = await res.text();
    if (!res.ok) throw new Error(`EmailJS ${res.status}: ${body.slice(0, 200)}`);
    return { status: 'sent', detail: body.slice(0, 100) };
  },
};

export function emailProvider(): EmailProvider {
  return env().EMAIL_PROVIDER === 'emailjs' ? emailJsProvider : captureProvider;
}

/** Records an EmailNotification and a durable job. Delivery happens in the worker. */
export async function queueEmail(opts: { template: EmailTemplate; to: string; audience: 'staff' | 'student'; params: Record<string, unknown>; relatedType?: string; relatedId?: string }) {
  const rendered = renderEmail(opts.template, opts.params);
  const n = await EmailNotification.create({
    template: opts.template,
    to: opts.to,
    audience: opts.audience,
    subject: rendered.subject,
    params: opts.params,
    status: 'queued',
    provider: emailProvider().name,
    relatedType: opts.relatedType,
    relatedId: opts.relatedId,
  });
  const job = await enqueue('email.send', { notificationId: String(n._id) }, { dedupeKey: `email:${n._id}` });
  await EmailNotification.updateOne({ _id: n._id }, { jobId: job?._id });
  return n;
}

export async function deliverNotification(notificationId: string) {
  const n = await EmailNotification.findById(notificationId);
  if (!n || n.status === 'sent' || n.status === 'captured') return;
  await EmailNotification.updateOne({ _id: n._id }, { $set: { status: 'processing' }, $inc: { attempts: 1 } });
  try {
    const provider = emailProvider();
    const result = await provider.send({ to: n.to, audience: n.audience as 'staff' | 'student', email: renderEmail(n.template as EmailTemplate, (n.params ?? {}) as Record<string, any>) });
    await EmailNotification.updateOne({ _id: n._id }, { $set: { status: result.status, provider: provider.name, sentAt: new Date(), lastError: null } });
  } catch (err: any) {
    await EmailNotification.updateOne({ _id: n._id }, { $set: { status: 'failed', lastError: String(err?.message ?? err).slice(0, 500) } });
    logger.warn({ notificationId, err: err?.message }, 'email delivery failed');
    throw err;
  }
}

registerJob('email.send', async (payload: { notificationId: string }) => deliverNotification(payload.notificationId));

/** Admin "retry" action: requeue a failed notification. */
export async function retryNotification(id: string) {
  const n = await EmailNotification.findById(id);
  if (!n) throw new Error('Notification not found');
  if (n.status === 'sent' || n.status === 'captured') return n;
  await EmailNotification.updateOne({ _id: n._id }, { status: 'queued' });
  await enqueue('email.send', { notificationId: id }, { dedupeKey: `email:${id}:retry:${Date.now()}` });
  return n;
}

export const staffRecipients = () =>
  env()
    .EMAIL_ADMIN_RECIPIENTS.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
