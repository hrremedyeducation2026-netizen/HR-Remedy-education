# Animation Implementation

Status: implemented and verified locally on 2026-12-14 (commits `480bedd`, `eb8bae0`, `d4e59f9`).
Design is locked to the approved prototype; every effect below is an enhancement on top of the
server-rendered page, which is complete and visible without JavaScript.

## Libraries (exact versions, `apps/web/package.json`)

| Library | Version | Used for |
|---|---|---|
| gsap (+ ScrollTrigger) | 3.15.1 (already present) | Scroll reveals, batched card reveals, hero parallax, counters |
| lenis | 1.3.30 | Smooth wheel scrolling on fine-pointer desktops only |
| motion (Framer Motion) | 15.0.2 | Route-change fade of `#main` (`animate` imperative API) |
| three | 0.187 (already present) | Background knowledge network |
| @react-three/fiber | 9.8.2 | Canvas, render loop (`frameloop="demand"`) |
| @react-three/drei | not installed | Not needed: geometry is custom; avoided bundle weight |

## Architecture (`apps/web/src/animations/`)

```
config/motionTokens.ts   durations, staggers, distances (desktop/mobile), easings, reveal start
config/device.ts         hasWebGL, detectTier → static | mobile | tablet | desktop
lib/smoothScroll.ts      Lenis singleton + lockScroll() used by modals, drawers, lightbox
providers/MotionProvider ScrollTrigger registration, Lenis, per-route reveals + page fade
components/AnimatedHeading  server-rendered word split (aria-label carries the full phrase)
components/MotionPreference footer "Reduce motion" toggle (+ head script applied before paint)
reveal/scrollReveal.ts   initScrollReveals, initHeroParallax
three/                   BackgroundLayer → BackgroundScene → GrowthSculpture, scrollMapper,
                         sceneData (11 poses), StaticFallback (SVG ribbons)
interactions/tilt.ts     delegated 3D card tilt
styles/motion.css        tokens, hero entrance keyframes, micro-interactions, .bg3d stacking
styles/enhance.css       section surfaces, cards, buttons, nav/mega, videos, modal
styles/refine.css        v3: sculpture layering, opaque header/menus, statistics cards, solid cards
```

## Signature background v4: "Career Continuum" (2026-12-15, replaces the v3 growth sculpture)

Files in `src/animations/three/`:
- `continuumConfig.ts`: 11 milestones (one per `data-scene`), palette, plate dimensions, quality tiers.
- `plateGeometry.ts`: annular-sector slab, rewritten in place each frame.
- `CareerContinuum.tsx`: instanced plates, champagne edge strips and pathway line, lights, camera on CatmullRom paths, scissored render.
- `stageRegions.ts`: the screen rectangles the canvas may draw in.
- `BackgroundScene.tsx`: scheduler, damping, watchdog.
- `BackgroundLayer.tsx`: loading rules.
- `ContinuumStill.tsx`: server-rendered SVG first frame and fallback.

How it behaves:
- **Stages.** Sections opt in with `data-stage="full|edge"`.
  - `full`: drawn inside the section.
  - `edge`: drawn only in side gutters of at least 180px.
  - `data-stage-anchor` ties the sculpture to an element (photos, card, video grid, or an empty `.c3d-region`), so it never sits behind copy.
  - `data-stage-mobile` allows drawing on narrow screens, around the anchor only.
- **Scroll.** `ScrollMapper` turns the scroll position into a scene coordinate. Poses blend between milestones: spiral ↔ straight run, separate, curl, spin and twist. Scroll velocity adds twist.
- **Pointer.** Pointer parallax works on desktop and tablet only.
- **Rendering.** Renders only while a stage is visible and something is moving; idles at 30 fps on desktop. The watchdog lowers the pixel ratio first, then falls back to the static still.
- **Loading.** On desktop, three.js loads after `load` plus an idle callback (2.5 s timeout). On phones and tablets it waits for the first interaction.
- **Fallbacks.** With reduced motion, no WebGL, a lost context, forced colours, or the static tier, the canvas is not mounted (or is hidden) and the hero keeps the SVG still.

