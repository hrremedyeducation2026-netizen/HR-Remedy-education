/**
 * Role-based access control. Permissions are `resource:action`.
 * Enforced on the server (apps/api middleware/auth.ts). The web app only uses these to hide UI.
 */
export const ROLES = ['admin', 'editor', 'seo', 'counsellor', 'trainer', 'finance', 'student'] as const;
export type Role = (typeof ROLES)[number];
export const STAFF_ROLES: Role[] = ['admin', 'editor', 'seo', 'counsellor', 'trainer', 'finance'];

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  editor: 'Content editor',
  seo: 'SEO manager',
  counsellor: 'Counsellor',
  trainer: 'Trainer',
  finance: 'Finance',
  student: 'Student',
};

const CONTENT = [
  'programmes',
  'categories',
  'modules',
  'batches',
  'articles',
  'faqs',
  'testimonials',
  'successStories',
  'awards',
  'announcements',
  'navigation',
  'pages',
  'trainers',
  'venues',
];

const perms = (resources: string[], actions: string[]) => resources.flatMap((r) => actions.map((a) => `${r}:${a}`));

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  admin: ['*'],
  editor: [...perms(CONTENT, ['read', 'write', 'publish']), 'media:read', 'media:write', 'organizations:read', 'organizations:write'],
  seo: [
    ...perms(['seoPages', 'keywords', 'redirects', 'articles', 'programmes', 'categories', 'faqs'], ['read', 'write', 'publish']),
    'media:read',
    'reports:read',
  ],
  counsellor: ['leads:read', 'leads:write', 'followUps:read', 'followUps:write', 'programmes:read', 'batches:read', 'students:read', 'enrollments:read'],
  trainer: ['batches:read:assigned', 'attendance:write:assigned', 'assignments:write:assigned', 'lessons:write:assigned', 'students:read:assigned'],
  finance: ['orders:read', 'payments:read', 'payments:write', 'refunds:write', 'invoices:read', 'coupons:read', 'coupons:write', 'enrollments:read', 'reports:read'],
  student: ['self:read', 'self:write'],
};

export function hasPermission(roles: readonly Role[], permission: string): boolean {
  for (const role of roles) {
    const granted = ROLE_PERMISSIONS[role] ?? [];
    if (granted.includes('*') || granted.includes(permission)) return true;
    const [res, act] = permission.split(':');
    if (granted.includes(`${res}:*`) || granted.includes(`${res}:${act}`)) return true;
  }
  return false;
}

export function isStaff(roles: readonly Role[]): boolean {
  return roles.some((r) => STAFF_ROLES.includes(r));
}

/** Where each role lands after login. */
export function homeForRoles(roles: readonly Role[]): string {
  if (roles.includes('admin') || roles.includes('editor') || roles.includes('seo') || roles.includes('finance')) return '/admin';
  if (roles.includes('counsellor')) return '/counsellor';
  if (roles.includes('trainer')) return '/trainer';
  return '/dashboard';
}
