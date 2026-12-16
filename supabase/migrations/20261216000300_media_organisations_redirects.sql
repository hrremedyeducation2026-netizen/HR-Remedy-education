-- HR Remedy India Education: media library, organisations (5,000+ logos) and redirects.
-- Bytes live in Storage; metadata lives here. Uploads land in the private `media-drafts`
-- bucket and are copied to a public bucket only when a publisher approves them.

-- ── Media assets ───────────────────────────────────────────────────────────
create type public.media_approval as enum ('pending', 'approved', 'rejected');

create table public.media_assets (
  id              uuid primary key default gen_random_uuid(),
  bucket          text not null check (bucket in ('media-drafts', 'website-media', 'company-logos', 'training-images', 'certificates', 'documents', 'trainers', 'testimonials')),
  object_path     text not null check (char_length(object_path) between 3 and 400 and object_path !~ '\.\.'),
  folder          text not null default 'general' check (folder in ('general', 'logos', 'training', 'certificates', 'documents', 'trainers', 'testimonials')),
  mime_type       text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml', 'application/pdf')),
  width           integer check (width is null or width between 1 and 20000),
  height          integer check (height is null or height between 1 and 20000),
  size_bytes      bigint not null check (size_bytes between 1 and 20971520),
  checksum_sha256 text not null check (checksum_sha256 ~ '^[a-f0-9]{64}$'),
  title           text not null default '' check (char_length(title) <= 200),
  alt_text        text not null default '' check (char_length(alt_text) <= 300),
  caption         text not null default '' check (char_length(caption) <= 500),
  tags            text[] not null default '{}',
  approval        public.media_approval not null default 'pending',
  -- https in production; plain http is accepted only for a loopback host (local development stack).
  public_url      text check (public_url is null or public_url ~ '^https://' or public_url ~ '^http://(127\.0\.0\.1|localhost)(:[0-9]+)?/'),
  approved_by     uuid,
  approved_at     timestamptz,
  uploaded_by     uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  search          tsvector generated always as (to_tsvector('simple', title || ' ' || alt_text || ' ' || caption || ' ' || object_path)) stored,
  unique (bucket, object_path),
  constraint approved_has_public_url check (approval <> 'approved' or public_url is not null)
);
create index media_assets_checksum_idx on public.media_assets (checksum_sha256);
create index media_assets_list_idx on public.media_assets (folder, approval, created_at desc);
create index media_assets_search_idx on public.media_assets using gin (search);
create index media_assets_tags_idx on public.media_assets using gin (tags);

create trigger media_assets_touch before update on public.media_assets
  for each row execute function app.touch_updated_at();
create trigger media_assets_audit after insert or update or delete on public.media_assets
  for each row execute function app.audit_row('approval', 'folder');

-- Only publishers may approve or reject; editors may upload and describe drafts.
create or replace function app.guard_media_approval()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT' and new.approval <> 'pending') or (tg_op = 'UPDATE' and new.approval is distinct from old.approval) then
    if not app.has_role('owner', 'content_manager') and (select auth.role()) <> 'service_role' then
      raise exception 'Only an owner or content manager can approve media' using errcode = 'HR403';
    end if;
    if new.approval = 'approved' then
      new.approved_by := (select auth.uid());
      new.approved_at := now();
    end if;
  end if;
  if tg_op = 'INSERT' then
    new.uploaded_by := coalesce((select auth.uid()), new.uploaded_by);
  end if;
  return new;
end;
$$;
create trigger media_assets_guard before insert or update on public.media_assets
  for each row execute function app.guard_media_approval();

-- ── Organisations ──────────────────────────────────────────────────────────
-- Clients, employers, recruiters and partners are distinct relationship types.
create type public.org_relationship as enum ('client', 'employer', 'recruiter', 'training_partner', 'placement_partner', 'academic_partner', 'tool_vendor');

create table public.organisations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 200),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 140),
  website       text check (website is null or website ~ '^https?://'),
  sector        text check (char_length(sector) <= 120),
  city          text check (char_length(city) <= 120),
  logo_media_id uuid references public.media_assets (id) on delete restrict,
  logo_url      text check (logo_url is null or logo_url ~ '^(/|https://)'),
  status        public.content_status not null default 'draft',
  featured      boolean not null default false,
  sort_order    integer not null default 0,
  source_key    text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  search        tsvector generated always as (to_tsvector('simple', name || ' ' || coalesce(sector, '') || ' ' || coalesce(city, ''))) stored
);
create index organisations_list_idx on public.organisations (status, featured desc, sort_order, name);
create index organisations_search_idx on public.organisations using gin (search);
create index organisations_name_trgm_idx on public.organisations using gin (lower(name) extensions.gin_trgm_ops);
create index organisations_logo_idx on public.organisations (logo_media_id) where logo_media_id is not null;

