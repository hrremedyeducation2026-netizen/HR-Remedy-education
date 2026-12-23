# Exact keyword to URL map (77 keywords)

Date: 23 December 2026. Rule set by the owner: one keyword = one page. The slug, H1 and SEO title are the keyword and nothing else. This replaces the "one URL per search intent" decisions in `HR-KEYWORD-MASTER-MAP.md` and `KEYWORD-MAP.md`.

- New pages live at `/training/<keyword>`. The site serves URLs without a trailing slash (a trailing slash redirects).
- Keywords that already had an exact URL at the root keep it.
- `clinical research programmes` is the area hub. Its address is the parent of every clinical research course page, so it was not renamed.
- To add a keyword: add one entry to `packages/content/src/landing-keywords-exact.ts` and one line to `tests/unit/keyword-pages.test.ts`.

- Source list: `HR-Keywords-40-URLs.xlsx` (40) and `CR-Keywords-37-URLs.xlsx` (37). All 77 phrases are used as written. One spelling note: "managment" in the first source list was corrected to "management", as the owner's brief of 22 December 2026 asked.
- The SEO title and the H1 of these pages always come from the repository. A CMS edit can change the rest of the page, not these two.
- Pages that were short have one extra section each in `packages/content/src/landing-keywords-depth.ts`.
- Every old address redirects in one step to the page of the same keyword (`apps/web/next.config.ts`, checked by `tests/unit/redirects.test.ts`).

