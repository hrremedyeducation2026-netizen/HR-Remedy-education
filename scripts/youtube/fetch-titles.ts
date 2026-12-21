/**
 * Refreshes apps/web/src/lib/proto/data/video-titles.json from YouTube's public oEmbed endpoint.
 * No API key is used or needed; only the public video ID is sent. A video that oEmbed cannot return
 * (private, removed, embedding off) is recorded as unavailable and is never given an invented title.
 *   npx tsx scripts/youtube/fetch-titles.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { STUDENT_VIDEOS } from '../../apps/web/src/lib/proto/content';

type Entry = { title: string | null; display?: string; status: 'ok' | 'unavailable'; checked: string };
async function main() {
const FILE = 'apps/web/src/lib/proto/data/video-titles.json';
const prev: Record<string, Entry> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const out: Record<string, Entry> = {};
for (const v of STUDENT_VIDEOS) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const body = res.ok ? ((await res.json()) as { title?: string }) : null;
    const title = body?.title?.trim() || null;
    out[v.id] = { title, status: title ? 'ok' : 'unavailable', checked: new Date().toISOString().slice(0, 10) };
  } catch {
    out[v.id] = { title: null, status: 'unavailable', checked: new Date().toISOString().slice(0, 10) };
  }
  if (prev[v.id]?.display) out[v.id].display = prev[v.id].display; // hand-written neutral title is kept across refreshes
  console.log(v.id, out[v.id].status, out[v.id].title ?? '');
}
writeFileSync(FILE, JSON.stringify(out, null, 2) + '\n');
}
void main();
