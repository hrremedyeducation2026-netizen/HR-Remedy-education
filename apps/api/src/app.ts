import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { dbHealthy, env, Job, logger, storage } from '@hrri/core';
import { loadUser } from './middleware/auth';
import { errorHandler, notFound } from './middleware/error';
import { csrfGuard, globalLimiter } from './middleware/security';
import { publicRouter } from './routes/public';
import { enquiryRouter } from './routes/enquiries';
import { authRouter } from './routes/auth';
import { studentRouter } from './routes/student';
import { paymentRouter, webhookRouter } from './routes/payments';
import { counsellorRouter } from './routes/counsellor';
import { trainerRouter } from './routes/trainer';
import { adminRouter } from './routes/admin';

export function createApp() {
  const e = env();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.set('query parser', 'simple');

  app.use(
    helmet({
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"], imgSrc: ["'self'", 'data:'] } },
      crossOriginResourcePolicy: { policy: 'same-site' },
    }),
  );
  app.use(cors({ origin: e.CORS_ORIGINS.split(',').map((s) => s.trim()), credentials: true }));
  app.use(compression());
  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url === '/api/health' },
      // Never log bodies, cookies or query strings (may hold tokens or personal data).
      serializers: { req: (req) => ({ method: req.method, url: String(req.url).split('?')[0] }), res: (res) => ({ statusCode: res.statusCode }) },
    }),
  );

  app.get('/api/health', async (_req, res) => {
    const db = await dbHealthy();
    let queue: { queued: number; failed: number } | null = null;
    if (db) queue = { queued: await Job.countDocuments({ status: 'queued' }), failed: await Job.countDocuments({ status: 'failed' }) };
    res.status(db ? 200 : 503).json({ ok: db, db, queue, env: e.APP_ENV, email: e.EMAIL_PROVIDER, payments: e.PAYMENT_PROVIDER, time: new Date().toISOString() });
  });

  // Raw-body webhook must be registered before JSON parsing.
  app.use('/api/payments/webhook', webhookRouter);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use('/api', globalLimiter);
  app.use(loadUser);
  app.use(csrfGuard);

  /** Local storage driver serves public media (logos, images). Private files go through authorised routes. */
  app.get(/^\/api\/files\/(.+)$/, async (req, res, next) => {
    try {
      const key = (req.params as any)[0] as string;
      if (!/^(logos|images|photos|brand|testimonials|students|awards|articles)\//.test(key)) return res.status(404).end();
      const buf = await storage().get(key);
      if (!buf) return res.status(404).end();
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      res.set('X-Content-Type-Options', 'nosniff');
      res.type(key.split('.').pop() ?? 'application/octet-stream').send(buf);
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/public', publicRouter);
  app.use('/api/enquiries', enquiryRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/me', studentRouter);
  app.use('/api/payments', paymentRouter);
  app.use('/api/counsellor', counsellorRouter);
  app.use('/api/trainer', trainerRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
