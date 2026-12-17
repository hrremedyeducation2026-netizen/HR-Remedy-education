-- Rollback for 20261217000200_claims_register.sql. This archives the five seeded claims instead of deleting
-- them, so their history is kept. The statistics cards then fall back to the computed defaults in code.
-- Run manually, after approval:
--   psql "$DATABASE_URL" -f supabase/rollback/20261217000200_claims_register_rollback.sql
update public.content_entries
   set status = 'archived', updated_at = now()
 where kind = 'metric' and source_key in ('claim:years', 'claim:clients', 'claim:alumni', 'claim:awards', 'claim:programmes');
