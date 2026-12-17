# Database migration report (2026-12-17)

Project `kfruedjtlailujooriyo`.

## Remote state: PASS (owner-verified)

Historical CLI limitation (does not override the owner-verified state):

`npx supabase@3.6.0 migration list --remote=kfruedjtlailujooriyo --profile supabase` previously failed with:

> `DbConfigLoginRoleStatusError … unexpected login role status 403 … Your account does not have the necessary privileges to access this endpoint`

The CLI profile's Supabase account cannot create the temporary login role on this project, so neither the remote list nor `db push --dry-run` could run. To fix this, an organisation Owner or Admin either runs the commands below or gives this account the Developer role (or higher) on the project.

The owner confirms that all nine migrations listed below are applied and local and remote versions match. This audit did not repeat the remote check. Do not rerun migrations, reset the database, repair migration history, or repeat content import. The CLI access failure described above is historical and does not supersede the owner's verified evidence.

## Applied migrations (owner-confirmed)

The table below describes the last three migrations; the six earlier migrations are also applied, for nine total.

| Version | What it does | Data risk |
|---|---|---|
| `20261216000700_visual_cms` | Adds `cms_entry_dependencies()` and `cms_delete_unpublished_entry()` (owner, content manager and editor roles; revoked from anon). No table changes | None. Rollback: `supabase/rollback/20261216000700_visual_cms_rollback.sql` |
| `20261217000100_training_display_names` | Compare-and-set rename of category and programme display names, plus 3 category SEO titles | Low. See the review below |
| `20261217000200_claims_register` | Seeds 5 `metric` entries (statistics claims) in computed mode through `cms_import_batch` | None. Idempotent by `source_key`. Values match what the site shows now |

## Review

**Training names:**
- It updates a row only where the published or draft field still equals the old name. A name an admin has already changed is never overwritten.
- Each changed published row gets a `content_revisions` row (`on conflict do nothing`), so it can be rolled back in the CMS.
- Published and draft versions are both bumped, so an editor holding an old version gets a conflict instead of silently overwriting.
- No slugs or paths change, so no URLs or redirects change.
- Temporary tables use `on commit drop`. The CLI runs each migration in one transaction.

**Claims:**
- Uses the existing import function, which skips any `source_key` that already exists.
- Nothing is deleted or updated.

**Not done:** none of these were run on an isolated database. Docker is not installed on the release machine, so the local Supabase stack could not start. NOT VERIFIED.

## Backup guidance for any future approved schema change

1. Supabase Dashboard → Database → Backups: confirm a daily backup from the last 24 hours exists, or create one (PITR if enabled).
2. Logical copy of the content tables (run by an owner; the connection string stays in their shell):
   `pg_dump "$DATABASE_URL" --data-only -t public.content_entries -t public.content_drafts -t public.content_revisions > content-backup-2026-12-17.sql`
3. Keep the file outside the repository.

## Apply (after approval)

```
npx supabase@3.6.0 migration list --remote=kfruedjtlailujooriyo --profile supabase
npx supabase@3.6.0 db push --remote=kfruedjtlailujooriyo --dry-run --profile supabase
npx supabase@3.6.0 db push --remote=kfruedjtlailujooriyo --profile supabase
npx supabase@3.6.0 migration list --remote=kfruedjtlailujooriyo --profile supabase
```

The last command must show the local and remote columns equal for all 9 versions. Never use `db reset` or `migration repair` to get past an error.

## Rollback

| Migration | Rollback |
|---|---|
| `000700` | `supabase/rollback/20261216000700_visual_cms_rollback.sql` |
| `20261217000100` | `supabase/rollback/20261217000100_training_display_names_rollback.sql` (swapped compare-and-set, in one transaction), or roll back each entry in the CMS |
| `20261217000200` | `supabase/rollback/20261217000200_claims_register_rollback.sql` (archives the 5 claims, and the site falls back to the computed values) |

Rollback scripts do not remove the entries from the migration history table. If one is used, record a follow-up migration rather than repairing the history.
