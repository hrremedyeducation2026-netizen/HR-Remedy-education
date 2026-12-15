# Performance Report

## 2026-12-15: v4 redesign (Career Continuum), measured A/B on the same machine

Lighthouse 12.8.2, local `next start`, webpack builds of `HEAD` (38d1dc8) and the v4 working tree,
run alternately, two runs each. This machine measured noticeably slower today than on 2026-12-14, so compare
the rows with each other, not with the older tables below.

| Build | Desktop perf | Desktop TBT | Mobile perf | Mobile LCP | Mobile TBT | CLS |
|---|---|---|---|---|---|---|
| Baseline 38d1dc8 | 64 / 62 | 1.08 / 1.17 s | 40 / 42 | 6.7 s | 8.0 / 4.3 s | 0 |
| v4 | 64 / 65 | 1.31 / 1.08 s | 38 / 42 | 6.9 s | 6.3 / 3.6 s | 0 |

No measurable regression; mobile TBT is very noisy here. Desktop LCP stays at 1.3 s, CLS 0, accessibility 100,
best practices 96. Targets not met (unchanged from before): mobile LCP ≤ 2.5 s, Lighthouse 90+. Desktop three.js
now starts after `load` plus an idle callback with a 2.5 s timeout (phones and tablets: first interaction).
An A/B under 4× CPU throttling showed the hero still SVG, its drop-shadow and the gradient headline cost nothing
measurable.


All numbers are measured, not estimated: Lighthouse 12.8.2, headless Chrome, local `next start`
production server on Windows, 2026-12-14. Mobile uses Lighthouse's default simulated throttling (Moto G
class, 4× CPU, slow 4G). Local runs vary by about ±5 points.

## Homepage, current code (Turbopack build, what Vercel ships)

| | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Desktop | 81 | 100 | 96 | 69* | 0.4 s | 1.3 s | 330 ms | 0 |
| Mobile run 1 | 49 | 100 | 96 | 69* | 2.0 s | 6.8 s | 1,370 ms | 0 |
| Mobile run 2 | 51 | 100 | 96 | 69* | 2.0 s | 6.8 s | 1,110 ms | 0 |

\* SEO 69 only because the preview intentionally sends `noindex` (`X-Robots-Tag: noindex, nofollow`). This
is required until launch is authorised.

## Did the animation work cost performance? (same bundler, before vs after)

Both trees were built with webpack in isolated worktrees and measured back-to-back, three mobile runs each.

| Build | Mobile perf | Mobile LCP | Mobile TBT | Desktop perf |
|---|---|---|---|---|
| Baseline `3ac5e52` (before this work) | 47 / 49 / 49 | 6.9 s | 1.40–1.55 s | 62 |
| After (`eb8bae0`) | 52 / 48 / 48 | 6.8 s | 0.97–1.51 s | 60 |

The animation layer and 3D background show no measurable regression. Two changes made during this
work helped mobile: the hero lede is never transparent, and three.js on phones and tablets waits for
the first interaction. Before those two changes, mobile LCP was 10.3 s.

## Against the targets

| Target | Status |
|---|---|
| CLS ≤ 0.1 | **Met** (0 on desktop and mobile) |
| LCP ≤ 2.5 s | Desktop **met** (1.3 s); mobile **not met** (6.8 s, lab) |
| INP ≤ 200 ms | Not measurable in lab. TBT proxy: desktop 330 ms, mobile 1.1–1.4 s |
| Lighthouse performance 90+ | **Not met** (desktop 81, mobile ~50) |
| Accessibility 95+ | **Met** (100) |
| Best practices 95+ | **Met** (96) |

## Root cause of the mobile gap (already present before this work)

The LCP element is the hero paragraph. It is server-rendered text with no load delay; 96% of its LCP time is
"render delay" that Lighthouse's simulation charges to main-thread JavaScript before the paint.
The main costs are the React/Next runtime chunk (~1.8 s bootup), the homepage's large client
component tree (`ProgrammeExplorerProto`, galleries, tools) hydrating at once (~1.4 s), and
document parse and style. GSAP and Lenis share one ~180 KB chunk (raw size).

Recommended next steps (not done: they change component structure, not motion):
1. Turn homepage sections that only need interactivity on click into server components with small
   client islands, or hydrate them lazily below the fold.
2. Load the GSAP/Lenis chunk after first paint (dynamic import in `MotionProvider`).
3. Remeasure on the Vercel URL with PageSpeed Insights (real CDN, HTTP/2, compression) and, after
   launch, field data from CrUX / Vercel Speed Insights.

## Runtime behaviour verified

- 0 console errors on homepage and main routes (desktop and 390 px). One React Three Fiber
  `THREE.Clock` deprecation warning comes from the library.
- The 3D layer renders on demand only and stops when settled or the tab is hidden; the watchdog
  degrades to the static SVG on slow GPUs.
