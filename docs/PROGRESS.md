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
