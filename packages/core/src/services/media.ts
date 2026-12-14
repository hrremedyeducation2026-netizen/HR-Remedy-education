import path from 'node:path';
import sharp from 'sharp';
import { MediaAsset } from '../models';
import { sha256, randomToken } from './crypto';
import { storage } from './storage';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'] as const;
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const VARIANT_WIDTHS = [320, 640, 1200];

export class MediaError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/** Reject SVGs that can run script; logos are usually PNG/WebP, but SVG is supported when clean. */
export function assertSafeSvg(buf: Buffer) {
  const s = buf.toString('utf8').toLowerCase();
  if (/<script|on\w+\s*=|javascript:|<foreignobject|<iframe|<embed|xlink:href\s*=\s*["']?data:/.test(s)) throw new MediaError('SVG contains active content and was rejected');
}

/** Detect type from magic bytes, never from the client-provided name or MIME. */
export function sniffImageType(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.toString('ascii', 4, 12).startsWith('ftypavi')) return 'image/avif';
  const head = buf.toString('utf8', 0, Math.min(buf.length, 512)).trimStart();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
  return null;
}

export interface UploadInput {
  buffer: Buffer;
  originalFilename: string;
  displayName?: string;
  organizationName?: string;
  category: string;
  relationship?: string | null;
  alt?: string;
  source?: string;
  uploadedBy?: string;
  synthetic?: boolean;
  /** Replace an existing asset (keeps assetId). */
  replaceAssetId?: string;
}

/** Validates, de-duplicates by checksum, compresses, generates WebP/AVIF variants and stores metadata. */
export async function ingestImage(input: UploadInput) {
  if (input.buffer.length > MAX_UPLOAD_BYTES) throw new MediaError('File is larger than 8 MB', 413);
  const mime = sniffImageType(input.buffer);
  if (!mime) throw new MediaError('Unsupported file type. Use JPG, PNG, WebP, AVIF or SVG.', 415);
  if (mime === 'image/svg+xml') assertSafeSvg(input.buffer);

  const checksum = sha256(input.buffer);
  if (!input.replaceAssetId) {
    const dup = await MediaAsset.findOne({ checksum, deletedAt: null });
    if (dup) return { asset: dup, duplicate: true };
  }

  const assetId = input.replaceAssetId ?? `${input.category.slice(0, 12)}-${randomToken(6).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const base = `${input.category}/${new Date().getUTCFullYear()}/${assetId}`;
  let width: number | undefined;
  let height: number | undefined;
  let mainKey: string;
  let mainBytes: number;
  let mainMime = mime;
  const variants: { width: number; format: string; storageKey: string; url: string; bytes: number }[] = [];

  if (mime === 'image/svg+xml') {
    mainKey = `${base}.svg`;
    mainBytes = input.buffer.length;
    await storage().put(mainKey, input.buffer, mime);
  } else {
    const img = sharp(input.buffer, { failOn: 'error' }).rotate();
    const meta = await img.metadata();
    width = meta.width;
    height = meta.height;
    // Normalised master: WebP, max 2000px, metadata stripped.
    const master = await img.clone().resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
    mainKey = `${base}.webp`;
    mainBytes = master.length;
    mainMime = 'image/webp';
    await storage().put(mainKey, master, mainMime);
    for (const w of VARIANT_WIDTHS) {
      if (width && w >= width) continue;
      for (const format of ['webp', 'avif'] as const) {
        const out = await sharp(master).resize({ width: w }).toFormat(format, { quality: format === 'avif' ? 55 : 80 }).toBuffer();
        const key = `${base}-${w}.${format}`;
        await storage().put(key, out, `image/${format}`);
        variants.push({ width: w, format, storageKey: key, url: storage().url(key), bytes: out.length });
      }
    }
  }

  const doc = {
    assetId,
    originalFilename: path.basename(input.originalFilename).slice(0, 200),
    displayName: input.displayName || input.organizationName || path.parse(input.originalFilename).name,
    organizationName: input.organizationName,
    url: storage().url(mainKey),
    storageKey: mainKey,
    variants,
    alt: input.alt ?? (input.organizationName ? `${input.organizationName} logo` : ''),
    width,
    height,
    bytes: mainBytes,
    mime: mainMime,
    category: input.category,
    relationship: input.relationship ?? null,
    source: input.source,
    checksum,
    synthetic: !!input.synthetic,
    uploadedBy: input.uploadedBy,
  };
  const asset = input.replaceAssetId
    ? await MediaAsset.findOneAndUpdate({ assetId: input.replaceAssetId }, { $set: doc }, { returnDocument: 'after' })
    : await MediaAsset.create(doc);
  return { asset, duplicate: false };
}

/** Parse a simple CSV (quoted fields supported) for bulk metadata mapping. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [header, ...data] = rows.filter((r) => r.some((x) => x.trim()));
  if (!header) return [];
  const keys = header.map((h) => h.trim().toLowerCase());
  return data.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

export function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const cell = (v: unknown) => {
    let s = v instanceof Date ? v.toISOString() : v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // spreadsheet formula injection guard
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.join(','), ...rows.map((r) => columns.map((c) => cell(c.split('.').reduce<any>((o, k) => o?.[k], r))).join(','))].join('\n');
}
