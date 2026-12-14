/** Shared constants and helpers for the background journey. */

/**
 * Homepage storyboard, one milestone per entry (index = scene coordinate):
 * 0 hero · 1 statistics · 2 industry logos · 3 training explorer · 4 career path · 5 readiness ·
 * 6 placements · 7 methodology / bridge · 8 trainers & success stories · 9 heritage · 10 counselling.
 */
export const SCENE_COUNT = 11;

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
