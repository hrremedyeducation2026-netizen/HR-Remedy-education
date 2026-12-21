# Brochure import: owner guide

Official brochure content (curriculum, module hours, tools, highlights) lives in `packages/content/data/brochures/<programme>.json`. One file per programme. The raw brochure PDFs are never in Git or in a deployment (`courses data/` is in `.gitignore` and `.vercelignore`).

## Why a code deploy alone changes nothing on the live site

Production reads programme content from Supabase (`CMS_READ_SOURCE=supabase`). Deploying the code adds the new curriculum display and the static fallback content, but visitors keep seeing the rows already in Supabase until the brochure fields are written to the CMS and published.

## What the importer does

`scripts/cms/import-brochures.ts` writes the brochure fields into the **draft** of each existing programme. The published version is not touched. An editor reviews the draft in the admin panel (preview), publishes it, and can roll back from the revision history.

- Never overwrites editor work. A draft is written only if nobody has edited it since the last import.
- Never replaces a published title, summary, duration, fee or contact detail. A missing duration is filled only when the brochure states one.
- A second run with unchanged files reports "already imported, no change".
- Two new programmes (`pg-diploma-data-science`, `pg-diploma-pharma-management`) are created as drafts by `scripts/cms/import-content.ts` (existing rows are skipped). They stay out of the sitemap until published.

## Commands

```bash
npx tsx scripts/cms/import-brochures.ts                       # offline: validates every overlay
npx tsx scripts/cms/import-brochures.ts --target local        # dry run, per-field change report
npx tsx scripts/cms/import-brochures.ts --target local --apply
npx tsx scripts/cms/import-brochures.ts --target local --rollback <snapshot.json> --apply
```

## Edited drafts and re-runs

A draft an editor has changed since the last import is never overwritten (reported as `skipped (edited)`).
A CMS re-save that only fills blank optional fields is not counted as an edit. To import over an edited
draft on purpose, name it: `--include-edited=slug1,slug2`. A rollback restores a draft only if nobody has
saved it since the import.

## Tested locally (2026-12-18, local Supabase only)

Dry run; apply; second run writes nothing; edit in the CMS, save draft, preview, publish, restore from
History; re-import after a manual edit leaves it alone; rollback from snapshot restores the previous draft.
Production has not been touched.

## Owner steps for production (after the code is merged and deployed)

Run these yourself. Nothing here is run by Claude or by CI. Replace `<snapshot>` with the path the apply step printed.

### 1. Production backup

```bash
npx supabase db dump --linked -f backup-before-brochure-import.sql
```

Or: Supabase dashboard, Database, Backups. Keep the file outside the repository.

### 2. Dry run (writes nothing)

```bash
npx tsx scripts/cms/import-content.ts --target remote            # only the 2 new draft programmes may be listed as new
npx tsx scripts/cms/import-brochures.ts --target remote          # per-field report for 12 programmes
```

### 3. Import into drafts

```bash
npx tsx scripts/cms/import-content.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo
npx tsx scripts/cms/import-brochures.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo
```

Published versions are not touched. The second command saves a rollback snapshot and prints its path. Keep it.

### 4. Conflict review

Read the private review report (outside Git): every conflicting duration, module count and fee is listed there with both values. Decide each owner question. Programmes an editor already changed are reported as `skipped (edited)`; import over one only on purpose with `--include-edited=<slug>`.

### 5. CMS preview

Admin panel, CMS, open each programme, Preview (desktop, tablet, phone). Check the curriculum, highlights, tools and the enquiry button. The two new programmes stay drafts and noindex until you publish them.

### 6. Publishing

Publish each programme from the same screen, with a version name. Publishing refreshes the cached page. Do not publish unresolved fees, durations or placement figures.

### 7. Cache refresh (only if a page still shows old content)

```bash
curl -X POST https://www.hrremedy-india.com/api/revalidate -H "content-type: application/json" -H "x-revalidate-secret: $REVALIDATE_SECRET" -d '{"paths":["/training/hr/generalist"]}'
```

### 8. Rollback

One programme: admin panel, programme, History, Restore version. All imported drafts: `npx tsx scripts/cms/import-brochures.ts --target remote --rollback <snapshot> --apply --confirm-remote=kfruedjtlailujooriyo` (restores only drafts nobody has saved since the import). Full restore: the backup from step 1.

### 9. Post-publication verification

- Each published programme page: curriculum count, expand all, print preview, tool tiles, phone `+91 9921004643` and email `training@hrremedyindia.com` intact.
- `/sitemap.xml`: 84 URLs, no draft programme.
- View source of a draft programme: `noindex`.
- Submit one enquiry from a phone only with your approval (it sends real mail).

## Images and technologies

Approved brochure photographs are prepared as 1280 x 720 WebP outside the repository (see the private image report). Upload an approved one in the admin panel, Media library, then set it as the programme Photo (CMS, programme, Programme heading, Photo) with its alt text. No brochure image is published until you approve it.

Technology tiles come from the technology library (admin panel, CMS, Technology): add, rename, upload or replace an icon, edit descriptions, reorder, hide or restore, and assign tools to a programme. Brochure tool lists are preloaded for six programmes; a CMS assignment for a programme replaces the preloaded list.

## Held for owner review (not imported)

Conflicting or unverified values are kept out of the public content. See the private review report kept outside the repository.
