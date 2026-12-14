# Reference Design Tokens (Extracted from Approved Prototype)

**Source:** `HR-Remedy-Final-Prototype/src/styles/tokens.css` & `system.css` (`https://hr-remedy-final-prototype.vercel.app/`)

---

## 1. Typography

- **Display / Serif Font:** `'Newsreader', Georgia, 'Times New Roman', serif` (`newsreader-latin-opsz-normal.woff2`, `newsreader-latin-opsz-italic.woff2`, weights `200–800`)
- **Body / Sans Font:** `'DM Sans', 'Segoe UI', system-ui, -apple-system, sans-serif` (`dm-sans-latin-opsz-normal.woff2`, `dm-sans-latin-wght-italic.woff2`, weights `100–1000`)
- **Base Body:** `17px`, line-height `1.6`, `font-optical-sizing: auto`, `-webkit-font-smoothing: antialiased`, `text-rendering: optimizeLegibility`
- **H1:** `clamp(2.3rem, 1.4rem + 3.8vw, 4.4rem)`, weight `500`, line-height `1.12`, letter-spacing `-0.02em` (`.h-big`: `clamp(2.3rem, 1.2rem + 4.4vw, 4.4rem)`, line-height `1.02`, letter-spacing `-0.02em`)
- **H2:** `clamp(1.8rem, 1.25rem + 2.1vw, 2.9rem)`, weight `500`, line-height `1.12`, letter-spacing `-0.012em`
- **H3:** `clamp(1.25rem, 1.1rem + 0.6vw, 1.55rem)`, weight `500`, line-height `1.12`
- **H4:** `1.12rem`, weight `500`

---

## 2. Colour Tokens

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--paper-100` / `--color-background` | `#ffffff` | Primary page background & cards |
| `--paper-200` / `--color-surface-secondary` | `#f7f8f7` | Alternating `.band-paper` section surface |
| `--paper-300` / `--color-surface-tertiary` | `#f0f2f1` | Tertiary neutral surface |
| `--line` / `--color-border` | `#e1e5e2` | Card and divider borders |
| `--line-strong` | `#7d8681` | Input borders, chip borders |
| `--color-border-strong` | `#cbd2cd` | Card hover borders |
| `--ink-900` / `--color-heading` | `#222825` | Headings & primary ink |
| `--ink-700` / `--color-body` | `#414843` | Body copy |
| `--ink-500` / `--color-muted` | `#626a65` | Muted captions & labels |
| `--green-600` / `--color-primary` | `#087956` | Primary CTA button, accents |
| `--color-primary-hover` | `#066a4b` | Primary button hover |
| `--color-primary-active` | `#055a40` | Primary button active |
| `--green-700` | `#066246` | Links, `.cta-band` background, badges |
| `--green-100` | `#e7f3ee` | Mint tint (hero proof cards, active items) |
| `--forest-900` | `#064a35` | Top strip, `.bridge2`, `.ftr`, dark bands |
| `--marigold-400` | `#c9a063` | Heritage seal, gold accent bars |
| `--marigold-100` | `#f6efe3` | Demo note background |
| `--marigold-800` | `#7a5a22` | Eyebrow text on light surfaces |
| Gold on Dark | `#e8cc9c` / `#f6dca8` | Eyebrows, headings, large stat numbers on dark green |

---

## 3. Layout, Radii, Shadows & Motion

- **Max Container Width (`--wrap`):** `1200px` (`width: min(1200px, 100% - 48px)`, `100% - 32px` at `<=480px`)
- **Header Container (`.wrap-hdr`):** `min(1400px, 100% - 48px)`, height `72px` (`--header-h`), top strip `min-height: 38px`
- **Mobile Nav Breakpoint:** `max-width: 1360px`
- **Radii:** `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 14px`, `.btn: 10px`, `.lstats > div: 18px`, `--radius-pill: 999px`
- **Shadows:** `--shadow-paper`, `--shadow-lift`, `--shadow-focus`
- **Easing:** `cubic-bezier(.22, 1, .36, 1)` (`--t-micro: 150ms`, `--t-btn: 180ms`, `--t-menu: 220ms`, `--t-card: 260ms`, `--t-tab: 300ms`, `--t-reveal: 420ms`)
