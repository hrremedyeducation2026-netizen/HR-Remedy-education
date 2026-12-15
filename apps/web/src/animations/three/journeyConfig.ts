/**
 * "The Career Journey": configuration for the homepage 3D education environment.
 *
 * One composition on a stepped foundation: a digital globe (global opportunity) at the rear, a graduation cap
 * (achievement), a learning laptop (practical training), a stack of books, a knowledge bulb, a career growth
 * chart, professional skill plates on an orbit and illuminated connection paths that tie them together.
 *
 * Each chapter below is one pose. `scene` matches the `data-scene` value of a homepage section
 * (scrollMapper.ts turns the real, measured section positions into a continuous coordinate), so the
 * journey follows the actual layout, reverses exactly on upward scroll and is the same at any given position.
 */

export type Chapter = {
  scene: number;
  section: string;
  /** Camera on a sphere around the target: azimuth°, elevation°, distance. */
  cam: [number, number, number];
  /** Look-at point (world units; the foundation's top is y = 0). */
  target: [number, number, number];
  /**
   * Where the composition's centre sits, -1 … 1 (x: left → right, y: bottom → top). On sections with a
   * `data-stage-anchor` this is an offset from the anchoring element (x on wide viewports, y always).
   */
  screen: [number, number];
  screenNarrow: [number, number];
  /** Composition height as a share of the viewport height (wide) or of the anchor (narrow). */
  size: number;
  /** Wide screens: how far the composition may exceed its anchor's width (1 = exactly its width). */
  spill: number;
  /** Object emphasis, 0 … 1. */
  laptop: number;
  cap: number;
  /** Cap lifted towards the upper background (statistics). */
  capLift: number;
  chart: number;
  icons: number;
  bulb: number;
  /** Books slide into a supporting position. */
  books: number;
  /** Laptop screen: 0 open book · 1 learning dashboard · 2 payroll grid. */
  screenMode: number;
  /** Globe rotation for the chapter (rad); page progress adds a continuous turn on top. */
  globe: number;
  /** Drawn length of the cyan connection paths and of the gold career path, 0 … 1. */
  path: number;
  gold: number;
  /** Light warmth: 0 cool cyan rim … 1 champagne rim. */
  warm: number;
  /** Layer opacity. */
  presence: number;
};

const C = (c: Chapter) => c;

