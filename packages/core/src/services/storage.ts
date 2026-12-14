import { mkdir, readFile, rm, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { env, fromRoot } from '../env';

/** Object storage abstraction. Keys are POSIX-style paths such as "logos/2026/abc.webp". */
export interface StorageDriver {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  url(key: string): string;
}

function safeKey(key: string): string {
  const k = key.replace(/\\/g, '/').replace(/^\/+/, '');
  if (k.split('/').some((p) => p === '..' || p === '')) throw new Error('Invalid storage key');
  return k;
}

export function localDriver(baseDir = env().STORAGE_LOCAL_DIR): StorageDriver {
  const root = fromRoot(baseDir);
  const resolve = (key: string) => {
    const p = path.resolve(root, safeKey(key));
    if (!p.startsWith(root)) throw new Error('Invalid storage key');
    return p;
  };
  return {
    async put(key, body) {
      const p = resolve(key);
      await mkdir(path.dirname(p), { recursive: true });
      await writeFile(p, body);
    },
    async get(key) {
      try {
        const p = resolve(key);
        await stat(p);
        return await readFile(p);
      } catch {
        return null;
      }
    },
    async delete(key) {
      await rm(resolve(key), { force: true });
    },
    url(key) {
      const base = env().CDN_BASE_URL || env().STORAGE_PUBLIC_BASE_URL;
      return `${base.replace(/\/$/, '')}/${safeKey(key)}`;
    },
  };
}

/** S3-compatible (AWS S3, Cloudflare R2, DigitalOcean Spaces…). Loaded lazily so local dev needs no SDK. */
export function s3Driver(): StorageDriver {
  const e = env();
  let clientP: Promise<any> | null = null;
  const client = async () => {
    // Optional dependency: install with `npm i @aws-sdk/client-s3 -w @hrri/core` when STORAGE_DRIVER=s3.
    const pkg = '@aws-sdk/client-s3';
    clientP ??= import(pkg).then((m: any) => ({
      m,
      c: new m.S3Client({
        region: e.S3_REGION ?? 'auto',
        endpoint: e.S3_ENDPOINT,
        credentials: e.S3_ACCESS_KEY_ID ? { accessKeyId: e.S3_ACCESS_KEY_ID, secretAccessKey: e.S3_SECRET_ACCESS_KEY! } : undefined,
      }),
    }));
    return clientP;
  };
  return {
    async put(key, body, contentType) {
      const { m, c } = await client();
      await c.send(new m.PutObjectCommand({ Bucket: e.S3_BUCKET, Key: safeKey(key), Body: body, ContentType: contentType, CacheControl: 'public, max-age=31536000, immutable' }));
    },
    async get(key) {
      const { m, c } = await client();
      try {
        const r = await c.send(new m.GetObjectCommand({ Bucket: e.S3_BUCKET, Key: safeKey(key) }));
        return Buffer.from(await r.Body.transformToByteArray());
      } catch {
        return null;
      }
    },
    async delete(key) {
      const { m, c } = await client();
      await c.send(new m.DeleteObjectCommand({ Bucket: e.S3_BUCKET, Key: safeKey(key) }));
    },
    url(key) {
      return `${(e.CDN_BASE_URL ?? '').replace(/\/$/, '')}/${safeKey(key)}`;
    },
  };
}

let driver: StorageDriver | null = null;
export function storage(): StorageDriver {
  driver ??= env().STORAGE_DRIVER === 's3' ? s3Driver() : localDriver();
  return driver;
}
export function setStorageDriver(d: StorageDriver | null) {
  driver = d;
}
