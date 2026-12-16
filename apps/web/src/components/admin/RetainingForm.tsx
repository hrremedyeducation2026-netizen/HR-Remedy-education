'use client';

import { useEffect, useRef, type ComponentProps } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Snapshot = { at: number; fields: { name: string; value: string; checked: boolean }[] };

const SKIP = new Set(['hidden', 'password', 'file', 'submit', 'button', 'reset']);
const MAX_AGE_MS = 120_000;
const isToggle = (f: Field): f is HTMLInputElement => f instanceof HTMLInputElement && (f.type === 'checkbox' || f.type === 'radio');
const fieldsOf = (form: HTMLFormElement) => (Array.from(form.elements) as Field[]).filter((f) => f.name && !SKIP.has(f.type));

function restore(form: HTMLFormElement, saved: Snapshot) {
  for (const f of fieldsOf(form)) {
    const s = saved.fields.find((x) => x.name === f.name && (!isToggle(f) || x.value === f.value));
    if (!s) continue;
    if (isToggle(f)) f.checked = s.checked;
    else f.value = s.value;
  }
  // A form inside a collapsed <details> would hide the restored values.
  const details = form.closest('details');
  if (details) details.open = true;
}

/**
 * A server-action form that keeps what the person typed when the action redirects back with
 * `?error=`. Two things would otherwise lose it: React resets uncontrolled fields after a form action,
 * and a new query string remounts the page. The snapshot sits in this tab's sessionStorage for at
 * most two minutes, is deleted as soon as it is used, and never goes into the URL. On `?done=` it is
 * dropped and the empty form stands.
 */
export function RetainingForm({ id, onSubmit, ...props }: ComponentProps<'form'> & { id: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const last = useRef<Snapshot | null>(null);
  const params = useSearchParams();
  const key = `admin-form:${usePathname()}:${id}`;

  // Runs on mount (after a remount) and on every navigation (same URL twice keeps the instance).
  useEffect(() => {
    const form = ref.current;
    let saved: Snapshot | null = null;
    try {
      const raw = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      if (raw) saved = JSON.parse(raw) as Snapshot;
    } catch { /* storage unavailable: nothing to restore */ }
    if (!form || !saved || Date.now() - saved.at > MAX_AGE_MS) return;
    if (params.get('error')) {
      restore(form, saved);
      last.current = saved;
    } else {
      last.current = null;
    }
  }, [params, key]);

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    // React's post-action reset can land after the restore on the same instance; put the values back.
    const onReset = () => setTimeout(() => { if (last.current) restore(form, last.current); }, 0);
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, []);

  return (
    <form
      {...props}
      id={id}
      ref={ref}
      onSubmit={(e) => {
        last.current = null;
        const snap: Snapshot = {
          at: Date.now(),
          fields: fieldsOf(e.currentTarget).map((f) => ({ name: f.name, value: f.value, checked: isToggle(f) && f.checked })),
        };
        try { sessionStorage.setItem(key, JSON.stringify(snap)); } catch { /* storage full or blocked */ }
        onSubmit?.(e);
      }}
    />
  );
}