export const CHAPTERS: Chapter[] = [
  // 1 Hero: the full environment, three-quarter view. Every object readable at once.
  C({ scene: 0, section: 'hero', cam: [24, 13, 11.2], target: [0.1, 1.55, 0], screen: [0.02, 0.06], screenNarrow: [0, 0], size: 0.66, spill: 0.92,
    laptop: 0.2, cap: 0.25, capLift: 0, chart: 0.4, icons: 0.6, bulb: 0.4, books: 0, screenMode: 0, globe: 0, path: 0.35, gold: 0.12, warm: 0.3, presence: 1 }),
  // 2 Statistics: closer, the cap rises towards the upper background, the scene dims behind the card row.
  C({ scene: 1, section: 'statistics', cam: [8, 9, 9.4], target: [0, 1.85, 0], screen: [0.42, 0.78], screenNarrow: [0, 0.7], size: 0.5, spill: 0.5,
    laptop: 0.15, cap: 0.35, capLift: 1, chart: 0.5, icons: 0.45, bulb: 0.35, books: 0.1, screenMode: 0.4, globe: 0.9, path: 0.5, gold: 0.18, warm: 0.4, presence: 0.62 }),
  // 3 Industry connections: the globe turns, the network paths extend (edge stage on very wide screens).
  C({ scene: 2, section: 'industry-logos', cam: [-6, 12, 11.5], target: [0.2, 1.9, -0.6], screen: [0, 0], screenNarrow: [0, 0], size: 0.5, spill: 1,
    laptop: 0.4, cap: 0.3, capLift: 0.6, chart: 0.5, icons: 0.4, bulb: 0.5, books: 0.5, screenMode: 0.8, globe: 1.9, path: 0.65, gold: 0.22, warm: 0.4, presence: 0.85 }),
  // 4 Practical training: the laptop leads; the learning dashboard lights up, books support, the bulb warms.
  C({ scene: 3, section: 'training-explorer', cam: [-26, 11, 8.6], target: [-0.55, 1.05, 0.55], screen: [0.02, 0.04], screenNarrow: [0, 0], size: 0.5, spill: 0.95,
    laptop: 1, cap: 0.2, capLift: 0.3, chart: 0.45, icons: 0.4, bulb: 0.85, books: 1, screenMode: 1, globe: 2.5, path: 0.7, gold: 0.3, warm: 0.55, presence: 1 }),
  // 5 Skills and professional development: skill plates travel their orbit, the screen becomes a payroll grid.
  C({ scene: 4, section: 'career-path', cam: [-10, 17, 10.4], target: [0, 1.6, 0], screen: [0, 0], screenNarrow: [0, 0], size: 0.62, spill: 1.3,
    laptop: 0.7, cap: 0.3, capLift: 0.2, chart: 0.55, icons: 1, bulb: 0.7, books: 0.7, screenMode: 2, globe: 3.2, path: 0.8, gold: 0.5, warm: 0.6, presence: 1 }),
  // 6 Readiness and student questions: the gold highlight continues through the skills.
  C({ scene: 5, section: 'readiness', cam: [4, 15, 10.6], target: [0.3, 1.6, 0], screen: [0.62, 0], screenNarrow: [0, 0], size: 0.5, spill: 1,
    laptop: 0.5, cap: 0.3, capLift: 0.1, chart: 0.75, icons: 1, bulb: 0.6, books: 0.5, screenMode: 2, globe: 3.8, path: 0.85, gold: 0.6, warm: 0.6, presence: 0.9 }),
  // 7 Placements: the growth chart rises with the scroll, the globe turns to a complementary angle.
  C({ scene: 6, section: 'placements', cam: [34, 11, 9.6], target: [1.1, 1.25, -0.6], screen: [0, 0], screenNarrow: [0, 0], size: 0.7, spill: 1.3,
    laptop: 0.25, cap: 0.35, capLift: 0, chart: 1, icons: 0.75, bulb: 0.5, books: 0.3, screenMode: 1.6, globe: 4.6, path: 0.92, gold: 0.72, warm: 0.5, presence: 1 }),
  // 8 Methodology: structured, the connections hold (edge stage).
  C({ scene: 7, section: 'methodology', cam: [16, 14, 11], target: [0.4, 1.5, 0], screen: [0, 0], screenNarrow: [0, 0], size: 0.55, spill: 1,
    laptop: 0.4, cap: 0.5, capLift: 0, chart: 1, icons: 0.6, bulb: 0.5, books: 0.3, screenMode: 1, globe: 5.2, path: 0.95, gold: 0.8, warm: 0.7, presence: 0.9 }),
  // 9 Student success: the graduation cap leads in a warm gold rim, an aspirational low angle; icons recede.
  C({ scene: 8, section: 'student-success', cam: [-18, 3, 9.2], target: [-1.0, 2.0, 0], screen: [0, 0.09], screenNarrow: [0, 0], size: 0.55, spill: 1.05,
    laptop: 0.2, cap: 1, capLift: 0, chart: 0.9, icons: 0.25, bulb: 0.45, books: 0.2, screenMode: 0, globe: 5.9, path: 1, gold: 0.9, warm: 1, presence: 0.9 }),
  // 10 Heritage: calm, warm, the cap still prominent.
  C({ scene: 9, section: 'heritage', cam: [-4, 9, 11], target: [-0.4, 1.8, 0], screen: [0, 0], screenNarrow: [0, 0], size: 0.55, spill: 1,
    laptop: 0.25, cap: 0.75, capLift: 0, chart: 0.9, icons: 0.3, bulb: 0.4, books: 0.2, screenMode: 0, globe: 6.4, path: 1, gold: 0.95, warm: 0.9, presence: 0.85 }),
  // 11 Enquiry: everything resolves into a balanced arrangement and the gold path completes.
  C({ scene: 10, section: 'counselling', cam: [20, 15, 11.6], target: [0.1, 1.6, 0], screen: [0, 0], screenNarrow: [0, 0], size: 0.62, spill: 0.85,
    laptop: 0.3, cap: 0.5, capLift: 0, chart: 1, icons: 0.45, bulb: 0.55, books: 0, screenMode: 0, globe: 7.0, path: 1, gold: 1, warm: 0.8, presence: 1 }),
];

export const NUMERIC_KEYS = ['size', 'spill', 'laptop', 'cap', 'capLift', 'chart', 'icons', 'bulb', 'books', 'screenMode', 'globe', 'path', 'gold', 'warm', 'presence'] as const;
export type Pose = Record<(typeof NUMERIC_KEYS)[number], number> & { screen: [number, number] };

/** Composition extent in world units (used to size it on screen). */
export const EXTENT = { w: 6.8, h: 4.4 } as const;

/** sRGB values; three converts them to linear. Matches the "Colour system v4/v5" tokens in tokens.css. */
export const PALETTE = {
  royal: '#0b3025',
  midnight: '#152d3a',
  midnightDeep: '#0f2330',
  bottle: '#155c45',
  malachite: '#36836a',
  sage: '#648c7b',
  paleSage: '#b8d2c2',
  pearl: '#f5f1e7',
  gold: '#c8a96b',
  goldDeep: '#a77b32',
  goldLight: '#ffe5a3',
  goldReflection: '#fff1c9',
  teal: '#61d7c4',
  cyan: '#7bdcd9',
  graphite: '#26343c',
} as const;

/**
 * Per-tier quality. No tier renders while idle: the scene moves only when the visitor scrolls (or moves the
 * pointer on desktop) and stops rendering ~0.6 s after it has settled.
 */
export const QUALITY = {
  desktop: { dpr: 1.5, aa: true, idle: false, pointer: true, globeDots: 1400, icons: 6, paths: 3, curveSeg: 160, keyboard: true, segments: 48 },
  tablet: { dpr: 1.25, aa: true, idle: false, pointer: true, globeDots: 900, icons: 5, paths: 3, curveSeg: 120, keyboard: true, segments: 40 },
  mobile: { dpr: 1.25, aa: true, idle: false, pointer: false, globeDots: 600, icons: 4, paths: 2, curveSeg: 90, keyboard: false, segments: 32 },
} as const;
export type QualityTier = keyof typeof QUALITY;
export type Quality = (typeof QUALITY)[QualityTier];
