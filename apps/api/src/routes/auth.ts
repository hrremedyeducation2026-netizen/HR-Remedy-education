import { Router } from 'express';
import { z } from 'zod';
import { forgotPasswordSchema, homeForRoles, loginSchema, passwordSchema, registerSchema, resetPasswordSchema, type Role } from '@hrri/shared';
import { changePassword, createSession, destroySession, login, register, requestPasswordReset, resetPassword, sendVerification, SESSION_COOKIE, verifyEmail } from '@hrri/core';
import { asyncHandler, parse } from '../middleware/error';
import { cookieOptions, requireAuth, userId } from '../middleware/auth';
import { authLimiter, privateNoStore } from '../middleware/security';

export const authRouter = Router();
authRouter.use(privateNoStore);

const publicUser = (u: any) => ({ id: String(u._id), fullName: u.fullName, email: u.email, mobile: u.mobile, roles: u.roles, emailVerified: !!u.emailVerifiedAt, city: u.city, qualification: u.qualification, savedProgrammes: u.savedProgrammes ?? [] });

authRouter.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = parse(registerSchema, req.body);
    const user = await register(input);
    const session = await createSession(String(user._id), user.roles as Role[], { ip: req.ip, userAgent: req.get('user-agent') });
    res.cookie(SESSION_COOKIE, session.token, cookieOptions(session.expiresAt));
    res.status(201).json({ user: publicUser(user), home: '/dashboard' });
  }),
);

authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const r = await login(email, password, { ip: req.ip, userAgent: req.get('user-agent') });
    res.cookie(SESSION_COOKIE, r.token, cookieOptions(r.expiresAt));
    res.json({ user: publicUser(r.user), home: r.home });
  }),
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await destroySession(req.sessionToken);
    res.clearCookie(SESSION_COOKIE, cookieOptions());
    res.json({ ok: true });
  }),
);

authRouter.get('/me', (req, res) => {
  if (!req.user) return res.json({ user: null });
  res.json({ user: publicUser(req.user), home: homeForRoles(req.user.roles as Role[]) });
});

authRouter.post(
  '/verify-email',
  authLimiter,
  asyncHandler(async (req, res) => {
    await verifyEmail(z.object({ token: z.string().min(20).max(200) }).parse(req.body).token);
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/resend-verification',
  requireAuth,
  authLimiter,
  asyncHandler(async (req, res) => {
    if (!req.user!.emailVerifiedAt) await sendVerification(userId(req), req.user!.email);
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/forgot-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    await requestPasswordReset(parse(forgotPasswordSchema, req.body).email);
    res.json({ ok: true, message: 'If an account exists for this email, a reset link has been sent.' });
  }),
);

authRouter.post(
  '/reset-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { token, password } = parse(resetPasswordSchema, req.body);
    await resetPassword(token, password);
    res.json({ ok: true });
  }),
);

authRouter.post(
  '/change-password',
  requireAuth,
  authLimiter,
  asyncHandler(async (req, res) => {
    const { current, next } = z.object({ current: z.string().min(1), next: passwordSchema }).parse(req.body);
    await changePassword(userId(req), current, next);
    res.json({ ok: true });
  }),
);
