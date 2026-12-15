/**
 * Travelling light along the ribbon's painted gold edges.
 *
 * ribbon-gold.png stores, for every pixel near a gold edge, its position along the ribbon (R, 0..255) and its glow
 * strength (G). Each frame writes one RGBA buffer: a bright head at the current position, plus a soft trail over
 * the part of the journey already travelled. At half resolution only ~15k pixels are touched and nothing runs between scroll updates.
 */

export interface GoldField {
  width: number;
  height: number;
  /** Byte offsets (index * 4) of glowing pixels. */
  offsets: Uint32Array;
  position: Float32Array;
  strength: Float32Array;
}

/**
 * Reads the field image. `step` > 1 downsamples it into `step`×`step` blocks (the glow is soft, so a half-resolution
 * canvas scaled up by CSS looks the same at a quarter of the per-frame cost). Within a block the position is the
 * glow-weighted mean, so dark fringe pixels (position 0) never pull the light out of sequence.
 */
export function parseField(data: Uint8ClampedArray, width: number, height: number, step = 1): GoldField {
  const w = Math.ceil(width / step);
  const h = Math.ceil(height / step);
  const offs: number[] = [];
  const pos: number[] = [];
  const str: number[] = [];
  for (let by = 0; by < h; by++) {
    for (let bx = 0; bx < w; bx++) {
      let g = 0;
      let rg = 0;
      let n = 0;
      for (let y = by * step; y < Math.min(height, (by + 1) * step); y++) {
        for (let x = bx * step; x < Math.min(width, (bx + 1) * step); x++) {
          const i = (y * width + x) * 4;
          g += data[i + 1];
          rg += data[i] * data[i + 1];
          n++;
        }
      }
      if (!g) continue;
      offs.push((by * w + bx) * 4);
      pos.push(rg / g / 255);
      str.push(g / n / 255);
    }
  }
  return { width: w, height: h, offsets: Uint32Array.from(offs), position: Float32Array.from(pos), strength: Float32Array.from(str) };
}

const HEAD_WIDTH = 0.055;
const TRAIL = 0.2;
// Champagne highlight (#FFEDB8), composited with `screen` over the artwork.
const R = 255;
const G = 237;
const B = 184;

/** Light intensity (0..1) for a pixel at ribbon position `t` when the head is at `head`. */
export function lightAt(t: number, head: number): number {
  const d = (t - head) / HEAD_WIDTH;
  const glow = d > 4 || d < -4 ? 0 : Math.exp(-d * d);
  const trail = t < head ? TRAIL * Math.min(1, (head - t) / 0.08) : 0;
  return Math.min(1, glow + trail);
}

/** Writes the frame for `head` into `out` (an RGBA buffer the size of the field). `gain` fades the whole layer. */
export function renderGold(field: GoldField, out: Uint8ClampedArray, head: number, gain: number): void {
  const { offsets, position, strength } = field;
  for (let k = 0; k < offsets.length; k++) {
    const o = offsets[k];
    out[o] = R;
    out[o + 1] = G;
    out[o + 2] = B;
    out[o + 3] = Math.round(255 * gain * strength[k] * lightAt(position[k], head));
  }
}
