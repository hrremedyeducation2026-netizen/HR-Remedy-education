'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { BRAND, CALLBACK_TIMES, enquirySchema, type EnquiryType } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { track } from '@/lib/analytics';
import { useHydrated } from '@/hooks/useHydrated';
import { getAttribution } from '@/lib/attribution';
import { ApiError, newIdempotencyKey } from '@/lib/client';
import { ContactPhone } from '@/components/cms/SiteContent';
import { submitEnquiry } from '@/services/enquiry';
import { buttonClass } from '../ui/Button';
import { IconCheck, IconInfo } from '../ui/icons';

interface Props {
  type?: EnquiryType;
  programme?: string;
  programmeId?: string;
  programmeOptions?: string[];
  ctaLocation: string;
  submitLabel?: string;
  compact?: boolean;
  showMessage?: boolean;
  dark?: boolean;
}

type Fields = 'fullName' | 'mobile' | 'email' | 'programme' | 'callbackTime' | 'mode' | 'message' | 'consent';
const LABELS: Record<Fields, string> = { fullName: 'Full name', mobile: 'Mobile number', email: 'Email address', programme: 'Programme of interest', callbackTime: 'Best time to call', mode: 'Preferred mode', message: 'Message', consent: 'Consent' };
const CALLBACK_LABELS: Record<(typeof CALLBACK_TIMES)[number], string> = { anytime: 'Any time', morning: 'Morning (10 am–1 pm)', afternoon: 'Afternoon (1–4 pm)', evening: 'Evening (4–7 pm)' };

/**
 * Enquiry / counselling / brochure form. Success is shown only after the API confirms the enquiry was saved.
 * Accessible: visible labels, autocomplete, inline errors tied with aria-describedby, an error summary that
 * receives focus, and a persistent live region for the outcome.
 */
