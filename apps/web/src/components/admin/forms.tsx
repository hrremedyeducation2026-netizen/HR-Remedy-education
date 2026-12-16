'use client';

import { useFormStatus } from 'react-dom';
import { useEffect, useRef, type ReactNode } from 'react';
import { btn, inputCls, labelCls } from './ui';

export function SubmitButton({ children, pending, variant = 'primary', size = 'md', name, value, formAction }: { children: ReactNode; pending?: string; variant?: Parameters<typeof btn>[0]; size?: 'sm' | 'md'; name?: string; value?: string; formAction?: (fd: FormData) => void }) {
  const s = useFormStatus();
  return (
    <button type="submit" name={name} value={value} formAction={formAction} className={btn(variant, size)} aria-disabled={s.pending || undefined} onClick={(e) => s.pending && e.preventDefault()}>
      {s.pending ? (pending ?? 'Working…') : children}
    </button>
  );
}

/**
 * Form-level outcome. Both live regions are always in the DOM and only their text changes,
 * so screen readers announce reliably. Errors also take focus.
 */
export function FormMessage({ state }: { state: { ok?: boolean; message?: string } | undefined }) {
  const ref = useRef<HTMLDivElement>(null);
  const ok = state?.ok ? state.message : '';
  const err = state && !state.ok ? state.message : '';
  useEffect(() => {
    if (err) ref.current?.focus();
  }, [state, err]);
  return (
    <>
      <div role="status" className={ok ? 'rounded-md border border-brand-700/40 bg-brand-50 px-3 py-2 text-sm text-brand-900' : 'sr-only'}>{ok}</div>
      <div ref={ref} tabIndex={-1} role="alert" className={err ? 'rounded-md border border-accent bg-orange-50 px-3 py-2 text-sm text-ink outline-none' : 'sr-only'}>{err}</div>
    </>
  );
}


export function TextField({
  id,
  name,
  label,
  type = 'text',
  defaultValue,
  error,
  hint,
  autoComplete,
  required,
  inputMode,
  maxLength,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  hint?: string;
  autoComplete?: string;
  required?: boolean;
  inputMode?: 'numeric' | 'email' | 'text';
  maxLength?: number;
}) {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      <input id={id} name={name} type={type} defaultValue={defaultValue} autoComplete={autoComplete} required={required} inputMode={inputMode} maxLength={maxLength} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={inputCls} />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-[#9a3412]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
