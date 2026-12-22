# Admin panel: live testing checklist

For the administrator walkthrough on the production site, https://www.hrremedy-india.com/admin.

You sign in yourself. Never write the password in this file, a report, a ticket or a chat. Every signed-out request to an `/admin` page redirects to `/admin/login`. This was checked on 2026-12-22 for `/admin`, `/admin/statistics`, `/admin/manage` and `/admin/training/thumbnails`.

## How to test safely

- Use a test course called **"TEST – do not publish"** for the create, edit and archive steps. Archive it at the end.
- Write down any figure, image or page text before you change it, and put it back at the end.
- Open the public page in a private window to check it, so you see what visitors see.
- After **Publish**, the public page should change at the next reload. The admin invalidates the website cache when it publishes. If a page has not changed after a minute, write down the page and the time.

Mark each line **Pass**, **Fail** (add what you saw) or **Skipped**.

## 1. Sign-in and dashboard

| # | Step | Expected | Result |
|---|---|---|---|
| 1.1 | Open `/admin` while signed out | You are taken to the sign-in page | |
| 1.2 | Sign in (and complete MFA if asked) | The dashboard opens | |
| 1.3 | Check the sidebar | Website Content Manager, Training, Statistics, Media, Pages, SEO, Branding and Enquiries are listed | |

## 2. Homepage statistics (`/admin/statistics`)

| # | Step | Expected | Result |
|---|---|---|---|
| 2.1 | Change one card's label, for example add " (test)" | The editor shows the new label | |
| 2.2 | Save as a draft and open the preview | The preview shows the new label; the live homepage does not | |
| 2.3 | Publish | The live homepage shows the new label after a reload | |
| 2.4 | Change the card order with the move buttons, then publish | The order changes on the homepage, and keyboard focus stays on the moved card | |
| 2.5 | Put the label and order back, then publish | The homepage reads 20 / 2.5 Lakh / 1 Lakh / 100+ again | |

## 3. Courses (`/admin/training`, `/admin/entries/new`)

| # | Step | Expected | Result |
|---|---|---|---|
| 3.1 | Create the test course in one category and save it as a draft | It appears in the list as a draft. It is not on the website. | |
| 3.2 | Edit its summary and a module, then save | The changes are kept after a reload | |
| 3.3 | Open the draft preview | The course page renders with your text | |
| 3.4 | Archive the test course | Its status changes to archived. It is not on the website or in the sitemap. | |
| 3.5 | Edit a real course (one sentence), publish, check, then put it back and publish | The live course page shows the change, then the original | |

## 4. Thumbnails (`/admin/training/thumbnails`)

| # | Step | Expected | Result |
|---|---|---|---|
| 4.1 | Upload a 16:9 image to a course that still uses an illustration | It uploads with alt text and appears in the preview | |
| 4.2 | Replace that thumbnail with another image | The card shows the new image after you publish | |
| 4.3 | Try to give a second course the same image | Publishing is blocked with "already uses this thumbnail" | |
| 4.4 | Remove the test thumbnail | Note: removing stores an empty thumbnail, so the card then shows the course photo, not the illustration. To bring the illustration back, restore from the revision history. | |

Before you upload a photo, check it against `docs/course-thumbnails/photos/image-usage-registry.json` (see the README beside it). Each photo may be used on one course only, across HR Remedy India, Kargar, Prezenti and Skill Guru.

## 5. Galleries (`/admin/training/galleries`)

| # | Step | Expected | Result |
|---|---|---|---|
| 5.1 | Add two images to a test course's gallery | Both appear in order | |
| 5.2 | Reorder them | The new order is kept after you save | |
| 5.3 | Delete one | It is removed from the gallery. The file stays in the media library. | |

## 6. Logos and branding (`/admin/branding`, `/admin/organisations`)

| # | Step | Expected | Result |
|---|---|---|---|
| 6.1 | Replace one company logo with the same file again | The logo shows on the website after you publish | |
| 6.2 | Check the site logo setting without changing it | It shows the current HR Remedy logo | |

## 7. Pages and SEO (`/admin/pages`, `/admin/cms`, `/admin/seo`)

| # | Step | Expected | Result |
|---|---|---|---|
| 7.1 | Edit one sentence on a page, preview it, publish, then put it back | The live page shows the change, then the original | |
| 7.2 | Open SEO for one page and change its meta description, then publish | The page source (`<meta name="description">`) shows the new text | |
| 7.3 | Put the description back and publish | The original description returns | |

## 8. Media library (`/admin/media`)

| # | Step | Expected | Result |
|---|---|---|---|
| 8.1 | Upload an image without alt text and try to approve it | Approval is blocked until alt text is added | |
| 8.2 | Try to delete an image that a course uses | Deletion is blocked with "used in N places" | |

## 9. Finish

| # | Step | Expected | Result |
|---|---|---|---|
| 9.1 | Archive the test course and remove its test images | Nothing from the test is visible on the website | |
| 9.2 | Open the audit log (`/admin/audit`) | Your test actions are listed with your account and the time | |
| 9.3 | Sign out | `/admin` sends you to the sign-in page again | |

## Found during the 2026-12-22 review

- The **HR Generalist** course photo (the programme's `image` field) was set to the HR Remedy logo file in the admin on 2026-12-22 at 03:45 UTC. Before that it was the `classroom-batch` photo. The logo shows as a large cropped picture at the top of that course page. Unless the logo was put there on purpose, set the photo back in the course editor and publish.
