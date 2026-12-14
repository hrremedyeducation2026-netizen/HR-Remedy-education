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
three/                   BackgroundLayer → BackgroundScene → BridgeJourney, scrollMapper,
                         sceneData (11 scenes), StaticFallback (SVG bridge)
interactions/tilt.ts     delegated 3D card tilt
styles/motion.css        tokens, hero entrance keyframes, micro-interactions, .bg3d stacking
styles/enhance.css       palette, section tones, cards, buttons, nav/mega, videos, modal
```

## Signature background: "A perfect bridge" (education → employment)

Original scene in `three/BridgeJourney.tsx` (replaced the earlier knowledge network). Twin gold arches,
emerald hangers, a translucent deck with teal edges, campus blocks on the left and corporate towers on
the right, eleven milestone rings along the deck and a runner light. One fixed canvas (`.bg3d`,
`pointer-events: none`, `aria-hidden`, **z-index 0, behind the sections**). Section backgrounds are
translucent (`styles/enhance.css`, "Section tones"), so each band's alpha decides how much of the
journey shows: most in the hero and open areas, least behind dense reading.

The scene coordinate `s` (0–10) comes from real section positions (`scrollMapper.ts`, `data-scene`
markers win), so scrolling up reverses the camera exactly. No pinning, no added page height.

| s | Section | What happens |
|---|---|---|
| 0 | Hero | Arches draw in over 2.4 s; camera framed to the right of the copy (film offset) |
| 1 | Statistics | Camera starts crossing; first milestone turns gold |
| 2 | Industry logos | Deck in full view |
| 3 | Training explorer | Six category-coloured branch paths grow out behind the deck |
| 4 | Career path | Runner travels the deck; passed rings stay gold |
| 5 | Readiness | Corporate towers begin to rise |
| 6 | Placements | Towers complete (emerald / turquoise / gold) |
| 7 | Methodology | Closest pass under the arches |
| 8 | Success stories | Warmer, quieter layer around the videos |
| 9 | Heritage timeline | Approach to the far bank |
| 10 | Counselling / footer | End orb and ring; scene settles |

Pointer: desktop camera offset (±1.3 units). Inner pages get the whole bridge mapped over their
sections at 45% strength (they have fewer tinted bands). Quality tiers: desktop 650 dust points,
tube 220 segments, light trails, DPR ≤ 1.5; tablet 380 / 160 / 1.25; phone 220 / 120, narrow framing.
A frame-time watchdog lowers DPR, then falls back to the static SVG bridge (`StaticFallback.tsx`).
No WebGL, context loss, Save-Data, low memory/cores, 2G, or reduced motion → static SVG bridge.
Rendering is on demand and stops when the tab is hidden or the scene is settled; all geometries and
materials are disposed on unmount.

Loading: desktop fetches the 3D chunk after `load` + idle. Phones and tablets wait for the first
scroll, touch or key press. Portal, admin, checkout and auth routes get no background.

## Interaction layer (phase 2)

- **Card tilt** (`interactions/tilt.ts`): one delegated pointer listener, started once by
  `MotionProvider`. Fine pointers only, never inside forms or dialogs, off for reduced motion. Writes
  `--rx/--ry/--mx/--my` in rAF; CSS applies `perspective(1000px)`, ≤7° Y / ≤6° X, lift 8px, scale 1.02,
  and a pointer-following highlight. Media/stat cards use a softer factor. Keyboard focus gets a lift.
- **Buttons**: lift + scale on hover, press scale .975, moving arrow, coloured glow, highlight sweep
  (primary) or colour fill (secondary); gold focus ring.
- **Navigation**: "Practical Training" and "About Us" are links with a separate chevron button
  (`aria-expanded`, `aria-controls`). Hover opens after 80 ms, closes after 220 ms; a hover bridge
  covers the gap. Mega menu categories are real links to `/training/<slug>`; hovering or focusing one
  previews all its programmes (no cap). Escape, outside click and navigation close it. Mobile: label
  navigates, chevron expands.
- **Section entrances**: card groups swing in on their left edge (rotateY −24° → 0); hero copy tips
  back into depth as you scroll away (rotateX 16°, z −140) and returns on scroll up; the heritage
  timeline draws left-to-right with clip-path, then each milestone steps in.
- **Student videos** (`components/proto/VideoCard.tsx`): root cause of the tiny thumbnails was the
  thumbnail button carrying `vc-play`, the 64 px play-circle class, so the image was squeezed into it.
  Now 16:9 cards, 3/2/1 per row, portrait thumbnails contained over a blurred backdrop, and a modal
  (min(92vw, 1050px), focus trap, Escape, scroll lock, focus restored). The YouTube iframe is created
  only after a click and removed on close, which stops playback.
- **Colour**: palette and category identities in `styles/tokens.css` (`--fam-*`, which is unlayered
  and therefore the only place they can be set) and `styles/enhance.css` (section tones, cards, nav).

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
