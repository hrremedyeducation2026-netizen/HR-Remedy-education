# Website blueprint and visual CMS guide

Open **Admin → CMS** (`/admin/cms`, page title "Content Management System"). Staff sign in at `/admin/login` as before. Roles, MFA and the audit trail are unchanged.

## How the site is organised

| Area | Routes | Edited in |
|---|---|---|
| Shared header and navigation | every page | `CMS → Shared areas → Header and navigation` (owners and content managers) |
| Shared footer | every page | `CMS → Shared areas → Footer` (owners and content managers). The publish dialog lists the affected pages and their count. |
| Home | `/` | Visual editor. The order of its 17 sections can be changed, and optional sections can be hidden. |
| Practical training | `/training`, `/training/[category]`, `/training/[category]/[slug]` | The index is a page template. Categories and programmes are records, opened from the Training branch. |
| Information pages | `/about`, `/leadership`, `/training-methodology`, `/industry-connections`, `/industry-expert-trainers`, `/placements`, `/gallery`, `/contact`, `/counselling`, `/certifications-and-awards`, `/student-success-stories` | Visual editor (page heading copy, plus added text, callout, FAQ and call-to-action blocks) |
| Free student tools | `/free-student-tools` and each tool | Visual editor (introduction and notice). The tool logic stays in code. |
| Policies | `/privacy-policy`, `/terms`, `/refund-policy`, `/cancellation-policy`, `/grievance` | Visual editor (title and clauses). The approved text is the default until someone publishes a revision. |
| Articles | `/blog/[slug]` | Article records |
| SEO landing pages | `/practical-training/[slug]` and the existing landing paths | The existing Pages screen (unchanged) |
| Outside the visual CMS | search, compare, saved, verify-certificate, legacy portals, checkout, `/admin` | Listed under "Outside the visual CMS", each with its reason |

Full counts and field-level coverage: [CMS-COVERAGE.csv](CMS-COVERAGE.csv).

- **Routes:** 52 public route files. 25 are in the visual CMS. 27 are utility, legacy or private routes, each with a reason. None is unclassified.
- **Sections:** 210 template sections. 159 are fully editable, 44 have editable copy around code-controlled content, and 7 (the interactive student tools) are code-controlled. See [CMS-COVERAGE-REPORT.md](../CMS-COVERAGE-REPORT.md).

`npm run cms:inventory -- --check` fails if a new public route is not classified.

## How a page is built

Each page template is a manifest entry in `apps/web/src/lib/cms/visual/templates.ts`. It lists the page's sections in rendering order, the component that renders each one, and its editable fields. The defaults are the current live copy.

A published page stores only the fields that changed, in `layout = { schema: 1, blocks: [...] }`. Any field it does not store keeps the code default. So a page nobody has edited renders exactly as before.

Sections marked **code-controlled** say why in the inspector. Examples are interactive explorers, forms, consent wording, fees and batches, and tool logic. They change only through a reviewed pull request.

## Editing, previewing, publishing and restoring (for owners and editors)

1. In the blueprint, search for the page or open its branch, then select it.
2. The editor has three panes:
   - **Left:** the sections in the order visitors see them. Drag a handle, use the arrows, or press Alt+Up / Alt+Down to reorder. Use the eye button to hide an optional section.
   - **Centre:** the real page in a preview, with Desktop, Tablet and Phone sizes. Click a section in the preview to edit it.
   - **Right:** the fields. Each shows a character count, required marks and errors. Images come from the media library and need alternative text, or a "decorative" mark, plus a focal point. Videos use a YouTube ID and load only when a visitor presses play.
   - On a phone, the Outline, Preview and Edit buttons switch between the three panes.
3. **Save draft.** Nothing changes on the website yet. If someone else saved the page first, the editor keeps your work and lets you keep your version or load theirs. Unsaved edits are also kept in this browser, and leaving the page asks first.
4. **Compare** shows every field that differs from the live page.
5. **Publish** is for owners and content managers. Give the version a name. Changes to page structure, and any change to the shared header or footer, ask you to confirm that you checked the preview.
6. **History** lists every published version. **Restore** republishes an earlier one, and nothing is deleted. A draft that was never published can be removed after a dependency check.

## Permissions

| Action | Owner | Content manager | Editor | Counsellor |
|---|---|---|---|---|
| Open the CMS and edit page drafts | yes | yes | yes | no |
| Publish, restore, remove unpublished drafts | yes | yes | no | no |
| Edit the shared header and footer | yes | yes | no | no |

These rules are enforced in the server actions and again in Supabase. The RPCs check the role, and RLS hides drafts from visitors and non-staff. They are tested in `tests/integration/visual-cms.test.ts`.
