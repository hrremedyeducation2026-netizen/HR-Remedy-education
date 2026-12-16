# Staff admin guide

Sign in at `/admin/login`. Forgotten password: use **Forgot password** on the sign-in page.

## Roles
| Role | Can |
|---|---|
| Owner | everything: staff, all enquiries, CSV export, retrying emails, audit trail |
| Content manager | edit and publish all content, media approval, SEO and redirects, site settings |
| Editor | edit drafts and upload media; cannot publish |
| Counsellor | only the enquiries an owner has assigned to them |

## Content (Pages, Training, Stories/FAQs/more, Site settings)
- **Save draft** stores changes privately. The website does not change.
- **Preview draft** opens the real page showing your draft. Only signed-in staff see it.
- **Publish** makes the draft live, usually within seconds. Every publish is kept as a numbered version.
- **Roll back to version N** republishes an older version.
- **Unpublish** hides a page; **Archive** removes it from lists. Nothing is deleted for good.
- Programmes need a category. Search titles and descriptions are on each page's SEO fields.
- The homepage sections keep their fixed order. The copy in each is editable; the "paths" section can
  be hidden.

## Enquiries
- New enquiries arrive in **Enquiry inbox** with a reference such as `HRE-…`.
- Open one to change its status, set a follow-up (IST), add notes and (owners) assign it to a counsellor.
- "Repeat" marks someone who already enquired recently.
- Each enquiry shows whether the staff and learner emails were sent. "Uncertain" means EmailJS didn't
  confirm: check the staff inbox before pressing **Send again**.
- Owners with two-step verification can **Export CSV**. Every export is recorded in the audit trail.

## Media library and organisations
- Uploads are checked on the server (real file type, size, unsafe SVG content) and stay private until
  approved. Images other than logos need alt text before approval.
- A file used on a page can't be deleted. Deleting needs the "Delete permanently" tick.
- Organisations (5,000+ logos) are paged 48 at a time. Tick several and use the bar at the bottom to
  publish, feature, unpublish or archive them together.

## SEO & redirects
- Add redirects from old URLs. Loops, chains and redirects away from a published page are refused.
- The keyword table warns when two pages share a primary keyword.

## Staff (owners)
- **Invite** by name, work email and roles. The person sets their own password from the email.
- Turn **Can sign in** off to remove access immediately. You can't change your own access.