Surfaces: `data-surface` (dark-midnight/royal/emerald/sage, pearl, mist, sage-light) is styled in `src/styles/continuum.css`. The tokens are in the "Colour system v4" block of `tokens.css`.

Verification scripts: `scripts/continuum-shots.mjs` (per-section shots; `PW_ARGS` for no-WebGL) and `scripts/continuum-scroll.mjs` (video, scroll strip, reverse flick, heap).

## Previous signature background: "The evolution of professional growth" (v3, superseded)

Replaced the bridge scene, which reproduced the interaction reference too literally, translucent sections
let it show behind text, and its colours (turquoise, violet, amber) clashed with the brand.

`three/GrowthSculpture.tsx`: one architectural sculpture. Seven layered emerald ribbons and one muted
metallic-gold ribbon sweep up an S-shaped spine (a career rising), framed by fine champagne contour lines.
Ribbons are custom `BufferGeometry` built along a `CatmullRomCurve3` with tapered ends and a controlled
twist, shaded with `MeshStandardMaterial` (studio reflections from `RoomEnvironment` via PMREM, a cool key
light and a warm rim). Depth comes from geometry and light; the ribbons are opaque.

**Layering.** Section backgrounds are opaque. The fixed canvas (`.bg3d`) sits at z-index 1, above section
colours and below all content (`#main .wrap, .wrap-narrow, .container-page, .crumbs` at z-index 2,
`styles/refine.css`). The sculpture shows only in margins, gutters and the padding between bands, never
through cards, forms, menus or text containers.

**Scroll.** `scrollMapper.ts` maps real section positions to a scene coordinate `s` (data-scene markers),
plus `t`, the overall page progress. Within a section the pose holds while it is being read and moves over
the second half of the section. `t` drives a steady rotation and the ribbons' flow, so scrolling always
visibly moves the form; scrolling up reverses it exactly. No pinning, no added page height.

| s | Section | Pose |
|---|---|---|
| 0 | Hero | Rises behind the photographs on the right; the headline side stays clear |
| 1 | Statistics | Horizontal sweep behind the solid card row (visible in the gaps only) |
| 2 | Industry logos | Opens out to the right edge; logos stay clear |
| 3 | Training explorer | Structured, near-parallel column on the left edge |
| 4 | Career path | Bends and flows forward on the right |
| 5–6 | Readiness, placements | Right, then the left edge |
| 7 | Methodology | Stacked parallel layers (learning stages) |
| 8 | Success stories | Smaller, warmer, at the edge; thumbnails dominate |
| 9 | Heritage | Fine gold contours, slow, left |
| 10 | Counselling / footer | Settles; fades out as the footer arrives |

Left/right changes leave through the near edge and re-enter on the far one (never across content).
Phones: five ribbons, smaller, pushed to the edge, 38% strength. Tiers: desktop 7 ribbons / 180 segments /
8 contours, DPR ≤ 1.5, 30 fps idle drift; tablet 6 / 130 / 6; phone 5 / 96 / 4. Geometry is recomputed
only when the pose or flow changes; rendering is on demand. The frame-time watchdog, context-loss handling
and static fallback rules are unchanged. `StaticFallback.tsx` draws the same ribbons in SVG at the right edge.

## Homepage statistics (v3)

Five green-and-gold cards directly below the hero (`.hstats`), the only statistics block on the homepage
(removed from Placements). Values come from `lib/proto/stats.ts` (`highlightStats`), derived from verified
data: years = current year − 2007, clients 65 and alumni employers 106 from the showcase counts (kept
separate), 24 awards (2009–2024), programmes and areas from the catalogue. `tests/unit/home-stats.test.ts`
locks the approved values. Entrance once per visit: cards rise (24 px, 750 ms, 100 ms stagger), gold rule
grows left to right (550 ms), numbers count from zero (1.7 s, power3.out), notes settle. Final values are in
the server HTML; reduced motion shows them immediately. Hover: 6 px lift, deeper shadow, gradient shift,
thin gold edge. No tilt. Layout: 5 across (desktop/laptop), 3 + 2 (tablet), 2 + 1 (large phones), stacked
horizontal cards (≤ 400 px).

