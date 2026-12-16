-- HR Remedy India Education: enquiries (leads), history, private notes, notification
-- outbox and persistent rate limits.
-- Anonymous users have NO access to any of these tables. Public enquiries enter only
-- through public.submit_lead(), which only the server (service_role) may execute.

create type public.lead_status as enum ('new', 'contacted', 'follow_up', 'interested', 'enrolled', 'closed', 'invalid');
create type public.callback_window as enum ('morning', 'afternoon', 'evening', 'anytime');

create or replace function app.new_lead_reference()
returns text language sql volatile set search_path = '' as $$
  -- Non-sequential, unguessable public reference, e.g. HRE-7K3Q9XPA.
  select 'HRE-' || upper(substr(translate(encode(extensions.gen_random_bytes(15), 'base64'), '+/=0O1Il', ''), 1, 8));
$$;

create table public.leads (
  id                   uuid primary key default gen_random_uuid(),
  reference            text not null unique default app.new_lead_reference(),
  idempotency_key      uuid not null unique,
  full_name            text not null check (char_length(full_name) between 2 and 80),
  mobile_e164          text not null check (mobile_e164 ~ '^\+91[6-9][0-9]{9}$'),
  email                text check (email is null or (char_length(email) <= 160 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$')),
  programme_entry_id   uuid references public.content_entries (id) on delete restrict,
  programme_label      text not null default 'Not sure yet – help me choose' check (char_length(programme_label) <= 200),
  learning_mode        text check (learning_mode in ('Classroom', 'Live online', 'Hybrid', 'No preference')),
  city                 text check (char_length(city) <= 80),
  callback_window      public.callback_window,
  message              text check (char_length(message) <= 1500),
  consent_given        boolean not null default false,
  consent_at           timestamptz,
  consent_text_version text check (char_length(consent_text_version) <= 40),
  enquiry_type         text not null default 'enquiry' check (enquiry_type in ('enquiry', 'counselling', 'contact', 'callback', 'brochure', 'syllabus', 'placement', 'fee')),
  source_form          text not null check (char_length(source_form) <= 120),
  source_route         text check (char_length(source_route) <= 300),
  campaign             jsonb not null default '{}'::jsonb check (jsonb_typeof(campaign) = 'object' and pg_column_size(campaign) < 4000),
  status               public.lead_status not null default 'new',
  assignee_id          uuid references public.staff_profiles (user_id) on delete set null,
  next_follow_up_at    timestamptz,
  likely_duplicate_of  uuid references public.leads (id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint consent_evidence check (not consent_given or consent_at is not null)
);
create index leads_queue_idx on public.leads (status, created_at desc);
create index leads_assignee_idx on public.leads (assignee_id, status, created_at desc);
create index leads_follow_up_idx on public.leads (next_follow_up_at) where status not in ('enrolled', 'closed', 'invalid') and next_follow_up_at is not null;
create index leads_mobile_idx on public.leads (mobile_e164, created_at desc);
create index leads_email_idx on public.leads (lower(email)) where email is not null;
create index leads_programme_idx on public.leads (programme_entry_id, created_at desc);
create index leads_created_idx on public.leads (created_at desc);
create index leads_name_trgm_idx on public.leads using gin (lower(full_name) extensions.gin_trgm_ops);

create table public.lead_events (
  id          bigint generated always as identity primary key,
  lead_id     uuid not null references public.leads (id) on delete restrict,
  occurred_at timestamptz not null default now(),
  actor_id    uuid,
  kind        text not null check (kind in ('created', 'repeat_submission', 'status', 'assignment', 'follow_up', 'note', 'notification', 'retry')),
  from_value  text check (char_length(from_value) <= 120),
  to_value    text check (char_length(to_value) <= 120)
);
create index lead_events_lead_idx on public.lead_events (lead_id, occurred_at);

create table public.lead_notes (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid not null references public.leads (id) on delete restrict,
  author_id  uuid not null,
  body       text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at);

create table public.notification_outbox (
  id              uuid primary key default gen_random_uuid(),
  event_key       text not null unique check (char_length(event_key) <= 200),
  lead_id         uuid not null references public.leads (id) on delete restrict,
  purpose         text not null check (purpose in ('staff_enquiry', 'student_acknowledgement')),
  status          text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'failed', 'uncertain', 'suppressed')),
  attempts        integer not null default 0,
  max_attempts    integer not null default 6,
  next_attempt_at timestamptz not null default now(),
  lease_expires_at timestamptz,
  lease_token     uuid,
  provider        text,
  provider_status integer,
  last_error      text check (char_length(last_error) <= 300),
  sent_at         timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index notification_outbox_due_idx on public.notification_outbox (status, next_attempt_at);
create index notification_outbox_lead_idx on public.notification_outbox (lead_id);

create table public.rate_limits (
  key          text primary key check (char_length(key) <= 200),
  window_start timestamptz not null,
  hits         integer not null
);

create trigger leads_touch before update on public.leads
  for each row execute function app.touch_updated_at();
create trigger outbox_touch before update on public.notification_outbox
  for each row execute function app.touch_updated_at();
create trigger leads_audit after update on public.leads
  for each row execute function app.audit_row('status', 'assignee_id');

-- ── Visibility helper ──────────────────────────────────────────────────────
create or replace function app.can_see_lead(p_lead_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select app.has_role('owner')
      or (app.has_role('counsellor') and exists (
            select 1 from public.leads l where l.id = p_lead_id and l.assignee_id = (select auth.uid())));
$$;
revoke all on function app.can_see_lead(uuid) from public;
grant execute on function app.can_see_lead(uuid) to authenticated;

-- ── Intake (server only) ───────────────────────────────────────────────────
-- Inserts the lead, its history row and its notification events in one transaction.
-- Re-sending the same idempotency key returns the original reference without
-- creating a second lead or second notification.
create or replace function public.submit_lead(p jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_ref text;
  v_dup uuid;
  v_email text := nullif(btrim(p ->> 'email'), '');
  v_mobile text := p ->> 'mobile_e164';
  v_key uuid := (p ->> 'idempotency_key')::uuid;
begin
  select l.id, l.reference into v_id, v_ref from public.leads l where l.idempotency_key = v_key;
  if v_id is not null then
    return jsonb_build_object('reference', v_ref, 'created', false);
  end if;

  select l.id into v_dup from public.leads l
   where l.mobile_e164 = v_mobile and l.created_at > now() - interval '90 days'
   order by l.created_at desc limit 1;

  insert into public.leads (
    idempotency_key, full_name, mobile_e164, email, programme_entry_id, programme_label, learning_mode, city,
    callback_window, message, consent_given, consent_at, consent_text_version, enquiry_type, source_form,
    source_route, campaign, likely_duplicate_of
  ) values (
    v_key,
    p ->> 'full_name',
    v_mobile,
    v_email,
    nullif(p ->> 'programme_entry_id', '')::uuid,
    coalesce(nullif(p ->> 'programme_label', ''), 'Not sure yet – help me choose'),
    nullif(p ->> 'learning_mode', ''),
    nullif(p ->> 'city', ''),
    nullif(p ->> 'callback_window', '')::public.callback_window,
    nullif(p ->> 'message', ''),
    coalesce((p ->> 'consent_given')::boolean, false),
    case when coalesce((p ->> 'consent_given')::boolean, false) then now() end,
    nullif(p ->> 'consent_text_version', ''),
    coalesce(nullif(p ->> 'enquiry_type', ''), 'enquiry'),
    p ->> 'source_form',
    nullif(p ->> 'source_route', ''),
    coalesce(p -> 'campaign', '{}'::jsonb),
    v_dup
  )
  on conflict (idempotency_key) do nothing
  returning id, reference into v_id, v_ref;

  if v_id is null then
    -- A concurrent request with the same key won the race.
    select l.reference into v_ref from public.leads l where l.idempotency_key = v_key;
    return jsonb_build_object('reference', v_ref, 'created', false);
  end if;

  insert into public.lead_events (lead_id, kind, to_value) values (v_id, case when v_dup is null then 'created' else 'repeat_submission' end, 'new');

  insert into public.notification_outbox (event_key, lead_id, purpose, status)
  values ('lead:' || v_id || ':staff_enquiry', v_id, 'staff_enquiry', case when coalesce((p ->> 'suppress_email')::boolean, false) then 'suppressed' else 'pending' end);

  if v_email is not null and coalesce((p ->> 'student_ack_allowed')::boolean, false) then
    insert into public.notification_outbox (event_key, lead_id, purpose, status)
    values ('lead:' || v_id || ':student_acknowledgement', v_id, 'student_acknowledgement', case when coalesce((p ->> 'suppress_email')::boolean, false) then 'suppressed' else 'pending' end);
  end if;

  return jsonb_build_object('reference', v_ref, 'created', true, 'lead_id', v_id);
end;
$$;

-- Fixed-window persistent rate limit; returns true when the request is allowed.
create or replace function public.hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  delete from public.rate_limits where window_start < now() - interval '1 day' and random() < 0.01;
  return v_hits <= p_limit;
end;
$$;

-- ── Outbox processing (server only) ────────────────────────────────────────
-- Claims due events with a lease. An expired lease means a previous attempt may have
-- reached the provider: it is marked 'uncertain' instead of being re-sent automatically.
create or replace function public.claim_notifications(p_limit integer default 10, p_lead_id uuid default null, p_lease_seconds integer default 90)
returns table (id uuid, lead_id uuid, purpose text, lease_token uuid, attempts integer)
language plpgsql security definer set search_path = '' as $$
begin
  update public.notification_outbox o
     set status = 'uncertain', last_error = 'Attempt did not report back before its lease expired', lease_token = null
   where o.status = 'processing' and o.lease_expires_at < now();

  return query
  with due as (
    select o.id from public.notification_outbox o
     where o.status = 'pending' and o.next_attempt_at <= now()
       and (p_lead_id is null or o.lead_id = p_lead_id)
     order by o.next_attempt_at
     limit greatest(1, least(p_limit, 50))
     for update skip locked
  )
  update public.notification_outbox o
     set status = 'processing', attempts = o.attempts + 1, lease_token = gen_random_uuid(),
         lease_expires_at = now() + make_interval(secs => p_lease_seconds)
    from due where o.id = due.id
  returning o.id, o.lead_id, o.purpose, o.lease_token, o.attempts;
end;
$$;

create or replace function public.complete_notification(p_id uuid, p_lease_token uuid, p_outcome text, p_provider text, p_provider_status integer, p_error text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  o public.notification_outbox;
begin
  select * into o from public.notification_outbox where id = p_id and lease_token = p_lease_token and status = 'processing' for update;
  if not found then
    return; -- lease lost: never overwrite a newer outcome
  end if;
  update public.notification_outbox
     set status = case
                    when p_outcome = 'sent' then 'sent'
                    when p_outcome = 'uncertain' then 'uncertain'
                    when p_outcome = 'retry' and o.attempts < o.max_attempts then 'pending'
                    else 'failed'
                  end,
         next_attempt_at = case when p_outcome = 'retry' then now() + make_interval(secs => least(21600, 60 * power(2, o.attempts)::integer)) else o.next_attempt_at end,
         sent_at = case when p_outcome = 'sent' then now() else o.sent_at end,
         provider = left(p_provider, 40),
         provider_status = p_provider_status,
         last_error = left(p_error, 300),
         lease_token = null,
         lease_expires_at = null
   where id = p_id;
  insert into public.lead_events (lead_id, kind, to_value)
  values (o.lead_id, 'notification', left(o.purpose || ':' || p_outcome, 120));
end;
$$;

-- ── Staff lead RPCs ────────────────────────────────────────────────────────
create or replace function public.lead_update(p_lead_id uuid, p_status public.lead_status, p_next_follow_up_at timestamptz, p_clear_follow_up boolean default false)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  l public.leads;
begin
  if not app.can_see_lead(p_lead_id) then
    raise exception 'You do not have access to this enquiry' using errcode = 'HR403';
  end if;
  select * into l from public.leads where id = p_lead_id for update;
  if p_status is not null and p_status <> l.status then
    update public.leads set status = p_status where id = p_lead_id;
    insert into public.lead_events (lead_id, actor_id, kind, from_value, to_value) values (p_lead_id, (select auth.uid()), 'status', l.status::text, p_status::text);
  end if;
  if p_clear_follow_up or (p_next_follow_up_at is not null and p_next_follow_up_at is distinct from l.next_follow_up_at) then
    update public.leads set next_follow_up_at = case when p_clear_follow_up then null else p_next_follow_up_at end where id = p_lead_id;
    insert into public.lead_events (lead_id, actor_id, kind, from_value, to_value)
    values (p_lead_id, (select auth.uid()), 'follow_up', l.next_follow_up_at::text, case when p_clear_follow_up then null else p_next_follow_up_at::text end);
  end if;
end;
$$;

create or replace function public.lead_assign(p_lead_id uuid, p_assignee uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old uuid;
begin
  perform app.require_role('owner');
  if p_assignee is not null and not exists (
      select 1 from public.staff_profiles p join public.staff_roles r on r.user_id = p.user_id
       where p.user_id = p_assignee and p.active and r.role in ('counsellor', 'owner')) then
    raise exception 'Assign enquiries to an active counsellor or owner' using errcode = 'HR422';
  end if;
  select assignee_id into v_old from public.leads where id = p_lead_id for update;
  if not found then
    raise exception 'Enquiry not found' using errcode = 'HR404';
  end if;
  if v_old is distinct from p_assignee then
    update public.leads set assignee_id = p_assignee where id = p_lead_id;
    insert into public.lead_events (lead_id, actor_id, kind, from_value, to_value) values (p_lead_id, (select auth.uid()), 'assignment', v_old::text, p_assignee::text);
  end if;
end;
$$;

create or replace function public.lead_add_note(p_lead_id uuid, p_body text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not app.can_see_lead(p_lead_id) then
    raise exception 'You do not have access to this enquiry' using errcode = 'HR403';
  end if;
  insert into public.lead_notes (lead_id, author_id, body) values (p_lead_id, (select auth.uid()), btrim(p_body)) returning id into v_id;
  insert into public.lead_events (lead_id, actor_id, kind) values (p_lead_id, (select auth.uid()), 'note');
  return v_id;
end;
$$;

-- Controlled retry for failed/uncertain notifications. Re-queues the SAME event row
-- (same unique key), so a retry can never create a second enquiry.
create or replace function public.notification_retry(p_notification_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  o public.notification_outbox;
begin
  select * into o from public.notification_outbox where id = p_notification_id for update;
  if not app.has_role('owner') then
    raise exception 'Only an owner can retry a notification' using errcode = 'HR403';
  end if;
  if not found or not app.can_see_lead(o.lead_id) then
    raise exception 'Notification not found' using errcode = 'HR404';
  end if;
  if o.status not in ('failed', 'uncertain', 'suppressed') then
    raise exception 'Only failed, uncertain or suppressed notifications can be retried' using errcode = 'HR422';
  end if;
  update public.notification_outbox
     set status = 'pending', next_attempt_at = now(), max_attempts = o.attempts + 3, last_error = null
   where id = p_notification_id;
  insert into public.lead_events (lead_id, actor_id, kind, to_value) values (o.lead_id, (select auth.uid()), 'retry', o.purpose);
  perform app.audit('notification.retry', 'notification_outbox', p_notification_id::text, jsonb_build_object('purpose', o.purpose, 'previous', o.status));
end;
$$;

create or replace function public.lead_record_export(p_count integer, p_filters jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.require_role('owner');
  perform app.audit('lead.export', 'leads', null, jsonb_build_object('rows', p_count, 'filters', p_filters));
end;
$$;

-- ── RLS and grants ─────────────────────────────────────────────────────────
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;
alter table public.lead_notes enable row level security;
alter table public.notification_outbox enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.leads, public.lead_events, public.lead_notes, public.notification_outbox, public.rate_limits from anon, authenticated;
grant select on public.leads, public.lead_events, public.lead_notes, public.notification_outbox to authenticated;
grant all on public.leads, public.lead_events, public.lead_notes, public.notification_outbox, public.rate_limits to service_role;

create policy leads_staff_read on public.leads for select to authenticated
  using ((select app.has_role('owner')) or ((select app.has_role('counsellor')) and assignee_id = (select auth.uid())));
create policy lead_events_read on public.lead_events for select to authenticated using (app.can_see_lead(lead_id));
create policy lead_notes_read on public.lead_notes for select to authenticated using (app.can_see_lead(lead_id));
create policy outbox_read on public.notification_outbox for select to authenticated using (app.can_see_lead(lead_id));
-- rate_limits: no policies → only service_role.

revoke all on function public.submit_lead(jsonb) from public, anon, authenticated;
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.claim_notifications(integer, uuid, integer) from public, anon, authenticated;
revoke all on function public.complete_notification(uuid, uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.submit_lead(jsonb) to service_role;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant execute on function public.claim_notifications(integer, uuid, integer) to service_role;
grant execute on function public.complete_notification(uuid, uuid, text, text, integer, text) to service_role;

revoke all on function public.lead_update(uuid, public.lead_status, timestamptz, boolean) from public, anon;
revoke all on function public.lead_assign(uuid, uuid) from public, anon;
revoke all on function public.lead_add_note(uuid, text) from public, anon;
revoke all on function public.notification_retry(uuid) from public, anon;
revoke all on function public.lead_record_export(integer, jsonb) from public, anon;
grant execute on function public.lead_update(uuid, public.lead_status, timestamptz, boolean) to authenticated;
grant execute on function public.lead_assign(uuid, uuid) to authenticated;
grant execute on function public.lead_add_note(uuid, text) to authenticated;
grant execute on function public.notification_retry(uuid) to authenticated;
grant execute on function public.lead_record_export(integer, jsonb) to authenticated;
