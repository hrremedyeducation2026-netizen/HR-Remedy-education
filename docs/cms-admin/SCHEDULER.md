# Notification worker schedule

`/api/cron/notifications` retries pending and failed emails. It needs `Authorization: Bearer
<CRON_SECRET>` and answers 401 otherwise. Leases stop two overlapping runs from sending the same
email.

## Vercel (in `vercel.json`, applies on deploy)
Schedule `notification-outbox`: every 15 minutes, `POST /api/cron/notifications`. On the Hobby plan
Vercel adds up to 15 minutes of jitter. Vercel sends the `CRON_SECRET` header itself once the variable
is set. Keep the name `notification-outbox` stable; renaming resets its history.

## Supabase pg_cron (optional, every 5 minutes)
For faster recovery than Hobby allows. Run once in the SQL editor after the production deploy, with
the real secret pasted only into the dashboard:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('<CRON_SECRET value>', 'hr_cron_secret');
select cron.schedule('hr-notification-outbox', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://www.hrremedy-india.com/api/cron/notifications',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'hr_cron_secret'),
      'Content-Type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000)
$$);
```

To stop it, run `select cron.unschedule('hr-notification-outbox');`. To check it, run
`select * from cron.job_run_details order by start_time desc limit 10;`.
