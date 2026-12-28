# HR Remedy India Education: Claude instructions

npm-workspaces monorepo: `apps/web` (Next.js 16 App Router, React 19, Tailwind v4), `apps/api` (Express), `apps/worker`, `packages/{content,core,shared}`. Package manager: **npm** (`package-lock.json`). Never use pnpm/yarn/bun.

Next.js rules for the web app live in `apps/web/AGENTS.md` (managed by `next dev`, do not edit by hand):
@apps/web/AGENTS.md

## Protected homepage

The homepage is a protected page. Without explicit permission from Abhishek Nagargoje, never modify:

- Homepage content or wording
- Statistics and numerical values
- Headlines and descriptions
- Hero section
- Images and videos
- Colours and typography
- Layout and spacing
- Animations and transitions
- Buttons and calls to action
- Homepage SEO metadata
- Section ordering
- Business claims
- Mobile or desktop appearance

This restriction also applies to shared components, CMS updates and global changes affecting the homepage.

If any improvement is recommended, explain it first and obtain explicit approval before implementation. SEO optimization is not permission to rewrite business content or homepage statistics.

## Frontend ground rules

- Keep the existing styling system: `src/app/globals.css` (Tailwind `@theme` tokens) plus `src/styles/*.css` layers (`tokens`, `system`, `legacy`, `enhance`, `refine`, …). Do not replace it with shadcn themes or add new CSS variable sets without asking.
- Existing animation architecture lives in `src/animations/` (tokens in `config/motionTokens.ts`, reveals, interactions, Three.js scene). Extend it; do not create parallel systems.
- Respect reduced motion: use `src/hooks/useReducedMotion.ts` / `prefers-reduced-motion` for every new animation.
- UI changes get an accessibility review (accessibility-lead agent) before they are considered done.
- Do not redesign pages unless explicitly asked.

## Installed animation / UI libraries (apps/web)

| Library | Version | Use for |
|---|---|---|
| `gsap` + `@gsap/react` | 3.15 / 2.1 | timelines, ScrollTrigger, scroll-driven sequences (`useGSAP`) |
| `motion` | 15 (import from `motion/react`) | component enter/exit, layout, gestures, springs |
| `lenis` | 1.3 | smooth scroll (already wired) |
| `three` + `@react-three/fiber` | 0.187 / 9.8 | 3D background scenes |
| `lucide-react` | 1.x | icons (default icon set) |

`framer-motion` in node_modules is only a transitive dependency of `motion`. Never add it directly; import from `motion/react`.

## shadcn/ui and React Bits

Configured in `apps/web/components.json` **without** running `shadcn init` (it would rewrite `globals.css`).

- shadcn primitives go to `src/components/shadcn/` (alias `ui`). `src/components/ui/` holds the project's own components (`Button.tsx` etc.). Never write shadcn files there; Windows paths are case-insensitive and `button.tsx` would clobber `Button.tsx`.
- `cssVariables: false`: shadcn must not inject theme variables. Map component colours to the existing brand tokens (`brand-*`, `ink`, `paper`, `gold-*`, `accent`).
- First shadcn primitive added will also create `src/lib/utils.ts` (`cn`) and install `clsx`/`tailwind-merge`/`radix-ui`. That is expected.
- React Bits free registry: `@react-bits` → `https://reactbits.dev/r/{name}.json`. Prefer the `-TS-TW` (TypeScript + Tailwind) variants.
- **Always dry-run first**, from `apps/web`: `npx shadcn@latest add <item> --dry-run`, then `--view`/`--diff`.
- **Dependency guard:** React Bits items pin older majors (e.g. `motion@^12`). If an item's dependency is already installed at a newer major, do NOT let shadcn install it. Use `--view` to copy the file into `src/components/reactbits/`, check it against the installed API, and run `npm ls <pkg>` to confirm no downgrade. `--path` is ignored for React Bits items (they land in `src/components/`), so move them into `src/components/reactbits/`.
- Project MCP: `shadcn` (in `.mcp.json`) can search/view items from shadcn and `@react-bits`. It is launched with `npm exec -w @hrri/web` on purpose: its search tools read `components.json` from the process working directory and ignore `--cwd`. The `get_add_command_for_items` tool returns a plain `add` command; still apply the dry-run and dependency guard above.

