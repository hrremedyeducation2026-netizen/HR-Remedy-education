# EmailJS

Email is sent from the server only (`lib/leads/notifications.ts`) through the REST endpoint
`https://api.emailjs.com/api/v1.0/email/send`. The browser never sees an EmailJS key.

## Account settings
- EmailJS → Account → Security: allow API requests from non-browser applications. The private key
  (access token) is sent with each request.
- Keep the two existing templates. Do not create a new or generic one.

## Variables (Production only)
`EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `EMAILJS_TEMPLATE_STAFF`,
`EMAILJS_TEMPLATE_STUDENT`. All five are missing from the root `.env` and from Vercel today, so
**no email is sent anywhere yet**. Enquiries are still saved and appear in the inbox.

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
| `{{mobile}}` | ten digits (stored as +91…). The template's call link adds +91 |
| `{{email}}` | email or empty |
| `{{programme}}` | programme name, or "Not sure yet – help me choose" |
| `{{learning_mode}}` | Classroom / Live online, or "No preference" |
| `{{city}}` | city or empty |
| `{{callback_time}}` | Morning (10 am–1 pm) / Afternoon (1–4 pm) / Evening (4–7 pm) IST, empty on the short callback form |
| `{{message}}` | plain text, at most 1,500 characters |
| `{{consent}}` | "Confirmed". The tick, server time and text version (`contact-consent-2026-12`) are stored with the enquiry |
| `{{time}}` | time received by the server, Asia/Kolkata |

## Learner template (`EMAILJS_TEMPLATE_STUDENT`)
Queued only when the learner gave a valid email and ticked consent. Variables: `{{name}}`, `{{email}}`,
`{{programme}}`, `{{callback_time}}`, `{{time}}`. Set the template's "To email" to `{{email}}`.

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
