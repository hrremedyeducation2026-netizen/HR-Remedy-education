# Course thumbnails (53 programmes)

All 53 images exist: flat 2D vector scenes authored in code (`scripts/course-thumbnails/art/`), rendered to 1280 x 720 WebP
(10 to 20 KB each) in `apps/web/public/assets/course-thumbs/`. Each course has its own scene, composition and accent colour
(`scripts/course-thumbnails/concepts.ts`); a training area shares one base palette so it reads as a family. No text, logos or faces.

| File | Use |
|---|---|
| `brief.csv` | One row per programme: name, key, file, size, palette, accent, concept, composition, subject brief, alt text, prompt (use the prompt if a designer or an image tool should redo any picture) |
| `packages/content/data/course-thumbnails.json` | key -> `{ file, alt, ready }`; the site shows a thumbnail only when `ready` is true |
| `scripts/course-thumbnails/art/render.ts` | renders the WebP files (all, or the keys given) |
| `scripts/course-thumbnails/verify.ts` | checks 1280x720, WebP, 120 KB or less, alt text, no byte-identical files, no near-identical pictures (perceptual hash) |
| `scripts/course-thumbnails/mark-ready.ts` | sets `ready` true only for files that pass the same checks |
| `scripts/course-thumbnails/art/contact-sheet.ts` | tiles the images into one PNG for review |

## Replace or redo a picture
1. Edit the scene in `art/scenes-*.ts` (or drop in a designer's 1280 x 720 WebP with the same file name).
2. `npx tsx scripts/course-thumbnails/art/render.ts <key>` (skip when you supplied your own file).
3. `npx tsx scripts/course-thumbnails/verify.ts`, then `npx tsx scripts/course-thumbnails/mark-ready.ts`.
4. Rebuild. Original training photos in each course gallery are not touched.
