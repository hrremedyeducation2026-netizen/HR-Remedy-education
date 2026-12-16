-- HR Remedy India Education: versioned CMS content.
--
-- One consolidated, typed document store for editorial content:
--   content_entries   = the live (published) record + routing columns. Anonymous users may
--                       read published rows only. No draft data is stored here.
--   content_drafts    = the working copy (staff only), with an optimistic-concurrency version.
--   content_revisions = immutable published snapshots for history and rollback.
-- Payload shape per kind is validated on the server (zod) before any RPC call; the
-- database adds size and "no executable markup" guards as defence in depth.
-- Every mutation goes through security-definer RPCs that check staff roles.

create type public.content_status as enum ('draft', 'published', 'archived');
create type public.content_kind as enum (
  'page', 'category', 'programme', 'landing_page', 'article', 'article_category',
  'faq', 'testimonial', 'success_story', 'trainer', 'certification', 'award', 'metric', 'setting'
);

create table public.content_entries (
  id                 uuid primary key default gen_random_uuid(),
  kind               public.content_kind not null,
  slug               text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  path               text check (path is null or (path ~ '^/[A-Za-z0-9/_-]*$' and path !~ '//' and (path = '/' or path !~ '/$') and char_length(path) <= 300)),
  parent_id          uuid references public.content_entries (id) on delete restrict,
  sort_order         integer not null default 0,
  featured           boolean not null default false,
  status             public.content_status not null default 'draft',
  published          jsonb check (published is null or jsonb_typeof(published) = 'object'),
  published_version  integer,
  published_at       timestamptz,
  first_published_at timestamptz,
  source_key         text unique check (char_length(source_key) <= 200),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint published_requires_payload check (status <> 'published' or published is not null)
);
create unique index content_entries_kind_parent_slug_key on public.content_entries (kind, parent_id, slug) nulls not distinct;
create unique index content_entries_live_path_key on public.content_entries (lower(path)) where path is not null and status <> 'archived';
create index content_entries_public_idx on public.content_entries (kind, status, sort_order);
create index content_entries_parent_idx on public.content_entries (parent_id, status, sort_order);
create index content_entries_path_idx on public.content_entries (path) where status = 'published';

create table public.content_drafts (
  entry_id   uuid primary key references public.content_entries (id) on delete restrict,
  data       jsonb not null check (jsonb_typeof(data) = 'object'),
  version    integer not null default 1 check (version > 0),
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search     tsvector generated always as (
    to_tsvector('simple', coalesce(data ->> 'title', '') || ' ' || coalesce(data ->> 'name', '') || ' ' || coalesce(data ->> 'slug', '') || ' ' || coalesce(data ->> 'question', ''))
  ) stored
);
create index content_drafts_search_idx on public.content_drafts using gin (search);
create index content_drafts_updated_idx on public.content_drafts (updated_at desc);

create table public.content_revisions (
  id         uuid primary key default gen_random_uuid(),
  entry_id   uuid not null references public.content_entries (id) on delete restrict,
  version    integer not null,
  data       jsonb not null,
  action     text not null check (action in ('publish', 'rollback', 'import')),
  slug       text,
  path       text,
  note       text check (char_length(note) <= 300),
  created_by uuid,
  created_at timestamptz not null default now(),
  unique (entry_id, version)
);
create index content_revisions_entry_idx on public.content_revisions (entry_id, created_at desc);

create trigger content_entries_touch before update on public.content_entries
  for each row execute function app.touch_updated_at();

-- Defence in depth: reject oversized payloads and executable markup anywhere in a document.
create or replace function app.guard_content_payload()
returns trigger language plpgsql set search_path = '' as $$
begin
  if pg_column_size(new.data) > 400000 then
    raise exception 'Content is too large to save' using errcode = 'HR422';
  end if;
  if new.data::text ~* '<\s*(script|iframe|object|embed|style)|javascript:|\bon[a-z]+\s*=' then
    raise exception 'Content may not contain scripts, embedded frames, styles or event handlers' using errcode = 'HR422';
  end if;
  return new;
end;
$$;
create trigger content_drafts_guard before insert or update of data on public.content_drafts
  for each row execute function app.guard_content_payload();

