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
three/                   BackgroundLayer → BackgroundScene → KnowledgeNetwork, scrollMapper,
                         sceneData (11 scenes), StaticFallback + staticNetwork (SVG)
styles/motion.css        tokens, hero entrance keyframes, micro-interactions, .bg3d stacking
```

## Signature background: "Journey from Learning to Career"

One fixed canvas (`.bg3d`, `pointer-events: none`, `aria-hidden`, z-index 1; page content z-index 2).
No pinning and no added page height. The scene index is derived from the real position of homepage
sections (`scrollMapper.ts`, `data-scene` markers win), so scrolling up reverses it exactly.

| # | Section | Network form |
|---|---|---|
| 0 | Hero | Loose cloud on the right, away from the copy |
| 1 | Statistics | Sphere |
| 2 | Industry logos | Horizontal band |
| 3 | Training explorer | Six clusters (training areas) |
| 4 | Career path | Path ribbon drawn along a curve |
| 5 | Readiness | Five rows |
| 6 | Placements | Three columns joined by bridges |
| 7 | Methodology | Four planes |
| 8 | Trainers / success stories | Sparse, warm gold |
| 9 | Heritage timeline | Three flowing curves |
| 10 | Counselling / footer | Collapses and fades out |

Colours: brand green, emerald, mint, gold and neutrals only. Strength is full around the hero
and quieter behind content sections. Phones run at 50% and tablets at 80% layer opacity.

Quality tiers: desktop 150 nodes, DPR ≤ 1.5, idle drift and pointer parallax; tablet 100 / 1.25;
mobile 64 / 1. A frame-time watchdog lowers DPR, then falls back to the static SVG. WebGL context
loss, no WebGL, Save-Data, ≤2 GB RAM, ≤2 cores or 2G connections → static SVG network.
Reduced motion → static SVG. Rendering stops when the tab is hidden or the scene is settled.

Loading: desktop fetches the 3D chunk after `load` + idle. Phones and tablets wait for the first
scroll, touch or key press, so three.js never competes with first load. Portal, admin, checkout
and auth routes get no background.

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
