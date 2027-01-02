'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { ApiError, apiFetch } from '@/lib/client';
import { demoHomeForRole, setDemoRole, type DemoRole } from '@/lib/demo/session';
import { Button, buttonClass } from '../ui/Button';

type Errors = Record<string, string>;

function useFormState() {
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const fail = (e: unknown, fallback = 'Something went wrong. Please try again.') => {
    if (e instanceof ApiError) {
      setErrors(e.fields ?? {});
      setMessage({ tone: 'error', text: e.message });
    } else setMessage({ tone: 'error', text: fallback });
    requestAnimationFrame(() => summaryRef.current?.focus());
  };
  return { errors, setErrors, message, setMessage, busy, setBusy, summaryRef, fail };
}

function zodErrors(issues: { path: PropertyKey[]; message: string }[]): Errors {
  const out: Errors = {};
  for (const i of issues) {
    const k = String(i.path[0] ?? 'form');
    out[k] ??= i.message;
  }
  return out;
}

function Field({ id, name, label, type = 'text', autoComplete, error, hint, required = true, defaultValue }: { id: string; name: string; label: string; type?: string; autoComplete?: string; error?: string; hint?: string; required?: boolean; defaultValue?: string }) {
  const fid = `${id}-${name}`;
  const desc = [hint && `${fid}-hint`, error && `${fid}-err`].filter(Boolean).join(' ') || undefined;
  const isPw = type === 'password';
  const [showPw, setShowPw] = useState(false);
  return (
    <div>
      <label htmlFor={fid} className="label">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && (
        <p id={`${fid}-hint`} className="mb-1.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      <div className="relative">
        <input id={fid} name={name} type={isPw && showPw ? 'text' : type} autoComplete={autoComplete} required={required} defaultValue={defaultValue} aria-invalid={error ? true : undefined} aria-describedby={desc} className={`field ${isPw ? 'pr-16' : ''}`} />
        {isPw && (
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-pressed={showPw}
            aria-label={showPw ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
          >
            {showPw ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && (
        <p id={`${fid}-err`} className="mt-1.5 text-sm font-medium text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

function Summary({ message, errors, refEl, id }: { message: { tone: 'error' | 'ok'; text: string } | null; errors: Errors; refEl: React.RefObject<HTMLDivElement | null>; id: string }) {
  const keys = Object.keys(errors).filter((k) => k !== 'form');
  return (
    <>
    {/* Errors move focus here (announced via focus, so no live role). Success text goes to the persistent status region below. */}
    <div ref={refEl} tabIndex={-1} className="outline-none">
      {message?.tone === 'error' && (
        <div className="rounded-xl border-2 border-accent bg-orange-50 p-4 text-sm text-ink">
          <p className="font-semibold">{message.text}</p>
          {keys.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {keys.map((k) => (
                <li key={k}>
                  <a
                    href={`#${id}-${k}`}
                    className="underline"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(`${id}-${k}`)?.focus();
                    }}
                  >
                    {errors[k]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
    <div role="status">{message?.tone === 'ok' && <p className="rounded-xl bg-brand-50 p-4 text-sm font-semibold text-brand-900">{message.text}</p>}</div>
    </>
  );
}

const safeNext = (n: string | null) => (n && n.startsWith('/') && !n.startsWith('//') ? n : null);

export function LoginForm() {
  const id = useId();
  const router = useRouter();
  const sp = useSearchParams();
  const s = useFormState();
  return (
    <form
      method="post"
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (s.busy) return;
        const fd = Object.fromEntries(new FormData(e.currentTarget));
        const parsed = loginSchema.safeParse(fd);
        if (!parsed.success) {
          s.setErrors(zodErrors(parsed.error.issues));
          s.setMessage({ tone: 'error', text: 'Please correct the highlighted fields.' });
          requestAnimationFrame(() => s.summaryRef.current?.focus());
          return;
        }
        s.setBusy(true);
        try {
          const r = await apiFetch<{ home: string }>('/auth/login', { method: 'POST', json: parsed.data });
          router.push(safeNext(sp.get('next')) ?? r.home);
          router.refresh();
        } catch (err) {
          s.fail(err);
          s.setBusy(false);
        }
      }}
    >
      <Summary message={s.message} errors={s.errors} refEl={s.summaryRef} id={id} />
      <Field id={id} name="email" label="Email" type="email" autoComplete="email" error={s.errors.email} />
      <Field id={id} name="password" label="Password" type="password" autoComplete="current-password" error={s.errors.password} />
      <Button type="submit" size="lg" className="w-full">
        {s.busy ? 'Signing in…' : 'Sign in'}
      </Button>
      <p className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-brand-700 underline">
          Forgot password?
        </Link>
        <Link href={`/register${sp.get('next') ? `?next=${encodeURIComponent(sp.get('next')!)}` : ''}`} className="text-brand-700 underline">
          Create an account
        </Link>
      </p>
      {IS_DEMO_MODE && (
        <div className="rounded-2xl border border-brand-700/20 bg-brand-50 p-5">
          <p className="eyebrow">Frontend Preview</p>
          <p className="mt-1 text-sm text-ink-soft">Explore the portal with fictional sample data — no credentials required.</p>
          <button
            type="button"
            onClick={() => {
              setDemoRole('student');
              router.push('/dashboard');
            }}
            className={buttonClass('gold', 'md', 'mt-3 w-full')}
          >
            Explore Student Dashboard Demo
          </button>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {(
              [
                ['counsellor', 'Counsellor UI Preview'],
                ['trainer', 'Trainer UI Preview'],
                ['admin', 'Admin UI Preview'],
              ] as [DemoRole, string][]
            ).map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setDemoRole(r);
                  router.push(demoHomeForRole(r));
                }}
                className="rounded-full border border-brand-700/25 bg-white px-3 py-1 font-medium text-brand-800 hover:border-brand-700"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}

export function RegisterForm() {
  const id = useId();
  const router = useRouter();
  const sp = useSearchParams();
  const s = useFormState();
  return (
    <form
      method="post"
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (s.busy) return;
        const raw = Object.fromEntries(new FormData(e.currentTarget));
        const parsed = registerSchema.safeParse({ ...raw, consent: raw.consent === 'on' });
        if (!parsed.success) {
          s.setErrors(zodErrors(parsed.error.issues));
          s.setMessage({ tone: 'error', text: 'Please correct the highlighted fields.' });
          requestAnimationFrame(() => s.summaryRef.current?.focus());
          return;
        }
        s.setBusy(true);
        try {
          const r = await apiFetch<{ home: string }>('/auth/register', { method: 'POST', json: parsed.data });
          router.push(safeNext(sp.get('next')) ?? r.home);
          router.refresh();
        } catch (err) {
          s.fail(err);
          s.setBusy(false);
        }
      }}
    >
      <Summary message={s.message} errors={s.errors} refEl={s.summaryRef} id={id} />
      <Field id={id} name="fullName" label="Full name" autoComplete="name" error={s.errors.fullName} />
      <Field id={id} name="email" label="Email" type="email" autoComplete="email" error={s.errors.email} />
      <Field id={id} name="mobile" label="Mobile number" type="tel" autoComplete="tel-national" hint="10-digit Indian mobile number" error={s.errors.mobile} />
      <Field id={id} name="password" label="Password" type="password" autoComplete="new-password" hint="At least 10 characters, with letters and numbers" error={s.errors.password} />
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input id={`${id}-consent`} name="consent" type="checkbox" className="mt-0.5 size-5 accent-brand-700" aria-invalid={s.errors.consent ? true : undefined} aria-describedby={s.errors.consent ? `${id}-consent-err` : undefined} />
          <span>
            I agree to the{' '}
            <Link href="/terms" className="text-brand-700 underline">
              terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy-policy" className="text-brand-700 underline">
              privacy policy
            </Link>
            .
          </span>
        </label>
        {s.errors.consent && (
          <p id={`${id}-consent-err`} className="mt-1.5 text-sm font-medium text-accent">
            {s.errors.consent}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="w-full">
        {s.busy ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="text-center text-sm">
        Already registered?{' '}
        <Link href="/login" className="text-brand-700 underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const id = useId();
  const s = useFormState();
  return (
    <form
      method="post"
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (s.busy) return;
        const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
        if (!parsed.success) {
          s.setErrors({ email: 'Enter a valid email address' });
          s.setMessage({ tone: 'error', text: 'Please correct the highlighted field.' });
          requestAnimationFrame(() => s.summaryRef.current?.focus());
          return;
        }
        s.setBusy(true);
        try {
          const r = await apiFetch<{ message: string }>('/auth/forgot-password', { method: 'POST', json: parsed.data });
          s.setErrors({});
          s.setMessage({ tone: 'ok', text: r.message });
        } catch (err) {
          s.fail(err);
        } finally {
          s.setBusy(false);
        }
      }}
    >
      <Summary message={s.message} errors={s.errors} refEl={s.summaryRef} id={id} />
      <Field id={id} name="email" label="Email" type="email" autoComplete="email" error={s.errors.email} />
      <Button type="submit" size="lg" className="w-full">
        Send reset link
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const id = useId();
  const sp = useSearchParams();
  const router = useRouter();
  const s = useFormState();
  const token = sp.get('token') ?? '';
  if (!token) return <p className="text-ink-soft">This reset link is incomplete. Request a new one from the forgot-password page.</p>;
  return (
    <form
      method="post"
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (s.busy) return;
        const parsed = resetPasswordSchema.safeParse({ token, password: new FormData(e.currentTarget).get('password') });
        if (!parsed.success) {
          s.setErrors(zodErrors(parsed.error.issues));
          s.setMessage({ tone: 'error', text: 'Please correct the highlighted field.' });
          requestAnimationFrame(() => s.summaryRef.current?.focus());
          return;
        }
        s.setBusy(true);
        try {
          await apiFetch('/auth/reset-password', { method: 'POST', json: parsed.data });
          router.push('/login?reset=1');
        } catch (err) {
          s.fail(err);
          s.setBusy(false);
        }
      }}
    >
      <Summary message={s.message} errors={s.errors} refEl={s.summaryRef} id={id} />
      <Field id={id} name="password" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters, with letters and numbers" error={s.errors.password} />
      <Button type="submit" size="lg" className="w-full">
        Set new password
      </Button>
    </form>
  );
}

export function VerifyEmail() {
  const sp = useSearchParams();
  const token = sp.get('token') ?? '';
  const [state, setState] = useState<'working' | 'ok' | 'fail'>(token ? 'working' : 'fail');
  const ran = useRef(false);
  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true;
    apiFetch('/auth/verify-email', { method: 'POST', json: { token } })
      .then(() => setState('ok'))
      .catch(() => setState('fail'));
  }, [token]);
  return (
    <div role="status">
      {state === 'working' && <p>Verifying your email…</p>}
      {state === 'ok' && (
        <p>
          Your email is verified.{' '}
          <Link href="/dashboard" className="font-semibold text-brand-700 underline">
            Go to your dashboard
          </Link>
        </p>
      )}
      {state === 'fail' && <p>This verification link is invalid or has expired. Sign in and request a new link from your dashboard.</p>}
    </div>
  );
}
