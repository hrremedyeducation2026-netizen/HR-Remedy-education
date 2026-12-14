# Frontend Cleanup

Date: 2026-12-14. Recovery checkpoint: commit `3ac5e52` (full Antigravity state before this work).
Any file below can be restored with `git checkout 3ac5e52 -- <path>`.

## Prototype folder

- `C:\Users\nagar\hr-remedy-education\HR-Remedy-Final-Prototype` (the only folder approved for
  removal) **does not exist**, so nothing was deleted.
- The prototype source actually lives at `C:\Users\nagar\OneDrive\Desktop\Ascreeshots\HR-Remedy-Final-Prototype`,
  inside a separate git repository rooted at `C:\Users\nagar`. It is outside the approved path, so it was
  **not touched**. Deleting it would need a separate explicit instruction.
- Migration check: all 7 prototype CSS files are identical to production (production has one extra
  counter-font rule). All `public/assets` are present. Not migrated: prototype `public/content/{pages,posts,courses}`
  JSON and `robots.txt`. Nothing in production references them (production uses `@hrri/content`).
  No production file references the prototype folder. `.vercelignore` already excludes the prototype folder name.
- The approved Vercel prototype deployment was not modified.

## Removed from the public interface

| Item | Where |
|---|---|
| Student login | top strip, mobile menu footer, site footer (`SiteChrome.tsx`) |
| Upcoming batches shortcut | top strip, mobile menu, footer, header search entry, course page button (now "Ask about the next batch" → /counselling), `lib/site.ts` nav arrays |
| Updates bell + demo notifications drawer | top strip (`SiteChrome.tsx`) |
| "Management preview · Demo controls" flag + modal | `SiteChrome.tsx`, CSS in components/pages.css |
| Hero and logo-marquee pause buttons | `HeroBackdrop.tsx`, `LogoShowcase.tsx`, CSS in system/legacy.css |

Kept: phone +91 9921004643 and training@hrremedyindia.com in the green top strip. Auth code, `/login`,
portals, protected routes, `/upcoming-batches` page and batch data. These are still reachable by URL;
the sitemap still lists `/upcoming-batches`.

## Deleted orphan components (verified unimported before deletion)

`components/layout/HeaderNav.tsx`, `components/layout/MobileActionBar.tsx`,
`components/motion/{HeroCanvas,HeroMotion,Reveal}.tsx`, `components/programme/SaveCompare.tsx`,
`components/home/{DomainExpertiseTools,LogoMarquee,MethodologyInteractive,QuestionsAndTools,StudentStoriesGallery,TrainingExplorer}.tsx`.

## Dependencies

Added: `@react-three/fiber`, `lenis`, `motion`. Nothing removed: backend packages (API, worker,
MongoDB, EmailJS) are kept for the backend phase.

## Other fixes made during cleanup

- Pre-existing hydration mismatch in `useReducedMotion` (server/client initial state differed) → `useSyncExternalStore`.
- ESLint: 0 problems. TypeScript: clean. `npm run build:web`: passes (125 static pages).

## Candidates not removed (need a decision)

- `components/home/ProgrammeExplorerProto.tsx` is still used and was kept.
- `PRIMARY_NAV` / `FOOTER_LINKS` in `lib/site.ts` are currently unimported (kept as content source).
- The footer line "Frontend demonstration build. Forms, payments and accounts are simulated." is kept
  intentionally while the site runs in demo mode.
