'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/client';
import { Button } from '../ui/Button';
import { DataTable, dt, Loading, PageTitle, Stat, TabList, TabPanel, useApi } from './PortalShell';

 

export function TrainerOverview() {
  const { data, error } = useApi<any>('/trainer/overview');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <PageTitle>Trainer dashboard</PageTitle>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="My batches" value={data.batches.length} />
        <Stat label="Upcoming classes" value={data.sessions.length} />
        <Stat label="Submissions to grade" value={data.pendingSubmissions} />
      </div>
      <h2 className="mt-10 mb-3 text-2xl">My batches</h2>
      <DataTable
        caption="My batches"
        rows={data.batches}
        rowKey={(b: any) => b._id}
        empty="No batches assigned to you yet."
        columns={[
          {
            key: 'c',
            label: 'Batch',
            render: (b: any) => (
              <Link href={`/trainer/batches/${b._id}`} className="font-semibold text-brand-700 hover:underline">
                {b.code}
              </Link>
            ),
          },
          { key: 'p', label: 'Programme', render: (b: any) => b.programId?.title ?? b.title },
          { key: 's', label: 'Starts', render: (b: any) => dt(b.startDate) },
          { key: 'm', label: 'Mode', render: (b: any) => b.mode },
          { key: 'n', label: 'Students', render: (b: any) => b.students },
        ]}
      />
      <h2 className="mt-10 mb-3 text-2xl">Upcoming classes</h2>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
        {data.sessions.length === 0 && <li className="p-4 text-ink-muted">No classes scheduled.</li>}
        {data.sessions.map((s: any) => (
          <li key={s._id} className="p-4">
            <p className="font-medium">{s.title}</p>
            <p className="text-sm text-ink-muted">{dt(s.startsAt, true)}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

type Tab = 'students' | 'sessions' | 'lessons' | 'assignments';

export function TrainerBatch({ batchId }: { batchId: string }) {
  const { data, error, reload } = useApi<any>(`/trainer/batches/${batchId}`);
  const [tab, setTab] = useState<Tab>('sessions');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!data) return <Loading error={error} />;
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      reload();
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'Action failed.' });
    }
  };
  const tabs: [Tab, string][] = [
    ['sessions', 'Classes & attendance'],
    ['students', `Students (${data.students.length})`],
    ['lessons', 'Lessons'],
    ['assignments', 'Assignments'],
  ];
  return (
    <>
      <PageTitle>
        {data.batch.code} · {data.batch.title}
      </PageTitle>
      <TabList label="Batch sections" tabs={tabs} active={tab} onChange={setTab} idPrefix="batch" />
      <p role="status" className={`mb-4 text-sm ${msg?.ok ? 'text-brand-700' : 'text-accent'}`}>
        {msg?.text}
      </p>
      <TabPanel idPrefix="batch" active={tab}>
        {tab === 'students' && (
          <DataTable caption="Students" rows={data.students} rowKey={(s: any) => s._id} empty="No students enrolled yet." columns={[{ key: 'n', label: 'Name', render: (s: any) => s.fullName }, { key: 'e', label: 'Email', render: (s: any) => s.email }]} />
        )}
        {tab === 'sessions' && <Sessions data={data} run={run} batchId={batchId} />}
        {tab === 'lessons' && <Lessons data={data} run={run} batchId={batchId} />}
        {tab === 'assignments' && <Assignments data={data} run={run} batchId={batchId} />}
      </TabPanel>
    </>
  );
}

type Run = (fn: () => Promise<unknown>, ok: string) => Promise<void>;