## The Career Journey scene (v5, 2026-12-15)

Replaces the Career Continuum sculpture as the single shared background scene. Same infrastructure: `ScrollMapper` (scroll → continuous chapter index), `StageRegions` (scissor rectangles from `data-stage*`), and the demand-rendering scheduler in `BackgroundScene.tsx`. No GSAP ScrollTrigger: a second scroll source of truth would duplicate `ScrollMapper`, so the scene stays reversible by construction (pose = pure function of scroll position).

| File | Role |
|---|---|
| `three/journeyConfig.ts` | `CHAPTERS` pose table (one per `data-scene`), `PALETTE`, `QUALITY` tiers (DPR ≤ 1.5 desktop, 1.25 tablet/mobile, no idle rendering) |
| `three/journeyObjects.ts` | globe, graduation cap (damped tassel), laptop with three screens, books, bulb, growth chart, skill plates on an orbit, illuminated paths, foundation, blob shadows |
| `three/journeyTextures.ts` | canvas textures: screens, keyboard, Lucide skill icons (ISC), glow, shadow |
| `three/CareerJourney.tsx` | pose interpolation, CatmullRom camera, viewport-relative sizing, scissored render |
| `three/JourneyStill.tsx` | server-rendered SVG of the same composition: reduced motion, no WebGL, before load |

Chapters: hero (whole composition) → statistics (receded) → training explorer (laptop leads, dashboard screen) → career path (skill icons orbit, Excel grid screen) → placements (chart grows to full) → student success (cap prominent, warm rim light) → enquiry (gold path completes). The chart carries no data labels and no invented figures.

While a video dialog is open, `VideoCard.tsx` sets `data-video-playing` on `<html>`; the scene fades to 40 % and holds still.

Unused since v5 (safe to delete): `CareerContinuum.tsx`, `continuumConfig.ts`, `plateGeometry.ts`, `ContinuumStill.tsx`.

## Interaction layer (phase 2)

- **Card tilt** (`interactions/tilt.ts`): one delegated pointer listener, started once by
  `MotionProvider`. Fine pointers only, never inside forms or dialogs, off for reduced motion. Writes
  `--rx/--ry/--mx/--my` in rAF; CSS applies `perspective(1000px)`, ≤4° Y / ≤3° X, lift 6px, no scale,
  and a faint pointer-following highlight. Statistics cards are excluded. Media/stat cards use a softer factor. Keyboard focus gets a lift.
- **Buttons**: solid emerald primary (#08644C → #064536 on hover), 2 px lift, soft shadow, arrow moves 4 px,
  press .985; secondary = emerald outline on an opaque surface with a fill wipe; gold only for the top action
  in a deep band (dark text). No glow, no scale, no sweep. Gold focus ring.
- **Navigation**: "Practical Training" and "About Us" are links with a separate chevron button
  (`aria-expanded`, `aria-controls`). Hover opens after 80 ms, closes after 220 ms; a hover bridge
  covers the gap. Mega menu categories are real links to `/training/<slug>`; hovering or focusing one
  previews all its programmes (no cap). Escape, outside click and navigation close it. Mobile: label
  navigates, chevron expands.
- **Section entrances**: card groups rise 24 px into place in a short stagger (no rotation); the hero copy
  no longer tips back on scroll; the heritage
  timeline draws left-to-right with clip-path, then each milestone steps in.
- **Student videos** (`components/proto/VideoCard.tsx`): root cause of the tiny thumbnails was the
  thumbnail button carrying `vc-play`, the 64 px play-circle class, so the image was squeezed into it.
  Now 16:9 cards, 3/2/1 per row, portrait thumbnails contained over a blurred backdrop, and a modal
  (min(92vw, 1050px), focus trap, Escape, scroll lock, focus restored). The YouTube iframe is created
  only after a click and removed on close, which stops playback.
- **Colour** (v3): one emerald + champagne-gold system. Raw palette `--hr-*` and semantic tokens `--sys-*`
  (background, surface, action, accent, text, border, icon, focus, disabled) in `styles/tokens.css`; the
  prototype's older names are re-pointed onto them. Every section surface is opaque (ivory, white, mint,
  sage, light green, deep green); sky, lavender, indigo and peach bands and the per-tool rainbow tints were
  removed. Header, mega menu and dropdowns are solid white. Category colours remain only as small dots.