export function EnquiryForm({ type = 'enquiry', programme, programmeId, programmeOptions, ctaLocation, submitLabel, compact = false, showMessage = true, dark = false }: Props) {
  const uid = useId();
  const ready = useHydrated();
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [reference, setReference] = useState<string | undefined>();
  const [isDemoResult, setIsDemoResult] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef<number>(0);
  const startedTracked = useRef(false);
  const idem = useRef(newIdempotencyKey());
  const sending = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  const id = (f: string) => `${uid}-${f}`;
  const errId = (f: Fields) => `${uid}-${f}-error`;
  const fieldProps = (f: Fields) => ({ id: id(f), name: f, 'aria-invalid': errors[f] ? true : undefined, 'aria-describedby': errors[f] ? errId(f) : undefined });

  const onFocus = () => {
    if (startedTracked.current) return;
    startedTracked.current = true;
    track('form_start', { form_type: type, cta_location: ctaLocation });
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return; // prevents duplicate submissions without disabling the button
    const fd = new FormData(e.currentTarget);
    const raw = {
      type,
      fullName: String(fd.get('fullName') ?? ''),
      mobile: String(fd.get('mobile') ?? ''),
      email: String(fd.get('email') ?? ''),
      programme: String(fd.get('programme') ?? programme ?? ''),
      callbackTime: String(fd.get('callbackTime') ?? 'anytime'),
      mode: String(fd.get('mode') ?? 'undecided'),
      message: String(fd.get('message') ?? ''),
      consent: fd.get('consent') === 'on',
      website: String(fd.get('website') ?? ''),
      elapsedMs: Date.now() - started.current,
      idempotencyKey: idem.current,
      attribution: getAttribution({ ctaLocation, programmeId }),
    };
    const parsed = enquirySchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Partial<Record<Fields, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as Fields;
        if (k in LABELS && !errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      setStatus('idle');
      track('form_error', { form_type: type, fields: Object.keys(errs).join(',') });
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    setStatus('sending');
    sending.current = true;
    try {
      const r = await submitEnquiry(parsed.data);
      setReference(r.reference);
      setIsDemoResult(r.demo);
      setStatus('done');
      track('generate_lead', { form_type: type, cta_location: ctaLocation, programme: programme ?? (parsed.data.programme || 'general') });
      if (type === 'brochure' || type === 'syllabus') track('brochure_request', { programme: programme ?? '' });
      if (type === 'counselling') track('counselling_request', { cta_location: ctaLocation });
      requestAnimationFrame(() => successRef.current?.focus());
    } catch (err) {
      const e2 = err as ApiError;
      if (e2.fields) {
        const errs: Partial<Record<Fields, string>> = {};
        for (const [k, v] of Object.entries(e2.fields)) if (k in LABELS) errs[k as Fields] = v;
        setErrors(errs);
        requestAnimationFrame(() => summaryRef.current?.focus());
      }
      setServerMessage(e2.message || 'We could not send your enquiry.');
      setStatus('error');
      track('form_error', { form_type: type, reason: e2.code ?? 'server' });
    } finally {
      sending.current = false;
    }
  }

  const textMuted = dark ? 'text-white/80' : 'text-ink-muted';
  const errorText = dark ? 'text-gold-300' : 'text-accent';
  const labelCls = `label ${dark ? 'text-white' : ''}`;

  if (status === 'done')
    return (
      <div ref={successRef} tabIndex={-1} role="status" className={`rounded-2xl p-6 outline-none ${dark ? 'on-dark bg-white/10 text-white' : 'border border-brand-700/20 bg-brand-50'}`}>
        <p className="flex items-center gap-2 font-serif text-2xl">
          <IconCheck className={dark ? 'text-gold-300' : 'text-brand-700'} />{' '}
          {isDemoResult ? 'Demo complete. Your enquiry has been validated.' : 'Thank you for your enquiry!'}
        </p>
        <p className={`mt-3 ${dark ? 'text-white/85' : 'text-ink-soft'}`}>
          {isDemoResult ? (
            <>
              Demo complete. Your enquiry has been validated. No information has been sent.
              {reference && (
                <>
                  {' '}
                  Preview reference: <strong>{reference}</strong>.
                </>
              )}{' '}
              To reach our training desk directly, call{' '}
              <ContactPhone className={`font-semibold underline ${dark ? 'text-inherit' : ''}`} />
              .
            </>
          ) : (
            <>
              Your enquiry has been received successfully. Our training counsellor will contact you during your preferred callback time.{reference && <> Your enquiry reference: <strong>{reference}</strong>.</>} For anything urgent, call{' '}
              <ContactPhone className={`font-semibold underline ${dark ? 'text-inherit' : ''}`} />
              .
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle');
            setErrors({});
            setReference(undefined);
            setIsDemoResult(false);
            idem.current = newIdempotencyKey();
          }}
          className={buttonClass(dark ? 'light' : 'secondary', 'sm', 'mt-4')}
        >
          Reset form
        </button>
      </div>
    );

  const errorList = Object.entries(errors) as [Fields, string][];

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} onFocus={onFocus} className={`space-y-4 ${dark ? 'on-dark' : ''}`} aria-describedby={`${uid}-note`}>
      {IS_DEMO_MODE && (
        <p className={`rounded-lg px-3 py-2 text-xs font-medium ${dark ? 'bg-white/10 text-gold-300' : 'bg-brand-50 text-brand-800'}`}>
          Frontend preview mode: validates inputs locally without transmitting personal details.
        </p>
      )}
      <div ref={summaryRef} tabIndex={-1} className="outline-none">
        {errorList.length > 0 && (
          <div className={`rounded-xl border-2 p-4 ${dark ? 'border-gold-300 bg-white/10 text-white' : 'border-accent bg-orange-50 text-ink'}`}>
            <p className="flex items-center gap-2 font-semibold">
              <IconInfo className={errorText} /> Please correct {errorList.length === 1 ? 'this field' : `these ${errorList.length} fields`}:
            </p>
            <ul className="mt-2 list-disc pl-6 text-sm">
              {errorList.map(([f, m]) => (
                <li key={f}>
                  <a href={`#${id(f)}`} className={`underline ${dark ? 'text-inherit' : ''}`}>
                    {LABELS[f]}: {m}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={id('fullName')} className={labelCls}>
            Full name <span aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('fullName')} type="text" autoComplete="name" required maxLength={80} className="field" />
          {errors.fullName && <FieldError id={errId('fullName')} msg={errors.fullName} cls={errorText} />}
        </div>
        <div>
          <label htmlFor={id('mobile')} className={labelCls}>
            Mobile number <span aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('mobile')} aria-describedby={[errors.mobile ? errId('mobile') : '', `${uid}-mobile-hint`].filter(Boolean).join(' ')} type="tel" inputMode="tel" autoComplete="tel" required maxLength={16} className="field" />
          <p id={`${uid}-mobile-hint`} className={`mt-1 text-xs ${textMuted}`}>
            10-digit Indian mobile, e.g. 98765 43210
          </p>
          {errors.mobile && <FieldError id={errId('mobile')} msg={errors.mobile} cls={errorText} />}
        </div>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label htmlFor={id('email')} className={labelCls}>
            Email address <span aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('email')} type="email" autoComplete="email" required maxLength={160} className="field" />
          {errors.email && <FieldError id={errId('email')} msg={errors.email} cls={errorText} />}
        </div>
        {!programme && (
          <div>
            <label htmlFor={id('programme')} className={labelCls}>
              Programme of interest
            </label>
            {programmeOptions?.length ? (
              <select {...fieldProps('programme')} className="field" defaultValue="">
                <option value="">Not sure yet — help me choose</option>
                {programmeOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input {...fieldProps('programme')} type="text" maxLength={120} className="field" placeholder="e.g. HR Generalist" />
            )}
          </div>
        )}
        <div>
          <label htmlFor={id('callbackTime')} className={labelCls}>
            Best time to call
          </label>
          <select {...fieldProps('callbackTime')} className="field" defaultValue="anytime">
            {CALLBACK_TIMES.map((t) => (
              <option key={t} value={t}>
                {CALLBACK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        {!compact && (
          <div>
            <label htmlFor={id('mode')} className={labelCls}>
              Preferred mode
            </label>
            <select {...fieldProps('mode')} className="field" defaultValue="undecided">
              <option value="undecided">Not decided</option>
              <option value="classroom">Classroom (Pune)</option>
              <option value="online">Live online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        )}
        {showMessage && !compact && (
          <div className="sm:col-span-2">
            <label htmlFor={id('message')} className={labelCls}>
              Message <span className={`font-normal ${textMuted}`}>(optional)</span>
            </label>
            <textarea {...fieldProps('message')} rows={3} maxLength={1500} className="field" />
          </div>
        )}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input {...fieldProps('consent')} type="checkbox" required className="mt-1 size-5 shrink-0 accent-brand-700" />
          <label htmlFor={id('consent')} className={`text-sm ${dark ? 'text-white/90' : 'text-ink-soft'}`}>
            I agree that HR Remedy India may contact me by phone, WhatsApp or email about this enquiry. See the{' '}
            {/* On the dark panel the global link colour (brand green) fails contrast (1.54:1), so it inherits the label colour. */}
            <Link href="/privacy-policy" className={`underline ${dark ? 'text-inherit' : ''}`}>
              privacy policy
            </Link>
            .
          </label>
        </div>
        {errors.consent && <FieldError id={errId('consent')} msg={errors.consent} cls={errorText} />}
      </div>

      {/* Until React runs, a submit would reload the page with these fields in the address, so the button is not a submit button yet. */}
      <button type={ready ? 'submit' : 'button'} className={buttonClass(dark ? 'gold' : 'primary', 'lg', 'w-full sm:w-auto')}>
        {status === 'sending' ? 'Sending…' : (submitLabel ?? 'Send enquiry')}
      </button>

      <div role="status" aria-live="polite" className={`text-sm ${status === 'error' ? errorText : textMuted}`}>
        {status === 'sending' && 'Sending your enquiry…'}
        {status === 'error' && (
          <>
            {serverMessage} You can also call{' '}
            <ContactPhone className={`font-semibold underline ${dark ? 'text-inherit' : ''}`} />
            .
          </>
        )}
      </div>
      <p id={`${uid}-note`} className={`text-xs ${textMuted}`}>
        Fields marked * are required. We never share your details.
      </p>
    </form>
  );
}

function FieldError({ id, msg, cls }: { id: string; msg: string; cls: string }) {
  return (
    <p id={id} className={`mt-1.5 flex items-center gap-1.5 text-sm font-medium ${cls}`}>
      <IconInfo size={16} /> {msg}
    </p>
  );
}