create trigger content_entries_audit after insert or update or delete on public.content_entries
  for each row execute function app.audit_row('status', 'published_version', 'slug', 'path');
create trigger content_drafts_audit after update on public.content_drafts
  for each row execute function app.audit_row('version');

-- ── Helpers ────────────────────────────────────────────────────────────────
create or replace function app.normalise_path(p text)
returns text language sql immutable set search_path = '' as $$
  select case
    when p is null or btrim(p) = '' then null
    else coalesce(nullif(regexp_replace(regexp_replace('/' || btrim(split_part(split_part(p, '?', 1), '#', 1)), '/{2,}', '/', 'g'), '/+$', ''), ''), '/')
  end;
$$;

create or replace function app.entry_path(p_kind public.content_kind, p_slug text, p_parent uuid, p_data jsonb)
returns text language plpgsql stable set search_path = '' as $$
declare
  v_parent_slug text;
begin
  case p_kind
    when 'page', 'landing_page' then
      return app.normalise_path(p_data ->> 'path');
    when 'category' then
      return '/training/' || p_slug;
    when 'programme' then
      select e.slug into v_parent_slug from public.content_entries e where e.id = p_parent;
      return '/training/' || v_parent_slug || '/' || p_slug;
    when 'article' then
      return '/blog/' || p_slug;
    else
      return null;
  end case;
end;
$$;

create or replace function app.require_role(variadic wanted public.staff_role[])
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.has_role(variadic wanted) then
    raise exception 'You do not have permission for this action' using errcode = 'HR403';
  end if;
end;
$$;

create or replace function app.editor_roles_for(p_kind public.content_kind)
returns public.staff_role[] language sql immutable set search_path = '' as $$
  -- Settings (contact details, menus, playlist) are restricted to publishers.
  select case when p_kind = 'setting' then array['owner', 'content_manager']::public.staff_role[]
              else array['owner', 'content_manager', 'editor']::public.staff_role[] end;
$$;

-- ── Draft RPCs ─────────────────────────────────────────────────────────────
create or replace function public.cms_create_entry(p_kind public.content_kind, p_parent_id uuid, p_data jsonb)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_slug text := p_data ->> 'slug';
begin
  perform app.require_role(variadic app.editor_roles_for(p_kind));
  if p_kind = 'programme' and (p_parent_id is null or not exists (
      select 1 from public.content_entries c where c.id = p_parent_id and c.kind = 'category')) then
    raise exception 'A programme needs a training category' using errcode = 'HR422';
  end if;
  insert into public.content_entries (kind, slug, parent_id, sort_order, featured)
  values (p_kind, v_slug, p_parent_id, coalesce((p_data ->> 'sortOrder')::integer, 0), coalesce((p_data ->> 'featured')::boolean, false))
  returning id into v_id;
  insert into public.content_drafts (entry_id, data, created_by, updated_by)
  values (v_id, p_data, (select auth.uid()), (select auth.uid()));
  return v_id;
end;
$$;

create or replace function public.cms_save_draft(p_entry_id uuid, p_expected_version integer, p_data jsonb)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_entry public.content_entries;
  v_version integer;
begin
  select * into v_entry from public.content_entries where id = p_entry_id;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  perform app.require_role(variadic app.editor_roles_for(v_entry.kind));
  if v_entry.status = 'archived' then
    raise exception 'Restore this item before editing it' using errcode = 'HR422';
  end if;
  update public.content_drafts
     set data = p_data, version = version + 1, updated_by = (select auth.uid()), updated_at = now()
   where entry_id = p_entry_id and version = p_expected_version
  returning version into v_version;
  if v_version is null then
    raise exception 'Someone else saved this item after you opened it. Reload to see their changes.' using errcode = 'HR409';
  end if;
  return v_version;
end;
$$;

create or replace function public.cms_duplicate_entry(p_entry_id uuid)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_entry public.content_entries;
  v_data jsonb;
  v_slug text;
  n integer := 1;
