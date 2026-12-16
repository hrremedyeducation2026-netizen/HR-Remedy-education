export const LEAD_STATUSES = [
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['follow_up', 'Follow-up'],
  ['interested', 'Interested'],
  ['enrolled', 'Enrolled'],
  ['closed', 'Closed'],
  ['invalid', 'Invalid'],
] as const;
export const STATUS_LABEL: Record<string, string> = Object.fromEntries(LEAD_STATUSES);
export const WINDOW_LABEL: Record<string, string> = { morning: 'Morning 10 am–1 pm', afternoon: 'Afternoon 1–4 pm', evening: 'Evening 4–7 pm', anytime: 'Any time' };
export const PAGE_SIZE = 50;

export interface LeadFilters {
  status?: string;
  q?: string;
  from?: string;
  to?: string;
  programme?: string;
  mine?: string;
  page?: string;
}

/** Applies validated inbox filters to a leads query (RLS still decides which rows are visible). */
export function applyLeadFilters<Q extends { eq: Function; gte: Function; lt: Function; or: Function; ilike: Function }>(q: Q, f: LeadFilters, userId: string): Q {
  if (f.status && STATUS_LABEL[f.status]) q = q.eq('status', f.status);
  if (f.from && /^\d{4}-\d{2}-\d{2}$/.test(f.from)) q = q.gte('created_at', new Date(`${f.from}T00:00:00+05:30`).toISOString());
  if (f.to && /^\d{4}-\d{2}-\d{2}$/.test(f.to)) q = q.lt('created_at', new Date(new Date(`${f.to}T00:00:00+05:30`).getTime() + 864e5).toISOString());
  if (f.programme) q = q.ilike('programme_label', `%${f.programme.replace(/[%_,()\\]/g, '').slice(0, 80)}%`);
  if (f.mine) q = q.eq('assignee_id', userId);
  const term = (f.q ?? '').replace(/[^\p{L}\p{N} @.+-]/gu, '').trim().slice(0, 80);
  if (term) {
    const digits = term.replace(/\D/g, '');
    const parts = [`full_name.ilike.%${term}%`, `reference.ilike.%${term}%`, `email.ilike.%${term}%`];
    if (digits.length >= 4) parts.push(`mobile_e164.like.%${digits.slice(-10)}%`);
    q = q.or(parts.join(','));
  }
  return q;
}
