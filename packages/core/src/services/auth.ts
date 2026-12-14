import { homeForRoles, isStaff, type Role } from '@hrri/shared';
import { AuthToken, Session, User } from '../models';
import { env } from '../env';
import { hashPassword, randomToken, sha256, verifyPassword } from './crypto';
import { queueEmail } from './email';
import { audit } from './audit';

export class AuthError extends Error {
  constructor(
    message: string,
    public status = 401,
    public code = 'auth_error',
  ) {
    super(message);
  }
}

export const SESSION_COOKIE = 'hrri_session';
const LOCK_AFTER = 8;
const LOCK_MINUTES = 15;

export async function createSession(userId: string, roles: Role[], meta: { ip?: string; userAgent?: string }) {
  const token = randomToken(32);
  const hours = isStaff(roles) ? env().STAFF_SESSION_TTL_HOURS : env().SESSION_TTL_HOURS;
  const expiresAt = new Date(Date.now() + hours * 3600_000);
  await Session.create({ tokenHash: sha256(token), userId, roles, expiresAt, ip: meta.ip, userAgent: meta.userAgent?.slice(0, 200) });
  return { token, expiresAt };
}

export async function resolveSession(token: string | undefined) {
  if (!token || token.length > 100) return null;
  const s = await Session.findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } });
  if (!s) return null;
  const user = await User.findOne({ _id: s.userId, active: true, deletedAt: null });
  if (!user) return null;
  // Sliding refresh of lastSeenAt at most every 5 minutes.
  if (Date.now() - s.lastSeenAt.getTime() > 5 * 60_000) await Session.updateOne({ _id: s._id }, { lastSeenAt: new Date() });
  return { session: s, user };
}

export async function destroySession(token: string | undefined) {
  if (token) await Session.deleteOne({ tokenHash: sha256(token) });
}

export async function register(input: { fullName: string; email: string; mobile: string; password: string }) {
  const exists = await User.findOne({ email: input.email });
  if (exists) throw new AuthError('An account with this email already exists. Try signing in or resetting your password.', 409, 'email_taken');
  const user = await User.create({ fullName: input.fullName, email: input.email, mobile: input.mobile, passwordHash: await hashPassword(input.password), roles: ['student'] });
  await sendVerification(String(user._id), user.email);
  await audit({ actorId: String(user._id), action: 'user.register', entity: 'user', entityId: String(user._id) });
  return user;
}

export async function login(email: string, password: string, meta: { ip?: string; userAgent?: string }) {
  const user = await User.findOne({ email, deletedAt: null }).select('+passwordHash');
  const generic = new AuthError('Email or password is incorrect', 401, 'invalid_credentials');
  if (!user) {
    await hashPassword(password); // equalise timing for unknown emails
    throw generic;
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) throw new AuthError('Too many attempts. Try again in a few minutes or reset your password.', 429, 'locked');
  if (!user.active) throw generic;
  if (!(await verifyPassword(user.passwordHash, password))) {
    const failed = user.failedLogins + 1;
    await User.updateOne({ _id: user._id }, { failedLogins: failed, lockedUntil: failed >= LOCK_AFTER ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null });
    await audit({ actorId: String(user._id), action: 'auth.login_failed', entity: 'user', entityId: String(user._id), ip: meta.ip });
    throw generic;
  }
  await User.updateOne({ _id: user._id }, { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() });
  const session = await createSession(String(user._id), user.roles as Role[], meta);
  await audit({ actorId: String(user._id), action: 'auth.login', entity: 'user', entityId: String(user._id), ip: meta.ip });
  return { user, ...session, home: homeForRoles(user.roles as Role[]) };
}

async function issueToken(userId: string, kind: 'verify_email' | 'reset_password', ttlMs: number) {
  const token = randomToken(32);
  await AuthToken.deleteMany({ userId, kind, usedAt: null });
  await AuthToken.create({ userId, kind, tokenHash: sha256(token), expiresAt: new Date(Date.now() + ttlMs) });
  return token;
}

export async function sendVerification(userId: string, email: string) {
  const token = await issueToken(userId, 'verify_email', 48 * 3600_000);
  await queueEmail({ template: 'email_verification', to: email, audience: 'student', params: { url: `${env().SITE_URL}/verify-email?token=${token}` }, relatedType: 'user', relatedId: userId });
}

export async function verifyEmail(token: string) {
  const t = await AuthToken.findOneAndUpdate({ tokenHash: sha256(token), kind: 'verify_email', usedAt: null, expiresAt: { $gt: new Date() } }, { usedAt: new Date() });
  if (!t) throw new AuthError('This verification link is invalid or has expired', 400, 'token_invalid');
  await User.updateOne({ _id: t.userId }, { emailVerifiedAt: new Date() });
}

/** Always succeeds from the caller's view, to avoid revealing which emails have accounts. */
export async function requestPasswordReset(email: string) {
  const user = await User.findOne({ email, active: true, deletedAt: null });
  if (!user) return;
  const token = await issueToken(String(user._id), 'reset_password', 3600_000);
  await queueEmail({ template: 'password_reset', to: user.email, audience: 'student', params: { url: `${env().SITE_URL}/reset-password?token=${token}` }, relatedType: 'user', relatedId: String(user._id) });
}

export async function resetPassword(token: string, password: string) {
  const t = await AuthToken.findOneAndUpdate({ tokenHash: sha256(token), kind: 'reset_password', usedAt: null, expiresAt: { $gt: new Date() } }, { usedAt: new Date() });
  if (!t) throw new AuthError('This reset link is invalid or has expired', 400, 'token_invalid');
  await User.updateOne({ _id: t.userId }, { passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null });
  await Session.deleteMany({ userId: t.userId }); // sign out everywhere
  await audit({ actorId: String(t.userId), action: 'auth.password_reset', entity: 'user', entityId: String(t.userId) });
}

export async function changePassword(userId: string, current: string, next: string) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !(await verifyPassword(user.passwordHash, current))) throw new AuthError('Current password is incorrect', 400, 'invalid_credentials');
  await User.updateOne({ _id: userId }, { passwordHash: await hashPassword(next) });
  await audit({ actorId: userId, action: 'auth.password_change', entity: 'user', entityId: userId });
}