function Sessions({ data, run, batchId }: { data: any; run: Run; batchId: string }) {
  const id = useId();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <ul className="space-y-3">
          {data.sessions.map((s: any) => (
            <li key={s._id} className="card p-4">
              <p className="font-medium">{s.title}</p>
              <p className="text-sm text-ink-muted">{dt(s.startsAt, true)}</p>
              <button type="button" className="mt-2 text-sm font-semibold text-brand-700 underline" aria-expanded={open === s._id} onClick={() => setOpen(open === s._id ? null : s._id)}>
                {open === s._id ? 'Close attendance' : 'Mark attendance'}
              </button>
              {open === s._id && <AttendanceSheet sessionId={s._id} students={data.students} run={run} />}
            </li>
          ))}
        </ul>
      </div>
      <form
        className="card h-fit space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const fd = Object.fromEntries(new FormData(f)) as Record<string, string>;
          run(() => apiFetch(`/trainer/batches/${batchId}/sessions`, { method: 'POST', json: { startsAt: new Date(fd.startsAt).toISOString(), endsAt: new Date(fd.endsAt).toISOString(), topic: fd.topic, meetingUrl: fd.meetingUrl } }).then(() => f.reset()), 'Class scheduled.');
        }}
      >
        <h2 className="text-xl">Schedule a class</h2>
        <div>
          <label htmlFor={`${id}-t`} className="label">
            Topic
          </label>
          <input id={`${id}-t`} name="topic" className="field" maxLength={200} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-s`} className="label">
              Starts
            </label>
            <input id={`${id}-s`} name="startsAt" type="datetime-local" required className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-e`} className="label">
              Ends
            </label>
            <input id={`${id}-e`} name="endsAt" type="datetime-local" required className="field" />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-u`} className="label">
            Meeting link (online)
          </label>
          <input id={`${id}-u`} name="meetingUrl" type="url" className="field" />
        </div>
        <Button type="submit">Schedule</Button>
      </form>
    </div>
  );
}

function AttendanceSheet({ sessionId, students, run }: { sessionId: string; students: any[]; run: Run }) {
  const [marks, setMarks] = useState<Record<string, string>>({});
  useEffect(() => {
    apiFetch<{ records: any[] }>(`/trainer/sessions/${sessionId}/attendance`).then((r) => setMarks(Object.fromEntries(r.records.map((x) => [String(x.studentId), x.status]))));
  }, [sessionId]);
  if (!students.length) return <p className="mt-2 text-sm text-ink-muted">No students enrolled.</p>;
  return (
    <form
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => apiFetch(`/trainer/sessions/${sessionId}/attendance`, { method: 'PUT', json: { records: students.map((s) => ({ studentId: s._id, status: marks[s._id] ?? 'absent' })) } }), 'Attendance saved.');
      }}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">Attendance</caption>
        <thead>
          <tr>
            <th scope="col" className="py-1 text-left">
              Student
            </th>
            <th scope="col" className="py-1 text-left">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id}>
              <th scope="row" className="py-1 text-left font-normal">
                {s.fullName}
              </th>
              <td className="py-1">
                <select aria-label={`Attendance for ${s.fullName}`} value={marks[s._id] ?? 'absent'} onChange={(e) => setMarks({ ...marks, [s._id]: e.target.value })} className="field py-1">
                  {['present', 'late', 'absent', 'excused'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button type="submit" size="sm" className="mt-3">
        Save attendance
      </Button>
    </form>
  );
}

function Lessons({ data, run, batchId }: { data: any; run: Run; batchId: string }) {
  const id = useId();
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ol className="space-y-2">
        {data.lessons.length === 0 && <li className="text-ink-muted">No lessons yet.</li>}
        {data.lessons.map((l: any) => (
          <li key={l._id} className="rounded-xl border border-line bg-white p-4 text-sm">
            <span className="font-medium">{l.title}</span> · {l.kind}
            {l.moduleTitle && <span className="text-ink-muted"> · {l.moduleTitle}</span>}
          </li>
        ))}
      </ol>
      <form
        className="card h-fit space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const fd = new FormData(f);
          if (!(fd.get('file') as File | null)?.size) fd.delete('file');
          run(() => apiFetch(`/trainer/batches/${batchId}/lessons`, { method: 'POST', body: fd }).then(() => f.reset()), 'Lesson published to students.');
        }}
      >
        <h2 className="text-xl">Add a lesson</h2>
        <div>
          <label htmlFor={`${id}-t`} className="label">
            Title
          </label>
          <input id={`${id}-t`} name="title" required minLength={2} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-m`} className="label">
            Module
          </label>
          <input id={`${id}-m`} name="moduleTitle" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-k`} className="label">
            Type
          </label>
          <select id={`${id}-k`} name="kind" className="field">
            <option value="video">Recording link</option>
            <option value="pdf">File / handout</option>
            <option value="link">Web link</option>
            <option value="text">Text notes</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-u`} className="label">
            Link
          </label>
          <input id={`${id}-u`} name="url" type="url" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-f`} className="label">
            Or upload a file (PDF, DOCX, PPTX, XLSX, ZIP, MP4)
          </label>
          <input id={`${id}-f`} name="file" type="file" className="block text-sm" />
        </div>
        <div>
          <label htmlFor={`${id}-b`} className="label">
            Notes
          </label>
          <textarea id={`${id}-b`} name="body" rows={3} className="field" />
        </div>
        <Button type="submit">Publish lesson</Button>
      </form>
    </div>
  );
}

function Assignments({ data, run, batchId }: { data: any; run: Run; batchId: string }) {
  const id = useId();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ul className="space-y-3">
        {data.assignments.length === 0 && <li className="text-ink-muted">No assignments yet.</li>}
        {data.assignments.map((a: any) => (
          <li key={a._id} className="card p-4">
            <p className="font-medium">{a.title}</p>
            <p className="text-sm text-ink-muted">Due {dt(a.dueAt)}</p>
            <button type="button" className="mt-2 text-sm font-semibold text-brand-700 underline" aria-expanded={open === a._id} onClick={() => setOpen(open === a._id ? null : a._id)}>
              {open === a._id ? 'Hide submissions' : 'View submissions'}
            </button>
            {open === a._id && <Submissions assignmentId={a._id} run={run} />}
          </li>
        ))}
      </ul>
      <form
        className="card h-fit space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const fd = Object.fromEntries(new FormData(f)) as Record<string, string>;
          run(() => apiFetch(`/trainer/batches/${batchId}/assignments`, { method: 'POST', json: { ...fd, dueAt: fd.dueAt ? new Date(fd.dueAt).toISOString() : undefined } }).then(() => f.reset()), 'Assignment published.');
        }}
      >
        <h2 className="text-xl">New assignment</h2>
        <div>
          <label htmlFor={`${id}-t`} className="label">
            Title
          </label>
          <input id={`${id}-t`} name="title" required minLength={2} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-i`} className="label">
            Instructions
          </label>
          <textarea id={`${id}-i`} name="instructions" rows={4} className="field" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-d`} className="label">
              Due date
            </label>
            <input id={`${id}-d`} name="dueAt" type="date" className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-m`} className="label">
              Max score
            </label>
            <input id={`${id}-m`} name="maxScore" type="number" min={1} max={1000} defaultValue={100} className="field" />
          </div>
        </div>
        <Button type="submit">Publish assignment</Button>
      </form>
    </div>
  );
}

