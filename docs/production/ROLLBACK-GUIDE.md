# Rollback guide

| What broke | Action | Time |
|---|---|---|
| Website after the merge | Vercel → project `hr-remedy-education` → Deployments → the previous production deployment → **Promote to Production** (instant rollback). Then revert the merge on GitHub (`git revert -m 1 <merge-sha>` on a branch, open a PR) | minutes |
| A CMS edit | `/admin` → the entry or page → **Published versions** → **Roll back to version N** | seconds |
| Training rename migration | Run `supabase/rollback/20261217000100_training_display_names_rollback.sql` (one transaction, compare-and-set) | minutes |
| Claims migration | Run `supabase/rollback/20261217000200_claims_register_rollback.sql`. It archives the 5 claims, and the site shows the computed values | seconds |
| Visual CMS functions | Run `supabase/rollback/20261216000700_visual_cms_rollback.sql` | seconds |
| Email sending causes trouble | Vercel → Production env → set `EMAIL_PROVIDER` to `none` and redeploy. Enquiries are still saved, and their emails stay pending until it is set back | minutes |
| Indexing problem | Vercel → set `ALLOW_INDEXING=false` and redeploy. robots then disallows everything | minutes |

## Rules

- Never `db reset`, `migration repair`, force-push or delete production data to roll back.
- Before a database rollback, take a backup (see DATABASE-MIGRATION-REPORT.md).
- After any rollback, check `/`, `/contact`, `/robots.txt`, `/sitemap.xml` and `/admin/login`.
