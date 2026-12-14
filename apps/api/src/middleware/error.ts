import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodType } from 'zod';
import { AuthError, logger, MediaError, PaymentError } from '@hrri/core';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'error',
    public details?: unknown,
  ) {
    super(message);
  }
}

export const asyncHandler =
  <T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(fn: T) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res, next).catch(next);

export function parse<S extends ZodType>(schema: S, data: unknown) {
  return schema.parse(data) as ReturnType<S['parse']>;
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Not found', 'not_found'));
}

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(422).json({
      error: { code: 'validation_error', message: 'Please check the highlighted fields', fields: Object.fromEntries(err.issues.map((i) => [i.path.join('.'), i.message])) },
    });
  }
  if (err instanceof HttpError || err instanceof AuthError || err instanceof PaymentError || err instanceof MediaError) {
    const status = (err as any).status ?? 400;
    return res.status(status).json({ error: { code: (err as any).code ?? 'error', message: err.message, details: (err as any).details } });
  }
  if (err?.name === 'ValidationError') {
    return res.status(422).json({ error: { code: 'validation_error', message: 'Invalid data', fields: Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]: any) => [k, v.message])) } });
  }
  if (err?.name === 'CastError') return res.status(400).json({ error: { code: 'bad_id', message: 'Invalid identifier' } });
  if (err?.code === 11000) return res.status(409).json({ error: { code: 'duplicate', message: 'A record with these details already exists', fields: err.keyValue ? Object.keys(err.keyValue) : undefined } });
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: { code: 'too_large', message: 'Request is too large' } });
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: { code: 'too_large', message: 'File is too large' } });
  logger.error({ err: { message: err?.message, stack: err?.stack }, path: req.path, method: req.method }, 'unhandled error');
  res.status(500).json({ error: { code: 'server_error', message: 'Something went wrong. Please try again.' } });
}
