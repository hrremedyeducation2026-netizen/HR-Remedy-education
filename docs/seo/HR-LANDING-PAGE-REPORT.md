# HR keyword landing pages report

Date: 22 December 2026. Ten new pages, one per distinct HR search intent. Content source: the published HR programme records in the live CMS (modules, tools, practice, eligibility, published durations) and the contact settings (Baner address). Nothing else was used.

## What is on every page

- **URL:** lowercase, hyphenated, keyword only, no brand.
- **H1:** the keyword alone. The company name is not in the URL, title, meta description or H1.
- **Content:** an introduction, four to eight sections, three to five FAQs, programme cards and links to related pages, then the enquiry form.
- **Technical:** a canonical to itself, `index, follow`, an Open Graph image, and BreadcrumbList and FAQPage JSON-LD. Pune pages also carry EducationalOrganization JSON-LD.
- **Not published, because no verified figure exists:** fees, batch dates, durations other than the published ones (PG diploma nine months, HR generalist 100+ hours, Advanced HR Practices 8 to 10 months), placement numbers, salaries, accreditation and partner certificates. The pages say so where a visitor would expect them.

## The ten pages

| URL | H1 | Title | Words in main | Programmes listed | Related links |
|---|---|---|---|---|---|
| `/hr-courses` | HR Courses | HR Courses: Foundation, Diploma & Specialist Options | 964 | generalist, pg-diploma-hrm, payroll, analytics, audit, hr-business-partner, advanced-hr-practices | /hr-courses-in-pune, /hr-certification-courses, /hr-training-online-classes, /pg-diploma-in-hr, /hr-practical-training |
| `/hr-courses-in-pune` | HR Courses in Pune | HR Courses in Pune: Classroom Batches in Baner | 866 | generalist, pg-diploma-hrm, payroll, analytics, audit, hr-business-partner | /training/hr/pune, /hr-training-institute-in-pune, /hr-courses, /hr-audit-course-in-pune, /pg-diploma-in-hr |
| `/hr-training-institute-in-pune` | HR Training Institute in Pune | HR Training Institute in Pune: How to Choose One | 760 | generalist, pg-diploma-hrm, analytics, hr-business-partner | /hr-courses-in-pune, /training/hr/pune, /hr-practical-training, /hr-certification-courses |
| `/hr-training-online-classes` | HR Training Online Classes | HR Training Online Classes: Live Sessions & Practice | 693 | generalist, pg-diploma-hrm, analytics, payroll, ai-in-hr | /online-training, /hr-courses, /hr-analytics-certification-course-online, /hr-certification-courses |
| `/hr-certification-courses` | HR Certification Courses | HR Certification Courses: Master Certifications Compared | 917 | analytics, audit, payroll, compensation-benefits, performance-management, hr-business-partner, advanced-hr-practices | /hr-courses, /hr-analytics-course, /hr-audit-course, /pg-diploma-in-hr, /hr-training-online-classes |
| `/pg-diploma-in-hr` | PG Diploma in HR | PG Diploma in HR: Modules, Eligibility & Duration | 692 | pg-diploma-hrm | /hr-courses, /hr-certification-courses, /hr-analytics-course, /hr-audit-course, /hr-courses-in-pune |
| `/hr-analytics-course` | HR Analytics Course | HR Analytics Course: HR Metrics, Excel & Power BI | 664 | analytics, advanced-hr-practices | /hr-analytics-certification-course-online, /hr-certification-courses, /pg-diploma-in-hr, /hr-courses |
| `/hr-analytics-certification-course-online` | HR Analytics Certification Course Online | HR Analytics Certification Course Online: Live Classes | 524 | analytics | /hr-analytics-course, /hr-training-online-classes, /hr-certification-courses, /online-training |
| `/hr-audit-course` | HR Audit Course | HR Audit Course: Audit Steps, Tools & Reports | 635 | audit, advanced-hr-practices | /hr-audit-course-in-pune, /hr-certification-courses, /pg-diploma-in-hr, /hr-courses |
| `/hr-audit-course-in-pune` | HR Audit Course in Pune | HR Audit Course in Pune: Classroom Training in Baner | 500 | audit | /hr-audit-course, /hr-courses-in-pune, /hr-training-institute-in-pune, /training/hr/pune |

