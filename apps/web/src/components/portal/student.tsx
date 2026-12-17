'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { BRAND, formatInr } from '@hrri/shared';
import { ApiError, apiFetch } from '@/lib/client';
import { Button, buttonClass } from '../ui/Button';
import { DataTable, dt, Loading, PageTitle, Stat, useApi, useMe } from './PortalShell';

 

export function StudentOverview() {
  const me = useMe();
  const { data, error } = useApi<any>('/me/overview');
  if (!data) return <Loading error={error} />;
  const active = data.enrollments.filter((e: any) => e.status === 'active');
  const due = data.assignments.filter((a: any) => !a.submission);
  return (
    <>
      <PageTitle>Welcome, {me.fullName.split(' ')[0]}</PageTitle>
      {!me.emailVerified && <VerifyBanner />}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active programmes" value={active.length} />
        <Stat label="Assignments due" value={due.length} />
        <Stat label="Certificates" value={data.certificates.length} />
      </div>
      <section aria-labelledby="my-prog" className="mt-10">
        <h2 id="my-prog" className="text-2xl">
          My programmes
        </h2>
        {data.enrollments.length === 0 ? (
          <p className="mt-3 text-ink-soft">
            You are not enrolled yet.{' '}
            <Link href="/counselling" className="text-brand-700 underline">
              Ask a counsellor about the next batch
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {data.enrollments.map((e: any) => (
              <li key={e.id} className="card p-5">
                <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{e.status.replace('_', ' ')}</p>
                <h3 className="mt-1 text-xl">{e.programme?.title ?? 'Programme'}</h3>
                {e.batch && (
                  <p className="text-sm text-ink-soft">
                    Batch {e.batch.code} · starts {dt(e.batch.startDate)} {e.batch.scheduleText && `· ${e.batch.scheduleText}`}
                  </p>
                )}
                <div className="mt-4">
                  <div className="flex justify-between text-sm">
                    <span>Lessons completed</span>
                    <span>{e.progress}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-tint" role="progressbar" aria-label={`Progress in ${e.programme?.title}`} aria-valuenow={e.progress} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-2 rounded-full bg-brand-700" style={{ width: `${e.progress}%` }} />
                  </div>
                  {e.attendance != null && <p className="mt-2 text-sm text-ink-muted">Attendance {e.attendance}%</p>}
                </div>
                {e.status === 'active' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/dashboard/learning/${e.id}`} className={buttonClass('primary', 'sm')}>
                      Open lessons
                    </Link>
                    {e.batch?.meetingUrl && (
                      <a href={e.batch.meetingUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'sm')}>
                        Join live class<span className="sr-only"> (opens in new tab)</span>
                      </a>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="up-sess">
          <h2 id="up-sess" className="text-2xl">
            Upcoming classes
          </h2>
          {data.sessions.length ? (
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
              {data.sessions.map((s: any) => (
                <li key={s._id} className="p-4">
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-ink-muted">{dt(s.startsAt, true)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-muted">No classes scheduled in the coming days.</p>
          )}
        </section>
        <section aria-labelledby="asg">
          <h2 id="asg" className="text-2xl">
            Assignments
          </h2>
          {data.assignments.length ? (
            <ul className="mt-3 space-y-3">
              {data.assignments.map((a: any) => (
                <AssignmentItem key={a._id} a={a} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-muted">No assignments yet.</p>
          )}
        </section>
      </div>
    </>
  );
}

function VerifyBanner() {
  const [msg, setMsg] = useState('');
  const ref = useRef<HTMLSpanElement>(null);
  const say = (m: string) => {
    setMsg(m);
    requestAnimationFrame(() => ref.current?.focus());
  };
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gold-300/40 p-4 text-sm">
      <span>Please verify your email address to receive class updates.</span>
      <span ref={ref} tabIndex={-1} role="status" className="outline-none">
        {msg || (
          <button
            type="button"
            className="font-semibold underline"
            onClick={() =>
              apiFetch('/auth/resend-verification', { method: 'POST' })
                .then(() => say('Verification email sent.'))
                .catch(() => say('Could not send right now.'))
            }
          >
            Resend verification email
          </button>
        )}
      </span>
    </div>
  );
}

function AssignmentItem({ a }: { a: any }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(!!a.submission);
  const statusRef = useRef<HTMLParagraphElement>(null);
  return (
    <li className="card p-4">
      <p className="font-medium">{a.title}</p>
      <p className="text-sm text-ink-muted">
        Due {dt(a.dueAt)}
        {a.submission?.score != null && ` · Score ${a.submission.score}/${a.maxScore ?? 100}`}
      </p>
      {a.submission?.feedback && <p className="mt-2 rounded-lg bg-tint p-3 text-sm">Trainer feedback: {a.submission.feedback}</p>}
      {!done && (
        <button type="button" className="mt-2 text-sm font-semibold text-brand-700 underline" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Cancel' : 'Submit work'}
        </button>
      )}
      {open && !done && (
        <form
          className="mt-3 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            try {
              await apiFetch(`/me/assignments/${a._id}/submit`, { method: 'POST', body: fd });
              setDone(true);
              setMsg('Submitted. Your trainer will review it.');
              requestAnimationFrame(() => statusRef.current?.focus()); // the form (and its focused button) is gone
            } catch (err) {
              setMsg(err instanceof ApiError ? err.message : 'Upload failed.');
            }
          }}
        >
          <label htmlFor={`${id}-t`} className="label">
            Your answer
          </label>
          <textarea id={`${id}-t`} name="text" rows={4} className="field" />
          <label htmlFor={`${id}-f`} className="label">
            Attach a file (PDF, DOCX, XLSX, image; max 8 MB)
          </label>
          <input id={`${id}-f`} name="file" type="file" accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg" className="block text-sm" />
          <Button type="submit" size="sm">
            Submit
          </Button>
        </form>
      )}
      <p ref={statusRef} tabIndex={-1} role="status" className="mt-2 text-sm text-brand-700 outline-none">
        {msg}
      </p>
    </li>
  );
}

export function StudentLessons({ enrollmentId }: { enrollmentId: string }) {
  const { data, error, reload } = useApi<{ lessons: any[] }>(`/me/enrollments/${enrollmentId}/lessons`);
  const [justDone, setJustDone] = useState<string | null>(null);
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Lessons</PageTitle>
      {data.lessons.length === 0 ? (
        <p className="text-ink-muted">Your trainer has not published lessons yet.</p>
      ) : (
        <ol className="space-y-3">
          {data.lessons.map((l, i) => (
            <li key={l._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-ink-muted">Lesson {i + 1}</p>
                  <h2 className="text-xl">{l.title}</h2>
                  {l.moduleTitle && <p className="text-sm text-ink-muted">{l.moduleTitle}</p>}
                  {l.body && <p className="mt-1 whitespace-pre-line text-ink-soft">{l.body}</p>}
                </div>
                {l.completed ? (
                  <span
                    tabIndex={-1}
                    ref={(el) => {
                      if (el && justDone === l._id) el.focus(); // replaces the focused "Mark complete" button
                    }}
                    className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800"
                  >
                    Completed<span className="sr-only">: {l.title}</span>
                  </span>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => apiFetch(`/me/enrollments/${enrollmentId}/lessons/${l._id}/complete`, { method: 'POST' }).then(() => (setJustDone(l._id), reload()))}>
                    Mark complete<span className="sr-only">: {l.title}</span>
                  </Button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                {l.url && (
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline">
                    {l.kind === 'video' ? 'Watch recording' : 'Open link'}<span className="sr-only"> (opens in new tab)</span>
                  </a>
                )}
                {l.storageKey && (
                  <a href={`/api/me/lessons/${l._id}/file`} className="font-semibold text-brand-700 underline">
                    Download material
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export function StudentPayments() {
  const { data, error } = useApi<{ orders: any[]; invoices: any[] }>('/me/payments');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Payments and invoices</PageTitle>
      <DataTable
        caption="Your orders"
        rows={data.orders}
        rowKey={(o) => o._id}
        empty="No payments yet."
        columns={[
          { key: 'n', label: 'Order', render: (o) => o.number },
          { key: 'p', label: 'Programme', render: (o) => o.programTitle },
          { key: 'a', label: 'Amount', render: (o) => formatInr(o.totalPaise) },
          { key: 's', label: 'Status', render: (o) => o.status },
          { key: 'd', label: 'Date', render: (o) => dt(o.createdAt) },
          {
            key: 'i',
            label: 'Invoice',
            render: (o) => {
              const inv = data.invoices.find((i) => String(i.orderId) === String(o._id));
              return inv ? (
                <Link href={`/dashboard/invoices/${inv._id}`} className="text-brand-700 underline">
                  {inv.number}
                </Link>
              ) : (
                '—'
              );
            },
          },
        ]}
      />
    </>
  );
}

export function InvoiceView({ id }: { id: string }) {
  const { data, error } = useApi<any>(`/me/invoices/${id}`);
  if (!data) return <Loading error={error} />;
  const { invoice, student } = data;
  return (
    <article className="card max-w-2xl p-8 print:shadow-none">
      <div className="flex justify-between">
        <div>
          <h1 className="text-3xl">Tax invoice</h1>
          <p className="text-sm text-ink-muted">{invoice.number}</p>
        </div>
        <Button variant="secondary" size="sm" className="print:hidden" onClick={() => window.print()}>
          Print / save PDF
        </Button>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-2 text-sm">
        <dt className="text-ink-muted">Billed to</dt>
        <dd>
          {student.fullName}
          <br />
          {student.email}
        </dd>
        <dt className="text-ink-muted">Date</dt>
        <dd>{dt(invoice.issuedAt)}</dd>
        <dt className="text-ink-muted">Seller</dt>
        <dd>
          {BRAND.company}
          <br />
          {BRAND.address.street}, {BRAND.address.locality}
        </dd>
      </dl>
      <table className="mt-6 w-full text-sm">
        <caption className="sr-only">Invoice lines</caption>
        <tbody className="divide-y divide-line">
          {(invoice.lines ?? []).map((l: any) => (
            <tr key={l.description}>
              <th scope="row" className="py-2 text-left font-normal">
                {l.description}
              </th>
              <td className="py-2 text-right">{formatInr(l.amountPaise)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row" className="py-2 text-left font-normal">
              GST
            </th>
            <td className="py-2 text-right">{formatInr(invoice.gstPaise ?? 0)}</td>
          </tr>
          <tr className="font-semibold">
            <th scope="row" className="py-2 text-left">
              Total
            </th>
            <td className="py-2 text-right">{formatInr(invoice.totalPaise)}</td>
          </tr>
        </tbody>
      </table>
    </article>
  );
}

export function StudentCertificates() {
  const { data, error } = useApi<any>('/me/overview');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Certificates</PageTitle>
      {data.certificates.length === 0 ? (
        <p className="text-ink-muted">Certificates appear here when you complete a programme.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.certificates.map((c: any) => (
            <li key={c._id} className="card p-5">
              <h2 className="text-xl">{c.programTitle}</h2>
              <p className="text-sm text-ink-muted">
                {c.number} · issued {dt(c.issuedAt)}
              </p>
              <Link href={`/verify-certificate?code=${c.verificationCode}`} className="mt-3 inline-block text-sm font-semibold text-brand-700 underline">
                Public verification link
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function StudentProfile() {
  const me = useMe();
  const id = useId();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pw, setPw] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <>
      <PageTitle>Profile</PageTitle>
      <div className="grid gap-8 lg:grid-cols-2">
        <form
          className="card space-y-4 p-6"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await apiFetch('/me/profile', { method: 'PATCH', json: Object.fromEntries(new FormData(e.currentTarget)) });
              setMsg({ ok: true, text: 'Profile saved.' });
            } catch (err) {
              setMsg({ ok: false, text: err instanceof ApiError ? err.message : 'Could not save.' });
            }
          }}
        >
          <h2 className="text-xl">Your details</h2>
          {(
            [
              ['fullName', 'Full name', me.fullName, 'name'],
              ['mobile', 'Mobile', me.mobile ?? '', 'tel-national'],
              ['city', 'City', me.city ?? '', 'address-level2'],
              ['qualification', 'Highest qualification', me.qualification ?? '', 'off'],
            ] as const
          ).map(([n, l, v, ac]) => (
            <div key={n}>
              <label htmlFor={`${id}-${n}`} className="label">
                {l}
              </label>
              <input id={`${id}-${n}`} name={n} defaultValue={v} autoComplete={ac} className="field" />
            </div>
          ))}
          <p className="text-sm text-ink-muted">Email: {me.email}</p>
          <Button type="submit">Save</Button>
          <p role="status" className={`text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
            {msg?.text}
          </p>
        </form>
        <form
          className="card space-y-4 p-6"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            try {
              await apiFetch('/auth/change-password', { method: 'POST', json: Object.fromEntries(new FormData(f)) });
              setPw({ ok: true, text: 'Password changed. Other sessions were signed out.' });
              f.reset();
            } catch (err) {
              setPw({ ok: false, text: err instanceof ApiError ? err.message : 'Could not change password.' });
            }
          }}
        >
          <h2 className="text-xl">Change password</h2>
          <div>
            <label htmlFor={`${id}-cur`} className="label">
              Current password
            </label>
            <input id={`${id}-cur`} name="current" type="password" autoComplete="current-password" required className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-new`} className="label">
              New password
            </label>
            <input id={`${id}-new`} name="next" type="password" autoComplete="new-password" required minLength={10} className="field" aria-describedby={`${id}-new-h`} />
            <p id={`${id}-new-h`} className="mt-1 text-sm text-ink-muted">
              At least 10 characters with letters and numbers.
            </p>
          </div>
          <Button type="submit">Change password</Button>
          <p role="status" className={`text-sm ${pw?.ok ? 'text-brand-700' : 'text-accent'}`}>
            {pw?.text}
          </p>
        </form>
      </div>
    </>
  );
}

export function StudentSupport() {
  const id = useId();
  const { data, error, reload } = useApi<{ items: any[] }>('/me/support');
  const [msg, setMsg] = useState('');
  return (
    <>
      <PageTitle>Support</PageTitle>
      <form
        className="card mb-8 max-w-2xl space-y-4 p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          try {
            await apiFetch('/me/support', { method: 'POST', json: Object.fromEntries(new FormData(f)) });
            f.reset();
            setMsg('Request sent. The training desk will reply here.');
            reload();
          } catch (err) {
            setMsg(err instanceof ApiError ? err.message : 'Could not send.');
          }
        }}
      >
        <h2 className="text-xl">New request</h2>
        <div>
          <label htmlFor={`${id}-s`} className="label">
            Subject
          </label>
          <input id={`${id}-s`} name="subject" required minLength={3} maxLength={140} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-b`} className="label">
            Message
          </label>
          <textarea id={`${id}-b`} name="body" required minLength={5} rows={4} className="field" />
        </div>
        <Button type="submit">Send</Button>
        <p role="status" className="text-sm text-brand-700">
          {msg}
        </p>
      </form>
      {!data ? (
        <Loading error={error} />
      ) : (
        <ul className="space-y-4">
          {data.items.map((t) => (
            <li key={t._id} className="card p-5">
              <p className="flex justify-between gap-3">
                <span className="font-semibold">{t.subject}</span>
                <span className="text-sm text-ink-muted">{t.status}</span>
              </p>
              <ol className="mt-3 space-y-2 text-sm">
                {t.messages.map((m: any, i: number) => (
                  <li key={i} className={`rounded-lg p-3 ${m.staff ? 'bg-brand-50' : 'bg-tint'}`}>
                    <span className="font-semibold">{m.staff ? 'Training desk' : 'You'}:</span> {m.body}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