| No. | Keyword | Existing URL (before) | Required URL (now) | H1 and SEO title | Action |
|---|---|---|---|---|---|
| 1 | post graduate diploma in clinical research | `/post-graduate-diploma-in-clinical-research (redirect to /pg-diploma-in-clinical-research)` | `/training/post-graduate-diploma-in-clinical-research` | Post Graduate Diploma in Clinical Research | New page; old short URL redirects to it |
| 2 | pg diploma in clinical research | `/pg-diploma-in-clinical-research` | `/pg-diploma-in-clinical-research` | PG Diploma in Clinical Research | URL kept; SEO title corrected |
| 3 | diploma in clinical research | `/diploma-in-clinical-research` | `/diploma-in-clinical-research` | Diploma in Clinical Research | URL kept; SEO title corrected |
| 4 | clinical research courses | `/clinical-research-courses` | `/clinical-research-courses` | Clinical Research Courses | URL kept; SEO title corrected |
| 5 | clinical research course | `/clinical-research-course` | `/clinical-research-course` | Clinical Research Course | URL kept; SEO title corrected |
| 6 | clinical research course in pune | `/clinical-research-course-in-pune` | `/clinical-research-course-in-pune` | Clinical Research Course in Pune | URL kept; SEO title corrected |
| 7 | clinical research institute | `/clinical-research-institute` | `/clinical-research-institute` | Clinical Research Institute | URL kept; SEO title corrected |
| 8 | clinical research courses pune | `/clinical-research-courses-pune (redirect to /clinical-research-course-in-pune)` | `/training/clinical-research-courses-pune` | Clinical Research Courses Pune | New page; old short URL redirects to it |
| 9 | best clinical research institute in india | `/best-clinical-research-institute-in-india` | `/best-clinical-research-institute-in-india` | Best Clinical Research Institute in India | URL kept; SEO title corrected |
| 10 | clinical research certification | `/clinical-research-certification` | `/clinical-research-certification` | Clinical Research Certification | URL kept; SEO title corrected |
| 11 | clinical data management course | `/clinical-data-management-course` | `/clinical-data-management-course` | Clinical Data Management Course | URL kept; SEO title corrected |
| 12 | courses in clinical data management | `/courses-in-clinical-data-management (redirect to /clinical-data-management-courses)` | `/training/courses-in-clinical-data-management` | Courses in Clinical Data Management | New page; old short URL redirects to it |
| 13 | clinical data management | `/clinical-data-management` | `/clinical-data-management` | Clinical Data Management | URL kept; SEO title corrected |
| 14 | clinical data management courses | `/clinical-data-management-courses` | `/clinical-data-management-courses` | Clinical Data Management Courses | URL kept; SEO title corrected |
| 15 | pharmacovigilance courses | `/pharmacovigilance-courses` | `/pharmacovigilance-courses` | Pharmacovigilance Courses | URL kept; SEO title corrected |
| 16 | pharmacovigilance certificate course | `/pharmacovigilance-certificate-course` | `/pharmacovigilance-certificate-course` | Pharmacovigilance Certificate Course | URL kept; SEO title corrected |
| 17 | pharmacovigilance course with placement | `/pharmacovigilance-course-with-placement` | `/pharmacovigilance-course-with-placement` | Pharmacovigilance Course with Placement | URL kept; SEO title corrected |
| 18 | pharmacovigilance training online | `/pharmacovigilance-training-online` | `/pharmacovigilance-training-online` | Pharmacovigilance Training Online | URL kept; SEO title corrected |
| 19 | pharmacovigilance courses in pune | `/pharmacovigilance-courses-in-pune` | `/pharmacovigilance-courses-in-pune` | Pharmacovigilance Courses in Pune | URL kept; SEO title corrected |
| 20 | medical coding classes in pune | `/medical-coding-classes-in-pune (redirect to /medical-coding-course-in-pune)` | `/training/medical-coding-classes-in-pune` | Medical Coding Classes in Pune | New page; old short URL redirects to it |
| 21 | medical coding course in pune | `/medical-coding-course-in-pune` | `/medical-coding-course-in-pune` | Medical Coding Course in Pune | URL kept; SEO title corrected |
| 22 | medical coding course | `/medical-coding-course` | `/medical-coding-course` | Medical Coding Course | URL kept; SEO title corrected |
| 23 | medical coding classes | `/medical-coding-classes (redirect to /medical-coding-course)` | `/training/medical-coding-classes` | Medical Coding Classes | New page; old short URL redirects to it |
| 24 | medical coding classes online | `/medical-coding-classes-online` | `/medical-coding-classes-online` | Medical Coding Classes Online | URL kept; SEO title corrected |
| 25 | medical coding institute in pune | `/medical-coding-institute-in-pune` | `/medical-coding-institute-in-pune` | Medical Coding Institute in Pune | URL kept; SEO title corrected |
| 26 | hr training | `/hr-training (redirect to /hr-practical-training)` | `/training/hr-training` | HR Training | New page; old short URL redirects to it |
| 27 | hr courses in pune | `/hr-courses-in-pune` | `/hr-courses-in-pune` | HR Courses in Pune | URL kept; SEO title corrected |
| 28 | hr classes in pune | `/hr-classes-in-pune (redirect to /hr-courses-in-pune)` | `/training/hr-classes-in-pune` | HR Classes in Pune | New page; old short URL redirects to it |
| 29 | hr training courses in pune | `/hr-training-courses-in-pune (redirect to /hr-courses-in-pune)` | `/training/hr-training-courses-in-pune` | HR Training Courses in Pune | New page; old short URL redirects to it |
| 30 | hr training institute in pune | `/hr-training-institute-in-pune` | `/hr-training-institute-in-pune` | HR Training Institute in Pune | URL kept; SEO title corrected |
| 31 | hr courses pune | `/hr-courses-pune (redirect to /hr-courses-in-pune)` | `/training/hr-courses-pune` | HR Courses Pune | New page; old short URL redirects to it |
| 32 | human resource management courses in pune | `/human-resource-management-courses-in-pune (redirect to /hr-courses-in-pune)` | `/training/human-resource-management-courses-in-pune` | Human Resource Management Courses in Pune | New page; old short URL redirects to it |
| 33 | hr training in pune | `/training/hr/pune` | `/training/hr-training-in-pune` | HR Training in Pune | Moved to the exact URL; old URL redirects |
| 34 | hr training courses | `/hr-training-courses (redirect to /hr-practical-training)` | `/training/hr-training-courses` | HR Training Courses | New page; old short URL redirects to it |
| 35 | hr training online classes | `/hr-training-online-classes` | `/hr-training-online-classes` | HR Training Online Classes | URL kept; SEO title corrected |
| 36 | human resource courses | `/human-resource-courses (redirect to /hr-courses)` | `/training/human-resource-courses` | Human Resource Courses | New page; old short URL redirects to it |
| 37 | hr courses | `/hr-courses` | `/hr-courses` | HR Courses | URL kept; SEO title corrected |
| 38 | hr certification courses | `/hr-certification-courses` | `/hr-certification-courses` | HR Certification Courses | URL kept; SEO title corrected |
| 39 | hr classes | `/hr-classes (redirect to /hr-courses)` | `/training/hr-classes` | HR Classes | New page; old short URL redirects to it |
| 40 | hr certification classes | `/hr-certification-classes (redirect to /hr-certification-courses)` | `/training/hr-certification-classes` | HR Certification Classes | New page; old short URL redirects to it |
| 41 | hr certification | `/hr-certification (redirect to /hr-certification-courses)` | `/training/hr-certification` | HR Certification | New page; old short URL redirects to it |
| 42 | human resource certification | `/human-resource-certification (redirect to /hr-certification-courses)` | `/training/human-resource-certification` | Human Resource Certification | New page; old short URL redirects to it |
| 43 | human resource classes | `/human-resource-classes (redirect to /hr-courses)` | `/training/human-resource-classes` | Human Resource Classes | New page; old short URL redirects to it |
| 44 | hr course in pune | `/hr-course-in-pune (redirect to /hr-courses-in-pune)` | `/training/hr-course-in-pune` | HR Course in Pune | New page; old short URL redirects to it |
| 45 | pg diploma in hr | `/pg-diploma-in-hr` | `/pg-diploma-in-hr` | PG Diploma in HR | URL kept; SEO title corrected |
| 46 | post graduate diploma in hr | `/post-graduate-diploma-in-hr (redirect to /pg-diploma-in-hr)` | `/training/post-graduate-diploma-in-hr` | Post Graduate Diploma in HR | New page; old short URL redirects to it |
| 47 | pg diploma in human resource | `/pg-diploma-in-human-resource (redirect to /pg-diploma-in-hr)` | `/training/pg-diploma-in-human-resource` | PG Diploma in Human Resource | New page; old short URL redirects to it |
| 48 | pg diploma in hrm | `/pg-diploma-in-hrm (redirect to /pg-diploma-in-hr)` | `/training/pg-diploma-in-hrm` | PG Diploma in HRM | New page; old short URL redirects to it |
| 49 | pg diploma in human resource management | `/pg-diploma-in-human-resource-management (redirect to /pg-diploma-in-hr)` | `/training/pg-diploma-in-human-resource-management` | PG Diploma in Human Resource Management | New page; old short URL redirects to it |
| 50 | post graduate diploma in human resource management | `/post-graduate-diploma-in-human-resource-management (redirect to /pg-diploma-in-hr)` | `/training/post-graduate-diploma-in-human-resource-management` | Post Graduate Diploma in Human Resource Management | New page; old short URL redirects to it |
| 51 | hr analytics course | `/hr-analytics-course` | `/hr-analytics-course` | HR Analytics Course | URL kept; SEO title corrected |
| 52 | hr analytics certification course online | `/hr-analytics-certification-course-online` | `/hr-analytics-certification-course-online` | HR Analytics Certification Course Online | URL kept; SEO title corrected |
| 53 | hr analytics certification | `/hr-analytics-certification (redirect to /hr-analytics-certification-course-online)` | `/training/hr-analytics-certification` | HR Analytics Certification | New page; old short URL redirects to it |
| 54 | human resource analytics course | `/human-resource-analytics-course (redirect to /hr-analytics-course)` | `/training/human-resource-analytics-course` | Human Resource Analytics Course | New page; old short URL redirects to it |
| 55 | hr audit course in pune | `/hr-audit-course-in-pune` | `/hr-audit-course-in-pune` | HR Audit Course in Pune | URL kept; SEO title corrected |
| 56 | hr audit course | `/hr-audit-course` | `/hr-audit-course` | HR Audit Course | URL kept; SEO title corrected |
| 57 | hr audit training | `/hr-audit-training (redirect to /hr-audit-course)` | `/training/hr-audit-training` | HR Audit Training | New page; old short URL redirects to it |
| 58 | certified hr auditor course | `/certified-hr-auditor-course (redirect to /hr-audit-course)` | `/training/certified-hr-auditor-course` | Certified HR Auditor Course | New page; old short URL redirects to it |
| 59 | clinical research training | `/clinical-research-training (redirect to /clinical-research-course)` | `/training/clinical-research-training` | Clinical Research Training | New page; old short URL redirects to it |
| 60 | clinical research practical training | `/clinical-research-practical-training (redirect to /clinical-research-course)` | `/training/clinical-research-practical-training` | Clinical Research Practical Training | New page; old short URL redirects to it |
| 61 | practical clinical research training | `/practical-clinical-research-training (redirect to /clinical-research-course)` | `/training/practical-clinical-research-training` | Practical Clinical Research Training | New page; old short URL redirects to it |
| 62 | clinical research training in pune | `/training/clinical-research/pune` | `/training/clinical-research-training-in-pune` | Clinical Research Training in Pune | Moved to the exact URL; old URL redirects |
| 63 | pg diploma in clinical research in pune | `/training/clinical-research/pg-diploma-clinical-research` | `/training/pg-diploma-in-clinical-research-in-pune` | PG Diploma in Clinical Research in Pune | New page; course page kept and retitled with its course name |
| 64 | clinical trials course | `/training/clinical-research/clinical-trials` | `/training/clinical-trials-course` | Clinical Trials Course | New page; course page kept and retitled with its course name |
| 65 | clinical data management course in pune | `/training/clinical-research/clinical-data-management` | `/training/clinical-data-management-course-in-pune` | Clinical Data Management Course in Pune | New page; course page kept and retitled with its course name |
| 66 | pharmacovigilance course in pune | `/training/clinical-research/pharmacovigilance` | `/training/pharmacovigilance-course-in-pune` | Pharmacovigilance Course in Pune | New page; course page kept and retitled with its course name |
| 67 | medical coding practical training | `/training/clinical-research/medical-coding` | `/training/medical-coding-practical-training` | Medical Coding Practical Training | New page; course page kept and retitled with its course name |
| 68 | regulatory affairs course | `/training/clinical-research/regulatory-affairs` | `/training/regulatory-affairs-course` | Regulatory Affairs Course | New page; course page kept and retitled with its course name |
| 69 | medical writing course | `/training/clinical-research/medical-writing` | `/training/medical-writing-course` | Medical Writing Course | New page; course page kept and retitled with its course name |
| 70 | hr generalist training in pune | `/training/hr/generalist` | `/training/hr-generalist-training-in-pune` | HR Generalist Training in Pune | New page; course page kept and retitled with its course name |
| 71 | payroll training in pune | `/training/hr/payroll` | `/training/payroll-training-in-pune` | Payroll Training in Pune | New page; course page kept and retitled with its course name |
| 72 | global payroll certification | `/training/hr/global-payroll` | `/training/global-payroll-certification` | Global Payroll Certification | New page; course page kept and retitled with its course name |
| 73 | compensation and benefits course | `/training/hr/compensation-benefits` | `/training/compensation-and-benefits-course` | Compensation and Benefits Course | New page; course page kept and retitled with its course name |
| 74 | performance management system training | `/training/hr/performance-management` | `/training/performance-management-system-training` | Performance Management System Training | New page; course page kept and retitled with its course name |
| 75 | hr business partner certification | `/training/hr/hr-business-partner` | `/training/hr-business-partner-certification` | HR Business Partner Certification | New page; course page kept and retitled with its course name |
| 76 | advanced hr certification | `/training/hr/advanced-hr-practices` | `/training/advanced-hr-certification` | Advanced HR Certification | New page; course page kept and retitled with its course name |
| 77 | clinical research programmes | `/training/clinical-research` | `/training/clinical-research` | Clinical Research Programmes | Area hub: title and H1 corrected, URL kept |
