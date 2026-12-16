-- HR Remedy India Education: staff, roles, audit trail and shared helpers.
-- Additive only. All timestamps are timestamptz (UTC). Helper functions live in the
-- non-exposed `app` schema so they cannot be called through the Data API.

create extension if not exists pg_trgm with schema extensions;

create schema if not exists app;
revoke all on schema app from public;
grant usage on schema app to anon, authenticated, service_role;

-- ── Roles ──────────────────────────────────────────────────────────────────
create type public.staff_role as enum ('owner', 'content_manager', 'editor', 'counsellor');

create table public.staff_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 120),
  email        text not null check (char_length(email) <= 254),
  active       boolean not null default true,
  disabled_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.staff_roles (
  user_id    uuid not null references public.staff_profiles (user_id) on delete cascade,
  role       public.staff_role not null,
  granted_by uuid,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);
create index staff_roles_role_idx on public.staff_roles (role);

-- Roles come only from these tables, never from JWT/user metadata.
create or replace function app.has_role(variadic wanted public.staff_role[])
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_roles r
    join public.staff_profiles p on p.user_id = r.user_id
    where r.user_id = (select auth.uid()) and p.active and r.role = any (wanted)
  );
$$;

create or replace function app.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_roles r
    join public.staff_profiles p on p.user_id = r.user_id
    where r.user_id = (select auth.uid()) and p.active
  );
$$;

-- True when the caller authenticated (password, OTP, TOTP…) within the last `secs` seconds.
-- Used to require fresh sign-in before critical staff changes.
create or replace function app.recent_auth(secs integer default 900)
returns boolean
language sql stable set search_path = ''
as $$
  select exists (
    select 1
    from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) e
    where (e ->> 'timestamp')::bigint >= extract(epoch from now())::bigint - secs
  );
$$;

revoke all on function app.has_role(public.staff_role[]) from public;
revoke all on function app.is_staff() from public;
revoke all on function app.recent_auth(integer) from public;
grant execute on function app.has_role(public.staff_role[]) to authenticated, service_role;
grant execute on function app.is_staff() to authenticated, service_role;
grant execute on function app.recent_auth(integer) to authenticated, service_role;

create or replace function app.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger staff_profiles_touch before update on public.staff_profiles
  for each row execute function app.touch_updated_at();

-- ── Audit trail (append-only) ──────────────────────────────────────────────
create table public.audit_events (
  id          bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  actor_id    uuid,
  action      text not null check (char_length(action) <= 80),
  entity_type text not null check (char_length(entity_type) <= 60),
  entity_id   text check (char_length(entity_id) <= 120),
  summary     jsonb not null default '{}'::jsonb
);
create index audit_events_time_idx on public.audit_events (occurred_at desc);
create index audit_events_entity_idx on public.audit_events (entity_type, entity_id, occurred_at desc);
create index audit_events_actor_idx on public.audit_events (actor_id, occurred_at desc);

create or replace function app.audit(p_action text, p_entity_type text, p_entity_id text, p_summary jsonb default '{}'::jsonb)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.audit_events (actor_id, action, entity_type, entity_id, summary)
  values ((select auth.uid()), p_action, p_entity_type, p_entity_id, coalesce(p_summary, '{}'::jsonb));
$$;
revoke all on function app.audit(text, text, text, jsonb) from public;

create or replace function app.audit_immutable()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Audit history cannot be changed or erased' using errcode = 'HR403';
end;
$$;
create trigger audit_events_no_update before update or delete on public.audit_events
  for each row execute function app.audit_immutable();
create trigger audit_events_no_truncate before truncate on public.audit_events
  for each statement execute function app.audit_immutable();

-- Generic row audit. TG_ARGV lists columns whose before/after values are safe to log
-- (status, role, version…). Every other change is logged by column name only, so no
-- personal data, content bodies, tokens or passwords end up in audit payloads.
create or replace function app.audit_row()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_new jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_old jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_row jsonb := coalesce(v_new, v_old);
  v_changed text[];
  v_values jsonb := '{}'::jsonb;
  v_col text;
  v_id text;
begin
  if tg_op = 'UPDATE' then
    select array_agg(n.key order by n.key) into v_changed
    from jsonb_each(v_new) n
    where n.value is distinct from (v_old -> n.key) and n.key not in ('updated_at', 'search', 'lease_expires_at', 'lease_token');
    if v_changed is null then
      return new;
    end if;
  end if;
  foreach v_col in array coalesce(tg_argv, '{}'::text[]) loop
    if tg_op = 'UPDATE' and (v_new -> v_col) is distinct from (v_old -> v_col) then
      v_values := v_values || jsonb_build_object(v_col, jsonb_build_object('from', v_old -> v_col, 'to', v_new -> v_col));
    elsif tg_op = 'INSERT' and v_new ? v_col then
      v_values := v_values || jsonb_build_object(v_col, v_new -> v_col);
    elsif tg_op = 'DELETE' and v_old ? v_col then
      v_values := v_values || jsonb_build_object(v_col, v_old -> v_col);
    end if;
  end loop;
  v_id := coalesce(v_row ->> 'id', v_row ->> 'entry_id', v_row ->> 'user_id', v_row ->> 'organisation_id');
  insert into public.audit_events (actor_id, action, entity_type, entity_id, summary)
  values (
    (select auth.uid()),
    tg_table_name || '.' || lower(tg_op),
    tg_table_name,
    v_id,
    jsonb_strip_nulls(jsonb_build_object('changed', to_jsonb(v_changed), 'values', nullif(v_values, '{}'::jsonb)))
  );
  return coalesce(new, old);