- **Navigation order** (v3): Home, About Us, Practical Training, Placements, Student Success Stories, Free
  Student Tools, Contact Us, Search, Talk to a Counsellor. About Us submenu: About, Leadership, Our Journey
  (`/leadership#our-journey`), Training Methodology, Industry Experts, Certifications and Awards, Why HR Remedy
  India (`/about#why-hr-remedy-india`), Industry Connections, Gallery.

## Page motion

- Hero: CSS entrance (eyebrow, word-split H1, lede, CTAs, photos, seal, path list). It uses
  individual `translate`/`scale`/`rotate` properties with `fill: backwards`, so the resting state
  is exactly the prototype. The lede and photos are never transparent (LCP-safe). Parallax starts
  only after the entrance finishes; this fixed a bug where the seal froze at 80% scale.
- Scroll reveals: only elements below the fold when the page loads. Split headings, eyebrows,
  paragraphs, photos (inner image settles from 1.08), card groups (ScrollTrigger.batch, staggered),
  CTAs. All are `once`, and inline styles are cleared afterwards. Excluded: hero, marquees, stats strip, modals,
  menus, `[data-no-reveal]`.
- Counters: SSR shows the final value; GSAP writes the text node directly (no per-frame React state).
- Logo marquee: pauses on hover, focus-within, tap (touch), offscreen; static list under reduced motion.
- Hero backdrop SVG: pauses offscreen / hidden tab; static under reduced motion.
- Page transitions: 320 ms opacity fade of `#main` on client navigation only (not first load);
  header and footer stay still; no transform, so fixed children never shift.
- Micro-interactions (fine pointer only): photo hover zoom 1.035, card press .985, icon lifts.

## Accessibility

- `prefers-reduced-motion` and the footer "Reduce motion" toggle (`html[data-motion=reduce]`,
  stored in `localStorage`, applied in `<head>` before paint) both stop all decorative motion.
  The toggle shows as pressed when the OS setting is on.
- Visible pause buttons were removed as instructed. 2.2.2 is met through hover, focus and tap pause,
  offscreen pausing and the site-wide toggle. This is a design decision flagged by the accessibility review (see below).
- Keyboard focus or printing immediately completes any pending reveal; nothing focusable stays
  transparent (verified: 120 Tab stops, the only opacity-0 focus target is a visually hidden native input).
- Lenis anchors disabled so in-page links move focus natively. Modals and lightbox lock scroll.

Accessibility review (accessibility-lead agent, read-only) findings and outcome:
fixed: focus/print on hidden reveals, site toggle rule parity, anchor focus, OS state on toggle,
duplicate "on" announcement, 24 px target, word-split headings, transform on `#main`, marquee tap pause.
Open for a team decision: a visible pause control next to the logo marquee (reviewer recommends it;
it conflicts with the brief's instruction to remove visible animation buttons).

## Extending

Add `data-scene="<0–10>"` to a homepage section to move a scene boundary. Add `data-no-reveal`
to opt an element out of reveals. Use `<AnimatedHeading>` for new section headings.
Timing changes belong in `config/motionTokens.ts` only.
