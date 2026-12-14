# Visual Parity Report

Reference: https://hr-remedy-final-prototype.vercel.app/ (approved). Compared with local production
build, Playwright Chromium, 2026-12-14.

## Method

Side-by-side screenshots of the homepage hero and scroll positions at 1440×900, plus measured
element geometry. Every listed width was checked: 320, 360, 390, 414, 768, 1024, 1280, 1366, 1440 and 1920.

## Results

| Check | Result |
|---|---|
| Hero layout, type, photos, seal at rest | Matches. Seal measured 131 px wide in both (fixed a regression that left it at 118 px / -19°). |
| Horizontal overflow, all 10 widths | None |
| Top strip | Green, phone + email only, at every width |
| Header / mobile menu | Same as prototype minus authorised removals (login, batches, updates) |
| Section order, spacing, colours | Unchanged. CSS layers are the prototype's; motion lives in its own `@layer motion` |
| Resting state after animations | Identical: all entrance/reveal styles are cleared after they run |
| Reduced motion / toggle on | Prototype static look; 3D replaced by a faint static SVG network |

## Intentional differences

1. Authorised removals: Student login, Upcoming batches, Updates, demo-control flag, pause buttons.
2. A new restrained background network (brand colours, low opacity) behind content. It is the
   only visual addition, and it was requested in the brief. Under reduced motion it is static.
3. Footer gains a "Reduce motion" text button beside the policy links.

## Notes

- Video testimonial thumbnails appear as a small image on black in the prototype as well (source
  material, not a regression).
- Prototype video cards looked narrower in one capture, probably caught mid-animation. Production
  matches the prototype CSS.
- Pixel-diff tooling was not run. Parity was checked visually and by geometry.
