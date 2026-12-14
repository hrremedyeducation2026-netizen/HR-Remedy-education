# Prototype-to-Production Migration Map

**Reference Source:** `C:\Users\nagar\OneDrive\Desktop\Ascreeshots\HR-Remedy-Final-Prototype` (`https://hr-remedy-final-prototype.vercel.app/`)  
**Production Target:** `C:\Users\nagar\hr-remedy-education\apps\web`  
**Content Source of Truth:** `@hrri/content` & `@hrri/shared` (6 published training families, 42 published programmes, 134 organisation logos, 6 published articles)

---

## 1. Stylesheets & Fonts

| Prototype File | Production Target | Notes |
| :--- | :--- | :--- |
| `src/styles/tokens.css` | `apps/web/src/styles/tokens.css` | Exact CSS variables, `@font-face` (`Newsreader`, `DM Sans`) |
| `src/styles/base.css` | `apps/web/src/styles/base.css` | Wrapped in `@layer prototype` after Tailwind `@layer base` |
| `src/styles/components.css` | `apps/web/src/styles/components.css` | Header, mega menu, drawers, modals, cards, forms, accordions, footer |
| `src/styles/pages.css` | `apps/web/src/styles/pages.css` | Hero, career discovery, gallery, lightbox, catalogue, detail, timeline |
| `src/styles/legacy.css` | `apps/web/src/styles/legacy.css` | Marquee, stats, horizontal timeline, awards, directory |
| `src/styles/revision.css` | `apps/web/src/styles/revision.css` | Bridge2, CareerPath, readiness, questions, expert explorer |
| `src/styles/system.css` | `apps/web/src/styles/system.css` | Dec 2026 management palette, hero-proof, lstats, HeroBackdrop |
| `public/assets/*` | `apps/web/public/assets/*` | Variable `.woff2` fonts, photos, logos, awards, certs, reviews |

---

## 2. Components & Pages

| Prototype Module | Production Module | Adaptation |
| :--- | :--- | :--- |
| `src/layouts/SiteLayout.tsx` | `apps/web/src/components/layout/SiteShell.tsx` + `Header.tsx` + `Footer.tsx` | Next.js `<Link>`, `usePathname()`, `useRouter()`, SSR catalogue feed |
| `src/components/hero/HeroBackdrop.tsx` | `apps/web/src/components/hero/HeroBackdrop.tsx` | Client component (`'use client'`), exact SVG curve + pause toggle |
| `src/components/legacy/LogoShowcase.tsx` | `apps/web/src/components/legacy/LogoShowcase.tsx` | Uses 134 orgs (`65` client / `106` alumni counts) + dual marquee |
| `src/components/legacy/Legacy.tsx` | `apps/web/src/components/legacy/Legacy.tsx` | `CountUp` (GSAP/rAF), `LegacyStatistics`, `HeritageTimeline`, `RecognitionGallery`, `StudentSuccess` |
| `src/components/revision/Bridge.tsx` | `apps/web/src/components/revision/Bridge.tsx` | Exact interactive 4-checkpoint SVG bridge |
| `src/components/revision/CareerPath.tsx` | `apps/web/src/components/revision/CareerPath.tsx` | Exact 7-question weighted explorer |
| `src/components/revision/StudentQuestions.tsx` | `apps/web/src/components/revision/StudentQuestions.tsx` | 16 interactive cards linking to tools/routes |
| `src/components/revision/People.tsx` + `ToolLogos.tsx` | `apps/web/src/components/revision/People.tsx` + `ToolLogos.tsx` | `ExpertModel`, `Leadership`, `TrainingDirector`, `ToolLogos` (`simple-icons`) |
| `src/components/courses/CourseCard.tsx` | `apps/web/src/components/courses/CourseCard.tsx` | Exact `.course-card` with save/compare state |
| `src/components/forms/EnquiryForm.tsx` | `apps/web/src/components/forms/EnquiryForm.tsx` | Demo-mode validation, demo fill, simulated email preview modal |
| `src/pages/Home.tsx` | `apps/web/src/app/page.tsx` + `HomeClient.tsx` | Server-fed `@hrri/content` (`42` programmes, `6` families) in exact prototype sections |
| `src/pages/Courses.tsx`, `CourseDetail.tsx` | `apps/web/src/app/training/**`, `/compare`, `/saved`, `/search`, `/upcoming-batches`, `/online-training`, `/classroom-training` | Canonical `/training/[category]/[slug]` URLs + SEO JSON-LD |
| `src/pages/Revision.tsx`, `Company.tsx`, `Industry.tsx`, `Tools.tsx`, `Resources.tsx` | `/placements`, `/student-success-stories`, `/about`, `/leadership`, `/certifications-and-awards`, `/industry-connections`, `/free-student-tools/*`, `/blog/*`, `/contact`, `/counselling`, `/faq` | Prototype UI + `@hrri/content` verified data |
| `src/pages/Journey.tsx`, `Dashboard.tsx` | `/login`, `/register`, `/checkout`, `/dashboard/*`, `/counsellor/*`, `/trainer/*`, `/admin/*` | Demo mode previews preserved |
