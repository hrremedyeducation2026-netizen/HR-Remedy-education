# Exact keyword to URL map (77 keywords)

Date: 23 December 2026 (second revision). Rule set by the owner: one page = one primary keyword = one clean heading. The H1 and the SEO title are the keyword and nothing else. The URL is the keyword at the site root, without "in" before the place name: "HR Training in Pune" is `/hr-training-pune`. This replaces the `/training/<keyword>` addresses used earlier the same day, and the "one URL per search intent" decisions in `HR-KEYWORD-MASTER-MAP.md` and `KEYWORD-MAP.md`.

- `packages/content/src/paths.ts` holds the slug rule, the keyword of every area and course page, and the list of old addresses. Links, canonicals, the sitemap and the redirects all read it.
- Exceptions to the slug rule: `hr courses in pune` keeps `/hr-courses-in-pune`, because `/hr-courses-pune` belongs to the separate keyword `hr courses pune`. Since 29 December 2026 `/hr-analytics-course-in-pune` and `/qa-qc-course-in-pune` keep "in" too. The list is `KEEPS_IN` in `paths.ts`.
- Area and course pages follow the same rule. Their keywords are in `HR_REMEDY_SEO_HEADING_URL_AUDIT.md`. In the CMS they keep their catalogue address (`/training/<area>/<course>`); the site maps it to the public one.
- To add a keyword page: add one entry to `packages/content/src/landing-keywords-exact.ts` and one line to `tests/unit/keyword-pages.test.ts`.

- Source list: `HR-Keywords-40-URLs.xlsx` (40) and `CR-Keywords-37-URLs.xlsx` (37). All 77 phrases are used as written. One spelling note: "managment" in the first source list was corrected to "management", as the owner's brief of 22 December 2026 asked.
- The SEO title and the H1 of these pages always come from the repository. A CMS edit can change the rest of the page, not these two.
- Pages that were short have one extra section each in `packages/content/src/landing-keywords-depth.ts`.
- Every old address redirects in one step to the page of the same keyword (`MOVED_PAGES` in `paths.ts`, checked by `tests/unit/redirects.test.ts`).

