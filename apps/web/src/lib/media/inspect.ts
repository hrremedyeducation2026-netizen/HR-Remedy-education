/**
 * Server-side checks for uploaded media. Pure functions (unit-tested): the browser's claimed type
 * is never trusted; the file's own bytes decide what it is.
 */

export const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml', 'application/pdf'] as const;
export type AllowedMime = (typeof ALLOWED_MIME)[number];
export const MAX_BYTES = 20 * 1024 * 1024;
export const EXT: Record<AllowedMime, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'application/pdf': 'pdf' };

/** Media folders and the public bucket an approved file is published to. */
export const FOLDERS = {
  logos: { label: 'Company logos', bucket: 'company-logos' },
  training: { label: 'Training images', bucket: 'training-images' },
  certificates: { label: 'Certificates', bucket: 'certificates' },
  documents: { label: 'Documents', bucket: 'documents' },
  trainers: { label: 'Trainers', bucket: 'trainers' },
  testimonials: { label: 'Testimonials', bucket: 'testimonials' },
  general: { label: 'General website media', bucket: 'website-media' },
} as const;
export type MediaFolder = keyof typeof FOLDERS;
export const isFolder = (v: unknown): v is MediaFolder => typeof v === 'string' && v in FOLDERS;

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((x, i) => b[at + i] === x);
const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to));

/** Identifies the file type from its leading bytes. */
export function sniffMime(b: Uint8Array): AllowedMime | null {
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (startsWith(b, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return 'image/webp';
  if (ascii(b, 0, 6) === 'GIF87a' || ascii(b, 0, 6) === 'GIF89a') return 'image/gif';
  if (ascii(b, 4, 8) === 'ftyp' && /^avi[fs]$/.test(ascii(b, 8, 12))) return 'image/avif';
  if (ascii(b, 0, 5) === '%PDF-') return 'application/pdf';
  const head = new TextDecoder('utf-8', { fatal: false }).decode(b.subarray(0, 2048)).replace(/^﻿/, '').trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return 'image/svg+xml';
  return null;
}

/** Pixel dimensions for PNG, JPEG, GIF and WebP (null when unknown, e.g. AVIF, SVG, PDF). */
export function imageSize(b: Uint8Array, mime: AllowedMime): { width: number; height: number } | null {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  try {
    if (mime === 'image/png') return { width: dv.getUint32(16), height: dv.getUint32(20) };
    if (mime === 'image/gif') return { width: dv.getUint16(6, true), height: dv.getUint16(8, true) };
    if (mime === 'image/webp') {
      const kind = ascii(b, 12, 16);
      if (kind === 'VP8X') return { width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
      if (kind === 'VP8L') {
        const bits = dv.getUint32(21, true);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
      if (kind === 'VP8 ') return { width: dv.getUint16(26, true) & 0x3fff, height: dv.getUint16(28, true) & 0x3fff };
    }
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) return null;
        const marker = b[i + 1];
        const len = dv.getUint16(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: dv.getUint16(i + 5), width: dv.getUint16(i + 7) };
        i += 2 + len;
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * SVG is accepted only when it cannot run code or load anything: no scripts, event handlers,
 * javascript: or data: URLs, embedded HTML, external references or entity tricks.
 */
export function svgProblems(text: string): string[] {
  const t = text.toLowerCase();
  const out: string[] = [];
  if (/<script[\s>]/.test(t)) out.push('contains a script');
  if (/\son[a-z]+\s*=/.test(t)) out.push('contains event handlers');
  if (/javascript:|vbscript:/.test(t)) out.push('contains a script link');
  if (/<foreignobject[\s>]/.test(t)) out.push('embeds HTML');
  if (/<!entity|<!doctype[^>]*\[/.test(t)) out.push('declares entities');
  if (/(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|data:)/.test(t)) out.push('loads external or embedded content');
  if (/<(?:iframe|embed|object|use)[\s>][^>]*(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/)/.test(t)) out.push('references another document');
  if (/@import|url\(\s*["']?\s*(?:https?:|\/\/|data:)/.test(t)) out.push('loads external styles');
  return out;
}

export function safeFileStem(name: string): string {
  return (
    name
      .replace(/\.[A-Za-z0-9]{1,5}$/, '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'file'
  );
}

/** Full inspection result used by the finalise step. */
export function inspectUpload(bytes: Uint8Array, claimed: string): { ok: true; mime: AllowedMime; width: number | null; height: number | null } | { ok: false; message: string } {
  if (bytes.length === 0) return { ok: false, message: 'The file is empty.' };
  if (bytes.length > MAX_BYTES) return { ok: false, message: 'Files can be up to 20 MB.' };
  const mime = sniffMime(bytes);
  if (!mime) return { ok: false, message: 'This file type is not allowed. Use PNG, JPEG, WebP, GIF, AVIF, SVG or PDF.' };
  const same = claimed === mime || (claimed === 'image/jpg' && mime === 'image/jpeg');
  if (!same) return { ok: false, message: `The file content does not match its type (${claimed || 'unknown'}). Export it again and retry.` };
  if (mime === 'image/svg+xml') {
    const problems = svgProblems(new TextDecoder().decode(bytes));
    if (problems.length) return { ok: false, message: `This SVG was refused because it ${problems.join(', ')}. Export a plain SVG or use PNG.` };
  }
  const size = imageSize(bytes, mime);
  return { ok: true, mime, width: size?.width ?? null, height: size?.height ?? null };
}
