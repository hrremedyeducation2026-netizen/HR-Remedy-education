/**
 * Staff permission matrix. Mirrors the database policies (which are the real enforcement);
 * used by server handlers to refuse early and by the UI to hide controls a role cannot use.
 * Anything not listed is denied.
 */
export type StaffRole = 'owner' | 'content_manager' | 'editor' | 'counsellor';

export const ROLE_LABEL: Record<StaffRole, string> = {
  owner: 'Owner',
  content_manager: 'Content manager',
  editor: 'Editor',
  counsellor: 'Counsellor',
};

export type Permission =
  | 'content.view'
  | 'content.edit'
  | 'content.publish'
  | 'settings.edit'
  | 'media.upload'
  | 'media.approve'
  | 'seo.edit'
  | 'leads.view'
  | 'leads.assign'
  | 'leads.export'
  | 'leads.retry'
  | 'staff.manage'
  | 'audit.view';

const MATRIX: Record<StaffRole, readonly Permission[]> = {
  owner: ['content.view', 'content.edit', 'content.publish', 'settings.edit', 'media.upload', 'media.approve', 'seo.edit', 'leads.view', 'leads.assign', 'leads.export', 'leads.retry', 'staff.manage', 'audit.view'],
  content_manager: ['content.view', 'content.edit', 'content.publish', 'settings.edit', 'media.upload', 'media.approve', 'seo.edit'],
  editor: ['content.view', 'content.edit', 'media.upload'],
  counsellor: ['leads.view'],
};

export const can = (roles: readonly StaffRole[], p: Permission) => roles.some((r) => MATRIX[r]?.includes(p));
export const isStaffRole = (v: string): v is StaffRole => v in MATRIX;
