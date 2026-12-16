import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { adminStatus } from '@/lib/server/config';
import { createUserSupabase, type UserSupabase } from '@/lib/supabase/server';
import { can, isStaffRole, type Permission, type StaffRole } from './permissions';

export interface Staff {
  id: string;
  email: string;
  displayName: string;
  roles: StaffRole[];
  db: UserSupabase;
  mfa: { enrolled: boolean; level: 'aal1' | 'aal2' | null };
}

/**
 * Resolves the signed-in staff member for this request. The user is verified with the Auth
 * server (getUser), and roles come from the staff tables via RLS-protected RPC — never from
 * cookies, JWT user metadata or the client. Disabled staff resolve to null immediately,
 * even if their session cookie is still valid.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!adminStatus().enabled) return null;
  const db = await createUserSupabase();
  if (!db) return null;
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return null;
  const { data: rows } = await db.rpc('my_staff_access');
  const row = rows?.[0];
  if (!row || !row.active) return null;
  const roles = (row.roles ?? []).filter(isStaffRole);
  if (!roles.length) return null;
  const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  return {
    id: auth.user.id,
    email: auth.user.email ?? '',
    displayName: row.display_name,
    roles,
    db,
    mfa: { enrolled: aal?.nextLevel === 'aal2', level: (aal?.currentLevel as 'aal1' | 'aal2' | null) ?? null },
  };
});

/** Guard for admin pages and server actions. Redirects to sign-in, MFA, or the no-access page. */
export async function requireStaff(permission?: Permission): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect('/admin/login');
  if (staff.mfa.enrolled && staff.mfa.level !== 'aal2') redirect('/admin/mfa');
  if (permission && !can(staff.roles, permission)) redirect('/admin?denied=1');
  return staff;
}

/** For server actions: returns an error instead of redirecting, so forms can show it. */
export async function staffFor(permission: Permission): Promise<{ staff: Staff } | { error: string }> {
  const staff = await getStaff();
  if (!staff) return { error: 'Your session has ended. Sign in again.' };
  if (staff.mfa.enrolled && staff.mfa.level !== 'aal2') return { error: 'Complete two-step verification first.' };
  if (!can(staff.roles, permission)) return { error: 'You do not have permission for this action.' };
  return { staff };
}

/** Maps database errors (custom HR*** codes, unique violations) to actionable messages. */
export function dbMessage(error: { code?: string; message?: string } | null | undefined, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback;
  if (error.code?.startsWith('HR') && error.message) return error.message;
  if (error.code === '23505') return 'That slug or URL is already used by another item.';
  if (error.code === '23503') return 'This item is still linked to other records.';
  if (error.code === '42501') return 'You do not have permission for this action.';
  return fallback;
}
