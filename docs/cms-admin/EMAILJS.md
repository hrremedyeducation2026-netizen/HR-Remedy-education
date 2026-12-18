# EmailJS

Email is sent from the server only (`lib/leads/notifications.ts`) through the REST endpoint
`https://api.emailjs.com/api/v1.0/email/send`. The browser never sees an EmailJS key.

## Account settings
- EmailJS → Account → Security: allow API requests from non-browser applications. The private key
  (access token) is sent with each request.
- Keep the two existing templates. Do not create a new or generic one.

## Template settings in the EmailJS dashboard (check, do not recreate)

Open each existing template (`template_dyh4i6g` staff, `template_52rbsl8` learner) and confirm these
fields. Only the field values change; the template body stays as it is.

| Field | Staff template | Learner template |
|---|---|---|
| To email | `{{to_email}}` | `{{to_email}}` |
| From name | `{{from_name}}` | `{{from_name}}` |
| Reply-To | `{{reply_to}}` | `{{reply_to}}` |
| Subject | `{{subject}}` | `{{subject}}` |

What the server sends:

- Staff `to_email` is always `training@hrremedyindia.com`. The destination is fixed in server code;
  neither the browser nor an environment override can change it.
- Staff `reply_to` is the learner's email when it is valid, otherwise empty. Staff can then reply to
  the learner directly.
- Staff `subject` is `New Training Enquiry | <programme> | <name> | <reference>`.
- Learner `to_email` is the learner's email, and `reply_to` is the training desk.
- Learner `subject` is `Thank you for your enquiry – HR Remedy India Education`.
- `from_name` is `HR Remedy India Education` on both templates.
- `{{reference}}` (the enquiry reference shown on the success screen) is sent to both templates.

## Variables (Production only)

`EMAIL_PROVIDER=emailjs` plus `EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`,
`EMAILJS_TEMPLATE_STAFF`, `EMAILJS_TEMPLATE_STUDENT`.
`APP_ENV` is no longer needed. A deployment counts as production when Vercel sets
`VERCEL_ENV=production`. Set every value as a Production-only variable. `EMAILJS_PRIVATE_KEY` must
never have a `NEXT_PUBLIC_` prefix.

Before 2026-12-17, email was sent only when `APP_ENV=production` was also set. That variable was not
in the deployment, so every outbox row was stored as "not sent (test or preview)". Rows stored that
way are not re-sent automatically.

When email is sent:
- Only in a Vercel **production** deployment with all five values set.
- Previews, local development and tests never send. Their outbox rows are stored as
  "not sent (test or preview)".
- Production with an incomplete configuration sends nothing and keeps events pending. It never
  pretends to succeed.

## Staff template (`EMAILJS_TEMPLATE_STAFF`, once per enquiry)

| Template variable | Content |
|---|---|
| `{{name}}` | full name, trimmed |
| `{{phone}}` or `{{mobile}}` (same value) | ten digits (stored as +91…). The template's call link adds +91 |
| `{{email}}` | email or empty |
| `{{programme}}` | programme name, or "Not sure yet – help me choose" |
| `{{learning_mode}}` | Classroom / Live online, or "No preference" |
| `{{city}}` | city or empty |
| `{{callback_time}}` | Morning (10 am–1 pm) / Afternoon (1–4 pm) / Evening (4–7 pm) IST, empty on the short callback form |
| `{{message}}` | plain text, at most 1,500 characters |
| `{{consent}}` | "Confirmed". The tick, server time and text version (`contact-consent-2026-12`) are stored with the enquiry |
| `{{time}}` | time received by the server, Asia/Kolkata |
| `{{reference}}` | enquiry reference shown to the learner |
| `{{source}}` | form label and page path, e.g. "Contact page · /contact" (optional in the template) |
| `{{to_email}}`, `{{from_name}}`, `{{reply_to}}`, `{{subject}}` | see the template settings above |

## Learner template (`EMAILJS_TEMPLATE_STUDENT`)
Queued only when the learner gave a valid email and ticked consent. Variables: `{{name}}`, `{{email}}`,
`{{programme}}`, `{{callback_time}}`, `{{time}}`, `{{reference}}`, plus the four settings fields above.

## Delivery
- Each enquiry writes one outbox row per email in the same transaction as the enquiry, keyed so a
  repeated submission can't create a second row.
- The intake sends immediately. Failures are retried with backoff by the worker (SCHEDULER.md).
- A send that times out without an answer is marked **uncertain**, not retried automatically: check
  the staff inbox, then an owner can press **Send again** on the enquiry.
- Sends are spaced to respect EmailJS's limit of 1 request per second. Contact details are removed
  from logs.

## First live test
Needs separate approval. After approval: submit one enquiry with an address you control, confirm both
emails arrive and the enquiry shows "sent".

## Backlog guard: `NOTIFY_BACKLOG_CUTOFF` (required for the scheduled worker)

Enquiries saved while email was off sit as `pending`. To stop the 15-minute worker mailing that backlog
(to staff and to past visitors) the moment EmailJS is configured:

1. Set `NOTIFY_BACKLOG_CUTOFF` in Vercel Production to the ISO time of the release, e.g. `2026-12-18T12:00:00Z`.
2. On its first run the worker parks every `pending` job created before that time as `suppressed`
   ("Held: queued before the notification cutover"). Nothing is sent or discarded.
3. An owner reviews them in the admin enquiry page and uses **Retry** on the ones worth sending (staff alerts only).

Without a valid cutoff the worker sends nothing (it logs `notify.skipped backlog_cutoff_not_set`).
A brand-new enquiry is still emailed immediately by its own submission, independent of the worker.