## Automatic skill routing (design, UI, animation, component, page requests)

Whenever the user asks for a new design, UI improvement, animation, component or page, do this **without being asked**:

1. **Classify** the request with the routing table below and load the matching primary skill(s) via the Skill tool *before* writing code. Announce which skills you are using in one line.
2. **Read the existing code first**: the target page/component, `src/styles/tokens.css`, `src/animations/config/motionTokens.ts`, and similar existing sections. New work must match the current brand (greens `brand-*`, `gold-*`, `accent`, DM Sans + Newsreader) and content.
3. **Search before building**: for a component need, query the shadcn MCP (`@react-bits`, `@shadcn`) first, then 21st.dev if authenticated. Adapt a found component to the brand tokens; build from scratch only if nothing fits.
4. **Pick the lightest tool that does the job**:
   - CSS transitions/`@starting-style` for hovers, fades and simple reveals.
   - `motion/react` for component state, enter/exit, layout and gestures.
   - GSAP + ScrollTrigger only for scroll-linked or multi-step timelines.
   - Three.js only when extending the existing background scene.
   - Do **not** stack GSAP and Motion on the same element, and do not add a React Bits effect, video background or 3D just because it exists. Each effect needs a purpose (hierarchy, feedback, storytelling).
5. **Implement** inside the existing structure (`src/components/<area>/`, `src/animations/`), with reduced-motion fallbacks and no layout shift.
6. **Review**: accessibility-lead agent for UI changes, `web-design-guidelines` against the diff, and `vercel-react-best-practices` when touching data fetching, client components or bundle size.
7. **Verify** (see last section) and show Playwright screenshots of desktop + mobile.

Small copy/content edits or bug fixes don't need the design skills; use judgment.

## Which skill to use (avoid overlapping skills)

Pick ONE primary skill per job; others only when the primary doesn't cover it.

| Job | Primary | Secondary |
|---|---|---|
| New page/section design direction | `frontend-design:frontend-design` | `ui-ux-pro-max` (palettes, type, UX rules search) |
| Cinematic hero / landing section | `motionsites-web-builder` | `frontend:landing-page` |
| GSAP work | `gsap-skills:gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-performance` | n/a |
| Motion (motion/react) animations | `animate` | `emil-design-eng`, `apple-design` |
| Auditing / reviewing existing motion | `improve-animations`, `review-animations` | `find-animation-opportunities` |
| Finding prebuilt components | shadcn MCP (`@react-bits`, shadcn) | `21st:21st` / `21st:21st-registry` (needs 21st auth) |
| shadcn usage | `frontend:shadcn-ui` | n/a |
| React/Next performance | `vercel-react-best-practices` (user skill) | do not also load `vercel:react-best-practices`; same content |
| UI review against guidelines | `web-design-guidelines` | `frontend:design-review` |
| Diagrams / explainers in pages | `unfold` (SKILL.md guidance only) | n/a |
| Visual verification | Playwright MCP (`mcp__playwright__*`), `scripts/visual-shots.mjs` | n/a |

## Third-party skill security (reviewed 2026-12-15)

Use the SKILL.md guidance of the skills above freely. Do **not** run these bundled scripts without explicit user approval:

- `design` skill `scripts/logo|icon|cip/generate.py`: loads `.env` files from `~/.claude` and sends requests to external image APIs (Gemini, AtlasCloud, MuAPI, UberLLM).
- `design-system/scripts/fetch-background.py`: downloads remote images.
- `unfold/look.mjs`: runs `npm i playwright-core` into a cache at runtime.
- `ui-styling/scripts/shadcn_add.py`: wraps the shadcn CLI; call the CLI directly instead (with the dry-run rule above).

Safe to run: `ui-ux-pro-max/scripts/search.py` (local data search only).

Never run `curl … | sh`, `irm … | iex`, or other unreviewed install scripts. Never paste credentials or `.env` values into prompts, MCP calls or commits.

## Verification before calling frontend work done

`npm run typecheck:web`, `npm run lint:web`, `npm test` (vitest), and a Playwright screenshot check of the changed pages at mobile and desktop widths, including reduced-motion.
