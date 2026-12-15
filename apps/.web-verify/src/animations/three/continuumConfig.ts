/**
 * "The Career Continuum": configuration for the homepage background sculpture.
 *
 * The sculpture is a rising spiral of curved architectural plates (stair treads). Material runs from
 * midnight at the base (education) through emerald and sage to a champagne top plate (achievement); every
 * plate carries a champagne edge and a fine metallic line links the steps (the pathway).
 *
 * Each storyboard milestone below is one pose. `scene` matches the `data-scene` value on the homepage
 * sections (animations/three/scrollMapper.ts turns real section positions into a continuous coordinate),
 * so the journey is tied to the actual layout rather than to pixel offsets.
 */

export type Milestone = {
  /** Scene coordinate (data-scene on the section). */
  scene: number;
  /** The section the pose belongs to (documentation and debugging). */
  section: string;
  /** Camera on a sphere around the target: azimuth°, elevation°, distance. */
  cam: [number, number, number];
  /** Camera look-at point (world units, the sculpture is centred on the origin). */
  target: [number, number, number];
  /**
   * Where the sculpture's centre sits on screen, -1 … 1 (x: left → right, y: bottom → top). For sections with a
   * `data-stage-anchor` this is an offset from the anchoring element's centre (x on wide viewports, y always).
   */
  screen: [number, number];
  /** Same, for narrow (phone) viewports. */
  screenNarrow: [number, number];
  scale: number;
  /** Rotation per plate around the spiral axis (rad): 0 stacks, larger unfolds. */
  twist: number;
  /** Height between plates. */
  rise: number;
  /** 0 spiral … 1 straight stair (plates side by side along x). */
  straight: number;
  /** Horizontal step between plates in the straight layout. */
  step: number;
  /** 0 … 1 layers drift apart (multiple pathways). */
  separate: number;
  /** Lift of each plate's outer edge (folded surfaces). */
  curl: number;
  /** Whole-sculpture rotation: y (spin) and x (tilt), rad. */
  spin: number;
  tilt: number;
  /** Key light intensity and warmth 0 (cool sage rim) … 1 (champagne rim). */
  key: number;
  warm: number;
  /** Layer opacity 0 … 1. */
  presence: number;
  /** Idle breathing amplitude (desktop only). */
  motion: number;
};

const M = (m: Milestone) => m;