Word counts are measured on the rendered `<main>` element (local production build, 22 December 2026). They include the shared enquiry and related-page blocks.

## Meta descriptions

| URL | Description | Characters |
|---|---|---|
| `/hr-courses` | HR courses from foundation to specialist level: HR generalist, PG diploma, payroll, HR analytics, HR audit and HRBP. Compare them and choose the right one. | 155 |
| `/hr-courses-in-pune` | HR courses in Pune at a Baner classroom: HR generalist, PG diploma in HRM, payroll, HR analytics and HR audit, with weekday and weekend batches. | 144 |
| `/hr-training-institute-in-pune` | Choosing an HR training institute in Pune: what to check before you enrol, the questions to ask, and what this Baner institute offers since 2007. | 145 |
| `/hr-training-online-classes` | HR training online classes as live sessions with recorded support: payroll in Excel, job-portal sourcing and HR analytics practice from anywhere in India. | 154 |
| `/hr-certification-courses` | HR certification courses in payroll, HR analytics, HR audit, compensation, performance management and HRBP. What each covers and what the certificate means. | 156 |
| `/pg-diploma-in-hr` | PG diploma in HR with ten modules, from HR basics and payroll to analytics, audit and HRBP, published as nine months. Classroom in Pune or live online. | 151 |
| `/hr-analytics-course` | HR analytics course in ten modules: HR metrics, people analytics, Excel analysis and dashboards, then Power BI reports. Classroom in Pune or live online. | 153 |
| `/hr-analytics-certification-course-online` | HR analytics certification course online as live classes: Excel analysis, HR dashboards and Power BI reports, with recordings and a completion certificate. | 155 |
| `/hr-audit-course` | HR audit course in six modules: audit steps, types of HR audit, checklists and sampling, and writing the HR audit report. Classroom in Pune or online. | 150 |
| `/hr-audit-course-in-pune` | HR audit course in Pune at a Baner classroom: audit sample employee files and statutory registers and write an HR audit report, with a trainer reviewing it. | 156 |

## How the pages differ

| Page | Specific angle |
|---|---|
| HR Courses | All twelve HR programmes by level, and how to choose between them |
| HR Courses in Pune | The Baner classroom: address, nearby business areas, how a classroom batch works, weekday and weekend batches |
| HR Training Institute in Pune | A checklist for comparing institutes, and this institute's facts measured against it |
| HR Training Online Classes | How live online classes work, what practice transfers online, required software |
| HR Certification Courses | The six master certifications compared by role, and what the certificate is and is not |
| PG Diploma in HR | The ten-module diploma, eligibility, the nine-month published duration, and how it compares with generalist training |
| HR Analytics Course | The ten-module syllabus, Excel and Power BI work, the attrition project |
| HR Analytics Certification Course Online | The online delivery of the analytics certification, setup, and how the certificate is earned |
| HR Audit Course | The six audit modules, practical audit work, and an honest note on "certified HR auditor" |
| HR Audit Course in Pune | Classroom audit training in Baner and why Pune employers need audit skills |

## Editing in the admin panel

Once the pages are imported into the CMS (see `HR-SEO-IMPLEMENTATION-REPORT.md`, section 6), each page is edited under **Admin → Content → Landing pages & new pages**. The editor covers:

- the URL, H1, title, meta description and keywords;
- the introduction, the sections (headings, paragraphs and bullets) and the FAQs;
- the programmes listed;
- save draft, preview, publish, unpublish and archive.

Publishing refreshes the page and the sitemap at once. Until the import runs, the pages are served from the repository copy.
