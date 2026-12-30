import Link from 'next/link';
import { FocusOnMount } from './FocusOnMount';
import type { ReactNode } from 'react';

/** Shared admin primitives (server-compatible). Brand tokens only; no new CSS variables. */

export function PageHeader({ title, description, crumbs, actions }: { title: string; description?: ReactNode; crumbs?: { href: string; label: string }[]; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <div className="min-w-0">
        {crumbs?.length ? (
          <nav aria-label="Breadcrumb" className="mb-1 text-sm text-ink-muted">
            <ol className="flex flex-wrap items-center gap-1">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-1">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <Link href={c.href} className="underline-offset-2 hover:underline">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <h1 className="font-serif text-[1.75rem] leading-tight text-brand-950">{title}</h1>
        {description ? <p className="mt-1 max-w-[70ch] text-[0.95rem] text-ink-soft">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

const tone = {
  info: 'border-brand-700/30 bg-brand-50 text-brand-900',
  success: 'border-brand-700/40 bg-brand-50 text-brand-900',
  warning: 'border-gold-700/40 bg-[#fff8e6] text-ink',
  error: 'border-accent bg-orange-50 text-ink',
} as const;

/** A notice with a role is an outcome message (after a redirect): it takes focus so it is announced. */
export function Notice({ kind = 'info', title, children, role }: { kind?: keyof typeof tone; title?: string; children?: ReactNode; role?: 'status' | 'alert' }) {
  const cls = `rounded-lg border px-4 py-3 text-sm ${tone[kind]}`;
  const body = (
    <>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? 'mt-1' : ''}>{children}</div> : null}
    </>
  );
  return role ? <FocusOnMount role={role} className={cls}>{body}</FocusOnMount> : <div className={cls}>{body}</div>;
}

const badgeTone: Record<string, string> = {
  published: 'bg-brand-700 text-white',
  draft: 'bg-white text-ink border border-line',
  archived: 'bg-[#ececec] text-ink-soft',
  changes: 'bg-[#fff3cf] text-ink border border-gold-700/40',
  new: 'bg-brand-700 text-white',
  contacted: 'bg-brand-100 text-brand-900',
  follow_up: 'bg-[#fff3cf] text-ink',
  interested: 'bg-brand-100 text-brand-900',
  enrolled: 'bg-brand-900 text-white',
  closed: 'bg-[#ececec] text-ink-soft',
  invalid: 'bg-[#ececec] text-ink-soft',
  pending: 'bg-[#fff3cf] text-ink',
  processing: 'bg-[#fff3cf] text-ink',
  sent: 'bg-brand-100 text-brand-900',
  failed: 'bg-orange-100 text-ink border border-accent',
  uncertain: 'bg-orange-50 text-ink border border-gold-700/50',
  suppressed: 'bg-[#ececec] text-ink-soft',
  approved: 'bg-brand-100 text-brand-900',
  rejected: 'bg-orange-100 text-ink',
  warning: 'bg-[#fff3cf] text-ink border border-gold-700/40',
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${badgeTone[value] ?? 'bg-white text-ink border border-line'}`}>{label ?? value.replace(/_/g, ' ')}</span>;
}

export function Table({ caption, head, children, empty }: { caption: string; head: ReactNode; children: ReactNode; empty?: ReactNode }) {
  // relative: hidden text in a cell would otherwise widen the whole page on a phone.
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-white focus-visible:outline-2 focus-visible:outline-gold-700" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-brand-50 text-xs text-brand-900">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty}
    </div>
  );
}
export const Th = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
  <th scope="col" className={`px-3 py-2 font-semibold ${className}`}>
    {children}
  </th>
);
export const Td = ({ children, className = '' }: { children?: ReactNode; className?: string }) => <td className={`px-3 py-2 align-top ${className}`}>{children}</td>;

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-10 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {children ? <div className="mt-1 text-sm text-ink-soft">{children}</div> : null}
    </div>
  );
}

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      {page > 1 ? (
        <Link className={btn('secondary', 'sm')} href={href(page - 1)}>
          Previous page
        </Link>
      ) : (
        <span />
      )}
      <span className="text-ink-muted">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link className={btn('secondary', 'sm')} href={href(page + 1)}>
          Next page
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function btn(variant: 'primary' | 'secondary' | 'gold' | 'danger' | 'ghost' = 'primary', size: 'sm' | 'md' = 'md') {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-md font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60';
  const sz = size === 'sm' ? 'min-h-9 px-3 text-sm' : 'min-h-11 px-4 text-[0.95rem]';
  const v = {
    primary: 'bg-brand-700 text-white hover:bg-brand-800',
    secondary: 'border border-brand-700/40 bg-white text-brand-900 hover:bg-brand-50',
    gold: 'bg-gold-400 text-brand-950 hover:bg-gold-300',
    danger: 'border border-accent bg-white text-[#9a3412] hover:bg-orange-50',
    ghost: 'text-brand-900 underline-offset-2 hover:underline',
  }[variant];
  return `${base} ${sz} ${v}`;
}

export const inputCls = 'block w-full rounded-md border border-[#7c847e] bg-white px-3 py-2 text-sm text-ink focus-visible:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-700 aria-[invalid=true]:border-2 aria-[invalid=true]:border-accent';
export const labelCls = 'mb-1 block text-sm font-semibold text-ink';

/** Asia/Kolkata display time for staff screens. */
export const ist = (iso: string | null | undefined, withTime = true) =>
  iso ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', ...(withTime ? { timeStyle: 'short' } : {}) }).format(new Date(iso)) : '—';
