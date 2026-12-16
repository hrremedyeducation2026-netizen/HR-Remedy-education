# First owner (one-time, by hand)

There is no sign-up page, no bootstrap route, no default password, and the first person to register is
not trusted. The first owner is created by someone with access to the Supabase dashboard. Every later
staff member is invited from `/admin/staff` by an owner.

1. Supabase → Authentication → URL Configuration is set as in SETUP.md §2.
2. Supabase → Authentication → Users → **Invite user**, with the owner's work email.
3. The owner opens the invitation email and sets a password. This confirms the address.
4. Supabase → SQL Editor, run the following, after replacing the two values in the first lines:

```sql
do $$
declare
  owner_email text := 'owner@example.com';   -- the address invited in step 2
  owner_name  text := 'Owner name';
  uid uuid;
begin
  if exists (select 1 from public.staff_roles where role = 'owner') then
    raise exception 'An owner already exists. Invite further staff from /admin/staff.';
  end if;
  select id into uid from auth.users
   where lower(email) = lower(owner_email) and email_confirmed_at is not null;
  if uid is null then
    raise exception 'No confirmed user with that email. Finish step 3 first.';
  end if;
  insert into public.staff_profiles (user_id, display_name, email) values (uid, owner_name, owner_email);
  insert into public.staff_roles (user_id, role) values (uid, 'owner');
end $$;
```

5. Set `ADMIN_PANEL_ENABLED=true` in Vercel and redeploy.
6. The owner signs in at `https://www.hrremedy-india.com/admin/login`, opens **Account & security**,
   and turns on two-step verification. Exports and staff changes need it.

Rules the database enforces from here on:
- The last active owner can't be removed or disabled.
- Nobody can change their own roles.
- Staff changes need a sign-in from the last 15 minutes.
- Audit entries can't be edited or deleted, not even by an owner.
