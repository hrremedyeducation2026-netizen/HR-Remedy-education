import { NextResponse, type NextRequest } from 'next/server';
import { getStaff } from '@/lib/admin/auth';
import { can } from '@/lib/admin/permissions';
import { toCsv } from '@/lib/leads/csv';
import { applyLeadFilters, STATUS_LABEL, WINDOW_LABEL, type LeadFilters } from '../shared';

export const dynamic = 'force-dynamic';
const MAX_ROWS = 10_000;

/** Owner-only CSV export of the current inbox filter. Formula-safe; every export is audited. */
export async function GET(request: NextRequest) {
  const staff = await getStaff();
  if (!staff || (staff.mfa.enrolled && staff.mfa.level !== 'aal2') || !can(staff.roles, 'leads.export')) return new NextResponse('Not allowed', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  const f = Object.fromEntries(request.nextUrl.searchParams) as LeadFilters;
  const rows: any[] = [];
  for (let from = 0; from < MAX_ROWS; from += 1000) {
    const q = applyLeadFilters(staff.db.from('leads').select('reference, created_at, full_name, mobile_e164, email, programme_label, learning_mode, city, callback_window, status, next_follow_up_at, source_form, source_route, consent_given, consent_at').order('created_at', { ascending: false }).range(from, from + 999), f, staff.id);
    const { data, error } = await q;
    if (error) return new NextResponse('Export failed. Try again.', { status: 500, headers: { 'Cache-Control': 'no-store' } });
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const { error: auditError } = await staff.db.rpc('lead_record_export', { p_count: rows.length, p_filters: f as any });
  if (auditError) return new NextResponse('Export could not be recorded, so it was not created.', { status: 500, headers: { 'Cache-Control': 'no-store' } });
  const ist = (v: string | null) => (v ? new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(v)) : '');
  const csv = toCsv(
    ['Reference', 'Received (IST)', 'Name', 'Mobile', 'Email', 'Programme', 'Learning mode', 'City', 'Callback time', 'Status', 'Next follow-up (IST)', 'Form', 'Page', 'Consent', 'Consent time (IST)'],
    rows.map((r) => [r.reference, ist(r.created_at), r.full_name, r.mobile_e164, r.email, r.programme_label, r.learning_mode, r.city, r.callback_window ? WINDOW_LABEL[r.callback_window] : '', STATUS_LABEL[r.status] ?? r.status, ist(r.next_follow_up_at), r.source_form, r.source_route, r.consent_given ? 'Yes' : 'No', ist(r.consent_at)]),
  );
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="hr-remedy-enquiries-${stamp}.csv"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
