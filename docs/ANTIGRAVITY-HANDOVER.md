# Antigravity Handover & Audit Report

**Project:** HR Remedy India Education (`C:\Users\nagar\hr-remedy-education`)  
**Date:** 2026-12-14  
**Mode:** Frontend-First Demonstration & Vercel Deployment (Backend Deferred)

---

## 1. Existing Implementation Status

The previous Claude Code session established a substantial Next.js 16.5.1 + React 19 + TypeScript 6.0.3 + Tailwind CSS v4 monorepo (`@hrri/shared`, `@hrri/content`, `@hrri/core`, `@hrri/web`, `@hrri/api`, `@hrri/worker`).

### Working Features (Observed)
- `@hrri/web` TypeScript check (`tsc --noEmit`) and production build (`next build`) already compile cleanly with 117 routes.
- `@hrri/content` and `@hrri/shared` provide verified seed data:
  - 6 published training families (`hr`, `digital-marketing`, `clinical-research`, `pharmaceutical`, `data-science`, `entrepreneurship`).
  - 42 published training programmes (+ 6 Pune location landing pages = 48 static routes under `/training/[category]/[slug]`), plus draft/proposed records kept unpublished (`status: 'draft'`).
  - 6 original published blog articles (`/blog/[slug]`).
  - 134 downloaded organisation logos (`historical_client` and `learner_employer`) in `apps/web/public/media/logos/`.
  - 159 total media assets in `apps/web/public/media/` including official logo, 6 classroom/batch photographs (640w + 1200w `.webp`), 8 student portraits, 3 testimonial screenshots, and 1 leadership photo (`sachin-patle.webp`).
  - 7 interactive browser-only student tools under `/free-student-tools/[tool]` (`career-path-finder`, `industry-readiness`, `resume-checker`, `mock-interview`, `skill-gap`, `career-roadmap`, `workplace-challenge`), plus `/compare` and `/saved` using `localStorage`.
  - Draft legal/policy pages (`/privacy-policy`, `/terms`, `/refund-policy`, `/cancellation-policy`, `/grievance`) with review notices.
  - Three.js `HeroCanvas` and GSAP `Reveal` progressive motion primitives.

### Broken / Backend-Dependent Features (Must Fix for Standalone Frontend)
1. **4-second API timeout in `apps/web/src/lib/data.ts`**: Every server data call attempts `fetch('http://localhost:4000/api/public...')` with a 4000ms timeout before falling back to `@hrri/content`.
2. **Global Search Dialog (`SearchDialog.tsx`)**: Fetches `/api/public/search?q=...` (rewritten to `localhost:4000`), returning 0 results / errors when Express is offline.
3. **Counselling / Enquiry Form (`EnquiryForm.tsx`)**: POSTs to `/api/enquiries`, showing an offline error when Express is offline instead of demonstration validation confirmation.
4. **Certificate Verification (`/verify-certificate`)**: Fetches `/api/public/certificates/verify/...` and shows "temporarily unavailable".
5. **Upcoming Batches (`/upcoming-batches`) & Checkout (`/checkout`)**: `getBatches()` returns `[]`; checkout requires backend API `/payments/quote` and `/auth/me`.
6. **Student Auth & Portals (`/login`, `/register`, `/dashboard/*`, `/counsellor/*`, `/trainer/*`, `/admin/*`)**: `AuthForms.tsx` and `PortalShell.tsx` call `/auth/me` and `/auth/login` against Express, causing failed requests and login redirects.
7. **Missing Favicon (`/favicon.ico` 404)**: Browser console logs a 404 resource error on every page load.
8. **`next.config.ts` build-time redirect fetch**: Attempts `fetch('http://localhost:4000/api/public/redirects')` during build/startup.

### Missing / Incomplete Frontend Features vs Specification
- **Top Contact Bar**: Missing email (`training@hrremedyindia.com`), Upcoming batches, and Updates links.
- **Navigation & Terminology**: Mega menu and homepage display raw programme counts (`15 programmes`, `View all 42 programmes`); `Placements` and `Contact Us` are missing from primary top navigation.
- **Hero Section**: Uses dark-green background instead of the approved prototype's light/paper composition with overlapping photos, gold `"Since 2007"` seal, highlight tiles, and tight laptop fit (while preserving deep green top bar and brand palette).
- **Homepage Sections Missing**:
  - Interactive **Practical Training Explorer** (category tabs, search, filters, clear filters, empty state).
  - **Career Path Finder & Industry Readiness** interactive homepage preview.
  - **Questions Every Student Has** interactive accordion with tool links.
  - **Placement Assistance** section + `/placements` page.
  - **Industry Expert Trainers** & **Tools & Technologies** interactive section.
  - **Leadership** section + `/leadership` page (using verified `sachin-patle.webp`).
  - **Certifications & Awards** section + `/certifications-and-awards` page.
  - **Student Success Stories** gallery (`SUCCESS_STORIES` photos + `hr-review-1..3.webp` lightbox).
  - **Original-colour organisation logos** split into two distinct sections (Associated Organisations vs Learner Employers).
- **Student Login & Dashboard Demo**: Missing password visibility toggle and `"Explore Student Dashboard Demo"` one-click preview mode.

### Build Errors
- `npm run typecheck -w @hrri/web`: **Passing (0 errors)**.
- `npm run build -w @hrri/web`: **Passing (117 static/SSG/dynamic routes)**.

### Vercel Deployment Requirements
- Monorepo setup with `apps/web` as the Next.js app and workspace packages `@hrri/content` and `@hrri/shared` transpiled via `next.config.ts` (`transpilePackages`).
- Root `vercel.json` (or Vercel project root configuration) so `npm install` at monorepo root resolves workspace packages and builds `@hrri/web` cleanly.
- Environment variables: `NEXT_PUBLIC_DEMO_MODE=true`, `ALLOW_INDEXING=false` (noindex preview), no database or secret credentials uploaded.
- Authenticated Vercel CLI verified (`n-abhishek-s`).

---

## 2. Today's Execution Priorities

1. **Centralize Frontend Demo Mode (`NEXT_PUBLIC_DEMO_MODE=true`)** — eliminate all `localhost:4000` calls, fix `favicon.ico` / `icon.png` 404, make Search, EnquiryForm, Upcoming Batches, Verify Certificate, and Checkout demo-ready.
2. **Deploy Milestone 1/2 to Vercel** — verify workspace build and live public Vercel URL early.
3. **Complete Homepage & Missing Public Pages** — upgrade hero, top bar, nav, interactive Training Explorer, two-row colour logo marquees, Career Path Finder / Industry Readiness preview, Questions Every Student Has, Placements, Interactive Methodology, Trainers & Tools, Success Stories with photos & lightbox, Leadership, Certifications & Awards, spacing polish.
4. **Enable Student, Checkout & Staff Dashboard Previews** — password toggle, one-click Student Dashboard Demo + Counsellor/Trainer/Admin clearly labelled fictional preview sessions.
5. **Final QA & Final Vercel Deployment** — Playwright responsive/route/console/overflow checks across desktop & mobile on both localhost and deployed Vercel URL, plus final documentation.
