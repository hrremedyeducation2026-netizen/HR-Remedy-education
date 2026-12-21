-- Rollback for 20261221000100_homepage_claims_and_awards.sql. Run manually, after approval:
--   psql "$DATABASE_URL" -f supabase/rollback/20261221000100_homepage_claims_and_awards_rollback.sql
-- Nothing is deleted. The 32 imported awards are archived and the 24 archived originals are published again.
-- The three claims return to their computed values (the page counts them from the founding year and showcases).

update public.content_entries set status = 'archived', updated_at = now() where kind = 'award' and source_key like 'award:v2-%' and status <> 'archived';
update public.content_entries set status = 'published', updated_at = now() where kind = 'award' and source_key like 'award:aw%' and status = 'archived' and published is not null;
update public.content_entries set status = 'archived', updated_at = now() where source_key = 'claim:hours';

do $$
declare r record;
begin
  for r in select * from (values
    ('years',  $p${"mode":"computed","value":"","suffix":"+","label":"","note":"","verification":"verified"}$p$::jsonb),
    ('clients',$p${"mode":"computed","value":"","suffix":"","note":"From the client showcase on hrremedyindia.com","verification":"verified"}$p$::jsonb),
    ('alumni', $p${"mode":"computed","value":"","suffix":"","note":"From “Our Students are working with”","verification":"verified"}$p$::jsonb),
    ('awards', $p${"visible":true,"note":""}$p$::jsonb)
  ) as t(slug, patch) loop
    update public.content_entries e set published = e.published || r.patch, updated_at = now() where e.source_key = 'claim:' || r.slug and e.status = 'published';
    update public.content_drafts d set data = d.data || r.patch, updated_at = now() where d.entry_id = (select id from public.content_entries where source_key = 'claim:' || r.slug);
  end loop;
end $$;
