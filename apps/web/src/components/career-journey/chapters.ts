/**
 * "The Unfolding Career Journey": one master progress value (0..1) drives the hero artwork as the visitor
 * scrolls through the hero. Each chapter owns a slice of that progress.
 */

export type ChapterId = 'intro' | 'technology' | 'healthcare' | 'supplyChain' | 'business' | 'complete';

export const CHAPTERS: Record<ChapterId, readonly [number, number]> = {
  intro: [0, 0.12],
  technology: [0.12, 0.3],
  healthcare: [0.3, 0.48],
  supplyChain: [0.48, 0.62],
  business: [0.62, 0.82],
  complete: [0.82, 1],
};

/** Where the travelling gold light sits along the ribbon (0 = top curl, 1 = lower tail) at each chapter boundary. */
export const GOLD_KEYS: readonly (readonly [number, number])[] = [
  [0, 0.02],
  [0.12, 0.1],
  [0.3, 0.3],
  [0.48, 0.5],
  [0.62, 0.62],
  [0.82, 0.88],
  [1, 1.08],
];

/**
 * Camera: a restrained push towards each chapter, then a settle back to the full view. Focus points are artwork
 * pixels (see ART in geometry.ts). Scale stays within 2%: with the artwork's own margins (about 22px left of the
 * outer gold rim, 40px under the tail tip) the whole sculpture stays inside its frame at every key.
 */
export const CAMERA_KEYS: readonly { at: number; focus: readonly [number, number]; scale: number }[] = [
  { at: 0, focus: [545, 432], scale: 1 },
  { at: 0.21, focus: [584, 150], scale: 1.02 },
  { at: 0.39, focus: [424, 360], scale: 1.018 },
  { at: 0.55, focus: [754, 370], scale: 1.018 },
  { at: 0.72, focus: [544, 600], scale: 1.02 },
  { at: 1, focus: [545, 432], scale: 1 },
];

/** Piecewise-linear lookup through [progress, value] keys. */
export function interpolate(keys: readonly (readonly [number, number])[], p: number): number {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [p1, v1] = keys[i];
    if (p <= p1) {
      const [p0, v0] = keys[i - 1];
      return v0 + ((v1 - v0) * (p - p0)) / (p1 - p0 || 1);
    }
  }
  return keys[keys.length - 1][1];
}

/** Translation (artwork px) that zooms about `focus` when the element scales about its centre. */
export function cameraOffset(focus: readonly [number, number], scale: number, size: readonly [number, number]): [number, number] {
  return [(focus[0] - size[0] / 2) * (1 - scale), (focus[1] - size[1] / 2) * (1 - scale)];
}

/** Breadth-first order of network links from the console end, so connections develop outwards. */
export function linkOrder(links: readonly (readonly [number, number])[], origin: number): number[] {
  const seen = new Set([origin]);
  const order: number[] = [];
  const used = new Set<number>();
  let frontier = [origin];
  while (frontier.length && order.length < links.length) {
    const next: number[] = [];
    links.forEach(([a, b], i) => {
      if (used.has(i)) return;
      const from = frontier.includes(a) ? a : frontier.includes(b) ? b : -1;
      if (from < 0) return;
      used.add(i);
      order.push(i);
      const to = from === a ? b : a;
      if (!seen.has(to)) {
        seen.add(to);
        next.push(to);
      }
    });
    if (!next.length) {
      // Disconnected remainder: start from any unvisited link.
      const rest = links.findIndex((_, i) => !used.has(i));
      if (rest < 0) break;
      next.push(links[rest][0]);
    }
    frontier = next;
  }
  return order;
}
