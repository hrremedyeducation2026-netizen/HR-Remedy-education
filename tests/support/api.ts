import request from 'supertest';
import type { Express } from 'express';

export const ORIGIN = 'http://localhost:3000';

/** Per-file database on the shared in-memory replica set. */
export function testDbUri(name: string) {
  const base = process.env.TEST_MONGO_BASE_URI;
  if (!base) throw new Error('globalSetup did not start MongoDB');
  const u = new URL(base);
  u.pathname = `/${name}`;
  return u.toString();
}

/** A cookie-keeping client that sends the CSRF headers the browser app sends. */
export function client(app: Express) {
  const agent = request.agent(app);
  const h = (r: request.Test) => r.set('origin', ORIGIN).set('x-requested-with', 'fetch');
  return {
    get: (p: string) => agent.get(p),
    post: (p: string, body?: object) => h(agent.post(p)).send(body ?? {}),
    patch: (p: string, body?: object) => h(agent.patch(p)).send(body ?? {}),
    put: (p: string, body?: object) => h(agent.put(p)).send(body ?? {}),
    del: (p: string) => h(agent.delete(p)),
    raw: agent,
  };
}
