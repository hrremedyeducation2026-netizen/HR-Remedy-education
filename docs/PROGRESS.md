# Project Progress Log

## 2026-12-14 — Previous Session (Claude Code)
- Established monorepo (`@hrri/shared`, `@hrri/content`, `@hrri/core`, `@hrri/web`, `@hrri/api`, `@hrri/worker`).
- Imported 159 media assets into `apps/web/public/media/`.
- Created `docs/MASTER-SPECIFICATION.md`, `docs/ASSET-INVENTORY.csv`, and core Next.js routes, tools, and portal scaffolds.

---

## 2026-12-14 — Antigravity Frontend-First Continuation & Vercel Deployment
- **Handover & Audit:** Created `docs/ANTIGRAVITY-HANDOVER.md`.
- **Centralised Demo Mode (`NEXT_PUBLIC_DEMO_MODE=true`):**
  - Added `apps/web/src/config/app.ts`, `apps/web/src/services/enquiry.ts`, `apps/web/src/lib/demo/session.ts`, and `apps/web/src/lib/demo/portal-data.ts`.
  - Updated `apps/web/src/lib/data.ts`, `apps/web/src/lib/client.ts`, and `apps/web/next.config.ts` to skip `localhost:4000` calls and timeouts in Demo Mode.
  - Added `apps/web/src/app/icon.svg` and removed missing `/favicon.ico` reference.
  - Added frontend-only scripts (`build:web`, `start:web`, `typecheck:web`, `lint:web`) to root `package.json`.
- **Public Frontend & Homepage Completion:**
  - Upgraded `Header.tsx`, `HeaderNav.tsx`, `SearchDialog.tsx`, and `LogoMarquee.tsx` (original logo colours, dual marquees, client-side search).
  - Completed homepage sections in `apps/web/src/app/page.tsx` with `TrainingExplorer.tsx`, `MethodologyInteractive.tsx`, `DomainExpertiseTools.tsx`, `QuestionsAndTools.tsx`, `StudentStoriesGallery.tsx`, `HeroCanvas.tsx`, and `HeroMotion.tsx`.
  - Added `/placements`, `/leadership`, and `/certifications-and-awards` pages; upgraded `/upcoming-batches`, `/verify-certificate`, `/search`, `/checkout`, and `/checkout/success`.
- **Portal Previews:** Added password visibility toggle and `"Explore Student Dashboard Demo"` + staff preview switcher to `AuthForms.tsx` and `PortalShell.tsx`.
- **Vercel Deployment & QA:**
  - Created `.vercelignore` and `vercel.json`; linked and deployed `hr-remedy-education` (`https://hr-remedy-education.vercel.app`) with `NEXT_PUBLIC_DEMO_MODE=true` and `ALLOW_INDEXING=false`.
  - Verified `typecheck:web`, `lint:web`, `build:web`, `X-Robots-Tag: noindex, nofollow`, `/robots.txt`, and Playwright live crawl across 47 routes and 8 viewports.
- **Handover Docs Added:** `docs/FRONTEND-STATUS.md`, `docs/VERCEL-DEPLOYMENT.md`, `docs/BACKEND-PENDING.md`.

---

## 2026-12-14 — Claude Code: cleanup, motion architecture, 3D background, deploy

Checkpoints (git): `3ac5e52` baseline (Antigravity state) → `480bedd` motion + 3D + header cleanup →
`eb8bae0` accessibility + mobile load fixes → `d4e59f9` focus reveal fix → docs commit.

- Removed public Student Login, Upcoming Batches, Updates/notifications, demo-control flag and
  animation pause buttons; kept auth, portals, batch data, routes. See `docs/FRONTEND-CLEANUP.md`.
- Prototype folder: not present at the approved path, so nothing was deleted. The real copy at the OneDrive path was left untouched.
- Added `apps/web/src/animations/` (GSAP/ScrollTrigger reveals, Lenis, Framer Motion page fade,
  React Three Fiber 11-scene knowledge network with static fallback). See `docs/ANIMATION-IMPLEMENTATION.md`.
- Accessibility review done; all fixable findings applied. Open decision: visible marquee pause control.
- Measured performance (no regression vs baseline; mobile LCP gap is pre-existing): `docs/PERFORMANCE-REPORT.md`.
- Visual parity: `docs/VISUAL-PARITY-REPORT.md`.

### Continue from here
1. Mobile performance: hydrate homepage sections lazily / as server components; dynamic-import GSAP.
2. Decide on a visible pause control for the logo marquee (accessibility reviewer recommends it).
3. The prototype copy under OneDrive can be archived/removed only with an explicit instruction.
4. Keep `ALLOW_INDEXING=false` until launch is authorised.

## 2026-12-14 — Claude Code: phase 2 (interactive animation, colour, navigation, videos)

- Reference B inspected in a real browser. Findings are in `docs/ANIMATION-REFERENCE-AUDIT.md`; nothing was copied.
- New original 3D background, "A perfect bridge" (`three/BridgeJourney.tsx`):
  - It is drawn behind translucent section tones and is reversible on scroll.
  - A static SVG bridge is used when there is no WebGL or reduced motion is on.
- Palette and category identities:
  - Six category colours (HR emerald, DM violet, CR blue, Pharma teal, DS indigo, Entrepreneurship amber), set in `tokens.css`.
  - Homepage sections alternate tinted and deep-green bands.
- Navigation:
  - The Practical Training and About Us labels are links; a separate chevron button opens each menu.
  - Mega-menu categories link to `/training/<slug>` and preview all of their programmes.
  - Hover intent, a hover bridge, Escape and outside click are handled. The mobile label navigates and the chevron expands.
- Card tilt, premium buttons, varied entrances: card hinge, hero recession, timeline draw.
- Student videos:
  - Root cause fixed (a class swap shrank the thumbnails).
  - Layout is 3/2/1 per row with a 16:9 modal; the iframe loads on click only.
- Category pages now include "Tools you will practise on" (from programme data) and "Explore other practical training".
  Doubled brand suffix removed from titles.