begin
  select * into v_entry from public.content_entries where id = p_entry_id;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  select data into v_data from public.content_drafts where entry_id = p_entry_id;
  loop
    v_slug := left(v_entry.slug, 110) || '-copy' || case when n > 1 then '-' || n else '' end;
    exit when not exists (select 1 from public.content_entries e where e.kind = v_entry.kind and e.parent_id is not distinct from v_entry.parent_id and e.slug = v_slug);
    n := n + 1;
  end loop;
  v_data := v_data || jsonb_build_object('slug', v_slug);
  if v_data ? 'title' then v_data := v_data || jsonb_build_object('title', (v_data ->> 'title') || ' (copy)'); end if;
  if v_data ? 'path' then v_data := v_data - 'path'; end if;
  return public.cms_create_entry(v_entry.kind, v_entry.parent_id, v_data);
end;
$$;

-- ── Publishing (atomic) ────────────────────────────────────────────────────
create or replace function app.add_system_redirect(p_from text, p_to text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_from is null or p_to is null or lower(p_from) = lower(p_to) then
    return;
  end if;
  -- Re-point existing redirects at the new destination first (no chains).
  update public.redirects set destination = p_to, updated_at = now()
   where active and lower(destination) = lower(p_from);
  insert into public.redirects (source_path, destination, status_code, reason, created_by)
  values (p_from, p_to, 308, 'Automatic: URL changed on publish', (select auth.uid()))
  on conflict do nothing;
end;
$$;

create or replace function app.publish_internal(p_entry_id uuid, p_expected_version integer, p_action text, p_note text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  e public.content_entries;
  d public.content_drafts;
  v_slug text;
  v_path text;
  v_old_path text;
  c record;
  v_child_path text;
begin
  select * into e from public.content_entries where id = p_entry_id for update;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  select * into d from public.content_drafts where entry_id = p_entry_id for update;
  if p_expected_version is not null and d.version <> p_expected_version then
    raise exception 'This item changed after you opened it. Reload before publishing.' using errcode = 'HR409';
  end if;
  if e.status = 'archived' then
    raise exception 'Restore this item before publishing it' using errcode = 'HR422';
  end if;
  if e.kind = 'programme' and not exists (select 1 from public.content_entries c2 where c2.id = e.parent_id and c2.status = 'published') then
    raise exception 'Publish the training category before its programmes' using errcode = 'HR422';
  end if;

  v_slug := coalesce(d.data ->> 'slug', e.slug);
  v_path := app.entry_path(e.kind, v_slug, e.parent_id, d.data);
  v_old_path := case when e.published is not null then e.path end;

  -- A live page now owns this URL: retire any redirect that used it as a source.
  if v_path is not null then
    update public.redirects set active = false, updated_at = now() where active and lower(source_path) = lower(v_path);
  end if;

  update public.content_entries
     set slug = v_slug,
         path = v_path,
         sort_order = coalesce((d.data ->> 'sortOrder')::integer, e.sort_order),
         featured = coalesce((d.data ->> 'featured')::boolean, e.featured),
         status = 'published',
         published = d.data,
         published_version = d.version,
         published_at = now(),
         first_published_at = coalesce(e.first_published_at, now())
   where id = e.id;

  insert into public.content_revisions (entry_id, version, data, action, slug, path, note, created_by)
  values (e.id, d.version, d.data, p_action, v_slug, v_path, left(p_note, 300), (select auth.uid()))
  on conflict (entry_id, version) do nothing;

  if v_old_path is not null and v_path is not null and lower(v_old_path) <> lower(v_path) then
    perform app.add_system_redirect(v_old_path, v_path);
  end if;

  -- A category URL change moves every programme under it.
  if e.kind = 'category' and lower(coalesce(v_old_path, '')) <> lower(coalesce(v_path, '')) then
    for c in select id, slug, path, status from public.content_entries where parent_id = e.id and kind = 'programme' loop
      v_child_path := '/training/' || v_slug || '/' || c.slug;
      if c.path is not null then
        update public.content_entries set path = v_child_path where id = c.id;
        if c.status = 'published' then
          perform app.add_system_redirect(c.path, v_child_path);
        end if;
      end if;
    end loop;
  end if;

  return jsonb_build_object('id', e.id, 'kind', e.kind, 'path', v_path, 'oldPath', v_old_path, 'version', d.version);
end;
$$;

create or replace function public.cms_publish_entry(p_entry_id uuid, p_expected_version integer, p_note text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform app.require_role('owner', 'content_manager');
  return app.publish_internal(p_entry_id, p_expected_version, 'publish', p_note);
end;
$$;

create or replace function public.cms_rollback_entry(p_entry_id uuid, p_revision_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_data jsonb;
  v_version integer;
begin
  perform app.require_role('owner', 'content_manager');
  select data into v_data from public.content_revisions where id = p_revision_id and entry_id = p_entry_id;
  if v_data is null then
    raise exception 'Version not found' using errcode = 'HR404';
  end if;
  update public.content_drafts
     set data = v_data, version = version + 1, updated_by = (select auth.uid()), updated_at = now()
   where entry_id = p_entry_id
  returning version into v_version;
  return app.publish_internal(p_entry_id, v_version, 'rollback', 'Rolled back');
end;
$$;

create or replace function public.cms_set_status(p_entry_id uuid, p_status public.content_status)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  e public.content_entries;
begin
  perform app.require_role('owner', 'content_manager');
  if p_status = 'published' then
    raise exception 'Use publish to make content live' using errcode = 'HR422';
  end if;
  select * into e from public.content_entries where id = p_entry_id for update;
  if not found then
    raise exception 'Content not found' using errcode = 'HR404';
  end if;
  -- Archiving a category with live programmes would orphan them.
  if p_status <> 'published' and e.kind = 'category' and exists (
      select 1 from public.content_entries c where c.parent_id = e.id and c.status = 'published') then
    raise exception 'Unpublish or archive this category''s programmes first' using errcode = 'HR422';
  end if;
  update public.content_entries set status = p_status where id = p_entry_id;
  return jsonb_build_object('id', e.id, 'kind', e.kind, 'path', e.path, 'status', p_status);
end;
$$;

create or replace function public.cms_reorder(p_ids uuid[])
returns void
language plpgsql security definer set search_path = '' as $$
declare
  i integer;
begin
  perform app.require_role('owner', 'content_manager');
  for i in 1 .. coalesce(array_length(p_ids, 1), 0) loop
    update public.content_entries set sort_order = i * 10 where id = p_ids[i];
    update public.content_drafts
       set data = data || jsonb_build_object('sortOrder', i * 10), version = version + 1, updated_by = (select auth.uid()), updated_at = now()
     where entry_id = p_ids[i];
    update public.content_entries set published = published || jsonb_build_object('sortOrder', i * 10)
     where id = p_ids[i] and published is not null;
  end loop;
end;
$$;

-- ── RLS and grants ─────────────────────────────────────────────────────────
alter table public.content_entries enable row level security;
alter table public.content_drafts enable row level security;
alter table public.content_revisions enable row level security;

revoke all on public.content_entries, public.content_drafts, public.content_revisions from anon, authenticated;
grant select on public.content_entries to anon, authenticated;
grant select on public.content_drafts, public.content_revisions to authenticated;
grant all on public.content_entries, public.content_drafts, public.content_revisions to service_role;

create policy content_public_read on public.content_entries for select to anon
  using (status = 'published');
create policy content_staff_read on public.content_entries for select to authenticated
  using (status = 'published' or (select app.has_role('owner', 'content_manager', 'editor')));
create policy drafts_staff_read on public.content_drafts for select to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor')));
create policy revisions_staff_read on public.content_revisions for select to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor')));

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.cms_create_entry(public.content_kind, uuid, jsonb)',
    'public.cms_save_draft(uuid, integer, jsonb)',
    'public.cms_duplicate_entry(uuid)',
    'public.cms_publish_entry(uuid, integer, text)',
    'public.cms_rollback_entry(uuid, uuid)',
    'public.cms_set_status(uuid, public.content_status)',
    'public.cms_reorder(uuid[])'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;
revoke all on function app.publish_internal(uuid, integer, text, text) from public;
revoke all on function app.add_system_redirect(text, text) from public;
revoke all on function app.require_role(public.staff_role[]) from public;
grant execute on function app.require_role(public.staff_role[]) to authenticated;