function Submissions({ assignmentId, run }: { assignmentId: string; run: Run }) {
  const { data, error, reload } = useApi<any>(`/trainer/assignments/${assignmentId}/submissions`);
  if (!data) return <Loading error={error} />;
  if (!data.submissions.length) return <p className="mt-2 text-sm text-ink-muted">No submissions yet.</p>;
  return (
    <ul className="mt-3 space-y-3">
      {data.submissions.map((s: any) => (
        <li key={s._id} className="rounded-xl bg-tint p-3 text-sm">
          <p className="font-medium">
            {s.studentId?.fullName} · {dt(s.submittedAt, true)}
          </p>
          {s.text && <p className="mt-1 whitespace-pre-line">{s.text}</p>}
          {s.fileKey && (
            <a href={`/api/trainer/submissions/${s._id}/file`} className="mt-1 inline-block font-semibold text-brand-700 underline">
              Download file<span className="sr-only"> from {s.studentId?.fullName}</span>
            </a>
          )}
          <form
            className="mt-2 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = Object.fromEntries(new FormData(e.currentTarget));
              run(() => apiFetch(`/trainer/submissions/${s._id}/grade`, { method: 'POST', json: fd }).then(reload), 'Grade saved.');
            }}
          >
            <label className="text-xs">
              Score
              <input name="score" type="number" min={0} max={data.assignment.maxScore ?? 100} defaultValue={s.score ?? ''} required className="field w-20 py-1" />
            </label>
            <label className="flex-1 text-xs">
              Feedback
              <input name="feedback" defaultValue={s.feedback ?? ''} className="field py-1" />
            </label>
            <Button type="submit" size="sm">
              Save<span className="sr-only"> grade for {s.studentId?.fullName}</span>
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}
