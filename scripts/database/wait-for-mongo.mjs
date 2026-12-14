// Waits (up to 120s) until MongoDB accepts connections. Used by `npm run dev` before starting API/worker.
import net from 'node:net';
import { readFileSync, existsSync } from 'node:fs';

let uri = process.env.MONGODB_URI;
if (!uri && existsSync('.env')) uri = readFileSync('.env', 'utf8').match(/^MONGODB_URI=(.*)$/m)?.[1]?.trim();
uri ??= 'mongodb://127.0.0.1:27017/hrri_education';
const m = uri.match(/^mongodb:\/\/(?:[^@/]+@)?([^/:,?]+)(?::(\d+))?/);
if (!m) {
  console.log('[wait-for-mongo] non-standard URI (e.g. mongodb+srv); skipping wait');
  process.exit(0);
}
const host = m[1];
const port = Number(m[2] ?? 27017);
const deadline = Date.now() + 120_000;
const attempt = () =>
  new Promise((resolve) => {
    const s = net.connect({ host, port }, () => {
      s.end();
      resolve(true);
    });
    s.on('error', () => resolve(false));
    s.setTimeout(1500, () => {
      s.destroy();
      resolve(false);
    });
  });
while (Date.now() < deadline) {
  if (await attempt()) process.exit(0);
  await new Promise((r) => setTimeout(r, 1000));
}
console.error(`[wait-for-mongo] MongoDB not reachable at ${host}:${port}. Run "npm run db:start" or start Docker.`);
process.exit(1);
