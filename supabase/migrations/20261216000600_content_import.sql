-- HR Remedy India Education: repeatable, transactional content import (server/CLI only).
-- Each call imports one batch in a single transaction. Rows are keyed by source_key:
-- an existing key is never duplicated and never overwritten, so CMS edits always win.

create or replace function public.cms_import_batch(p_items jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  it jsonb;
  v_id uuid;
  v_parent uuid;
  v_status public.content_status;
  v_inserted integer := 0;
  v_skipped integer := 0;
  v_at timestamptz;
begin
  for it in select * from jsonb_array_elements(p_items) loop
    if exists (select 1 from public.content_entries e where e.source_key = it ->> 'source_key') then
      v_skipped := v_skipped + 1;
      continue;
    end if;
    v_parent := null;
    if it ? 'parent_source_key' then
      select e.id into v_parent from public.content_entries e where e.source_key = it ->> 'parent_source_key';
      if v_parent is null then
        raise exception 'Parent % is missing for %', it ->> 'parent_source_key', it ->> 'source_key' using errcode = 'HR422';
      end if;
    end if;
    v_status := (it ->> 'status')::public.content_status;
    v_at := coalesce((it ->> 'published_at')::timestamptz, now());
    insert into public.content_entries (kind, slug, path, parent_id, sort_order, featured, status, published, published_version, published_at, first_published_at, source_key)
    values (
      (it ->> 'kind')::public.content_kind,
      it ->> 'slug',
      nullif(it ->> 'path', ''),
      v_parent,
      coalesce((it ->> 'sort_order')::integer, 0),
      coalesce((it ->> 'featured')::boolean, false),
      v_status,
      case when v_status = 'published' then it -> 'data' end,
      case when v_status = 'published' then 1 end,
      case when v_status = 'published' then v_at end,
      case when v_status = 'published' then v_at end,
      it ->> 'source_key'
    )
    returning id into v_id;
    insert into public.content_drafts (entry_id, data, version) values (v_id, it -> 'data', 1);
    if v_status = 'published' then
      insert into public.content_revisions (entry_id, version, data, action, slug, path, note)
      values (v_id, 1, it -> 'data', 'import', it ->> 'slug', nullif(it ->> 'path', ''), 'Imported from repository content');
    end if;
    v_inserted := v_inserted + 1;
  end loop;
  return jsonb_build_object('inserted', v_inserted, 'skipped', v_skipped);
end;
$$;

create or replace function public.org_import_batch(p_items jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  it jsonb;
  v_id uuid;
  rel text;
  v_inserted integer := 0;
  v_skipped integer := 0;
begin
  for it in select * from jsonb_array_elements(p_items) loop
    if exists (select 1 from public.organisations o where o.source_key = it ->> 'source_key' or o.slug = it ->> 'slug') then
      v_skipped := v_skipped + 1;
      continue;
    end if;
    insert into public.organisations (name, slug, website, sector, logo_url, status, featured, sort_order, source_key)
    values (it ->> 'name', it ->> 'slug', nullif(it ->> 'website', ''), nullif(it ->> 'sector', ''), nullif(it ->> 'logo_url', ''),
            coalesce((it ->> 'status')::public.content_status, 'draft'), coalesce((it ->> 'featured')::boolean, false),
            coalesce((it ->> 'sort_order')::integer, 0), it ->> 'source_key')
    returning id into v_id;
    for rel in select jsonb_array_elements_text(coalesce(it -> 'relationships', '[]'::jsonb)) loop
      insert into public.organisation_relationships (organisation_id, relationship, sort_order)
      values (v_id, rel::public.org_relationship, coalesce((it ->> 'sort_order')::integer, 0))
      on conflict do nothing;
    end loop;
    v_inserted := v_inserted + 1;
  end loop;
  return jsonb_build_object('inserted', v_inserted, 'skipped', v_skipped);
end;
$$;

revoke all on function public.cms_import_batch(jsonb) from public, anon, authenticated;
revoke all on function public.org_import_batch(jsonb) from public, anon, authenticated;
grant execute on function public.cms_import_batch(jsonb) to service_role;
grant execute on function public.org_import_batch(jsonb) to service_role;
