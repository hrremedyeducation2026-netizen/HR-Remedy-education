# Animation Reference Audit (Reference B)

Reference B: https://turquoise-vivienne-35.tiiny.site/ (animation and interaction reference only).
Reference A (https://hr-remedy-final-prototype.vercel.app/) remains the source of structure, content and branding.

Inspected on 2026-12-14 in a real Chromium browser (Playwright) at 1440 × 900, with screenshots
captured every 10% of scroll (0–100%). This document records only what was observed. No source code,
copy, imagery or branding from Reference B was copied into the project; the HR Remedy scene is an
original build (see `ANIMATION-IMPLEMENTATION.md`).

## Environment observed

- WebGL available and used. There is one fixed full-screen canvas behind the page.
- Three.js (r128) loaded from a CDN. No GSAP, Lenis or other animation library was present.
- Page height about 5,460 px. The whole page uses a dark navy background, which is the main reason
  its 3D scene reads strongly behind the content.
- The bar at the bottom of the page is the free host's (tiiny.host) advert, not part of the design.

## What happens while scrolling

| Scroll | Observed |
|---|---|
| 0% | A dark hero. Two amber arches of a suspension bridge draw in over about 3 s, with a translucent deck, hangers and a grid floor. Particles drift. The headline is large, with one gold gradient word. |
| 10–20% | The hero copy tips backwards (rotateX) and fades as it scrolls away. The camera starts moving along the bridge. |
| 30–40% | Cards appear over the bridge. They enter by swinging in on their left edge (rotateY from about −75°), and text blocks rise with a small rotateX. |
| 50–60% | The camera is mid-span. Towers have grown on both banks (a "campus" side and a "corporate" side). |
| 70–90% | Count-up numbers (about 1.4 s, ease-out). Cards tilt toward the pointer with a radial highlight. |
| 100% | The camera reaches the far bank. A gold call-to-action panel closes the page. |

Scrolling back up reverses the camera, because the camera position is a function of scroll progress.

## Techniques identified

1. **Scroll progress smoothing.** The progress value eases toward the target every frame (about 6% per frame), so the camera glides rather than jumping.
2. **Camera path.** x moves across the span, y drops slightly, and z moves closer with progress. The camera looks a little ahead of itself and adds a pointer offset.
3. **Hero recession.** The hero is rotated back in perspective and pushed away in z as the page scrolls past it. The headline also turns slightly to follow the pointer.
4. **Card tilt.** The pointer position sets CSS variables, which drive rotateX/rotateY (about ±9°) and a radial highlight.
5. **Entrance variety.** Cards hinge in from the left, text rises, and numbers count up. Not every element fades up.
6. **Buttons.** They lift by 2 px and gain an amber glow on hover.

## What we adopted, adapted or rejected

| Idea | Decision |
|---|---|
| A bridge as the story's metaphor | **Adapted.** The HR Remedy tagline is "A perfect bridge". Our bridge is built from scratch: twin gold arches, an emerald deck, campus blocks to corporate towers, category-coloured branch paths and milestone rings, using brand colours. |
| Camera tied to scroll position (reversible) | **Adopted**, but driven by real section positions, not raw page percentage, so each section has its own scene. |
| Dark page throughout | **Rejected.** Reference A's light branding is kept. Instead the sections alternate tinted and deep-green bands, and their backgrounds are translucent so the scene shows through by different amounts. |
| Hero recession on scroll | **Adopted** in a gentler form (rotateX 16°, z −140, opacity .35), reversible, desktop only. |
| Card hinge entrance | **Adopted** in a gentler form (−24°). Small or list items simply rise. |
| Pointer tilt with highlight | **Adopted** (≤7°/6°, fine pointers only, never in forms, reduced-motion safe). |
| CDN three.js, per-frame work on every frame | **Rejected.** three.js is bundled and dynamically imported. Rendering happens on demand, pauses when hidden, and has quality tiers and a static SVG fallback. |
