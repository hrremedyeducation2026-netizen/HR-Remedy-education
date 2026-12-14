'use client';

import { calculatePrice } from '@hrri/shared';
import { getDemoRole, getDemoUser, setDemoRole, type DemoRole } from './session';

/**
 * Fictional demonstration records for Student, Counsellor, Trainer, Admin & Checkout previews.
 * Used ONLY when NEXT_PUBLIC_DEMO_MODE=true and a reviewer activates a demo preview session.
 * All names, batches, leads, invoices and orders below are illustrative sample data.
 */

const sampleState = {
  lessonsCompleted: new Set<string>(['demo-lesson-1', 'demo-lesson-2']),
  submittedAssignments: new Set<string>(),
  doneFollowUps: new Set<string>(),
  supportTickets: [
    {
      _id: 'demo-tkt-1',
      subject: 'Request for weekday batch timetable',
      status: 'replied',
      messages: [
        { staff: false, body: 'Could you share the classroom schedule for next week?' },
        { staff: true, body: 'Demo reply: Classroom sessions run Tue–Fri, 10:00 AM to 12:30 PM at Baner, Pune.' },
      ],
    },
  ],
};

export async function demoApiFetch<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const [pathname, qs] = path.split('?');
  const clean = pathname.startsWith('/api') ? pathname.slice(4) : pathname;
  const params = new URLSearchParams(qs ?? '');

  // Auth endpoints
  if (clean === '/auth/me') {
    const user = getDemoUser();
    return { user } as T;
  }
  if (clean === '/auth/logout') {
    setDemoRole(null);
    return { ok: true } as T;
  }
  if (clean === '/auth/login') {
    const body = (init.json ?? {}) as { email?: string };
    const email = (body.email ?? '').toLowerCase();
    const role: DemoRole = email.includes('admin')
      ? 'admin'
      : email.includes('counsellor')
        ? 'counsellor'
        : email.includes('trainer')
          ? 'trainer'
          : 'student';
    setDemoRole(role);
    const home = role === 'student' ? '/dashboard' : `/${role}`;
    return { home, demo: true } as T;
  }
  if (clean === '/auth/register') {
    setDemoRole('student');
    return { home: '/dashboard', demo: true } as T;
  }
  if (clean === '/auth/forgot-password' || clean === '/auth/reset-password' || clean === '/auth/verify-email' || clean === '/auth/resend-verification' || clean === '/auth/change-password') {
    return { ok: true, message: 'Demo mode: action validated locally. No email or credential change was sent.' } as T;
  }

  // Student dashboard endpoints
  if (clean === '/me/overview') {
    const completedCount = sampleState.lessonsCompleted.size;
    const progress = Math.min(100, Math.round((completedCount / 4) * 100));
    return {
      enrollments: [
        {
          id: 'demo-enr-1',
          status: 'active',
          progress,
          attendance: 92,
          programme: { title: 'HR Generalist Practical Training (Sample Preview)', slug: 'generalist', categorySlug: 'hr' },
          batch: {
            code: 'DEMO-HR-101',
            startDate: '2026-12-01T00:00:00.000Z',
            scheduleText: 'Tue–Fri · 10:00 AM–12:30 PM (Sample)',
            meetingUrl: '',
          },
        },
      ],
      sessions: [
        { _id: 'demo-s1', title: 'Module 3: Statutory Compliance (PF & ESIC Working)', startsAt: '2026-12-16T04:30:00.000Z' },
        { _id: 'demo-s2', title: 'Module 4: Payroll Sheet Audit & Case Practice', startsAt: '2026-12-18T04:30:00.000Z' },
      ],
      assignments: [
        {
          _id: 'demo-asg-1',
          title: 'Prepare a 15-employee monthly salary register in Excel',
          dueAt: '2026-12-20T12:30:00.000Z',
          maxScore: 100,
          submission: sampleState.submittedAssignments.has('demo-asg-1') ? { score: null, feedback: 'Demo submission recorded locally.' } : null,
        },
        {
          _id: 'demo-asg-2',
          title: 'Boolean search string for Java Developer sourcing',
          dueAt: '2026-12-10T12:30:00.000Z',
          maxScore: 100,
          submission: { score: 88, feedback: 'Well-structured Boolean operators and clear screening notes (Sample).' },
        },
      ],
      certificates: [
        {
          _id: 'demo-cert-1',
          programTitle: 'HR Generalist Practical Training (Sample Preview)',
          number: 'HRRI-SAMPLE-2026-001',
          issuedAt: '2026-11-15T00:00:00.000Z',
          verificationCode: 'HRRI-DEMO-2026',
        },
      ],
    } as T;
  }

  if (clean.match(/^\/me\/enrollments\/[^/]+\/lessons$/)) {
    return {
      lessons: [
        { _id: 'demo-lesson-1', title: 'Recruitment Lifecycle & Job Portal Sourcing', moduleTitle: 'Module 1 · Talent Acquisition', body: 'Practical exercise using structured JD templates and Boolean search.', completed: sampleState.lessonsCompleted.has('demo-lesson-1'), kind: 'reading' },
        { _id: 'demo-lesson-2', title: 'Offer Letter, Onboarding & HR Documentation', moduleTitle: 'Module 2 · HR Operations', body: 'Appointment letters, NDA checklists and employee file audit.', completed: sampleState.lessonsCompleted.has('demo-lesson-2'), kind: 'reading' },
        { _id: 'demo-lesson-3', title: 'Salary Structure Breakup & CTC Design', moduleTitle: 'Module 3 · Payroll Practice', body: 'Hands-on Excel calculation for Basic, HRA, PF and ESIC.', completed: sampleState.lessonsCompleted.has('demo-lesson-3'), kind: 'reading' },
        { _id: 'demo-lesson-4', title: 'Full & Final Settlement Workshop', moduleTitle: 'Module 4 · Compliance & Exit', body: 'Gratuity, leave encashment and relieving checklist.', completed: sampleState.lessonsCompleted.has('demo-lesson-4'), kind: 'reading' },
      ],
    } as T;
  }

  const completeMatch = clean.match(/^\/me\/enrollments\/[^/]+\/lessons\/([^/]+)\/complete$/);
  if (completeMatch && method === 'POST') {
    sampleState.lessonsCompleted.add(completeMatch[1]);
    return { ok: true } as T;
  }

  const submitMatch = clean.match(/^\/me\/assignments\/([^/]+)\/submit$/);
  if (submitMatch && method === 'POST') {
    sampleState.submittedAssignments.add(submitMatch[1]);
    return { ok: true } as T;
  }

  if (clean === '/me/payments') {
    return {
      orders: [
        { _id: 'demo-ord-1', number: 'DEMO-ORD-2026-01', programTitle: 'HR Generalist Practical Training (Sample Preview)', totalPaise: 0, status: 'demo_preview', createdAt: '2026-11-01T00:00:00.000Z' },
      ],
      invoices: [{ _id: 'demo-inv-1', orderId: 'demo-ord-1', number: 'DEMO-INV-001' }],
    } as T;
  }

  if (clean.startsWith('/me/invoices/')) {
    return {
      invoice: {
        number: 'DEMO-INV-001 (Sample)',
        issuedAt: '2026-11-01T00:00:00.000Z',
        lines: [{ description: 'Sample preview record — no real transaction or receipt', amountPaise: 0 }],
        gstPaise: 0,
        totalPaise: 0,
      },
      student: getDemoUser('student'),
    } as T;
  }

  if (clean === '/me/profile') {
    return { ok: true } as T;
  }

  if (clean === '/me/support') {
    if (method === 'POST') {
      const b = (init.json ?? {}) as { subject?: string; body?: string };
      sampleState.supportTickets.unshift({
        _id: `demo-tkt-${Date.now()}`,
        subject: b.subject || 'Demo support request',
        status: 'open (demo)',
        messages: [{ staff: false, body: b.body || '' }],
      });
      return { ok: true } as T;
    }
    return { items: sampleState.supportTickets } as T;
  }

  // Checkout quote / simulation (clearly marked sample)
  if (clean === '/payments/quote') {
    const body = (init.json ?? {}) as { programmeSlug?: string; couponCode?: string };
    const coupon = body.couponCode === 'DEMO10' ? { code: 'DEMO10', kind: 'percent' as const, value: 10 } : null;
    const price = calculatePrice(1000000, coupon, 0.18, false);
    return {
      programme: { title: `${body.programmeSlug || 'Practical Training'} (Demo Preview)`, slug: body.programmeSlug || 'generalist', categorySlug: 'hr' },
      batch: { id: 'demo-batch', code: 'DEMO-PREVIEW', title: 'Sample Preview Batch', mode: 'classroom', startDate: '2026-12-21T00:00:00.000Z' },
      price,
      coupon: coupon ? coupon.code : null,
    } as T;
  }
  if (clean === '/payments/checkout') {
    return {
      order: {
        id: 'demo-ord-preview',
        number: 'DEMO-PREVIEW-001',
        totalPaise: 1180000,
        currency: 'INR',
        providerOrderId: 'demo-prov-order',
        programTitle: 'Practical Training (Demo Preview)',
      },
      provider: 'mock',
      keyId: null,
      prefill: { name: 'Aarav Kulkarni (Demo)', email: 'aarav.demo@example.in', contact: '9876500001' },
    } as T;
  }
  if (clean === '/payments/mock/complete') {
    return {
      providerOrderId: 'demo-prov-order',
      providerPaymentId: 'demo-prov-pay',
      signature: 'demo-signature',
    } as T;
  }
  if (clean === '/payments/verify') {
    return { ok: true, demo: true } as T;
  }

  // Counsellor dashboard endpoints
  if (clean === '/counsellor/today') {
    const followUps = [
      { _id: 'fu-1', dueAt: '2026-12-14T11:30:00.000Z', note: 'Share HR Generalist syllabus (Sample)', leadId: { _id: 'lead-1', fullName: 'Prachi Deshpande (Sample)', mobile: '9800000001', programme: 'HR Generalist Practical Training' } },
      { _id: 'fu-2', dueAt: '2026-12-14T16:00:00.000Z', note: 'Confirm weekend batch preference (Sample)', leadId: { _id: 'lead-2', fullName: 'Siddharth Nair (Sample)', mobile: '9800000002', programme: 'Master Certification in Payroll' } },
    ].filter((f) => !sampleState.doneFollowUps.has(f._id));
    return {
      overdue: [
        { _id: 'fu-over-1', dueAt: '2026-12-13T10:00:00.000Z', note: 'Callback requested yesterday (Sample)', leadId: { _id: 'lead-3', fullName: 'Neha Kulkarni (Sample)', mobile: '9800000003', programme: 'Digital Marketing with AI' } },
      ].filter((f) => !sampleState.doneFollowUps.has(f._id)),
      followUpsToday: followUps,
      newLeads: [
        { _id: 'lead-1', fullName: 'Prachi Deshpande (Sample)', programme: 'HR Generalist Practical Training', status: 'new', priority: 'high', createdAt: '2026-12-14T08:00:00.000Z' },
        { _id: 'lead-4', fullName: 'Vikram Pawar (Sample)', programme: 'Clinical Research PG Diploma', status: 'assigned', priority: 'normal', createdAt: '2026-12-14T09:15:00.000Z' },
      ],
      counselling: [
        { _id: 'lead-2', fullName: 'Siddharth Nair (Sample)', programme: 'Master Certification in Payroll', status: 'counselling_scheduled', priority: 'normal', createdAt: '2026-12-13T12:00:00.000Z' },
      ],
      interestedNoPayment: [
        { _id: 'lead-3', fullName: 'Neha Kulkarni (Sample)', programme: 'Digital Marketing with AI', status: 'interested', priority: 'urgent', createdAt: '2026-12-12T10:00:00.000Z' },
      ],
      latest: [
        { _id: 'lead-1', fullName: 'Prachi Deshpande (Sample)', programme: 'HR Generalist Practical Training', status: 'new', priority: 'high', createdAt: '2026-12-14T08:00:00.000Z' },
        { _id: 'lead-4', fullName: 'Vikram Pawar (Sample)', programme: 'Clinical Research PG Diploma', status: 'assigned', priority: 'normal', createdAt: '2026-12-14T09:15:00.000Z' },
      ],
      enrolledThisMonth: 14,
    } as T;
  }

  const fuMatch = clean.match(/^\/counsellor\/follow-ups\/([^/]+)\/done$/);
  if (fuMatch && method === 'POST') {
    sampleState.doneFollowUps.add(fuMatch[1]);
    return { ok: true } as T;
  }

  if (clean === '/counsellor/leads') {
    const items = [
      { _id: 'lead-1', fullName: 'Prachi Deshpande (Sample)', mobile: '9800000001', email: 'prachi.sample@example.in', programme: 'HR Generalist Practical Training', status: 'new', priority: 'high', createdAt: '2026-12-14T08:00:00.000Z', nextFollowUpAt: '2026-12-14T11:30:00.000Z', attribution: { landingPage: '/training/hr/generalist' } },
      { _id: 'lead-2', fullName: 'Siddharth Nair (Sample)', mobile: '9800000002', email: 'siddharth.sample@example.in', programme: 'Master Certification in Payroll', status: 'counselling_scheduled', priority: 'normal', createdAt: '2026-12-13T12:00:00.000Z', nextFollowUpAt: '2026-12-14T16:00:00.000Z', attribution: { landingPage: '/training/hr/payroll' } },
      { _id: 'lead-3', fullName: 'Neha Kulkarni (Sample)', mobile: '9800000003', email: 'neha.sample@example.in', programme: 'Digital Marketing with AI', status: 'interested', priority: 'urgent', createdAt: '2026-12-12T10:00:00.000Z', nextFollowUpAt: '2026-12-13T10:00:00.000Z', attribution: { landingPage: '/training/digital-marketing' } },
      { _id: 'lead-4', fullName: 'Vikram Pawar (Sample)', mobile: '9800000004', email: 'vikram.sample@example.in', programme: 'PG Diploma in Clinical Research', status: 'assigned', priority: 'normal', createdAt: '2026-12-14T09:15:00.000Z', nextFollowUpAt: null, attribution: { landingPage: '/training/clinical-research' } },
    ];
    return { items, total: items.length, page: 1, pages: 1, counsellors: [{ _id: 'c1', fullName: 'Sneha Joshi (Sample)' }] } as T;
  }

  if (clean.startsWith('/counsellor/leads/')) {
    if (method !== 'GET') return { ok: true } as T;
    return {
      lead: { _id: 'lead-1', fullName: 'Prachi Deshpande (Sample)', mobile: '9800000001', email: 'prachi.sample@example.in', programme: 'HR Generalist Practical Training', mode: 'classroom', callbackTime: 'morning', status: 'new', priority: 'high', message: 'Looking for weekday Pune batch.', createdAt: '2026-12-14T08:00:00.000Z', attribution: { landingPage: '/training/hr/generalist', ctaLocation: 'programme_sidebar' } },
      activities: [{ _id: 'act-1', kind: 'created', note: 'Sample enquiry preview record', createdAt: '2026-12-14T08:00:00.000Z' }],
      followUps: [],
      counsellors: [{ _id: 'c1', fullName: 'Sneha Joshi (Sample)' }],
    } as T;
  }

  // Trainer dashboard endpoints
  if (clean === '/trainer/overview') {
    return {
      batches: [
        { _id: 'demo-batch-1', code: 'DEMO-HR-101', title: 'HR Generalist — Pune Weekday (Sample)', startDate: '2026-12-01T00:00:00.000Z', mode: 'classroom', students: 18, programId: { title: 'HR Generalist Practical Training (Sample)' } },
        { _id: 'demo-batch-2', code: 'DEMO-PAY-102', title: 'Advanced Payroll — Live Online (Sample)', startDate: '2026-12-08T00:00:00.000Z', mode: 'online', students: 22, programId: { title: 'Master Certification in Payroll (Sample)' } },
      ],
      sessions: [
        { _id: 'demo-ts-1', title: 'Statutory Compliance PF/ESIC Workshop (Sample)', startsAt: '2026-12-16T04:30:00.000Z' },
        { _id: 'demo-ts-2', title: 'Mock Interview Practice — HR Operations (Sample)', startsAt: '2026-12-17T10:30:00.000Z' },
      ],
      pendingSubmissions: 4,
    } as T;
  }

  if (clean.startsWith('/trainer/batches/')) {
    if (method !== 'GET') return { ok: true } as T;
    return {
      batch: { _id: 'demo-batch-1', code: 'DEMO-HR-101', title: 'HR Generalist — Pune Weekday (Sample)', mode: 'classroom', startDate: '2026-12-01T00:00:00.000Z' },
      students: [
        { _id: 'st-1', fullName: 'Aarav Kulkarni (Sample)', email: 'aarav.demo@example.in' },
        { _id: 'st-2', fullName: 'Meera Sawant (Sample)', email: 'meera.demo@example.in' },
      ],
      sessions: [{ _id: 'demo-ts-1', title: 'Statutory Compliance PF/ESIC Workshop', startsAt: '2026-12-16T04:30:00.000Z' }],
      lessons: [{ _id: 'dl-1', title: 'Recruitment & Job Portal Sourcing', moduleTitle: 'Module 1', body: 'Practical JD and Boolean templates' }],
      assignments: [{ _id: 'da-1', title: '15-Employee Payroll Register', dueAt: '2026-12-20T12:30:00.000Z', maxScore: 100 }],
    } as T;
  }

  if (clean.startsWith('/trainer/')) {
    return { ok: true, submissions: [] } as T;
  }

  // Admin dashboard endpoints
  if (clean === '/admin/system/dashboard') {
    return {
      leads30: 46,
      openLeads: 18,
      enrolled30: 14,
      revenue30Paise: 0,
      upcomingBatches: 4,
      programmes: 42,
      drafts: 11,
      pendingReview: 2,
      failedEmails: 0,
      failedJobs: 0,
      queuedJobs: 0,
      leadsBySource: [
        { _id: 'organic_search (sample)', n: 24 },
        { _id: 'direct (sample)', n: 14 },
        { _id: 'referral (sample)', n: 8 },
      ],
      leadsByLanding: [
        { _id: '/training/hr/generalist', n: 16 },
        { _id: '/training/digital-marketing/digital-marketing-with-ai', n: 12 },
        { _id: '/training/clinical-research/pg-diploma-clinical-research', n: 9 },
      ],
      leadsByProgramme: [
        { _id: 'HR Generalist Practical Training', n: 18 },
        { _id: 'Digital Marketing with AI', n: 11 },
        { _id: 'Master Certification in Payroll', n: 8 },
      ],
      leadsByDay: [
        { _id: 'Mon', n: 7 },
        { _id: 'Tue', n: 9 },
        { _id: 'Wed', n: 6 },
        { _id: 'Thu', n: 11 },
        { _id: 'Fri', n: 8 },
      ],
    } as T;
  }

  if (clean === '/admin/system/reports/funnel') {
    return {
      byStatus: [
        { _id: 'new', n: 12 },
        { _id: 'contacted', n: 14 },
        { _id: 'counselling_scheduled', n: 9 },
        { _id: 'interested', n: 7 },
        { _id: 'enrolled', n: 4 },
      ],
      byCounsellor: [
        { _id: 'c1', name: 'Sneha Joshi (Sample)', total: 26, enrolled: 8 },
        { _id: 'c2', name: 'Amit Deshpande (Sample)', total: 20, enrolled: 6 },
      ],
    } as T;
  }

  if (clean === '/admin/media/stats') {
    return {
      total: 159,
      byApproval: [
        { _id: 'pending_confirmation', n: 159 },
      ],
    } as T;
  }

  if (clean === '/admin/media') {
    return {
      items: [
        { _id: 'm1', displayName: 'classroom-batch-1200.webp', category: 'photos', approval: 'pending', url: '/media/photos/classroom-batch-640.webp', organizationName: 'HR Remedy India' },
        { _id: 'm2', displayName: 'learners-with-certificates-1200.webp', category: 'photos', approval: 'pending', url: '/media/photos/learners-with-certificates-640.webp', organizationName: 'HR Remedy India' },
        { _id: 'm3', displayName: 'sachin-patle.webp', category: 'leadership', approval: 'pending', url: '/media/leadership/sachin-patle.webp', organizationName: 'HR Remedy India' },
      ],
      total: 159,
      page: 1,
      pages: 4,
    } as T;
  }

  if (clean === '/admin/seo/audit') {
    return {
      summary: { published: 54, issues: 0, warnings: 3 },
      issues: [],
      warnings: [
        { path: '/privacy-policy', message: 'Policy page marked as draft awaiting legal sign-off (noindex).' },
        { path: '/refund-policy', message: 'Refund windows awaiting management confirmation (noindex).' },
      ],
    } as T;
  }

  if (clean === '/admin/seo/keyword-map') {
    return { items: [], conflicts: [] } as T;
  }

  if (clean === '/admin/finance/summary') {
    return { totalPaise: 0, paidCount: 0, refundedPaise: 0 } as T;
  }

  if (clean === '/admin/finance/orders' || clean === '/admin/users' || clean.startsWith('/admin/system/')) {
    return { items: [], total: 0, page: 1, pages: 1, settings: {} } as T;
  }

  if (clean.startsWith('/admin/')) {
    if (method !== 'GET') return { ok: true, doc: { _id: 'demo-doc' } } as T;
    const page = Number(params.get('page') ?? '1');
    return { items: [], total: 0, page, pages: 1 } as T;
  }

  return { ok: true, demoRole: getDemoRole() } as T;
}
