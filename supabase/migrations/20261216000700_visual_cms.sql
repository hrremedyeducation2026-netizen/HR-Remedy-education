-- HR Remedy India Education: visual CMS support (forward only; earlier migrations are unchanged).
--
-- Adds a dependency check and a guarded hard delete for never-published drafts. Archive remains the
-- normal, reversible removal action. Page layouts live in the existing content_drafts/content_entries
-- documents (`layout` key, validated on the server), so no table changes are needed.
-- Reversal: supabase/rollback/20261216000700_visual_cms_rollback.sql (drops both functions only).

-- What still points at an entry: child records, other documents that reference its slug or URL,
-- and redirects that send visitors to its URL. Staff with content access only.
create or replace function public.cms_entry_dependencies(p_entry_id uuid)
returns table (ref_id uuid, ref_kind public.content_kind, ref_slug text, reason text)
language plpgsql stable security definer set search_path = '' as $$
declare
  e public.content_entries;
  v_slug_json text;
  v_href_json text;
begin
  perform app.require_role('owner', 'content_manager', 'editor');
  select * into e from public.content_entries where id = p_entry_id;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  v_slug_json := to_jsonb(e.slug)::text;
  v_href_json := case when e.path is not null then '"href": ' || to_jsonb(e.path)::text end;

  return query
    select c.id, c.kind, c.slug, 'Is filed under this item'::text
      from public.content_entries c where c.parent_id = e.id
    union all
    select d.entry_id, x.kind, x.slug,
           case when v_href_json is not null and d.data::text like '%' || v_href_json || '%' then 'Links to its page' else 'Lists it as related or featured' end
      from public.content_drafts d join public.content_entries x on x.id = d.entry_id
     where d.entry_id <> e.id and x.status <> 'archived'
       and ((v_href_json is not null and d.data::text like '%' || v_href_json || '%')
            or (e.kind in ('programme', 'category', 'article') and (
                  coalesce(d.data -> 'relatedSlugs', '[]'::jsonb) @> jsonb_build_array(e.slug)
               or coalesce(d.data -> 'featuredProgrammes', '[]'::jsonb) @> jsonb_build_array(e.slug)
               or coalesce(d.data -> 'programmeSlugs', '[]'::jsonb) @> jsonb_build_array(e.slug)
               or coalesce(d.data -> 'relatedProgrammes', '[]'::jsonb) @> jsonb_build_array(e.slug))))
    union all
    select r.id, null::public.content_kind, r.source_path, 'A redirect sends visitors here'
      from public.redirects r where e.path is not null and r.active and lower(r.destination) = lower(e.path);
end;
$$;

-- Permanently removes a draft that was never published and that nothing depends on.
-- Anything that has ever been live keeps its history: archive it instead.
create or replace function public.cms_delete_unpublished_entry(p_entry_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  e public.content_entries;
begin
  perform app.require_role('owner', 'content_manager');
  select * into e from public.content_entries where id = p_entry_id for update;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  if e.first_published_at is not null or e.status = 'published' or exists (select 1 from public.content_revisions r where r.entry_id = e.id) then
    raise exception 'This item has been published before. Archive it instead; its history is kept.' using errcode = 'HR422';
  end if;
  if e.kind = 'setting' then
    raise exception 'Site settings cannot be deleted' using errcode = 'HR422';
  end if;
  if exists (select 1 from public.cms_entry_dependencies(e.id)) then
    raise exception 'Other content still depends on this item. Remove those links first.' using errcode = 'HR422';
  end if;
  delete from public.content_drafts where entry_id = e.id;
  delete from public.content_entries where id = e.id;
  return jsonb_build_object('id', e.id, 'kind', e.kind, 'slug', e.slug);
end;
$$;

revoke all on function public.cms_entry_dependencies(uuid) from public, anon;
revoke all on function public.cms_delete_unpublished_entry(uuid) from public, anon;
grant execute on function public.cms_entry_dependencies(uuid) to authenticated;
grant execute on function public.cms_delete_unpublished_entry(uuid) to authenticated;
