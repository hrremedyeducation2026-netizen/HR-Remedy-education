import { describe, expect, it } from 'vitest';
import { imageSize, inspectUpload, safeFileStem, sniffMime, svgProblems } from '../../apps/web/src/lib/media/inspect';

const png = (w: number, h: number) => {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, w);
  new DataView(b.buffer).setUint32(20, h);
  return b;
};
const enc = (s: string) => new TextEncoder().encode(s);

describe('media upload inspection', () => {
  it('identifies files by their bytes', () => {
    expect(sniffMime(png(10, 10))).toBe('image/png');
    expect(sniffMime(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffMime(enc('GIF89a....'))).toBe('image/gif');
    expect(sniffMime(enc('%PDF-1.7\n'))).toBe('application/pdf');
    expect(sniffMime(enc('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBe('image/svg+xml');
    expect(sniffMime(enc('MZ\x90\x00 executable'))).toBeNull();
    expect(sniffMime(enc('<html><script>x</script>'))).toBeNull();
  });
  it('reads PNG dimensions', () => expect(imageSize(png(640, 360), 'image/png')).toEqual({ width: 640, height: 360 }));
  it('refuses a file whose content does not match its claimed type', () => {
    const r = inspectUpload(enc('%PDF-1.7'), 'image/png');
    expect(r.ok).toBe(false);
  });
  it('refuses empty files', () => expect(inspectUpload(new Uint8Array(), 'image/png').ok).toBe(false));
  it.each([
    '<svg><script>alert(1)</script></svg>',
    '<svg onload="alert(1)"></svg>',
    '<svg><a href="javascript:alert(1)">x</a></svg>',
    '<svg><foreignObject><div>x</div></foreignObject></svg>',
    '<svg><image href="https://tracker.example/p.png"/></svg>',
    '<svg><style>@import url(https://x.example/a.css)</style></svg>',
    '<!DOCTYPE svg [<!ENTITY x "y">]><svg>&x;</svg>',
  ])('refuses unsafe SVG %#', (svg) => expect(svgProblems(svg).length).toBeGreaterThan(0));
  it('accepts a plain SVG logo', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0z" fill="#0b3d2e"/></svg>';
    expect(svgProblems(svg)).toEqual([]);
    expect(inspectUpload(enc(svg), 'image/svg+xml').ok).toBe(true);
  });
  it('makes safe storage names', () => {
    expect(safeFileStem('Tata Consultancy (TCS) Logo.PNG')).toBe('tata-consultancy-tcs-logo');
    expect(safeFileStem('../../etc/passwd')).toBe('etc-passwd');
    expect(safeFileStem('###.png')).toBe('file');
  });
});
