'use client';

import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, Mail, Wand2 } from 'lucide-react';
import { IS_DEMO_MODE } from '@/config/app';
import { useHydrated } from '@/hooks/useHydrated';
import type { ProgrammeChoice } from '@/lib/programme-props';
import { CALLBACK_FROM_LABEL, createLeadSubmitter } from '@/lib/leads/client';
import { useContact } from '@/components/cms/SiteContent';
import { protoActions, type EnquiryRecord } from '@/lib/proto/store';
import { DemoNote, Field, Modal } from './ui';

export const PHONE_RE = /^[6-9]\d{9}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIMES = ['Morning (10 am – 1 pm)', 'Afternoon (1 – 4 pm)', 'Evening (4 – 7 pm)'];

type F = { name: string; phone: string; email: string; courseId: string; mode: string; city: string; time: string; message: string; consent: boolean };
const empty = (courseId = ''): F => ({ name: '', phone: '', email: '', courseId, mode: '', city: '', time: '', message: '', consent: false });

export function validateEnquiry(f: Partial<F>, need: (keyof F)[]) {
  const e: Partial<Record<keyof F, string>> = {};
  if (need.includes('name') && (!f.name || f.name.trim().length < 2)) e.name = 'Enter your full name.';
  if (need.includes('phone')) {
    const p = (f.phone ?? '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!PHONE_RE.test(p)) e.phone = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
  }
  if (need.includes('email') && f.email && !EMAIL_RE.test(f.email)) e.email = 'Enter a valid email address, like name@example.com.';
  if (need.includes('time') && !f.time) e.time = 'Choose a callback time.';
  if (need.includes('consent') && !f.consent) e.consent = 'Please confirm you are happy to be contacted.';
  return e;
}

export function EmailPreview({ to, subject, lines }: { to: string; subject: string; lines: string[] }) {
  const contact = useContact();
  return (
    <div className="email-preview" aria-label="Simulated confirmation email preview">
      <div className="ep-h">
        <Mail size={16} aria-hidden />
        <span>
          <b>Simulated email · not sent</b>
        </span>
      </div>
      <dl className="ep-meta">
        <div>
          <dt>From</dt>
          <dd>{contact.email}</dd>
        </div>
        <div>
          <dt>To</dt>
          <dd>{to || '(email not provided)'}</dd>
        </div>
        <div>
          <dt>Subject</dt>
          <dd>{subject}</dd>
        </div>
      </dl>
      <div className="ep-b">
        {lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
        <p className="xs muted">
          HR Remedy India Education · {contact.phone}
        </p>
      </div>
    </div>
  );
}

export function EnquiryForm({
  courseId = '',
  source = 'Website – enquiry page',
  compact,
  programmes = [],
  categories = [],
  onDone,
}: {
  courseId?: string;
  source?: string;
  compact?: boolean;
  programmes?: ProgrammeChoice[];
  categories?: { slug: string; name: string }[];
  onDone?: (e: EnquiryRecord) => void;
}) {
  const [f, setF] = useState<F>(empty(courseId));
  const [err, setErr] = useState<ReturnType<typeof validateEnquiry>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<EnquiryRecord | null>(null);
  const [preview, setPreview] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [formError, setFormError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const submitter = useRef<ReturnType<typeof createLeadSubmitter> | null>(null);
  const uid = useId();
  const ready = useHydrated();
  const live = !IS_DEMO_MODE;
  // Start the clock when the form appears: the server refuses implausibly fast (automated) submissions.
  useEffect(() => {
    if (live) submitter.current ??= createLeadSubmitter();
  }, [live]);

  // Keep what the visitor typed before React took over: the fields are controlled, so the next render would empty them.
  useEffect(() => {
    const typed = Object.fromEntries([...new FormData(formRef.current!)].filter(([k, v]) => k in empty() && v));
    if (Object.keys(typed).length) setF((x) => ({ ...x, ...typed, consent: 'consent' in typed }));
  }, []);

  const up = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((x) => ({ ...x, [k]: v }));
    if (err[k]) setErr((x) => ({ ...x, [k]: undefined }));
  };

  const need: (keyof F)[] = ['name', 'phone', 'email', 'time', 'consent'];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const v = validateEnquiry(f, need);
    setErr(v);
    const first = Object.keys(v)[0];
    if (first) {
      (formRef.current?.querySelector(`[name="${first}"]`) as HTMLElement)?.focus();
      return;
    }
    setBusy(true);
    setFormError('');
    const prog = programmes.find((p) => p.code === f.courseId || p.slug === f.courseId);
    if (live) {
      submitter.current ??= createLeadSubmitter();
      const r = await submitter.current.submit({
        form: 'counsellor',
        name: f.name.trim(),
        mobile: f.phone,
        email: f.email.trim() || undefined,
        programme: f.courseId || undefined,
        learningMode: f.mode || undefined,
        city: f.city.trim() || undefined,
        callbackTime: CALLBACK_FROM_LABEL[f.time],
        message: f.message.trim() || undefined,
        consent: f.consent,
        sourceLabel: source,
        website: honeypot || undefined,
      });
      setBusy(false);
      if (!r.ok) {
        const map: Record<string, keyof F> = { name: 'name', mobile: 'phone', email: 'email', programme: 'courseId', callbackTime: 'time', consent: 'consent' };
        const fieldErrs: Partial<Record<keyof F, string>> = {};
        for (const [k, m] of Object.entries(r.errors ?? {})) if (map[k]) fieldErrs[map[k]] = m;
        setErr(fieldErrs);
        setFormError(r.message);
        const firstField = Object.keys(fieldErrs)[0];
        if (firstField) (formRef.current?.querySelector(`[name="${firstField}"]`) as HTMLElement)?.focus();
        return;
      }
      const rec = { ref: r.reference, name: f.name.trim(), phone: f.phone.replace(/\D/g, '').slice(-10), email: f.email, courseId: f.courseId, mode: f.mode, city: f.city, time: f.time, message: f.message, source } as unknown as EnquiryRecord;
      submitter.current = createLeadSubmitter();
      setDone(rec);
      onDone?.(rec);
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
    const enq = protoActions.submitEnquiry({
      name: f.name.trim(),
      phone: f.phone.replace(/\D/g, '').slice(-10),
      email: f.email,
      courseId: f.courseId,
      mode: f.mode,
      city: f.city,
      time: f.time,
      message: f.message,
      source: prog ? `${source} · ${prog.title}` : source,
    });
    setBusy(false);
    setDone(enq);
    onDone?.(enq);
  };

  if (done) {
    const prog = programmes.find((p) => p.code === done.courseId || p.slug === done.courseId);
    return (
      <div className="form-done" role="status" aria-live="polite" tabIndex={-1} ref={(el) => el?.focus()}>
        <div className="check-mark">
          <Check size={34} strokeWidth={3} aria-hidden />
        </div>
        <h3 style={{ textAlign: 'center' }}>{live ? 'Thank you for your enquiry!' : `Thank you, ${done.name.split(' ')[0]}. Demo complete.`}</h3>
        {live ? (
          <>
            <p style={{ textAlign: 'center' }}>
              Your enquiry has been received successfully. Our training counsellor will contact you during your preferred callback time.
            </p>
            <p style={{ textAlign: 'center' }}>
              Your enquiry reference: <b className="mono">{done.ref}</b>
            </p>
          </>
        ) : (
        <DemoNote>
          Demo complete. Your enquiry has been validated. No information has been sent. In the live website a counsellor would call{' '}
          {done.phone.replace(/(\d{5})(\d{5})/, '$1 $2')} in the {done.time.split(' (')[0].toLowerCase()}.
        </DemoNote>
        )}
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          {!live && (
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setPreview(true)}>
              <Mail size={16} />
              Preview confirmation email
            </button>
          )}
          <Link className="btn btn-sm" href={prog ? publicPath(`/training/${prog.categorySlug}/${prog.slug}`) : '/training'}>
            Continue browsing
          </Link>
        </div>
        <button
          type="button"
          className="link-btn small"
          style={{ display: 'block', margin: '14px auto 0' }}
          onClick={() => {
            setDone(null);
            setF(empty(courseId));
          }}
        >
          Send another enquiry
        </button>
        {!live && <Modal open={preview} onClose={() => setPreview(false)} title="Confirmation email preview" eyebrow="Simulation">
          <EmailPreview
            to={done.email}
            subject={`We received your enquiry – ${done.ref}`}
            lines={[
              `Dear ${done.name},`,
              `Thank you for your interest${prog ? ` in ${prog.title}` : ''}. Our training desk will call you in the ${done.time
                .split(' (')[0]
                .toLowerCase()} to talk about eligibility, the syllabus and the next batch.`,
              `Your reference number is ${done.ref}.`,
            ]}
          />
        </Modal>}
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate ref={formRef} aria-busy={busy}>
      <div className="row between">
        <p className="xs muted" style={{ margin: 0 }}>
          Fields marked with * are required.
        </p>
        {!live && <button
          type="button"
          className="link-btn small"
          onClick={() => {
            setF({
              ...f,
              name: 'Aarav Kulkarni',
              phone: '9876543210',
              email: 'aarav.kulkarni@example.com',
              city: 'Pune',
              time: TIMES[2],
              mode: 'Classroom',
              consent: true,
              courseId: f.courseId || programmes[0]?.code || '',
            });
            setErr({});
          }}
        >
          <Wand2 size={14} style={{ verticalAlign: -2 }} /> Use demo details
        </button>}
      </div>
      <div className="two">
        <Field label="Full name" required error={err.name}>
          {(p) => <input {...p} name="name" className="input" autoComplete="name" value={f.name} onChange={up('name')} />}
        </Field>
        <Field label="Mobile number" required error={err.phone} hint="10 digits, India">
          {(p) => <input {...p} name="phone" className="input" inputMode="tel" autoComplete="tel-national" value={f.phone} onChange={up('phone')} />}
        </Field>
      </div>
      <div className="two">
        <Field label="Email address" optional error={err.email}>
          {(p) => <input {...p} name="email" type="email" className="input" autoComplete="email" value={f.email} onChange={up('email')} />}
        </Field>
        <Field label="Programme of interest" optional>
          {(p) => (
            <select {...p} name="courseId" className="select" value={f.courseId} onChange={up('courseId')}>
              <option value="">Not sure yet – help me choose</option>
              {categories.map((c) => (
                <optgroup key={c.slug} label={c.name}>
                  {programmes
                    .filter((k) => k.categorySlug === c.slug)
                    .map((k) => (
                      <option key={k.code} value={k.code}>
                        {k.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
      </div>
      {!compact && (
        <div className="two">
          <Field label="Preferred learning mode" optional>
            {(p) => (
              <select {...p} name="mode" className="select" value={f.mode} onChange={up('mode')}>
                <option value="">No preference</option>
                <option>Classroom</option>
                <option>Live online</option>
              </select>
            )}
          </Field>
          <Field label="City" optional>
            {(p) => <input {...p} name="city" className="input" autoComplete="address-level2" value={f.city} onChange={up('city')} />}
          </Field>
        </div>
      )}
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }} role="radiogroup" aria-required="true" aria-invalid={err.time ? true : undefined} aria-describedby={err.time ? `${uid}-time-e` : undefined}>
        <legend className="lbl" style={{ fontWeight: 600, fontSize: '.92rem', marginBottom: 6 }}>
          Preferred callback time<span aria-hidden="true"> *</span>
        </legend>
        <div className="row" style={{ gap: 8 }}>
          {TIMES.map((t) => (
            <label key={t} className="radio-card" style={{ flex: '1 1 160px', minHeight: 48, padding: '10px 12px', fontSize: '.9rem' }}>
              <input type="radio" name="time" value={t} checked={f.time === t} onChange={up('time')} aria-describedby={err.time ? `${uid}-time-e` : undefined} />
              {t}
            </label>
          ))}
        </div>
        {err.time && (
          <span className="err" id={`${uid}-time-e`}>
            {err.time}
          </span>
        )}
      </fieldset>
      {!compact && (
        <Field label="Message" optional>
          {(p) => (
            <textarea
              {...p}
              name="message"
              className="textarea"
              value={f.message}
              onChange={up('message')}
              placeholder="Tell us what you studied and what you would like to do next."
            />
          )}
        </Field>
      )}
      <div className="field">
        <label className="check">
          <input
            type="checkbox"
            name="consent"
            checked={f.consent}
            onChange={up('consent')}
            aria-required="true"
            aria-invalid={err.consent ? true : undefined}
            aria-describedby={err.consent ? `${uid}-consent-e` : undefined}
          />
          I am happy for HR Remedy India to contact me about training.<span aria-hidden="true"> *</span>
        </label>
        {err.consent && (
          <span className="err" id={`${uid}-consent-e`}>
            {err.consent}
          </span>
        )}
      </div>
      {/* Spam trap: hidden from people and assistive technology; bots that fill every field are rejected. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>
      {live ? (
        <p className="xs muted" style={{ margin: 0 }}>
          We use these details only to call you back about training. See our <Link href="/privacy-policy">privacy policy</Link>.
        </p>
      ) : (
        <DemoNote>Demonstration form: details are checked in your browser and are not sent, stored on a server or shared.</DemoNote>
      )}
      {formError ? (
        <p className="err" role="alert" style={{ margin: 0 }}>
          {formError}
        </p>
      ) : null}
      {/* Until React runs, a submit would reload the page with these fields in the address, so the button is not a submit button yet. */}
      <button className="btn btn-lg" type={ready ? 'submit' : 'button'} aria-disabled={busy || undefined}>
        {busy ? (
          <>
            <span className="spin" aria-hidden />
            Sending…
          </>
        ) : (
          'Send enquiry'
        )}
      </button>
      <span className="sr-only" role="status">
        {busy ? 'Sending your enquiry' : ''}
      </span>
    </form>
  );
}
