# Setup: environment, migrations, rollback

Applies to the Supabase project `kfruedjtlailujooriyo` and the Vercel project `hr-remedy-education`.
The older hrremedyindia.com site is separate and is not touched by anything here.

## 1. Environment variables

Set these in Vercel → Project → Settings → Environment Variables. Set **Production** and
**Preview** separately. Preview must never get EmailJS keys.

| Name | Where | Value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | `https://kfruedjtlailujooriyo.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview | Supabase → Project Settings → API Keys → publishable key |
| `SUPABASE_SECRET_KEY` | Production (Preview only if it has its own database) | Supabase → API Keys → secret key (`sb_secret_…`). Server only. |
| `DATABASE_PROVIDER` | both | `supabase` |
| `ADMIN_PANEL_ENABLED` | both | `true` once the first owner exists (step 4) |
| `CMS_READ_SOURCE` | both | `static` until cutover, then `supabase` |
| `CRON_SECRET` | Production | random, 24+ characters (`[Convert]::ToBase64String((1..32 \| % {Get-Random -Max 256}))`) |
| `EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_TEMPLATE_STAFF`, `EMAILJS_TEMPLATE_STUDENT` | **Production only** | from the EmailJS account (see EMAILJS.md). Keep the two existing template IDs. |
| `ALLOW_INDEXING` | Production | stays `false` until launch is approved |
| `NEXT_PUBLIC_DEMO_MODE` | Production | `false` when the live forms go out (currently `true`) |

Rules:
- Only the URL and the publishable key reach the browser. Nothing else may start with `NEXT_PUBLIC_`.
- Do not add blank lines for these names to `.env.local`: a blank value hides a populated one.
- Never paste the verification **filename** into `NEXT_PUBLIC_GSC_VERIFICATION`. That variable is for
  a meta-tag token only, and it isn't needed: the file method is used.

Check which variables are set without printing them (PowerShell, from the repo root):

```powershell
$names = 'NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY','CRON_SECRET','EMAILJS_SERVICE_ID','EMAILJS_PUBLIC_KEY','EMAILJS_PRIVATE_KEY','EMAILJS_TEMPLATE_STAFF','EMAILJS_TEMPLATE_STUDENT'
$kv = @{}; Get-Content .env | % { if ($_ -match '^([A-Z_][A-Z0-9_]*)=(.*)$') { $kv[$matches[1]] = $matches[2].Trim('"') } }
$names | % { '{0,-38} {1}' -f $_, $(if (-not $kv.ContainsKey($_)) {'missing'} elseif ($kv[$_] -eq '') {'invalid (blank)'} else {'set'}) }
```

## 2. Supabase Auth settings (dashboard)

Authentication → URL Configuration:
- Site URL: `https://www.hrremedy-india.com`
- Redirect URLs: `https://www.hrremedy-india.com/admin/auth/confirm` (add the preview domain only if a
  separate preview database exists)

Authentication → Sign In / Providers: **turn off "Allow new users to sign up"**. Staff are invited only.
Authentication → Multi-Factor: enable TOTP.

## 3. Migrations

Files, applied in order (`supabase/migrations/`):

| File | Adds |
|---|---|
| `20261216000100_core_staff_audit.sql` | roles, staff tables, `app.has_role`, last-owner guard, append-only audit |
| `20261216000200_cms_content.sql` | content entries, drafts, revisions, publish/rollback RPCs |
| `20261216000300_media_organisations_redirects.sql` | media library, organisations, redirects |
| `20261216000400_leads_outbox.sql` | enquiries, notes, events, notification outbox, rate limits |
| `20261216000500_storage.sql` | storage buckets and policies |
| `20261216000600_content_import.sql` | `cms_import_batch`, `org_import_batch` (service role only, never overwrite) |

The hosted project currently has **no** application tables, buckets or users, so the push adds objects
and changes nothing that exists. The CLI needs an access token that can see the project (an earlier
attempt returned 403).

```powershell
npx supabase login                                   # opens the browser; token stays in the CLI's store
npx supabase link --project-ref kfruedjtlailujooriyo
npx supabase db push --dry-run                       # must list exactly the six files above
npx supabase db push
npm run gen:types -w @hrri/web                       # optional: confirm database.types.ts has no diff
```

Never run `supabase db reset --linked`.

### Backup before and rollback

Before the push: Supabase → Database → Backups (daily backups are kept on paid plans; on the free
plan take a manual dump first):

```powershell
npx supabase db dump --linked -f backup-before-cms.sql
```

Rollback is in two levels:
1. **Application only (always safe):** set `CMS_READ_SOURCE=static` and redeploy, or promote the
   previous Vercel deployment. The public site goes back to content from code. Data stays.
2. **Database objects:** only for a project that has no real enquiries yet. Run
   `supabase/rollback/20261216_cms_rollback.sql` in the SQL editor. It refuses to run if any lead,
   staff member other than the owner, or published content exists, and it drops only the objects these
   migrations created.

## 4. First owner

See FIRST-OWNER.md.

## 5. Import the existing catalogue

The importer adds content that is not in the database yet and never overwrites. Dry run first:

```powershell
npx tsx scripts/cms/import-content.ts                          # offline dry run, prints the plan
npx tsx scripts/cms/import-content.ts --target remote --apply --confirm-remote=kfruedjtlailujooriyo
```

The second command reads `SUPABASE_SECRET_KEY` from the root `.env` and refuses to run unless the URL
belongs to `kfruedjtlailujooriyo`. Running it again inserts nothing.

## 6. Cutover

1. Owner signs in, opens each imported page in the admin, and uses **Preview draft** to check it.
2. Set `CMS_READ_SOURCE=supabase` in Production and redeploy.
3. Check `/`, a training category, a programme and a blog post.
4. To undo: set it back to `static` and redeploy.

## Local development

`supabase/config.toml` runs a local stack on ports 55321–55329 (`npx supabase start`). Local values are
in `.env.localstack` (git-ignored). Tests in `tests/integration/supabase-policies.test.ts` run only
against that stack and skip themselves when it is not running.

```powershell
npx supabase start
npx supabase db reset            # local only: re-applies all migrations to the local stack
npx tsx scripts/cms/import-content.ts --target local --apply
```
