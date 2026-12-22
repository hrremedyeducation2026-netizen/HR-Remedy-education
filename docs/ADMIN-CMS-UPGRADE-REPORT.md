# Admin CMS upgrade report

Date: 22 December 2026. Branch: `feat/admin-cms-upgrade`, from `main` at `3f786be`.

## 1. Summary

The existing admin panel and Supabase CMS were extended in place. No tables were added, no existing page was redesigned, and no SEO URL or redirect was removed. The homepage statistics now show the approved figures. Every statistic, programme, thumbnail, gallery, logo and page section can be changed from the admin panel and published without a redeploy.

## 2. Homepage statistics

| Card | Figure | Heading | Supporting text | Source |
|---|---|---|---|---|
| 1 | 20 | Years of Operation | In our 20th year of operations. | Counted from the 2007 founding year; becomes 21 in January 2027 |
| 2 | 2.5 Lakh | Students Trained | (none) | New claim `students`, management figure |
| 3 | 1 Lakh | Organisations Where Learners Have Worked | (none) | Existing claim `alumni`, new wording |
| 4 | 100+ | Training Programmes | Across 6 training areas | Headline figure in the claim `programmes`. The catalogue still has 42 published programmes |
| hidden | | Organisations Listed as Clients (1250) | | Hidden, not deleted |
| hidden | | Hours of Training Delivered | | Stays hidden until a figure is supplied. No figure was invented |

- Public notes can no longer carry review wording. `publicNote()` in `lib/proto/stats.ts` removes text such as "Management-provided figure", "unverified" or "evidence" from any public card. Evidence stays in the internal **Internal note** field.
- The 100+ figure is a separate CMS value. No course records were created and no draft was published.

## 3. Statistics manager (`/admin/statistics`)

- Each card has inline fields for number, unit (`+`, ` Lakh`), heading, supporting text, source of the figure, internal note and "show on the website".
- Years and programmes can switch between "count automatically" and a typed figure.
- Cards can be reordered with ↑/↓. Saving stores a draft.
- **Publish changes (n)** publishes every changed card and refreshes `/`, `/about` and `/placements`.
- A desktop, tablet and phone preview of the homepage draft sits beside the form.

## 4. Programme management (`/admin/training`)

- The list shows name, category, thumbnail, status, last updated, SEO status (Ready / Missing title/description), gallery count and actions (Edit, Preview).
- It has search, status and category filters, sorting (order, last updated, name) and pagination. Reordering is offered only in "order" sort.
- **Add** and **Edit** use the existing editor, now with plain-language labels.
  - The JSON boxes are replaced with list editors for modules, careers, FAQs, landing-page sections and article sections.
  - A device preview (desktop/tablet/phone) appears beside the form.
  - Save draft, Publish, Unpublish and Archive work as before.
- **Safe delete** (`/admin/entries/[id]/delete`):
  - It shows the status, public URL, images and the pages that link to the item (`cms_entry_dependencies`).
  - The default action is **Archive**, with a 308 redirect to a destination you choose (the category page by default). Images are never deleted.
  - **Remove permanently** is offered only for a draft that was never published and that nothing links to (`cms_delete_unpublished_entry`).
- All 42 published programmes and 9 drafts are unchanged. Drafts are never auto-published.

## 5. Media

- **Thumbnails** (`/admin/training/thumbnails`): every programme with its card image, with Replace (media library), Remove, Publish change, Save draft and Cancel. A filter shows programmes without a thumbnail. Alt text and focal point are edited in the programme editor, which shows wide, standard and phone crops.
  - Publishing is refused if another programme already uses the same image. No thumbnail can be reused across courses.
  - A removed thumbnail stays removed: the built-in artwork is not shown.