end;
$$;

-- ── Last active owner guard (transactional) ────────────────────────────────
create or replace function app.guard_last_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_lost boolean := false;
  v_remaining integer;
begin
  if tg_table_name = 'staff_roles' then
    v_lost := old.role = 'owner' and (tg_op = 'DELETE' or new.role <> 'owner');
  elsif tg_table_name = 'staff_profiles' then
    v_lost := old.active and (tg_op = 'DELETE' or not new.active)
      and exists (select 1 from public.staff_roles r where r.user_id = old.user_id and r.role = 'owner');
  end if;
  if not v_lost then
    return null;
  end if;
  -- Serialise owner changes so two concurrent removals cannot both pass.
  perform pg_advisory_xact_lock(hashtext('hrri.staff.last_owner'));
  select count(*) into v_remaining
  from public.staff_roles r join public.staff_profiles p on p.user_id = r.user_id
  where r.role = 'owner' and p.active;
  if v_remaining = 0 then
    raise exception 'At least one active owner is required' using errcode = 'HR409';
  end if;
  return null;
end;
$$;

create trigger staff_roles_last_owner after update or delete on public.staff_roles
  for each row execute function app.guard_last_owner();
create trigger staff_profiles_last_owner after update or delete on public.staff_profiles
  for each row execute function app.guard_last_owner();
create trigger staff_roles_audit after insert or update or delete on public.staff_roles
  for each row execute function app.audit_row('role');
create trigger staff_profiles_audit after insert or update or delete on public.staff_profiles
  for each row execute function app.audit_row('active');

-- ── RLS and grants ─────────────────────────────────────────────────────────
alter table public.staff_profiles enable row level security;
alter table public.staff_roles enable row level security;
alter table public.audit_events enable row level security;

revoke all on public.staff_profiles, public.staff_roles, public.audit_events from anon, authenticated;
grant select on public.staff_profiles, public.staff_roles, public.audit_events to authenticated;
grant all on public.staff_profiles, public.staff_roles to service_role;
grant select, insert on public.audit_events to service_role;

create policy staff_profiles_read on public.staff_profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select app.has_role('owner')));
create policy staff_roles_read on public.staff_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select app.has_role('owner')));
create policy audit_owner_read on public.audit_events for select to authenticated
  using ((select app.has_role('owner')));
-- No insert/update/delete policies: staff changes go through the owner RPCs below.

-- ── Owner staff administration RPCs ────────────────────────────────────────
-- Callers must be active owners who signed in within the last 15 minutes, and may not
-- change their own access (another owner must). The user must already exist in Auth.
create or replace function public.admin_save_staff_member(
  p_user_id uuid,
  p_display_name text,
  p_roles public.staff_role[],
  p_active boolean
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
begin
  if not app.has_role('owner') then
    raise exception 'Only an owner can manage staff' using errcode = 'HR403';
  end if;
  if not app.recent_auth(900) then
    raise exception 'Sign in again to confirm this change' using errcode = 'HR401';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'You cannot change your own access. Ask another owner.' using errcode = 'HR403';
  end if;
  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'No verified Auth user with that id' using errcode = 'HR404';
  end if;
  if p_roles is null or cardinality(p_roles) = 0 then
    raise exception 'Choose at least one role' using errcode = 'HR422';
  end if;

  insert into public.staff_profiles (user_id, display_name, email, active, disabled_at)
  values (p_user_id, left(btrim(p_display_name), 120), v_email, p_active, case when p_active then null else now() end)
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        email = excluded.email,
        active = excluded.active,
        disabled_at = case when excluded.active then null else coalesce(public.staff_profiles.disabled_at, now()) end;

  delete from public.staff_roles where user_id = p_user_id and role <> all (p_roles);
  insert into public.staff_roles (user_id, role, granted_by)
  select p_user_id, r, (select auth.uid()) from unnest(p_roles) r
  on conflict (user_id, role) do nothing;
end;
$$;

-- Directory of active staff names for assignment pickers and edit history.
create or replace function public.staff_directory()
returns table (user_id uuid, display_name text, roles public.staff_role[])
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name, array_agg(r.role order by r.role)
  from public.staff_profiles p join public.staff_roles r on r.user_id = p.user_id
  where p.active and app.is_staff()
  group by p.user_id, p.display_name
  order by p.display_name;
$$;

-- The signed-in caller's own staff record (used by server-side guards).
create or replace function public.my_staff_access()
returns table (user_id uuid, display_name text, active boolean, roles public.staff_role[])
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name, p.active, coalesce(array_agg(r.role order by r.role) filter (where r.role is not null), '{}')
  from public.staff_profiles p left join public.staff_roles r on r.user_id = p.user_id
  where p.user_id = (select auth.uid())
  group by p.user_id, p.display_name, p.active;
$$;

revoke all on function public.admin_save_staff_member(uuid, text, public.staff_role[], boolean) from public, anon;
revoke all on function public.staff_directory() from public, anon;
revoke all on function public.my_staff_access() from public, anon;
grant execute on function public.admin_save_staff_member(uuid, text, public.staff_role[], boolean) to authenticated;
grant execute on function public.staff_directory() to authenticated;
grant execute on function public.my_staff_access() to authenticated;
