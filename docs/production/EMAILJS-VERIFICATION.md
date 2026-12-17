# EmailJS enquiry delivery: verification (2026-12-17)

## Status

| Check | Status |
|---|---|
| All public forms use one server workflow | PASS (code review) |
| No simulation in a production build | PASS (code review and production-like local build) |
| Template parameters match the handover fields | PASS (unit tests; staff uses `phone`, not `mobile`) |
| Real email sent from production | PENDING: needs the release, then an approved test |
| EmailJS dashboard field mapping | NOT VERIFIED: no dashboard access |

**Why production showed "Simulated email · not sent":** live `main` is an older build. There, demo mode was on unless `NEXT_PUBLIC_DEMO_MODE` was exactly `false` when the build ran. Email was also sent only when `APP_ENV=production` was set, so every outbox row was stored as suppressed. Branch `feature/visual-cms-site-audit` fixes both.

## Entry points

The enquiry form (`components/proto/EnquiryForm.tsx`) is used on the homepage, Contact, Counselling, programme pages, Placements and in the "Talk to a Counsellor" modal. The older `components/forms/EnquiryForm.tsx` (callback form) uses the same workflow. Both post to `POST /api/enquiries` through `lib/leads/client.ts` or `services/enquiry.ts`. No public form writes anywhere else.

## Workflow (`lib/leads/intake.ts`, `lib/leads/notifications.ts`)

1. **Validation (zod) and consent.** Required fields depend on the form type. The browser cannot set a recipient.
2. **Spam:** honeypot field `website`, plus a per-client rate limit (`rate_limited` response).
3. **One transaction (`submit_lead`):** reference `HRE-…`, the lead row and one outbox row per email, keyed by an idempotency key so a double submit creates nothing new.
4. **Send:** the server sends at once, within a bounded time.
   - Staff email always goes to `training@hrremedyindia.com`; the destination is fixed server-side.
   - The learner email is sent only if the learner gave a valid email and consent.
5. **Status per email:** `pending` → `processing` (leased; `claim_notifications` prevents two workers sending the same row) → `sent` / `failed` (retried with backoff) / `uncertain` (timeout without an answer, never retried automatically) / `suppressed` (non-production).
6. **Pacing:** sends are spaced at least 1.1 s apart for the EmailJS rate limit. Logs keep contact details out.
7. **Retry:** a Vercel Schedule runs `POST /api/cron/notifications` every 15 minutes with `Authorization: Bearer $CRON_SECRET`. Owners can also press **Send again** on an enquiry in `/admin/enquiries`.
8. **What the learner sees:** "Thank you for your enquiry!" and the reference. The screen never claims an email was delivered.
   - "sent" in the admin means EmailJS accepted the request.
   - It does not prove the message reached the inbox.

**Header injection:** values go to EmailJS as template variables, not raw headers. `reply_to` is used only when the whole value matches the email pattern. The subject has line breaks removed (unit-tested). Control characters are stripped from every stored text field.

## Template settings to confirm in EmailJS

| Field | Staff `template_dyh4i6g` | Learner `template_52rbsl8` |
|---|---|---|
| To Email | `{{to_email}}` | `{{to_email}}` |
| Reply-To | `{{reply_to}}` | `{{reply_to}}` |
| Subject | `{{subject}}` | `{{subject}}` |
| From Name | `{{from_name}}` | `{{from_name}}` |
| From Email | the authenticated service address (default) | same |

- **Staff body variables:** `reference`, `name`, `phone` (10 digits), `email`, `programme`, `learning_mode`, `city`, `callback_time`, `message`, `time` (IST), `source`, `consent`.
- **Learner body variables:** `name`, `programme`, `callback_time`, `time`, `reference`.
- Empty optional values are sent as empty strings.
- Also confirm: Account → Security → "Allow EmailJS API for non-browser applications" is on. Server sends fail without it.

## Controlled production test (after the release, with approval)

1. Use an approved test address, e.g. one the owner controls. Submit one enquiry on `/contact`, with message `TEST – please ignore`.
2. Note the reference on the success screen.
3. Check `/admin/enquiries`: the record exists, staff email shows "sent", learner email shows "sent".
4. Check EmailJS → Email History: two entries, status OK.
5. Check `training@hrremedyindia.com`: the staff email has the right subject and Reply-To.
6. Check the test inbox: the learner email arrived (check spam too).
7. In the admin, mark the test enquiry as spam or close it.
