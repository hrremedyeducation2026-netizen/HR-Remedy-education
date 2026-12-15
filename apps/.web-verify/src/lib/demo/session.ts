'use client';

import type { Role } from '@hrri/shared';

const KEY = 'hrri_demo_role_v1';
const EVENT = 'hrri:demo-session-change';

export type DemoRole = Extract<Role, 'student' | 'counsellor' | 'trainer' | 'admin'>;

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  roles: Role[];
  emailVerified: boolean;
  city: string;
  qualification: string;
  isDemo: true;
}

const DEMO_USERS: Record<DemoRole, DemoUser> = {
  student: {
    id: 'demo-student-01',
    fullName: 'Aarav Kulkarni (Demo Student)',
    email: 'aarav.demo@example.in',
    mobile: '9876500001',
    roles: ['student'],
    emailVerified: true,
    city: 'Pune',
    qualification: 'MBA (HR)',
    isDemo: true,
  },
  counsellor: {
    id: 'demo-counsellor-01',
    fullName: 'Sneha Joshi (Demo Counsellor)',
    email: 'counsellor.demo@example.in',
    mobile: '9876500002',
    roles: ['counsellor'],
    emailVerified: true,
    city: 'Pune',
    qualification: 'Career Counselling Desk',
    isDemo: true,
  },
  trainer: {
    id: 'demo-trainer-01',
    fullName: 'Rohan Deshmukh (Demo Trainer)',
    email: 'trainer.demo@example.in',
    mobile: '9876500003',
    roles: ['trainer'],
    emailVerified: true,
    city: 'Pune',
    qualification: 'Senior HR Practitioner',
    isDemo: true,
  },
  admin: {
    id: 'demo-admin-01',
    fullName: 'Preview Administrator (Demo)',
    email: 'admin.demo@example.in',
    mobile: '9876500004',
    roles: ['admin'],
    emailVerified: true,
    city: 'Pune',
    qualification: 'Management Preview',
    isDemo: true,
  },
};

export function getDemoRole(): DemoRole | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = sessionStorage.getItem(KEY);
    if (val && val in DEMO_USERS) return val as DemoRole;
    return null;
  } catch {
    return null;
  }
}

export function setDemoRole(role: DemoRole | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (role) sessionStorage.setItem(KEY, role);
    else sessionStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* ignore */
  }
}

export function getDemoUser(role?: DemoRole | null): DemoUser | null {
  const r = role ?? getDemoRole();
  return r ? DEMO_USERS[r] : null;
}

export function demoHomeForRole(role: DemoRole): string {
  switch (role) {
    case 'counsellor':
      return '/counsellor';
    case 'trainer':
      return '/trainer';
    case 'admin':
      return '/admin';
    default:
      return '/dashboard';
  }
}
