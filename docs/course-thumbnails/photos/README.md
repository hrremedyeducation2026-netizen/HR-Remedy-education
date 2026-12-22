# Course thumbnails from original training photos (2026-12-22)

Source: `E:\HR Remedy India\Riim phone pic` (all subfolders), read only. The originals were not changed, moved or deleted.

## What was done

- 781 files scanned: 708 still images (jpg, jpeg, png, heic, heif) and 73 videos (not used). Every still was previewed on numbered contact sheets.
- Images were rejected if they were selfies, celebrations (birthdays, Women's Day), blurry, rotated or small. Close-ups with faces cut off, repeat shots of one scene and photos unrelated to a course were also rejected.
- One photo per scene: when a session had many shots, only the best one was kept.
- 15 photos were selected, one per course. Each is a 1280x720 WebP (16:9), cropped to keep faces in view. The brand treatment is a soft green fade along the bottom edge and a short gold rule, with no text and nothing over faces.
- The files are in the live media library: bucket `training-images`, folder `training`, approved, with alt text. Each programme's CMS `thumbnail` points to its file. A revision was recorded for each programme ("Thumbnail changed: original training photo").
- Contact sheet: `contact-sheet.jpg`.

## Uniqueness checks

- `image-usage-registry.json` is the central usage registry. It records the 15 new uses, plus pHash and dHash for 486 existing images across HR Remedy India (website and repo assets), Kargar, Prezenti and Skill Guru.
- None of the 15 photos matches an image already in use (threshold: distance 12 or less on pHash or dHash).
  - The closest is the Start Up India photo, at distance 10 to a Kargar screenshot. That screenshot was checked by eye: it shows a security guard, a different picture.
  - The other 14 are at distance 16 or more.
  - The live media library's one existing image is at distance 17.
- The 12 source photos the website already uses (office group, classroom batch, workshop venue, group selfie) were excluded.
- Among the 15 selections, the closest pair is at distance 18, so they show different scenes.

## Checking a new photo before use

Run `python scripts/course-thumbnails/check-photo.py <photo> [...]` (needs Pillow and imagehash). It compares each photo with every entry in `image-usage-registry.json` and prints `USED` for any photo at distance 12 or less. After using a photo, add it to `uses` in the registry.

## Assignments

| Course | Source photo |
|---|---|
| hr/generalist | DSC03675.JPG |
| hr/pg-diploma-hrm | DSC03494 - Copy.JPG |
| hr/payroll | DSC03242.JPG |
| hr/performance-management | IMG-20230422-WA0015 - Copy.jpg |
| hr/hr-business-partner | DSC03226.JPG |
| hr/compensation-benefits | DSC03309.JPG |
| hr/audit | DSC03634.JPG |
| hr/advanced-hr-practices | DSC01298 - Copy.JPG |
| hr/digital-hr | IMG-20230524-WA0035 - Copy.jpg |
| entrepreneurship/start-up-india-learning-programme | DSC03217.JPG |
| entrepreneurship/entrepreneurship-training | IMG-20230524-WA0015 - Copy.jpg |
| entrepreneurship/profitable-small-business | IMG-20230524-WA0033 - Copy.jpg |
| entrepreneurship/business-start-up | IMG-20230524-WA0031 - Copy.jpg |
| digital-marketing/performance-marketing | IMG-20230524-WA0040 - Copy.jpg |
| digital-marketing/digital-marketing-with-ai | IMG-20230524-WA0011 - Copy.jpg |

## Batch 2: "A final group photos" (2026-12-22)

The user added 27 photos in `A final group photos` (repository root; originals not changed). The user chose unique scenes only, with assignment by best fit. 11 were published: contact sheet `contact-sheet-batch2.jpg`, revision note "Thumbnail changed: batch group photo", backup `backups/2026-12-22-pre-photo-thumbnails-batch2/`.

| Course | Source photo |
|---|---|
| hr/global-payroll | HR-Remedy-HR-Certification.jpg |
| hr/analytics | 5_20240129_181712_0004 - Copy.png |
| hr/ai-in-hr | 4_20240129_181712_0003 - Copy.png |
| pharmaceutical/sales-marketing | 10_20240129_181712_0009.png |
| pharmaceutical/brand-management | 11_20240129_181712_0010.png |
| clinical-research/pg-diploma-clinical-research | 9_20240129_181712_0008.png |
| data-science/data-analytics | IMG_20230518_142613.jpg |
| data-science/python | 24309190425_3d7226e0af_o.jpg |
| data-science/machine-learning | 8_20240129_181712_0007.png |
| digital-marketing/seo | CZKdq_eWAAAwsO2.jpeg |
| digital-marketing/social-media-marketing | 6_20240129_181712_0005.png |

16 were not used. 4 are already used on the website or as thumbnails, 1 is an exact copy, 9 are other shots of sessions that already have a thumbnail, 1 has casual poses, and 1 shows the same scene as another selection. Each one, with its reason and hashes, is in `excluded_candidates` in the registry. The closest new thumbnail to any existing image is at distance 14; the closest pair among the 11 is at distance 18. SEO (680 px) and Global Payroll (930 px) come from small originals and look slightly soft on large screens.

## Courses still without a photo (16)

These keep their illustrated thumbnail until suitable, unused photos are available:

- Clinical research (6): clinical-data-management, clinical-trials, medical-coding, medical-writing, pharmacovigilance, regulatory-affairs
- Pharmaceutical (2): production-manufacturing, quality-control-assurance
- Data science (3): artificial-intelligence, deep-learning, generative-ai
- Digital marketing (4): affiliate-marketing, google-ads, google-analytics, meta-ads
- Entrepreneurship (1): start-up-india-scheme

To fill these, 16 more photos are needed, each from a session not used yet. Examples: lab or pharma training, healthcare documentation at a computer, learners working on analytics or ad dashboards, and payroll software sessions.

## Rollback

`backups/2026-12-22-pre-photo-thumbnails/programmes.json` (gitignored) holds each programme's entry and draft from before the change. None of the 15 had a CMS thumbnail before; they showed the built-in illustration. To undo, restore each programme's `published` and draft `data` from that file (drop the `thumbnail` key). Removing a thumbnail in Admin stores null, which hides the illustration too.
