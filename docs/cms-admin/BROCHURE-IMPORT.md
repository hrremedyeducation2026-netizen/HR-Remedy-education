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

1. Back up: Supabase dashboard, Database, Backups (or export `content_entries` and `content_drafts`).
2. `npx tsx scripts/cms/import-content.ts --target remote` (dry run). Check that only the two new draft programmes are listed as new.
3. `npx tsx scripts/cms/import-content.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo`
4. `npx tsx scripts/cms/import-brochures.ts --target remote` (dry run), read the per-field report.
5. `npx tsx scripts/cms/import-brochures.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo`. It prints the path of a rollback snapshot. Keep it.
6. In the admin panel, open each programme, use Preview, then Publish. Check the live page.
7. Rollback: re-run step 5 with `--rollback <snapshot>`, or use Roll back in the programme's revision history.

## Held for owner review (not imported)

Conflicting or unverified values are kept out of the public content. See the private review report kept outside the repository.
