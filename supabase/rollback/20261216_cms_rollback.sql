-- Rollback for migrations 20261216000100 … 20261216000600 (Supabase CMS, staff admin, enquiries).
--
-- Use ONLY on a project that has no real data from these features yet. It refuses to run if any
-- enquiry exists, more than one staff member exists, or any content has been published by staff.
-- Prefer the application rollback first (CMS_READ_SOURCE=static, or promote the previous Vercel
-- deployment): it keeps all data.
--
-- Run in the Supabase SQL editor as the postgres role, after taking a backup:
--   npx supabase db dump --linked -f backup-before-rollback.sql
-- After this script, remove the six rows from supabase_migrations.schema_migrations (last statement).

begin;

do $$
begin
  if exists (select 1 from public.leads) then
    raise exception 'Refusing: enquiries exist. Export them and use the application rollback instead.';
  end if;
  if (select count(*) from public.staff_profiles) > 1 then
    raise exception 'Refusing: more than one staff member exists.';
  end if;
  if exists (select 1 from public.content_revisions where action <> 'import') then
    raise exception 'Refusing: staff have published content.';
  end if;
end $$;

-- Storage policies and buckets.
drop policy if exists "media drafts staff read" on storage.objects;
drop policy if exists "media drafts staff upload" on storage.objects;
drop policy if exists "media drafts staff update" on storage.objects;
drop policy if exists "media drafts staff delete" on storage.objects;
drop policy if exists "public media publisher read" on storage.objects;
drop policy if exists "public media publisher insert" on storage.objects;
drop policy if exists "public media publisher update" on storage.objects;
drop policy if exists "public media publisher delete" on storage.objects;
-- Buckets cannot be deleted from SQL (Supabase blocks it). Afterwards, empty and delete these in
-- Storage: media-drafts, website-media, company-logos, training-images, certificates, documents,
-- trainers, testimonials.

-- Public functions (RPCs).
drop function if exists public.org_import_batch(jsonb), public.cms_import_batch(jsonb) cascade;
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in (
      'admin_save_staff_member', 'claim_notifications', 'cms_create_entry', 'cms_duplicate_entry',
      'cms_publish_entry', 'cms_reorder', 'cms_rollback_entry', 'cms_save_draft', 'cms_set_status',
      'complete_notification', 'hit_rate_limit', 'lead_add_note', 'lead_assign', 'lead_record_export',
      'lead_update', 'media_usage_count', 'my_staff_access', 'notification_retry', 'staff_directory', 'submit_lead')
  loop
    execute format('drop function if exists %s cascade', f.sig);
  end loop;
end $$;

-- Tables (children first), then types, then the private app schema.
drop table if exists
  public.notification_outbox, public.lead_notes, public.lead_events, public.rate_limits, public.leads,
  public.organisation_relationships, public.organisations, public.redirects, public.media_assets,
  public.content_revisions, public.content_drafts, public.content_entries,
  public.audit_events, public.staff_roles, public.staff_profiles
  cascade;
drop type if exists
  public.callback_window, public.content_kind, public.content_status, public.lead_status,
  public.media_approval, public.org_relationship, public.staff_role
  cascade;
drop schema if exists app cascade;

delete from supabase_migrations.schema_migrations where version in
  ('20261216000100', '20261216000200', '20261216000300', '20261216000400', '20261216000500', '20261216000600');

commit;
