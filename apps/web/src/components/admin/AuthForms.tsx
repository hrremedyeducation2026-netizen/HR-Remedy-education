'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { confirmIdentityAction, requestResetAction, signInAction, startTotpEnrolAction, updatePasswordAction, verifyTotpAction, type FormState } from '@/lib/admin/actions/auth';
import { FormMessage, SubmitButton, TextField } from './forms';
import { btn } from './ui';

export function SignInForm({ next }: { next: string }) {
  const [s, act] = useActionState(signInAction, {} as FormState);
  return (
    <form action={act} className="space-y-4" noValidate>
      <FormMessage state={s} />
      <input type="hidden" name="next" value={next} />
      <TextField id="email" name="email" label="Email address" type="email" autoComplete="username" required defaultValue={s.data?.email} error={s.errors?.email} />
      <TextField id="password" name="password" label="Password" type="password" autoComplete="current-password" required error={s.errors?.password} />
      <SubmitButton pending="Signing in…">Sign in</SubmitButton>
      <p className="text-sm">
        <Link href="/admin/forgot-password" className="text-brand-800 underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [s, act] = useActionState(requestResetAction, {} as FormState);
  return (
    <form action={act} className="space-y-4" noValidate>
      <FormMessage state={s} />
      <TextField id="email" name="email" label="Staff email address" type="email" autoComplete="username" required error={s.errors?.email} />
      <SubmitButton pending="Sending…">Send reset link</SubmitButton>
      <p className="text-sm">
        <Link href="/admin/login" className="text-brand-800 underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetForm() {
  const [s, act] = useActionState(updatePasswordAction, {} as FormState);
  return (
    <form action={act} className="space-y-4" noValidate>
      <FormMessage state={s} />
      <TextField id="password" name="password" label="New password" type="password" autoComplete="new-password" required hint="At least 12 characters, with letters and numbers." error={s.errors?.password} />
      <TextField id="confirm" name="confirm" label="Repeat new password" type="password" autoComplete="new-password" required error={s.errors?.confirm} />
      <SubmitButton pending="Saving…">Save password</SubmitButton>
    </form>
  );
}

export function ConfirmIdentityForm({ next }: { next: string }) {
  const [s, act] = useActionState(confirmIdentityAction, {} as FormState);
  return (
    <form action={act} className="max-w-sm space-y-3" noValidate>
      <FormMessage state={s} />
      <input type="hidden" name="next" value={next} />
      <TextField id="confirm-password" name="password" label="Your password" type="password" autoComplete="current-password" required error={s.errors?.password} />
      <SubmitButton pending="Checking…">Confirm it’s you</SubmitButton>
    </form>
  );
}

export function TotpChallengeForm() {
  const [s, act] = useActionState(verifyTotpAction, {} as FormState);
  return (
    <form action={act} className="space-y-4" noValidate>
      <FormMessage state={s} />
      <TextField id="code" name="code" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required error={s.errors?.code} />
      <SubmitButton pending="Verifying…">Verify</SubmitButton>
    </form>
  );
}

export function TotpEnrol() {
  const [start, startAct] = useActionState(startTotpEnrolAction, {} as FormState);
  const [v, verifyAct] = useActionState(verifyTotpAction, {} as FormState);
  const factorId = v.data?.factorId ?? start.data?.factorId;
  if (!factorId)
    return (
      <form action={startAct} className="space-y-3">
        <FormMessage state={start} />
        <SubmitButton variant="secondary" pending="Preparing…">
          Set up an authenticator app
        </SubmitButton>
      </form>
    );
  return (
    <div className="space-y-4">
      {start.data?.qr ? (
        <div className="flex flex-wrap items-start gap-4">
          {/* Supabase returns the QR code as an SVG data URL. */}
          <img src={start.data.qr} alt="QR code for your authenticator app" width={180} height={180} className="rounded border border-line bg-white p-2" />
          <div className="text-sm">
            <p>Scan the code with an authenticator app, or enter this key:</p>
            <p className="mt-1 break-all rounded bg-brand-50 px-2 py-1 font-semibold">{start.data.secret}</p>
          </div>
        </div>
      ) : null}
      <form action={verifyAct} className="max-w-sm space-y-3" noValidate>
        <FormMessage state={v} />
        <input type="hidden" name="factorId" value={factorId} />
        <TextField id="enrol-code" name="code" label="Code from the app" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required error={v.errors?.code} />
        <SubmitButton pending="Verifying…">Turn on two-step verification</SubmitButton>
      </form>
      <Link href="/admin/account" className={btn('ghost', 'sm')}>
        Cancel
      </Link>
    </div>
  );
}