| No. | Keyword | Existing URL (before) | Required URL (now) | H1 and SEO title | Action |
|---|---|---|---|---|---|
| 1 | post graduate diploma in clinical research | `/training/post-graduate-diploma-in-clinical-research` | `/post-graduate-diploma-in-clinical-research` | Post Graduate Diploma in Clinical Research | Moved to the site root; old addresses redirect in one step |
| 2 | pg diploma in clinical research | `/pg-diploma-in-clinical-research` | `/pg-diploma-in-clinical-research` | PG Diploma in Clinical Research | URL kept |
| 3 | diploma in clinical research | `/diploma-in-clinical-research` | `/diploma-in-clinical-research` | Diploma in Clinical Research | URL kept |
| 4 | clinical research courses | `/clinical-research-courses` | `/clinical-research-courses` | Clinical Research Courses | URL kept |
| 5 | clinical research course | `/clinical-research-course` | `/clinical-research-course` | Clinical Research Course | URL kept |
| 6 | clinical research course in pune | `/clinical-research-course-in-pune` | `/clinical-research-course-pune` | Clinical Research Course in Pune | Moved to the site root; old addresses redirect in one step |
| 7 | clinical research institute | `/clinical-research-institute` | `/clinical-research-institute` | Clinical Research Institute | URL kept |
| 8 | clinical research courses pune | `/training/clinical-research-courses-pune` | `/clinical-research-courses-pune` | Clinical Research Courses Pune | Moved to the site root; old addresses redirect in one step |
| 9 | best clinical research institute in india | `/best-clinical-research-institute-in-india` | `/best-clinical-research-institute-india` | Best Clinical Research Institute in India | Moved to the site root; old addresses redirect in one step |
| 10 | clinical research certification | `/clinical-research-certification` | `/clinical-research-certification` | Clinical Research Certification | URL kept |
| 11 | clinical data management course | `/clinical-data-management-course` | `/clinical-data-management-course` | Clinical Data Management Course | URL kept |
| 12 | courses in clinical data management | `/training/courses-in-clinical-data-management` | `/courses-in-clinical-data-management` | Courses in Clinical Data Management | Moved to the site root; old addresses redirect in one step |
| 13 | clinical data management | `/clinical-data-management` | `/clinical-data-management` | Clinical Data Management | URL kept |
| 14 | clinical data management courses | `/clinical-data-management-courses` | `/clinical-data-management-courses` | Clinical Data Management Courses | URL kept |
| 15 | pharmacovigilance courses | `/pharmacovigilance-courses` | `/pharmacovigilance-courses` | Pharmacovigilance Courses | URL kept |
| 16 | pharmacovigilance certificate course | `/pharmacovigilance-certificate-course` | `/pharmacovigilance-certificate-course` | Pharmacovigilance Certificate Course | URL kept |
| 17 | pharmacovigilance course with placement | `/pharmacovigilance-course-with-placement` | `/pharmacovigilance-course-with-placement` | Pharmacovigilance Course with Placement | URL kept |
| 18 | pharmacovigilance training online | `/pharmacovigilance-training-online` | `/pharmacovigilance-training-online` | Pharmacovigilance Training Online | URL kept |
| 19 | pharmacovigilance courses in pune | `/pharmacovigilance-courses-in-pune` | `/pharmacovigilance-courses-pune` | Pharmacovigilance Courses in Pune | Moved to the site root; old addresses redirect in one step |
| 20 | medical coding classes in pune | `/training/medical-coding-classes-in-pune` | `/medical-coding-classes-pune` | Medical Coding Classes in Pune | Moved to the site root; old addresses redirect in one step |
| 21 | medical coding course in pune | `/medical-coding-course-in-pune` | `/medical-coding-course-pune` | Medical Coding Course in Pune | Moved to the site root; old addresses redirect in one step |
| 22 | medical coding course | `/medical-coding-course` | `/medical-coding-course` | Medical Coding Course | URL kept |
| 23 | medical coding classes | `/training/medical-coding-classes` | `/medical-coding-classes` | Medical Coding Classes | Moved to the site root; old addresses redirect in one step |
| 24 | medical coding classes online | `/medical-coding-classes-online` | `/medical-coding-classes-online` | Medical Coding Classes Online | URL kept |
| 25 | medical coding institute in pune | `/medical-coding-institute-in-pune` | `/medical-coding-institute-pune` | Medical Coding Institute in Pune | Moved to the site root; old addresses redirect in one step |
| 26 | hr training | `/training/hr-training` | `/hr-training` | HR Training | Moved to the site root; old addresses redirect in one step |
| 27 | hr courses in pune | `/hr-courses-in-pune` | `/hr-courses-in-pune` | HR Courses in Pune | URL kept |
| 28 | hr classes in pune | `/training/hr-classes-in-pune` | `/hr-classes-pune` | HR Classes in Pune | Moved to the site root; old addresses redirect in one step |
| 29 | hr training courses in pune | `/training/hr-training-courses-in-pune` | `/hr-training-courses-pune` | HR Training Courses in Pune | Moved to the site root; old addresses redirect in one step |
| 30 | hr training institute in pune | `/hr-training-institute-in-pune` | `/hr-training-institute-pune` | HR Training Institute in Pune | Moved to the site root; old addresses redirect in one step |
| 31 | hr courses pune | `/training/hr-courses-pune` | `/hr-courses-pune` | HR Courses Pune | Moved to the site root; old addresses redirect in one step |
| 32 | human resource management courses in pune | `/training/human-resource-management-courses-in-pune` | `/human-resource-management-courses-pune` | Human Resource Management Courses in Pune | Moved to the site root; old addresses redirect in one step |
| 33 | hr training in pune | `/training/hr-training-in-pune` | `/hr-training-pune` | HR Training in Pune | Moved to the site root; old addresses redirect in one step |
| 34 | hr training courses | `/training/hr-training-courses` | `/hr-training-courses` | HR Training Courses | Moved to the site root; old addresses redirect in one step |
| 35 | hr training online classes | `/hr-training-online-classes` | `/hr-training-online-classes` | HR Training Online Classes | URL kept |
| 36 | human resource courses | `/training/human-resource-courses` | `/human-resource-courses` | Human Resource Courses | Moved to the site root; old addresses redirect in one step |
| 37 | hr courses | `/hr-courses` | `/hr-courses` | HR Courses | URL kept |
| 38 | hr certification courses | `/hr-certification-courses` | `/hr-certification-courses` | HR Certification Courses | URL kept |
| 39 | hr classes | `/training/hr-classes` | `/hr-classes` | HR Classes | Moved to the site root; old addresses redirect in one step |
| 40 | hr certification classes | `/training/hr-certification-classes` | `/hr-certification-classes` | HR Certification Classes | Moved to the site root; old addresses redirect in one step |
| 41 | hr certification | `/training/hr-certification` | `/hr-certification` | HR Certification | Moved to the site root; old addresses redirect in one step |
| 42 | human resource certification | `/training/human-resource-certification` | `/human-resource-certification` | Human Resource Certification | Moved to the site root; old addresses redirect in one step |
| 43 | human resource classes | `/training/human-resource-classes` | `/human-resource-classes` | Human Resource Classes | Moved to the site root; old addresses redirect in one step |
| 44 | hr course in pune | `/training/hr-course-in-pune` | `/hr-course-pune` | HR Course in Pune | Moved to the site root; old addresses redirect in one step |
| 45 | pg diploma in hr | `/pg-diploma-in-hr` | `/pg-diploma-in-hr` | PG Diploma in HR | URL kept |
| 46 | post graduate diploma in hr | `/training/post-graduate-diploma-in-hr` | `/post-graduate-diploma-in-hr` | Post Graduate Diploma in HR | Moved to the site root; old addresses redirect in one step |
| 47 | pg diploma in human resource | `/training/pg-diploma-in-human-resource` | `/pg-diploma-in-human-resource` | PG Diploma in Human Resource | Moved to the site root; old addresses redirect in one step |
| 48 | pg diploma in hrm | `/training/pg-diploma-in-hrm` | `/pg-diploma-in-hrm` | PG Diploma in HRM | Moved to the site root; old addresses redirect in one step |
| 49 | pg diploma in human resource management | `/training/pg-diploma-in-human-resource-management` | `/pg-diploma-in-human-resource-management` | PG Diploma in Human Resource Management | Moved to the site root; old addresses redirect in one step |
| 50 | post graduate diploma in human resource management | `/training/post-graduate-diploma-in-human-resource-management` | `/post-graduate-diploma-in-human-resource-management` | Post Graduate Diploma in Human Resource Management | Moved to the site root; old addresses redirect in one step |
| 51 | hr analytics course | `/hr-analytics-course` | `/hr-analytics-course` | HR Analytics Course | URL kept |
| 52 | hr analytics certification course online | `/hr-analytics-certification-course-online` | `/hr-analytics-certification-course-online` | HR Analytics Certification Course Online | URL kept |
| 53 | hr analytics certification | `/training/hr-analytics-certification` | `/hr-analytics-certification` | HR Analytics Certification | Moved to the site root; old addresses redirect in one step |
| 54 | human resource analytics course | `/training/human-resource-analytics-course` | `/human-resource-analytics-course` | Human Resource Analytics Course | Moved to the site root; old addresses redirect in one step |
| 55 | hr audit course in pune | `/hr-audit-course-in-pune` | `/hr-audit-course-pune` | HR Audit Course in Pune | Moved to the site root; old addresses redirect in one step |
| 56 | hr audit course | `/hr-audit-course` | `/hr-audit-course` | HR Audit Course | URL kept |
| 57 | hr audit training | `/training/hr-audit-training` | `/hr-audit-training` | HR Audit Training | Moved to the site root; old addresses redirect in one step |
| 58 | certified hr auditor course | `/training/certified-hr-auditor-course` | `/certified-hr-auditor-course` | Certified HR Auditor Course | Moved to the site root; old addresses redirect in one step |
| 59 | clinical research training | `/training/clinical-research-training` | `/clinical-research-training` | Clinical Research Training | Moved to the site root; old addresses redirect in one step |
| 60 | clinical research practical training | `/training/clinical-research-practical-training` | `/clinical-research-practical-training` | Clinical Research Practical Training | Moved to the site root; old addresses redirect in one step |
| 61 | practical clinical research training | `/training/practical-clinical-research-training` | `/practical-clinical-research-training` | Practical Clinical Research Training | Moved to the site root; old addresses redirect in one step |
| 62 | clinical research training in pune | `/training/clinical-research-training-in-pune` | `/clinical-research-training-pune` | Clinical Research Training in Pune | Moved to the site root; old addresses redirect in one step |
| 63 | pg diploma in clinical research in pune | `/training/pg-diploma-in-clinical-research-in-pune` | `/pg-diploma-in-clinical-research-pune` | PG Diploma in Clinical Research in Pune | Moved to the site root; old addresses redirect in one step |
| 64 | clinical trials course | `/training/clinical-trials-course` | `/clinical-trials-course` | Clinical Trials Course | Moved to the site root; old addresses redirect in one step |
| 65 | clinical data management course in pune | `/training/clinical-data-management-course-in-pune` | `/clinical-data-management-course-pune` | Clinical Data Management Course in Pune | Moved to the site root; old addresses redirect in one step |
| 66 | pharmacovigilance course in pune | `/training/pharmacovigilance-course-in-pune` | `/pharmacovigilance-course-pune` | Pharmacovigilance Course in Pune | Moved to the site root; old addresses redirect in one step |
| 67 | medical coding practical training | `/training/medical-coding-practical-training` | `/medical-coding-practical-training` | Medical Coding Practical Training | Moved to the site root; old addresses redirect in one step |
| 68 | regulatory affairs course | `/training/regulatory-affairs-course` | `/regulatory-affairs-course` | Regulatory Affairs Course | Moved to the site root; old addresses redirect in one step |
| 69 | medical writing course | `/training/medical-writing-course` | `/medical-writing-course` | Medical Writing Course | Moved to the site root; old addresses redirect in one step |
| 70 | hr generalist training in pune | `/training/hr-generalist-training-in-pune` | `/hr-generalist-training-pune` | HR Generalist Training in Pune | Moved to the site root; old addresses redirect in one step |
| 71 | payroll training in pune | `/training/payroll-training-in-pune` | `/payroll-training-pune` | Payroll Training in Pune | Moved to the site root; old addresses redirect in one step |
| 72 | global payroll certification | `/training/global-payroll-certification` | `/global-payroll-certification` | Global Payroll Certification | Moved to the site root; old addresses redirect in one step |
| 73 | compensation and benefits course | `/training/compensation-and-benefits-course` | `/compensation-and-benefits-course` | Compensation and Benefits Course | Moved to the site root; old addresses redirect in one step |
| 74 | performance management system training | `/training/performance-management-system-training` | `/performance-management-system-training` | Performance Management System Training | Moved to the site root; old addresses redirect in one step |
| 75 | hr business partner certification | `/training/hr-business-partner-certification` | `/hr-business-partner-certification` | HR Business Partner Certification | Moved to the site root; old addresses redirect in one step |
| 76 | advanced hr certification | `/training/advanced-hr-certification` | `/advanced-hr-certification` | Advanced HR Certification | Moved to the site root; old addresses redirect in one step |
| 77 | clinical research programmes | `/training/clinical-research` | `/clinical-research-programmes` | Clinical Research Programmes | Moved to the site root; old addresses redirect in one step |
