'use client';

import { IS_DEMO_MODE } from '@/config/app';
import { demoApiFetch } from './demo/portal-data';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/**
 * Browser fetch to the API (same origin via Next rewrites, so the httpOnly session cookie is first-party).
 * In Frontend Demonstration Mode (NEXT_PUBLIC_DEMO_MODE=true), delegates cleanly to local demo records
 * without attempting network calls to localhost:4000.
 */
export async function apiFetch<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  if (IS_DEMO_MODE) {
    return demoApiFetch<T>(path, init);
  }

  const headers = new Headers(init.headers);
  headers.set('x-requested-with', 'fetch');
  let body = init.body;
  if (init.json !== undefined) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(init.json);
  }
  let res: Response;
  try {
    res = await fetch(path.startsWith('/api') ? path : `/api${path}`, { ...init, headers, body, credentials: 'same-origin' });
  } catch {
    throw new ApiError(0, 'You appear to be offline. Check your connection and try again.', 'network');
  }
  const text = await res.text();
  const data = text ? safeJson(text) : {};
  if (!res.ok) {
    const e = (data as any)?.error ?? {};
    throw new ApiError(res.status, e.message ?? 'Something went wrong. Please try again.', e.code, e.fields);
  }
  return data as T;
}

function safeJson(t: string) {
  try {
    return JSON.parse(t);
  } catch {
    return {};
  }
}

export const newIdempotencyKey = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