export const MILESTONES: Milestone[] = [
  // 01 Hero: an elegant three-quarter view, the spiral rising behind and around the photographs.
  M({ scene: 0, section: 'hero', cam: [28, 16, 11.5], target: [0, 0.1, 0], screen: [0.05, 0.02], screenNarrow: [0.28, 0],
    scale: 1.2, twist: 0.44, rise: 0.31, straight: 0, step: 1, separate: 0, curl: 0.18, spin: 0, tilt: 0.04, key: 2.6, warm: 0.55, presence: 1, motion: 1 }),
  // 02–03 Statistics: camera moves forward and lower; one layer unfolds and the plates widen to frame the card row.
  M({ scene: 1, section: 'statistics', cam: [6, 9, 9.6], target: [0, 0, 0], screen: [0, 0.02], screenNarrow: [0, 0],
    scale: 1.32, twist: 0.62, rise: 0.12, straight: 0.15, step: 1.05, separate: 0.15, curl: 0.1, spin: 0.9, tilt: 0.12, key: 2.9, warm: 0.95, presence: 1, motion: 0.8 }),
  // 04 Industry connections: the form opens horizontally into a level row; only the section edges show it.
  M({ scene: 2, section: 'industry-logos', cam: [0, 6, 13], target: [0, 0, 0], screen: [0, 0], screenNarrow: [0, 0],
    scale: 1.0, twist: 0.05, rise: 0.04, straight: 1, step: 2.9, separate: 0.1, curl: 0.06, spin: 0.3, tilt: 0.25, key: 2.2, warm: 0.4, presence: 0.9, motion: 0.5 }),
  // 05 Training explorer: layers separate into parallel pathways, seen in the margins.
  M({ scene: 3, section: 'training-explorer', cam: [-24, 18, 12], target: [0, 0.2, 0], screen: [0.02, 0], screenNarrow: [0, 0],
    scale: 1.0, twist: 0.12, rise: 0.12, straight: 1, step: 2.8, separate: 1, curl: 0.22, spin: -0.4, tilt: 0.08, key: 2.4, warm: 0.3, presence: 0.9, motion: 0.7 }),
  // 06 Career assessment: a directional rising stair; the camera travels along it.
  M({ scene: 4, section: 'career-path', cam: [-48, 14, 10.5], target: [0.4, 0.3, 0], screen: [0, 0], screenNarrow: [0, 0],
    scale: 1.32, twist: 0.1, rise: 0.36, straight: 1, step: 0.92, separate: 0.05, curl: 0.24, spin: 0.15, tilt: 0.05, key: 2.8, warm: 0.6, presence: 1, motion: 0.8 }),
  // 07 Readiness and student questions: the stair turns back into a loose spiral.
  M({ scene: 5, section: 'readiness', cam: [-20, 14, 11], target: [0, 0.2, 0], screen: [0.8, 0], screenNarrow: [0.7, 0.4],
    scale: 1.05, twist: 0.36, rise: 0.36, straight: 0.4, step: 1, separate: 0.3, curl: 0.18, spin: 0.6, tilt: 0.05, key: 2.5, warm: 0.5, presence: 0.9, motion: 0.8 }),
  // 08 Placements: stable and architectural, a vertical tower of plates in midnight and emerald.
  M({ scene: 6, section: 'placements', cam: [34, 6, 12.5], target: [0, 0.2, 0], screen: [0, 0], screenNarrow: [0.7, 0],
    scale: 1.02, twist: 0.16, rise: 0.5, straight: 0, step: 1, separate: 0, curl: 0.04, spin: 1.6, tilt: 0, key: 2.4, warm: 0.35, presence: 1, motion: 0.4 }),
  // 09 Training methodology: structured, evenly stepped layers.
  M({ scene: 7, section: 'methodology', cam: [8, 18, 12], target: [0, 0, 0], screen: [0, 0], screenNarrow: [0, 0],
    scale: 1.0, twist: 0.1, rise: 0.1, straight: 1, step: 2.9, separate: 0, curl: 0.1, spin: 1.2, tilt: 0.1, key: 2.4, warm: 0.5, presence: 0.85, motion: 0.4 }),
  // 10 Student success: warmer light, a simpler and smaller frame beside the videos.
  M({ scene: 8, section: 'student-success', cam: [10, 16, 12.5], target: [0, 0.1, 0], screen: [0, 0], screenNarrow: [0, 0],
    scale: 1.18, twist: 0.2, rise: 0.12, straight: 0.75, step: 1.35, separate: 0, curl: 0.2, spin: 2.4, tilt: 0.06, key: 2.7, warm: 1, presence: 1, motion: 0.6 }),
  // 11 Company heritage: a refined contour of plates climbing beside the timeline.
  M({ scene: 9, section: 'heritage', cam: [-30, 8, 11.5], target: [0, 0.2, 0], screen: [-0.3, 0], screenNarrow: [0, 0],
    scale: 0.74, twist: 0.16, rise: 0.4, straight: 0, step: 1, separate: 0.1, curl: 0.16, spin: 3.2, tilt: 0.04, key: 2.5, warm: 0.9, presence: 1, motion: 0.5 }),
  // 12 Counselling: the geometry resolves into a calm, balanced stack; the enquiry form leads.
  M({ scene: 10, section: 'counselling', cam: [20, 14, 12.5], target: [0, 0, 0], screen: [0, 0], screenNarrow: [0, 0],
    scale: 0.95, twist: 0.08, rise: 0.17, straight: 0, step: 1, separate: 0, curl: 0.08, spin: 3.9, tilt: 0.02, key: 2.3, warm: 0.7, presence: 1, motion: 0.3 }),
];

export const NUMERIC_KEYS = ['scale', 'twist', 'rise', 'straight', 'step', 'separate', 'curl', 'spin', 'tilt', 'key', 'warm', 'presence', 'motion'] as const;
export type Pose = Record<(typeof NUMERIC_KEYS)[number], number> & { screen: [number, number] };

/** Plate dimensions (world units). */
export const PLATE = { ri: 0.72, ro: 2.25, span: 0.98, h: 0.2 } as const;

/**
 * Materials. Values are sRGB; three converts them to linear.
 * Plates take their colour from their position on the spiral (base → top).
 */
export const PALETTE = {
  midnight: ['#16303f', '#1b3a4c', '#1f4457'],
  emerald: ['#0f4a38', '#155c45', '#1a6b51'],
  sage: ['#2c5c55', '#3f6e63', '#5d8877', '#86a996'],
  champagne: '#d4b678',
  champagneLight: '#e4cf9f',
  rimWarm: '#ffd9a0',
  rimCool: '#b8e3d2',
} as const;

/** Per-tier quality. Phones get fewer plates, no shadows and a lower pixel ratio. */
export const QUALITY = {
  desktop: { plates: 11, segA: 28, segR: 4, shadows: 1024, dpr: 1.75, aa: true, idle: true, pointer: true },
  tablet: { plates: 10, segA: 22, segR: 3, shadows: 512, dpr: 1.5, aa: true, idle: false, pointer: true },
  mobile: { plates: 8, segA: 16, segR: 2, shadows: 0, dpr: 1.5, aa: true, idle: false, pointer: false },
} as const;
export type QualityTier = keyof typeof QUALITY;
export type Quality = (typeof QUALITY)[QualityTier];