create table public.organisation_relationships (
  organisation_id uuid not null references public.organisations (id) on delete cascade,
  relationship    public.org_relationship not null,
  featured        boolean not null default false,
  sort_order      integer not null default 0,
  primary key (organisation_id, relationship)
);
create index organisation_relationships_list_idx on public.organisation_relationships (relationship, featured desc, sort_order);

create trigger organisations_touch before update on public.organisations
  for each row execute function app.touch_updated_at();
create trigger organisations_audit after insert or update or delete on public.organisations
  for each row execute function app.audit_row('status', 'featured');

create or replace function app.guard_organisation_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'INSERT' and (new.status <> 'draft' or new.featured))
     or (tg_op = 'UPDATE' and (new.status is distinct from old.status or new.featured is distinct from old.featured)) then
    if not app.has_role('owner', 'content_manager') and (select auth.role()) <> 'service_role' then
      raise exception 'Only an owner or content manager can publish or feature organisations' using errcode = 'HR403';
    end if;
  end if;
  return new;
end;
$$;
create trigger organisations_guard before insert or update on public.organisations
  for each row execute function app.guard_organisation_status();

-- ── Redirects ──────────────────────────────────────────────────────────────
create table public.redirects (
  id          uuid primary key default gen_random_uuid(),
  source_path text not null check (source_path ~ '^/[A-Za-z0-9/_.-]*$' and char_length(source_path) <= 300),
  destination text not null check ((destination ~ '^/[A-Za-z0-9/_.#?=&-]*$' or destination ~ '^https://[A-Za-z0-9.-]+(/[^\s]*)?$') and char_length(destination) <= 500),
  status_code smallint not null default 308 check (status_code in (301, 302, 307, 308)),
  active      boolean not null default true,
  reason      text check (char_length(reason) <= 200),
  created_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index redirects_active_source_key on public.redirects (lower(source_path)) where active;

create or replace function app.validate_redirect()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_final text;
  hops integer := 0;
begin
  new.source_path := app.normalise_path(new.source_path);
  if new.destination like '/%' then
    new.destination := app.normalise_path(new.destination);
  end if;
  if not new.active then
    return new;
  end if;
  if new.source_path ~* '^/(admin|api|_next|auth)(/|$)' or new.source_path ~* '^/google[a-z0-9]+\.html$' or new.source_path in ('/robots.txt', '/sitemap.xml') then
    raise exception 'That path is reserved and cannot be redirected' using errcode = 'HR422';
  end if;
  if lower(new.source_path) = lower(new.destination) then
    raise exception 'A redirect cannot point to itself' using errcode = 'HR422';
  end if;
  if exists (select 1 from public.content_entries e where e.status = 'published' and lower(e.path) = lower(new.source_path)) then
    raise exception 'A published page already uses this source URL' using errcode = 'HR409';
  end if;
  -- Follow the destination to its final target; refuse loops, flatten chains.
  v_final := new.destination;
  loop
    select r.destination into v_final from public.redirects r
     where r.active and r.id <> new.id and lower(r.source_path) = lower(v_final);
    exit when not found;
    hops := hops + 1;
    if lower(v_final) = lower(new.source_path) or hops > 10 then
      raise exception 'This redirect would create a loop' using errcode = 'HR422';
    end if;
    new.destination := v_final;
  end loop;
  new.created_by := coalesce(new.created_by, (select auth.uid()));
  return new;
end;
$$;
create trigger redirects_validate before insert or update on public.redirects
  for each row execute function app.validate_redirect();
create trigger redirects_touch before update on public.redirects
  for each row execute function app.touch_updated_at();
create trigger redirects_audit after insert or update or delete on public.redirects
  for each row execute function app.audit_row('active', 'source_path', 'destination', 'status_code');

-- Re-point redirects that targeted this source so the graph stays one hop deep.
create or replace function app.flatten_redirects()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.active then
    update public.redirects set destination = new.destination
     where active and id <> new.id and lower(destination) = lower(new.source_path);
  end if;
  return null;
end;
$$;
create trigger redirects_flatten after insert or update of destination, active on public.redirects
  for each row execute function app.flatten_redirects();

-- ── Usage references (block deletion of assets still in use) ───────────────
create or replace function public.media_usage_count(p_asset_id uuid)
returns integer
language sql stable security definer set search_path = '' as $$
  with a as (select id, object_path, public_url from public.media_assets where id = p_asset_id)
  select (
    (select count(*) from public.organisations o, a where o.logo_media_id = a.id)
    + (select count(*) from public.content_drafts d, a
        where d.data::text like '%' || a.id::text || '%' or (a.public_url is not null and d.data::text like '%' || a.public_url || '%'))
    + (select count(*) from public.content_entries e, a
        where e.published is not null and (e.published::text like '%' || a.id::text || '%' or (a.public_url is not null and e.published::text like '%' || a.public_url || '%')))
  )::integer
  where app.has_role('owner', 'content_manager', 'editor');
$$;

-- ── RLS and grants ─────────────────────────────────────────────────────────
alter table public.media_assets enable row level security;
alter table public.organisations enable row level security;
alter table public.organisation_relationships enable row level security;
alter table public.redirects enable row level security;

revoke all on public.media_assets, public.organisations, public.organisation_relationships, public.redirects from anon, authenticated;

-- Public: approved media only, without uploader identity.
grant select (id, bucket, object_path, folder, mime_type, width, height, title, alt_text, caption, public_url, approval) on public.media_assets to anon;
grant select, insert, update, delete on public.media_assets to authenticated;
grant select on public.organisations, public.organisation_relationships to anon;
grant select, insert, update, delete on public.organisations, public.organisation_relationships to authenticated;
grant select (id, source_path, destination, status_code, active) on public.redirects to anon;
grant select, insert, update, delete on public.redirects to authenticated;
grant all on public.media_assets, public.organisations, public.organisation_relationships, public.redirects to service_role;

create policy media_public_read on public.media_assets for select to anon
  using (approval = 'approved' and bucket <> 'media-drafts');
create policy media_staff_read on public.media_assets for select to authenticated
  using ((approval = 'approved' and bucket <> 'media-drafts') or (select app.has_role('owner', 'content_manager', 'editor')));
create policy media_staff_insert on public.media_assets for insert to authenticated
  with check ((select app.has_role('owner', 'content_manager', 'editor')) and approval = 'pending' and bucket = 'media-drafts');
create policy media_staff_update on public.media_assets for update to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor')))
  with check ((select app.has_role('owner', 'content_manager', 'editor')));
create policy media_publisher_delete on public.media_assets for delete to authenticated
  using ((select app.has_role('owner', 'content_manager')));

create policy orgs_public_read on public.organisations for select to anon using (status = 'published');
create policy orgs_staff_read on public.organisations for select to authenticated
  using (status = 'published' or (select app.has_role('owner', 'content_manager', 'editor')));
create policy orgs_staff_insert on public.organisations for insert to authenticated
  with check ((select app.has_role('owner', 'content_manager', 'editor')));
create policy orgs_staff_update on public.organisations for update to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor')))
  with check ((select app.has_role('owner', 'content_manager', 'editor')));
create policy orgs_publisher_delete on public.organisations for delete to authenticated
  using ((select app.has_role('owner', 'content_manager')) and status <> 'published');

create policy org_rel_public_read on public.organisation_relationships for select to anon
  using (exists (select 1 from public.organisations o where o.id = organisation_id and o.status = 'published'));
create policy org_rel_staff_read on public.organisation_relationships for select to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor'))
         or exists (select 1 from public.organisations o where o.id = organisation_id and o.status = 'published'));
create policy org_rel_staff_write on public.organisation_relationships for all to authenticated
  using ((select app.has_role('owner', 'content_manager', 'editor')))
  with check ((select app.has_role('owner', 'content_manager', 'editor')));

create policy redirects_public_read on public.redirects for select to anon using (active);
create policy redirects_staff_read on public.redirects for select to authenticated
  using (active or (select app.has_role('owner', 'content_manager', 'editor')));
create policy redirects_publisher_write on public.redirects for all to authenticated
  using ((select app.has_role('owner', 'content_manager')))
  with check ((select app.has_role('owner', 'content_manager')));

revoke all on function public.media_usage_count(uuid) from public, anon;
grant execute on function public.media_usage_count(uuid) to authenticated;