- **Galleries** (`/admin/training/galleries` and the editor's Course gallery field):
  - Multi-photo lists, up to 30, with reorder, duplicate, remove, alt text and caption.
  - On the website, photos enlarge in a dialog with previous/next buttons, arrow keys, Escape and, new, touch swipe.
- **Media library** (`/admin/media`): the existing upload, drag-and-drop, validation, approval and optimisation workflow. Unapproved files stay in the private bucket.
- **Logos & branding** (`/admin/branding`): the header and footer logos are each replaced individually through the new shared template `t:shared-branding`. The page also links to the client/employer logos (Organisations), tool and partner logos, certification marks, award images and the Logos media folder.

## 6. Page management

- `/admin/cms` lists every page template (58 pages, 48 published, in the local data). Each page opens in the visual editor, with per-section editing of the real content, section reordering and a desktop/tablet/phone preview.
- **New pages:** a landing page with a one-segment address (for example `/hr-careers-guide`) is now served by the top-level `[keyword]` route and listed in the sitemap.
  - Addresses must be lowercase words joined by hyphens.
  - Publishing is refused for an address that belongs to an existing page.
  - Duplicate slugs and paths are refused by the database.

## 7. Website Content Manager (`/admin/manage`)

Twelve plain-language choices: Homepage statistics, Training programmes, Course thumbnails, Course galleries, Website pages, Page images & media library, Logos & branding, Student success stories, Navigation, SEO content, Contact information and Other website content. Each opens the matching screen. Choices are filtered by the user's permissions.

## 8. Admin interface

- The sidebar is grouped as Overview, Enquiries, Website management, Training management, Media management, Content management, SEO management and System.
- The dashboard adds quick actions plus counts of published programmes, draft programmes, website pages (and how many are published), media files, recent updates and recently edited programmes.

## 9. Immediate publishing

Publishing calls the existing `invalidatePublic` (`revalidateTag('cms', { expire: 0 })` plus the affected paths and the sitemap). The statistics publish also refreshes `/`, `/about` and `/placements`. No redeploy is needed.

## 10. Security

- All new actions run on the server through `staffFor(<permission>)`: `content.edit` to save, `content.publish` to publish, archive or delete. Pages call `requireStaff`.
- Writes go through the existing RLS-protected RPCs with the signed-in user's session. No service-role key reaches the browser, and no public write was added.
- Every document is validated with the zod schemas in `lib/cms/kinds.ts`.
  - Image sources reject `javascript:` and similar values.
  - Focal points must be 0–100.
  - Galleries are limited to 30 photos.
- Uploads keep the existing private-bucket approval flow.

## 11. Revision history and soft deletion

Every publish writes `content_revisions`, so the existing history and restore in the editor cover all new screens. Deletion defaults to archive, which is reversible, plus a redirect.

## 12. Database changes

- `supabase/migrations/20261222000100_homepage_statistics_v2.sql`: a data-only, additive and repeatable migration that patches six existing claims and imports the `students` claim through `cms_import_batch`. Each change writes a revision.
- Rollback: `supabase/rollbacks/20261222000100_homepage_statistics_v2.down.sql`.
- No schema change and no new table.

## 13. Statistic digit clipping

- Cause: `line-height: .95` combined with `background-clip: text` (the champagne gradient) left the tops of the digits outside the painted box. Fixed in `styles/refine.css`.
- Measured after the fix, at 1440, 1024, 414, 390, 360 and 320 px, with and without reduced motion: every glyph sits inside its box and nothing overflows its card.
- Word units (Lakh) render at half size beside the figure.
- The counter keeps decimals while counting, so 2.5 never shows as 3, and it reserves the correct width.
- A pre-existing phone bug is fixed: with four cards, a tablet rule made three cards full width and one half width on phones.

## 14. Accessibility

The accessibility-lead review found six issues, all fixed:

1. Gallery buttons had no visible focus. They now use `.gal-btn` with a focus ring.
2. Focus was lost when the thumbnail Remove, Publish or Cancel buttons disappeared. Focus now returns to "Replace image", and "Not saved yet" is announced in the status region.
3. Focus was lost when the editor's "Remove image" button disappeared. Focus now moves to the field.
4. The scaled preview iframe was in the tab order. It now has `tabIndex={-1}`; the full preview link remains.
5. Focus was lost after reordering statistics. It now returns to the same move button.
6. The sticky save bar could cover focused fields. Focused fields now get a bottom scroll margin.

## 15. Testing

| Check | Result |
|---|---|
| `npm run typecheck:web` | pass |
| `npm run lint:web` | pass, no warnings |
| `npm test` (vitest) | 290 passed, 18 skipped (integration tests need a local Supabase stack) |
| `next build` | pass |
| Browser walkthrough | pass |

- The browser walkthrough ran against the in-memory Supabase stand-in (`tests/e2e/cms/fake-supabase.mjs`), seeded with a read-only export of the live content.
- It covered sign-in; every new admin screen; editing and publishing the statistics through the form, with the new cards checked on the homepage; and the programme editor and delete screen.
- New unit tests cover the approved figures and their order, the ordinal wording, the separate programmes figure, the removal of review wording, the hidden students/hours cards until a figure exists, and thumbnail/gallery validation.

## 16. Screenshots

All in `docs/admin-cms-upgrade/`. Admin screenshots show the local stand-in with a copy of the live content.

- Dashboard: `admin-dashboard.png`
- Website Content Manager: `admin-manage.png`, `admin-manage-mobile.png`
- Programme manager: `admin-training.jpg`
- Programme editor: `admin-programme-editor.jpg`
- Thumbnail editor: `admin-thumbnail-editor.png`, `admin-thumbnails.jpg`
- Gallery editor: `admin-gallery-editor.png`, `admin-galleries.jpg`
- Page editor: `admin-home-editor.jpg`
- Media library: `admin-media.png`
- Logos & branding: `admin-branding.png`
- Safe delete: `admin-delete.png`
- Statistics manager: `admin-statistics.jpg`, `admin-statistics-mobile.png`
- Live homepage statistics: `live-home-stats-1440.png`, `live-home-stats-390.png`
- Homepage statistics (local): `home-stats-1440.png`, `home-stats-1024.png`, `home-stats-414.png`, `home-stats-390.png`, `home-stats-320.png`

## 17. Files changed

- New admin screens: `statistics`, `manage`, `branding`, `training/thumbnails`, `training/galleries`, `entries/[id]/delete`.
- New components and helpers: `DevicePreview`, `ThumbnailManager`, `FocusHash`, `lib/admin/manage-areas.ts`, `lib/admin/programme-media.ts`.
- Changed: actions in `lib/admin/actions/content.ts`, kinds and schemas, `EntryEditor`, `EntryList`, the sidebar and dashboard, stats and `Legacy` (cards), `refine.css`, `CourseCard`, `CourseGallery`, the `Logo`, the shared templates, the `[keyword]` route, shared types and `next.config.ts` (same-origin preview framing for all admin pages, still only with the draft cookie).

## 18. Deployment

1. The branch was pushed and opened as pull request #13. The Vercel preview build passed.
2. The pull request was merged into `main`, and the Vercel Git integration deployed it to production.
3. After the code was live, the data migration was applied through the Supabase REST API, the same method as the 21 December change, because direct SQL access is not available here:
   - The patches were the same as in the migration file, each with a revision.
   - The `students` claim was added through `cms_import_batch`.
   - A second run reported every step as already applied.
4. Backup: `backups/2026-12-22-pre-statistics-v2/` (gitignored).
   - The first export was taken and checked before any change.
   - A re-check run after the change wrote over that export with the post-change state, which is now kept as `post-change.*.json`.
   - The pre-change state was rebuilt from `content_revisions`, which keeps every earlier published version, as `pre-change.reconstructed-from-revisions.json`. It matches the values read before the change.
   - The rollback file restores that state.
5. Environment variables, credentials and the database schema were not changed. Nothing was force-pushed, and no table was reset.

## 19. Known limitations

- The hours card stays hidden until management supplies a figure.
- Admin screenshots come from the local stand-in, because staff credentials are not available to the automation. Production admin screens were not screenshotted.
- A new page uses the landing-page layout (heading, introduction, sections, FAQs, programme list). Free-form layouts still require code.
- Image cropping is by focal point; there is no pixel crop tool.

## 20. Commit, deployment and verification

| Item | Value |
|---|---|
| Feature commit | `6d3bb32c32e4db7dbb19f4c2523afaf80fac94c3` |
| Merge commit on `main` (production) | `dbe55349889359beebcbe215ab9462b8dbb3a789` |
| Pull request | #13 |
| Vercel production deployment | Success ("Deployment has completed") |
| Data migration | Applied 22 December 2026; re-run is a no-op |

Live checks on https://www.hrremedy-india.com after the CMS cache refreshed (up to about 10 minutes, the 300-second page and data caches):

- `/`, `/about` and `/placements` show 20, 2.5 Lakh, 1 Lakh and 100+, in that order, with the approved headings.
- None of the three pages contains "Management-provided" or "Unverified management" wording.
- The years card reads "In our 20th year of operations."; the clients and hours cards are not shown.
- `/training`, `/training/hr` and `/sitemap.xml` return 200. `/admin/statistics` and `/admin/manage` redirect to the sign-in page.
- At 1440 and 390 px the digits are not clipped and every value fits its card: `live-home-stats-1440.png`, `live-home-stats-390.png`.

Changes made in the admin panel publish immediately through tag revalidation. The data migration wrote to the database directly, so it waited for the timed cache refresh.
