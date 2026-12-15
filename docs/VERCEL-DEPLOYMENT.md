# Vercel Deployment Documentation

**Project Name:** `hr-remedy-education`  
**Vercel Team / Account:** `n-abhishek-s-projects` (`n-abhishek-s`)  
**Production Preview URL:** `https://hr-remedy-education.vercel.app`  
**Latest Deployment:** `hr-remedy-education-e0vrv5sj8-n-abhishek-s-projects.vercel.app` (2026-12-15, v4: colour system v4, Career Continuum 3D scene in stage regions; previous `hr-remedy-education-nbyrefzei-n-abhishek-s-projects.vercel.app`). Verified live: 200, `X-Robots-Tag: noindex, nofollow`, robots `Disallow: /`, no console errors at 1440 and 390, WebGL live.  
**Unrelated Projects Preserved:** `https://hr-remedy-final-prototype.vercel.app/` was NOT modified or overwritten.

---

## 1. Monorepo & Build Configuration

- **Root Config:** `vercel.json` at repository root (`C:\Users\nagar\hr-remedy-education\vercel.json`):
  - `framework`: `nextjs`
  - `installCommand`: `npm install --no-audit --no-fund`
  - `buildCommand`: `npm run build -w @hrri/web`
  - `outputDirectory`: `apps/web/.next`
- **Next.js Transpilation:** `apps/web/next.config.ts` transpiles workspace packages `@hrri/shared` and `@hrri/content` (`transpilePackages: ['@hrri/shared', '@hrri/content']`).
- **Exclusion Security (`.vercelignore`):** Excludes `.env`, `.env.*`, `.data/`, `dev-mail/`, `storage/`, `backups/`, `node_modules/`, `.next/`, `infrastructure/`, `tests/`, `docs/`, and logs so no local secrets, demo passwords, or DB files are uploaded.

---

## 2. Environment Variables Configured on Vercel (`Production`)

| Variable | Value | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_DEMO_MODE` | `true` | Runs frontend purely on `@hrri/content`, `@hrri/shared`, and clearly labelled demo previews with zero Express/MongoDB calls. |
| `ALLOW_INDEXING` | `false` | Sends `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, follow">`, and `Disallow: /` in `robots.txt` for the temporary preview. |

### Production Indexing Switch (For Future Live Launch)
Once the full backend is connected and management approves public indexing:
1. Set `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_USE_LIVE_API=true`.
2. Set `API_URL` and `NEXT_PUBLIC_SITE_URL` to the production API and canonical domain.
3. Set `ALLOW_INDEXING=true` to enable `index, follow` and `/sitemap.xml` discovery in `robots.txt`.

---

## 3. Local Commands (Frontend-Only / Low Memory)

- **Start local dev server:** `npm run dev:web` (`http://localhost:3000`)
- **Production build:** `npm run build:web`
- **Start production server locally:** `npm run start:web`
- **Typecheck:** `npm run typecheck:web`
- **Lint:** `npm run lint:web`
- **Redeploy to Vercel:** `vercel deploy --prod --yes`
