import type { NextFunction, Request, Response } from 'express';
import { hasPermission, isStaff, type Role } from '@hrri/shared';
import { env, resolveSession, SESSION_COOKIE, type IUser } from '@hrri/core';
import { HttpError } from './error';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser & { _id: any };
      sessionToken?: string;
    }
  }
}

export const cookieOptions = (expires?: Date) => ({
  httpOnly: true,
  secure: env().NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  domain: env().COOKIE_DOMAIN || undefined,
  expires,
});

/** Loads the session (if any) on every request. Never throws. */
export async function loadUser(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (token) {
      const r = await resolveSession(token);
      if (r) {
        req.user = r.user as any;
        req.sessionToken = token;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Please sign in', 'unauthenticated'));
  next();
}

export function requireStaff(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Please sign in', 'unauthenticated'));
  if (!isStaff(req.user.roles as Role[])) return next(new HttpError(403, 'Staff access only', 'forbidden'));
  next();
}

export const requirePermission =
  (...perms: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new HttpError(401, 'Please sign in', 'unauthenticated'));
    const roles = req.user.roles as Role[];
    if (!perms.some((p) => hasPermission(roles, p))) return next(new HttpError(403, 'You do not have permission for this action', 'forbidden'));
    next();
  };

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new HttpError(401, 'Please sign in', 'unauthenticated'));
    const mine = req.user.roles as Role[];
    if (!mine.includes('admin') && !roles.some((r) => mine.includes(r))) return next(new HttpError(403, 'You do not have access to this area', 'forbidden'));
    next();
  };

export const userId = (req: Request) => String(req.user!._id);
export const isAdmin = (req: Request) => (req.user?.roles as Role[] | undefined)?.includes('admin') ?? false;
