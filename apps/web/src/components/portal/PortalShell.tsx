'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { hasPermission, ROLE_LABELS, type Role } from '@hrri/shared';
import { IS_DEMO_MODE } from '@/config/app';
import { ApiError, apiFetch } from '@/lib/client';
import { demoHomeForRole, getDemoUser, setDemoRole, type DemoRole } from '@/lib/demo/session';

export interface Me {
  id: string;
  fullName: string;
  email: string;
  mobile?: string;
  roles: Role[];
  emailVerified: boolean;
  city?: string;
  qualification?: string;
}

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext)!;
export const can = (me: Me, perm: string) => hasPermission(me.roles, perm);

export interface NavItem {
  href: string;
  label: string;
  perm?: string;
}

/** Client-side guard + layout for signed-in areas. The API enforces every permission; this only shapes the UI. */
export function PortalShell({ title, nav, allowRoles, children }: { title: string; nav: NavItem[]; allowRoles?: Role[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  useEffect(() => {
    apiFetch<{ user: Me | null }>('/auth/me')
      .then((r) => {
        if (!r.user && IS_DEMO_MODE) {
          const inferred: DemoRole = pathname.startsWith('/admin')
            ? 'admin'
            : pathname.startsWith('/counsellor')
              ? 'counsellor'
              : pathname.startsWith('/trainer')
                ? 'trainer'
                : 'student';
          setDemoRole(inferred);
          setMe(getDemoUser(inferred));
          return;
        }
        if (!r.user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        setMe(r.user);
      })
      .catch(() => setMe(null));
  }, [router, pathname]);

  if (me === undefined)
    return (
      <p role="status" className="container-page py-16 text-ink-muted">
        Loading…
      </p>
    );
  if (me === null) return <p className="container-page py-16">Please sign in to continue.</p>;
  if (allowRoles && !me.roles.some((r) => r === 'admin' || allowRoles.includes(r)))
    return (
      <div className="container-page py-16">
        <h1 className="text-3xl">You do not have access to this area</h1>
        <p className="mt-2 text-ink-soft">Signed in as {me.email}. Ask an administrator if you need access.</p>
      </div>
    );

  const items = nav.filter((n) => !n.perm || can(me, n.perm));
  const isDemo = IS_DEMO_MODE && Boolean(getDemoUser());
  return (
    <MeContext.Provider value={me}>
      {isDemo && (
        <div className="border-b border-gold-400/50 bg-gold-300/35 px-4 py-2 text-xs text-brand-950">
          <div className="container-page flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              <strong>Demo Preview Mode:</strong> Displaying fictional sample records. Backend database and live authentication are deferred.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {(['student', 'counsellor', 'trainer', 'admin'] as DemoRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setDemoRole(r);
                    router.push(demoHomeForRole(r));
                  }}
                  className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${me.roles.includes(r) ? 'bg-brand-800 text-white' : 'bg-white/80 text-brand-900 hover:bg-white'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[14rem_1fr]">
        <aside aria-label={`${title} navigation`}>
          <p className="eyebrow">{title}</p>
          <p className="mt-1 truncate text-sm text-ink-muted">
            {me.fullName} · {me.roles.map((r) => ROLE_LABELS[r]).join(', ')}
          </p>
          <nav className="mt-4">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col">
              {items.map((n) => {
                const active = pathname === n.href || (n.href !== nav[0].href && pathname.startsWith(n.href));
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={active ? 'page' : undefined} className={`block rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap ${active ? 'bg-brand-700 text-white' : 'text-ink-soft hover:bg-brand-50 hover:text-brand-800'}`}>
                      {n.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-soft hover:bg-brand-50"
                  onClick={async () => {
                    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
                    router.push('/');
                    router.refresh();
                  }}
                >
                  Sign out
                </button>
              </li>
            </ul>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </MeContext.Provider>
  );
}

/** Tiny fetch hook with reload. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [tick, setTick] = useState(0);
  // Errors belong to one request: a new path or reload hides the old error without a synchronous reset.
  const key = `${path}#${tick}`;
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const error = failure?.key === key ? failure.message : null;
  useEffect(() => {
    if (!path) return;
    let alive = true;
    const k = `${path}#${tick}`;
    apiFetch<T>(path)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setFailure({ key: k, message: e instanceof ApiError ? e.message : 'Could not load data.' }));
    return () => {
      alive = false;
    };
  }, [path, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, reload, loading: data === undefined && !error };
}

export function Loading({ error }: { error?: string | null }) {
  return error ? (
    <p role="alert" className="rounded-xl border-2 border-accent bg-orange-50 p-4 text-sm">
      {error}
    </p>
  ) : (
    <p role="status" className="text-ink-muted">
      Loading…
    </p>
  );
}

export function PageTitle({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl">{children}</h1>
      {actions}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({ rows, columns, caption, rowKey, empty = 'Nothing here yet.' }: { rows: T[]; columns: Column<T>[]; caption: string; rowKey: (r: T) => string; empty?: string }) {
  if (!rows.length) return <p className="rounded-xl border border-dashed border-line p-6 text-ink-muted">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-tint text-xs tracking-wide text-ink-muted uppercase">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`px-4 py-3 ${c.className ?? ''}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={rowKey(r)} className="align-top">
              {columns.map((c, i) =>
                i === 0 ? (
                  <th key={c.key} scope="row" className={`px-4 py-3 font-medium text-ink ${c.className ?? ''}`}>
                    {c.render(r)}
                  </th>
                ) : (
                  <td key={c.key} className={`px-4 py-3 ${c.className ?? ''}`}>
                    {c.render(r)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  // aria-disabled (not disabled) so a button that just reached the first/last page keeps focus.
  const btn = 'rounded-full border border-line px-3 py-1.5 font-semibold aria-disabled:cursor-not-allowed aria-disabled:opacity-50';
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center gap-3 text-sm">
      <button type="button" aria-disabled={page <= 1} onClick={() => page > 1 && onPage(page - 1)} className={btn}>
        Previous
      </button>
      <span aria-live="polite">
        Page {page} of {pages}
      </span>
      <button type="button" aria-disabled={page >= pages} onClick={() => page < pages && onPage(page + 1)} className={btn}>
        Next
      </button>
    </nav>
  );
}

export const dt = (d?: string | Date | null, time = false) =>
  d ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: 'numeric', minute: '2-digit' } : {}), timeZone: 'Asia/Kolkata' }).format(new Date(d)) : '—';

/**
 * ARIA tabs with automatic activation: one tab stop (roving tabindex), Arrow keys / Home / End move and select.
 * Pair with <TabPanel> using the same idPrefix.
 */
export function TabList<K extends string>({ label, tabs, active, onChange, idPrefix }: { label: string; tabs: readonly (readonly [K, string])[]; active: K; onChange: (k: K) => void; idPrefix: string }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex(([k]) => k === active);
    const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    const k = tabs[next][0];
    onChange(k);
    refs.current[k]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="mb-6 flex flex-wrap gap-2">
      {tabs.map(([k, l]) => (
        <button
          key={k}
          ref={(el) => {
            refs.current[k] = el;
          }}
          type="button"
          role="tab"
          id={`${idPrefix}-tab-${k}`}
          aria-selected={active === k}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={active === k ? 0 : -1}
          onClick={() => onChange(k)}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${active === k ? 'bg-brand-700 text-white' : 'border border-line bg-white'}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ idPrefix, active, children }: { idPrefix: string; active: string; children: React.ReactNode }) {
  return (
    <div role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${active}`} tabIndex={0} className="rounded-lg focus-visible:outline-offset-4">
      {children}
    </div>
  );
}
