# HR Remedy India: SEO heading and URL audit

Date: 23 December 2026 (updated after your approval of the remaining 20 pages). Branch: `feat/exact-keyword-pages`.

State: implemented in the working tree and tested on a local production build that reads the live CMS. Nothing has been committed, pushed or deployed, so the live site still shows the "Previous" values.

## Summary

| Item | Result |
|---|---|
| Total pages discovered | 167 (every sitemap URL plus every internally linked page; admin, API and signed-in areas are excluded) |
| Total pages audited | 167 |
| Keyword pages verified: H1 = title = keyword | 144 |
| Information pages verified | 14 (13 with H1 = title; the homepage keeps its approved hero H1) |
| Pages on hold | 1: Start Up India Learning Programme, not changed |
| Total H1s corrected | 61 |
| Total SEO titles corrected | 64 |
| Total URL changes | 105 |
| 301 redirects implemented | 119 old addresses, each one step to the current page. Next.js sends status 308, the permanent redirect that Google treats like a 301 |
| Utility pages (noindex, not changed) | 8 |
| Sitemap | 159 URLs, same number as before; 105 addresses replaced by the new ones; no redirecting or noindex URL in it |
| Canonicals | Every indexable page points to its own current URL; 105 canonicals changed with their pages |
| Production build | Passed |
| Lint | Passed, no warnings |

## The rule

One page = one primary keyword = one clean heading. The H1, the SEO title, the Open Graph title and the Twitter title are the keyword and nothing else. The URL is the keyword at the site root, in lowercase with hyphens, without "in" before Pune or India.

`packages/content/src/paths.ts` holds the rule, the keyword of each area and course page, and all old addresses. Internal links, breadcrumbs, canonicals, structured data, the sitemap and the redirects read this one file. A CMS edit can change the copy of a listed page, but not its title or H1.

One exception: "HR Courses in Pune" keeps `/hr-courses-in-pune`, because `/hr-courses-pune` belongs to the separate approved keyword "HR Courses Pune".

## The 20 remaining pages

### Four course pages: new keyword and new URL

| Keyword = H1 = SEO title | Title on the live site | New title | Old URL (redirects) | New URL |
|---|---|---|---|---|
| PGDHRM Syllabus | PG Diploma in Human Resource Management Syllabus | PGDHRM Syllabus | `/training/hr/pg-diploma-hrm` | `/pgdhrm-syllabus` |
| HR Audit Certification | Master Certification in HR Audit | HR Audit Certification | `/training/hr/audit` | `/hr-audit-certification` |
| International Payroll Course | Global Payroll Certification Syllabus | International Payroll Course | `/training/hr/global-payroll` | `/international-payroll-course` |
| PG Diploma in Clinical Research Syllabus | PG Diploma in Clinical Research Syllabus | PG Diploma in Clinical Research Syllabus | `/training/clinical-research/pg-diploma-clinical-research` | `/pg-diploma-in-clinical-research-syllabus` |

### Online training

`/online-training` keeps its URL. Its H1 and SEO title are "Online Practical Training", its keyword record now says the same, and its breadcrumb matches.

### On hold

`/training/entrepreneurship/start-up-india-learning-programme` is exactly as on the live site: same H1, title, description and URL. It waits for your decision on the keyword.

### Fourteen information pages

These pages do not target a training keyword. No URL changed. Where the old H1 was a slogan, it is now the small line above the new H1.

| URL | H1 on the live site | New H1 | Title on the live site | New SEO title |
|---|---|---|---|---|
| `/` | 20+ years of practical learning, now in one place. | No change | HR Remedy India Education – 20+ years of practical learning | Practical Training Institute in Pune – HR Remedy India |
| `/training` | All Practical Training | Practical Training Programmes | All Practical Training Programmes | Practical Training Programmes |
| `/about` | An HR company that teaches the work it does. | About HR Remedy India | About HR Remedy India | No change |
| `/contact` | Talk to the training desk | Contact Us | Contact & Location \| HR Remedy India Education | Contact Us |
| `/faq` | Frequently asked questions | Frequently Asked Questions | Frequently Asked Questions about Practical Training | Frequently Asked Questions |
| `/blog` | Career guides and practical advice | Career Guides and Practical Advice | Career Guides and Practical Training Blog | Career Guides and Practical Advice |
| `/placements` | From practical training to your first role | Placements & Career Support | Placements & Career Support | No change |
| `/counselling` | Talk to a counsellor | Free Career Counselling | Free Career Counselling for Practical Training | Free Career Counselling |
| `/industry-connections` | A legacy built across industries | Industry Connections | Industry Connections — Organisations We Have Worked With | Industry Connections |
| `/certifications-and-awards` | Certifications, awards and recognition | Certifications, Awards and Recognition | Certifications, Awards & Recognition | Certifications, Awards and Recognition |
| `/training-methodology` | How practical training works | Training Methodology | Training Methodology | No change |
| `/industry-expert-trainers` | Experts for every practical skill | Industry Expert Trainers | Our Industry Expert Trainers | Industry Expert Trainers |
| `/leadership` | Our journey through the years | Leadership and Company History | Leadership & Our Journey Since 2007 | Leadership and Company History |
| `/free-student-tools` | Plan your next step privately | Free Career Tools for Students | Free Career Tools for Students | No change |

## What was verified

| Check | Result |
|---|---|
| Crawl of the local production build | 167 pages, all 200; no internal link leads to a redirect or a 404 |
| Head tags in the rendered HTML | One H1 on every page; titles and descriptions unique; canonical and Open Graph URL match the page |
| Old addresses | All 119 moved addresses, the other fixed redirects and every URL of the live site: one step at most, all end on a 200 page; no loops or chains |
| Unknown addresses | Return 404 |
| Typecheck (all workspaces) | Passed |
| Unit tests | 297 passed |
| Integration tests | 19 passed, 18 skipped (they need a local database) |
| Browser tests | 46 passed, none failed. 13 skipped: 12 need a local database and 1 is a keyboard test that does not apply to mobile |
| Repository SEO audit (`scripts/seo/audit.ts`) | 167 pages plus the old live addresses: all end on a 200 page; no structured data error, no image without an alt attribute, no canonical mismatch |
| Accessibility | axe WCAG 2.2 A/AA: no violations on the homepage and the 19 pages changed or checked in this round, at 1366 and 390 px. No heading, label or breadcrumb is cut off at 320 px. A separate code review found no new failure. |
| Layout | Screenshots of the same 20 pages at desktop and mobile width with reduced motion. No style, layout or animation file was changed |

The enquiry form test and the CMS editing tests were not run, because they write real data.

## Other changes

- **H2 and H3:** one needless brand ending removed ("How practical HR training works at HR Remedy India" is now "How practical HR training works"). Headings where the company is the subject, such as "Why HR Remedy India", were kept.
- **Breadcrumbs:** the last item is now the H1, and the area item uses the area page's H1. FAQ and Blog keep their short names.
- **Homepage title:** it now comes from the code, because the CMS held the old one. The CMS field says that a change there is not shown.
- **Course names:** cards and lists still show the course name from the CMS, such as "Master Certification in HR Audit". Only the page heading, title and URL use the keyword.
- **Structured data:** course names, article headlines, breadcrumbs and list items use the new headings and URLs. The company name stays in the Organization data.
- **Menu:** "Practical Training" stays highlighted on the course and keyword pages that moved out of `/training/`.
- **CMS:** staff still edit the same entries. Preview, publish and saved links lead to the new addresses. A redirect cannot be added on top of a live keyword page.

## Remaining issues

1. **Near-duplicate keywords.** Several approved keywords mean the same thing to Google: "HR Courses in Pune", "HR Courses Pune", "HR Course in Pune", "HR Classes in Pune" and "HR Training Courses in Pune"; six "PG Diploma in HR/HRM" wordings; "HR Practical Training" and "Practical HR Training"; "HR Audit Certification", "HR Audit Course" and "HR Audit Training". Google may show only one page of each group, move between them, or treat the group as doorway pages. The Search Console data after four to eight weeks will show which page of each group to keep.
2. **Ranking is not guaranteed.** This work makes each page's topic clear and keeps its existing signals through the redirects. Position also depends on competition, content quality, reviews, links and the Google Business Profile. A short drop while Google processes 105 new URLs is normal.
3. **Second URL change in one day.** The `/training/<keyword>` addresses went live earlier on 23 December. Keep the new addresses stable from now on.
4. **Menu and footer wording.** The training area link says "HR Practical Training" but opens the page titled "Practical HR Training"; "HR Practical Training" is the keyword of another page. The label is the area name in the CMS and was left alone.
5. **Wording on the four new pages.** The page text and descriptions come from the CMS and were not changed. "PGDHRM", "HR Audit Certification" and "International Payroll Course" appear almost only in the headings. One sentence with the phrase in the introduction and in the description of each page would support the new keyword. In total, 42 keyword pages have a description without the exact keyword.
6. **Sideways scrolling on very small screens.** At 320 px, `/contact`, `/industry-connections` and `/free-student-tools/resume-checker` scroll sideways by 16 to 22 px. The live site does the same, so it is older than this work and was left alone. It probably fails WCAG 1.4.10 (Reflow, level AA) and needs its own fix.
7. **CMS import script.** Do not run `scripts/cms/import-content.ts` against production without a check: it would add the moved landing pages as new entries beside the existing ones.

## After you approve the release

1. Deploy, then repeat the crawl on the live site.
2. In Google Search Console, submit `https://www.hrremedy-india.com/sitemap.xml` again and request indexing for the most important pages.
3. Update the Google Business Profile, social profiles and ads that use an old address.

## Full page table

"No change" means the value was already correct or was kept on purpose.

| Page | Primary Keyword | Previous H1 | Updated H1 | Previous SEO Title | Updated SEO Title | Previous URL | New URL | Status |
|---|---|---|---|---|---|---|---|---|
| 20+ years of practical learning, now in one place. | Information page: title only | 20+ years of practical learning, now in one place. | No change | HR Remedy India Education – 20+ years of practical learning | Practical Training Institute in Pune – HR Remedy India | `/` | No change | Verified; hero H1 kept |
| Classroom training in Pune | Classroom Training in Pune | Classroom training in Pune | Classroom Training in Pune | Classroom Training in Pune – Practical Training Centre, Baner | Classroom Training in Pune | `/classroom-training` | `/classroom-training-pune` | Verified |
| Clinical Research Programmes | Clinical Research Programmes | Clinical Research Programmes | No change | Clinical Research Programmes | No change | `/training/clinical-research` | `/clinical-research-programmes` | Verified |
| Clinical Data Management Training | Clinical Data Management Practical Training | Clinical Data Management Training | Clinical Data Management Practical Training | Clinical Data Management Training | Clinical Data Management Practical Training | `/training/clinical-research/clinical-data-management` | `/clinical-data-management-practical-training` | Verified |
| Clinical Trials Training | Clinical Trials Practical Training | Clinical Trials Training | Clinical Trials Practical Training | Clinical Trials Training | Clinical Trials Practical Training | `/training/clinical-research/clinical-trials` | `/clinical-trials-practical-training` | Verified |
| Medical Coding Training | Medical Coding Training | Medical Coding Training | No change | Medical Coding Training | No change | `/training/clinical-research/medical-coding` | `/medical-coding-training` | Verified |
| Medical Writing Training | Medical Writing Practical Training | Medical Writing Training | Medical Writing Practical Training | Medical Writing Training | Medical Writing Practical Training | `/training/clinical-research/medical-writing` | `/medical-writing-practical-training` | Verified |
| PG Diploma in Clinical Research | PG Diploma in Clinical Research Syllabus | PG Diploma in Clinical Research | PG Diploma in Clinical Research Syllabus | PG Diploma in Clinical Research Syllabus | No change | `/training/clinical-research/pg-diploma-clinical-research` | `/pg-diploma-in-clinical-research-syllabus` | Verified |
| Pharmacovigilance Training | Pharmacovigilance Practical Training | Pharmacovigilance Training | Pharmacovigilance Practical Training | Pharmacovigilance Training | Pharmacovigilance Practical Training | `/training/clinical-research/pharmacovigilance` | `/pharmacovigilance-practical-training` | Verified |
| Regulatory Affairs Training | Regulatory Affairs Practical Training | Regulatory Affairs Training | Regulatory Affairs Practical Training | Regulatory Affairs Training | Regulatory Affairs Practical Training | `/training/clinical-research/regulatory-affairs` | `/regulatory-affairs-practical-training` | Verified |
| Practical data science and AI training | Practical Data Science Training | Practical data science and AI training | Practical Data Science Training | Practical Data Science & AI Training | Practical Data Science Training | `/training/data-science` | `/practical-data-science-training` | Verified |
| Artificial Intelligence Training | Artificial Intelligence Course in Pune | Artificial Intelligence Training | Artificial Intelligence Course in Pune | Artificial Intelligence Course in Pune \| Practical AI | Artificial Intelligence Course in Pune | `/training/data-science/artificial-intelligence` | `/artificial-intelligence-course-pune` | Verified |
| Data Analytics and Visualisation | Data Analytics Course in Pune | Data Analytics and Visualisation | Data Analytics Course in Pune | Data Analytics Course in Pune – Power BI & Visualisation | Data Analytics Course in Pune | `/training/data-science/data-analytics` | `/data-analytics-course-pune` | Verified |
| Deep Learning Training | Deep Learning Course | Deep Learning Training | Deep Learning Course | Deep Learning Course – Neural Networks | Deep Learning Course | `/training/data-science/deep-learning` | `/deep-learning-course` | Verified |
| Generative AI Training | Generative AI Course in Pune | Generative AI Training | Generative AI Course in Pune | Generative AI Course in Pune – Prompting & Applications | Generative AI Course in Pune | `/training/data-science/generative-ai` | `/generative-ai-course-pune` | Verified |
| Machine Learning Training | Machine Learning Course in Pune | Machine Learning Training | Machine Learning Course in Pune | Machine Learning Course in Pune – Practical ML Training | Machine Learning Course in Pune | `/training/data-science/machine-learning` | `/machine-learning-course-pune` | Verified |
| Data science course in Pune | Data Science Course in Pune | Data science course in Pune | Data Science Course in Pune | Data Science Course in Pune – Python, ML & Generative AI | Data Science Course in Pune | `/training/data-science/pune` | `/data-science-course-pune` | Verified |
| Python Training | Python Course in Pune | Python Training | Python Course in Pune | Python Course in Pune – Python for Data | Python Course in Pune | `/training/data-science/python` | `/python-course-pune` | Verified |
| Practical digital marketing training with AI | Practical Digital Marketing Training | Practical digital marketing training with AI | Practical Digital Marketing Training | Digital Marketing Practical Training with AI | Practical Digital Marketing Training | `/training/digital-marketing` | `/practical-digital-marketing-training` | Verified |
| Affiliate Marketing Training | Affiliate Marketing Course | Affiliate Marketing Training | Affiliate Marketing Course | Affiliate Marketing Course – Practical Training | Affiliate Marketing Course | `/training/digital-marketing/affiliate-marketing` | `/affiliate-marketing-course` | Verified |
| Digital Marketing with AI | Digital Marketing Course with AI | Digital Marketing with AI | Digital Marketing Course with AI | Digital Marketing Course with AI in Pune \| Practical | Digital Marketing Course with AI | `/training/digital-marketing/digital-marketing-with-ai` | `/digital-marketing-course-with-ai` | Verified |
| Google Ads (SEM) Training | Google Ads Course in Pune | Google Ads (SEM) Training | Google Ads Course in Pune | Google Ads Course in Pune – Search Engine Marketing | Google Ads Course in Pune | `/training/digital-marketing/google-ads` | `/google-ads-course-pune` | Verified |
| Google Analytics Certification Training | Google Analytics Course | Google Analytics Certification Training | Google Analytics Course | Google Analytics (GA4) Course | Google Analytics Course | `/training/digital-marketing/google-analytics` | `/google-analytics-course` | Verified |
| Advanced Meta Ads Training | Meta Ads Course | Advanced Meta Ads Training | Meta Ads Course | Advanced Meta Ads Course – Facebook & Instagram Ads | Meta Ads Course | `/training/digital-marketing/meta-ads` | `/meta-ads-course` | Verified |
| Performance Marketing with AI | Performance Marketing Course | Performance Marketing with AI | Performance Marketing Course | Performance Marketing Course with AI | Performance Marketing Course | `/training/digital-marketing/performance-marketing` | `/performance-marketing-course` | Verified |
| Digital marketing course in Pune | Digital Marketing Course in Pune | Digital marketing course in Pune | Digital Marketing Course in Pune | Digital Marketing Course in Pune – Practical Classes with AI | Digital Marketing Course in Pune | `/training/digital-marketing/pune` | `/digital-marketing-course-pune` | Verified |
| Search Engine Optimisation (SEO) Training | SEO Course in Pune | Search Engine Optimisation (SEO) Training | SEO Course in Pune | SEO Course in Pune – Practical & Advanced SEO Training | SEO Course in Pune | `/training/digital-marketing/seo` | `/seo-course-pune` | Verified |
| Social Media Marketing Training | Social Media Marketing Course in Pune | Social Media Marketing Training | Social Media Marketing Course in Pune | Social Media Marketing Course in Pune \| SMM Training | Social Media Marketing Course in Pune | `/training/digital-marketing/social-media-marketing` | `/social-media-marketing-course-pune` | Verified |
| Entrepreneurship development training | Entrepreneurship Development Training | Entrepreneurship development training | Entrepreneurship Development Training | Entrepreneurship Practical Training | Entrepreneurship Development Training | `/training/entrepreneurship` | `/entrepreneurship-development-training` | Verified |
| Business Start-up Training | Business Startup Course in Pune | Business Start-up Training | Business Startup Course in Pune | Business Start-up Course in Pune \| Practical Training | Business Startup Course in Pune | `/training/entrepreneurship/business-start-up` | `/business-startup-course-pune` | Verified |
| Entrepreneurship Development Programme | Entrepreneurship Training Program | Entrepreneurship Development Programme | Entrepreneurship Training Program | Entrepreneurship Training Programme – 9 Practical Modules | Entrepreneurship Training Program | `/training/entrepreneurship/entrepreneurship-training` | `/entrepreneurship-training-program` | Verified |
| How to Run a Profitable Small Business | Small Business Training | How to Run a Profitable Small Business | Small Business Training | How to Run a Profitable Small Business – Training | Small Business Training | `/training/entrepreneurship/profitable-small-business` | `/small-business-training` | Verified |
| Entrepreneurship and start-up training in Pune | Entrepreneurship Course in Pune | Entrepreneurship and start-up training in Pune | Entrepreneurship Course in Pune | Entrepreneurship Course in Pune – Practical Start-up Training | Entrepreneurship Course in Pune | `/training/entrepreneurship/pune` | `/entrepreneurship-course-pune` | Verified |
| Start Up India Course and Scheme Guidance | Startup India Scheme Course | Start Up India Course and Scheme Guidance | Startup India Scheme Course | Start Up India Course & Scheme Guidance | Startup India Scheme Course | `/training/entrepreneurship/start-up-india-scheme` | `/startup-india-scheme-course` | Verified |
| Practical HR Training | Practical HR Training | Practical HR Training | No change | Practical HR Training | No change | `/training/hr` | `/practical-hr-training` | Verified |
| Executive Master Certification in Advanced HR Practices | Executive Master Certification in Advanced HR Practices | Executive Master Certification in Advanced HR Practices | No change | Executive Master Certification in Advanced HR Practices | No change | `/training/hr/advanced-hr-practices` | `/executive-master-certification-in-advanced-hr-practices` | Verified |
| AI in HR Certification | AI in HR Training | AI in HR Certification | AI in HR Training | AI in HR Certification | AI in HR Training | `/training/hr/ai-in-hr` | `/ai-in-hr-training` | Verified |
| Master Certification in HR Analytics | Master Certification in HR Analytics | Master Certification in HR Analytics | No change | Master Certification in HR Analytics | No change | `/training/hr/analytics` | `/master-certification-in-hr-analytics` | Verified |
| Master Certification in HR Audit | HR Audit Certification | Master Certification in HR Audit | HR Audit Certification | Master Certification in HR Audit | HR Audit Certification | `/training/hr/audit` | `/hr-audit-certification` | Verified |
| Master Certification in Compensation and Benefits | Master Certification in Compensation and Benefits | Master Certification in Compensation and Benefits | No change | Master Certification in Compensation and Benefits | No change | `/training/hr/compensation-benefits` | `/master-certification-in-compensation-and-benefits` | Verified |
| Digital HR Training | Digital HR Training | Digital HR Training | No change | Digital HR Training | No change | `/training/hr/digital-hr` | `/digital-hr-training` | Verified |
| HR Generalist Practical Training | HR Generalist Practical Training | HR Generalist Practical Training | No change | HR Generalist Practical Training | No change | `/training/hr/generalist` | `/hr-generalist-practical-training` | Verified |
| Global Payroll Certification | International Payroll Course | Global Payroll Certification | International Payroll Course | Global Payroll Certification Syllabus | International Payroll Course | `/training/hr/global-payroll` | `/international-payroll-course` | Verified |
| Master HR Business Partner Certification | Master HR Business Partner Certification | Master HR Business Partner Certification | No change | Master HR Business Partner Certification | No change | `/training/hr/hr-business-partner` | `/master-hr-business-partner-certification` | Verified |
| Master Certification in Advanced Payroll Management | Master Certification in Advanced Payroll Management | Master Certification in Advanced Payroll Management | No change | Master Certification in Advanced Payroll Management | No change | `/training/hr/payroll` | `/master-certification-in-advanced-payroll-management` | Verified |
| Master Certification in Performance Management System | Master Certification in Performance Management System | Master Certification in Performance Management System | No change | Master Certification in Performance Management System | No change | `/training/hr/performance-management` | `/master-certification-in-performance-management-system` | Verified |
| PG Diploma in Human Resource Management | PGDHRM Syllabus | PG Diploma in Human Resource Management | PGDHRM Syllabus | PG Diploma in Human Resource Management Syllabus | PGDHRM Syllabus | `/training/hr/pg-diploma-hrm` | `/pgdhrm-syllabus` | Verified |
| Practical pharmaceutical training for pharmacy and science graduates | Pharmaceutical Training | Practical pharmaceutical training for pharmacy and science graduates | Pharmaceutical Training | Pharmaceutical Training for Pharmacy & Science Graduates | Pharmaceutical Training | `/training/pharmaceutical` | `/pharmaceutical-training` | Verified |
| Pharmaceutical Brand Management | Pharmaceutical Brand Management Course | Pharmaceutical Brand Management | Pharmaceutical Brand Management Course | Pharmaceutical Brand Management Course \| Product Manager | Pharmaceutical Brand Management Course | `/training/pharmaceutical/brand-management` | `/pharmaceutical-brand-management-course` | Verified |
| Pharmaceutical Production and Manufacturing | Pharmaceutical Production Training | Pharmaceutical Production and Manufacturing | Pharmaceutical Production Training | Pharmaceutical Production & Manufacturing Training | Pharmaceutical Production Training | `/training/pharmaceutical/production-manufacturing` | `/pharmaceutical-production-training` | Verified |
| Pharmaceutical training in Pune | Pharma Courses in Pune | Pharmaceutical training in Pune | Pharma Courses in Pune | Pharma Courses in Pune – Practical Pharmaceutical Training | Pharma Courses in Pune | `/training/pharmaceutical/pune` | `/pharma-courses-pune` | Verified |
| Quality Control and Quality Assurance | QC QA Training for Pharma | Quality Control and Quality Assurance | QC QA Training for Pharma | Pharma QC & QA Training – Quality Control & Assurance | QC QA Training for Pharma | `/training/pharmaceutical/quality-control-assurance` | `/qc-qa-training-for-pharma` | Verified |
| Pharma Sales and Marketing Management | Pharma Sales and Marketing Course | Pharma Sales and Marketing Management | Pharma Sales and Marketing Course | Pharma Sales and Marketing Course \| Medical Rep Training | Pharma Sales and Marketing Course | `/training/pharmaceutical/sales-marketing` | `/pharma-sales-and-marketing-course` | Verified |
| Best Clinical Research Institute in India | Best Clinical Research Institute in India | Best Clinical Research Institute in India | No change | Best Clinical Research Institute in India | No change | `/best-clinical-research-institute-in-india` | `/best-clinical-research-institute-india` | Verified |
| Clinical Data Management | Clinical Data Management | Clinical Data Management | No change | Clinical Data Management | No change | `/clinical-data-management` | No change | Verified |
| Clinical Data Management Course | Clinical Data Management Course | Clinical Data Management Course | No change | Clinical Data Management Course | No change | `/clinical-data-management-course` | No change | Verified |
| Clinical Data Management Courses | Clinical Data Management Courses | Clinical Data Management Courses | No change | Clinical Data Management Courses | No change | `/clinical-data-management-courses` | No change | Verified |
| Clinical Research Certification | Clinical Research Certification | Clinical Research Certification | No change | Clinical Research Certification | No change | `/clinical-research-certification` | No change | Verified |
| Clinical Research Course | Clinical Research Course | Clinical Research Course | No change | Clinical Research Course | No change | `/clinical-research-course` | No change | Verified |
| Clinical Research Course in Pune | Clinical Research Course in Pune | Clinical Research Course in Pune | No change | Clinical Research Course in Pune | No change | `/clinical-research-course-in-pune` | `/clinical-research-course-pune` | Verified |
| Clinical Research Courses | Clinical Research Courses | Clinical Research Courses | No change | Clinical Research Courses | No change | `/clinical-research-courses` | No change | Verified |
| Clinical Research Institute | Clinical Research Institute | Clinical Research Institute | No change | Clinical Research Institute | No change | `/clinical-research-institute` | No change | Verified |
| Diploma in Clinical Research | Diploma in Clinical Research | Diploma in Clinical Research | No change | Diploma in Clinical Research | No change | `/diploma-in-clinical-research` | No change | Verified |
| HR Analytics Certification Course Online | HR Analytics Certification Course Online | HR Analytics Certification Course Online | No change | HR Analytics Certification Course Online | No change | `/hr-analytics-certification-course-online` | No change | Verified |
| HR Analytics Course | HR Analytics Course | HR Analytics Course | No change | HR Analytics Course | No change | `/hr-analytics-course` | No change | Verified |
| HR Audit Course | HR Audit Course | HR Audit Course | No change | HR Audit Course | No change | `/hr-audit-course` | No change | Verified |
| HR Audit Course in Pune | HR Audit Course in Pune | HR Audit Course in Pune | No change | HR Audit Course in Pune | No change | `/hr-audit-course-in-pune` | `/hr-audit-course-pune` | Verified |
| HR Certification Courses | HR Certification Courses | HR Certification Courses | No change | HR Certification Courses | No change | `/hr-certification-courses` | No change | Verified |
| HR Courses | HR Courses | HR Courses | No change | HR Courses | No change | `/hr-courses` | No change | Verified |
| HR Courses in Pune | HR Courses in Pune | HR Courses in Pune | No change | HR Courses in Pune | No change | `/hr-courses-in-pune` | No change | Verified |
| HR Practical Training | HR Practical Training | HR Practical Training | No change | HR Practical Training | No change | `/hr-practical-training` | No change | Verified |
| HR Training Institute in Pune | HR Training Institute in Pune | HR Training Institute in Pune | No change | HR Training Institute in Pune | No change | `/hr-training-institute-in-pune` | `/hr-training-institute-pune` | Verified |
| HR Training Online Classes | HR Training Online Classes | HR Training Online Classes | No change | HR Training Online Classes | No change | `/hr-training-online-classes` | No change | Verified |
| Medical Coding Classes Online | Medical Coding Classes Online | Medical Coding Classes Online | No change | Medical Coding Classes Online | No change | `/medical-coding-classes-online` | No change | Verified |
| Medical Coding Course | Medical Coding Course | Medical Coding Course | No change | Medical Coding Course | No change | `/medical-coding-course` | No change | Verified |
| Medical Coding Course in Pune | Medical Coding Course in Pune | Medical Coding Course in Pune | No change | Medical Coding Course in Pune | No change | `/medical-coding-course-in-pune` | `/medical-coding-course-pune` | Verified |
| Medical Coding Institute in Pune | Medical Coding Institute in Pune | Medical Coding Institute in Pune | No change | Medical Coding Institute in Pune | No change | `/medical-coding-institute-in-pune` | `/medical-coding-institute-pune` | Verified |
| PG Diploma in Clinical Research | PG Diploma in Clinical Research | PG Diploma in Clinical Research | No change | PG Diploma in Clinical Research | No change | `/pg-diploma-in-clinical-research` | No change | Verified |
| PG Diploma in HR | PG Diploma in HR | PG Diploma in HR | No change | PG Diploma in HR | No change | `/pg-diploma-in-hr` | No change | Verified |
| Pharmacovigilance Certificate Course | Pharmacovigilance Certificate Course | Pharmacovigilance Certificate Course | No change | Pharmacovigilance Certificate Course | No change | `/pharmacovigilance-certificate-course` | No change | Verified |
| Pharmacovigilance Course with Placement | Pharmacovigilance Course with Placement | Pharmacovigilance Course with Placement | No change | Pharmacovigilance Course with Placement | No change | `/pharmacovigilance-course-with-placement` | No change | Verified |
| Pharmacovigilance Courses | Pharmacovigilance Courses | Pharmacovigilance Courses | No change | Pharmacovigilance Courses | No change | `/pharmacovigilance-courses` | No change | Verified |
| Pharmacovigilance Courses in Pune | Pharmacovigilance Courses in Pune | Pharmacovigilance Courses in Pune | No change | Pharmacovigilance Courses in Pune | No change | `/pharmacovigilance-courses-in-pune` | `/pharmacovigilance-courses-pune` | Verified |
| Pharmacovigilance Training Online | Pharmacovigilance Training Online | Pharmacovigilance Training Online | No change | Pharmacovigilance Training Online | No change | `/pharmacovigilance-training-online` | No change | Verified |
| Advanced HR Certification | Advanced HR Certification | Advanced HR Certification | No change | Advanced HR Certification | No change | `/training/advanced-hr-certification` | `/advanced-hr-certification` | Verified |
| Certified HR Auditor Course | Certified HR Auditor Course | Certified HR Auditor Course | No change | Certified HR Auditor Course | No change | `/training/certified-hr-auditor-course` | `/certified-hr-auditor-course` | Verified |
| Clinical Data Management Course in Pune | Clinical Data Management Course in Pune | Clinical Data Management Course in Pune | No change | Clinical Data Management Course in Pune | No change | `/training/clinical-data-management-course-in-pune` | `/clinical-data-management-course-pune` | Verified |
| Clinical Research Courses Pune | Clinical Research Courses Pune | Clinical Research Courses Pune | No change | Clinical Research Courses Pune | No change | `/training/clinical-research-courses-pune` | `/clinical-research-courses-pune` | Verified |
| Clinical Research Practical Training | Clinical Research Practical Training | Clinical Research Practical Training | No change | Clinical Research Practical Training | No change | `/training/clinical-research-practical-training` | `/clinical-research-practical-training` | Verified |
| Clinical Research Training | Clinical Research Training | Clinical Research Training | No change | Clinical Research Training | No change | `/training/clinical-research-training` | `/clinical-research-training` | Verified |
| Clinical Trials Course | Clinical Trials Course | Clinical Trials Course | No change | Clinical Trials Course | No change | `/training/clinical-trials-course` | `/clinical-trials-course` | Verified |
| Compensation and Benefits Course | Compensation and Benefits Course | Compensation and Benefits Course | No change | Compensation and Benefits Course | No change | `/training/compensation-and-benefits-course` | `/compensation-and-benefits-course` | Verified |
| Courses in Clinical Data Management | Courses in Clinical Data Management | Courses in Clinical Data Management | No change | Courses in Clinical Data Management | No change | `/training/courses-in-clinical-data-management` | `/courses-in-clinical-data-management` | Verified |
| Global Payroll Certification | Global Payroll Certification | Global Payroll Certification | No change | Global Payroll Certification | No change | `/training/global-payroll-certification` | `/global-payroll-certification` | Verified |
| HR Analytics Certification | HR Analytics Certification | HR Analytics Certification | No change | HR Analytics Certification | No change | `/training/hr-analytics-certification` | `/hr-analytics-certification` | Verified |
| HR Audit Training | HR Audit Training | HR Audit Training | No change | HR Audit Training | No change | `/training/hr-audit-training` | `/hr-audit-training` | Verified |
| HR Business Partner Certification | HR Business Partner Certification | HR Business Partner Certification | No change | HR Business Partner Certification | No change | `/training/hr-business-partner-certification` | `/hr-business-partner-certification` | Verified |
| HR Certification | HR Certification | HR Certification | No change | HR Certification | No change | `/training/hr-certification` | `/hr-certification` | Verified |
| HR Certification Classes | HR Certification Classes | HR Certification Classes | No change | HR Certification Classes | No change | `/training/hr-certification-classes` | `/hr-certification-classes` | Verified |
| HR Classes | HR Classes | HR Classes | No change | HR Classes | No change | `/training/hr-classes` | `/hr-classes` | Verified |
| HR Classes in Pune | HR Classes in Pune | HR Classes in Pune | No change | HR Classes in Pune | No change | `/training/hr-classes-in-pune` | `/hr-classes-pune` | Verified |
| HR Course in Pune | HR Course in Pune | HR Course in Pune | No change | HR Course in Pune | No change | `/training/hr-course-in-pune` | `/hr-course-pune` | Verified |
| HR Courses Pune | HR Courses Pune | HR Courses Pune | No change | HR Courses Pune | No change | `/training/hr-courses-pune` | `/hr-courses-pune` | Verified |
| HR Generalist Training in Pune | HR Generalist Training in Pune | HR Generalist Training in Pune | No change | HR Generalist Training in Pune | No change | `/training/hr-generalist-training-in-pune` | `/hr-generalist-training-pune` | Verified |
| HR Training | HR Training | HR Training | No change | HR Training | No change | `/training/hr-training` | `/hr-training` | Verified |
| HR Training Courses | HR Training Courses | HR Training Courses | No change | HR Training Courses | No change | `/training/hr-training-courses` | `/hr-training-courses` | Verified |
| HR Training Courses in Pune | HR Training Courses in Pune | HR Training Courses in Pune | No change | HR Training Courses in Pune | No change | `/training/hr-training-courses-in-pune` | `/hr-training-courses-pune` | Verified |
| Human Resource Analytics Course | Human Resource Analytics Course | Human Resource Analytics Course | No change | Human Resource Analytics Course | No change | `/training/human-resource-analytics-course` | `/human-resource-analytics-course` | Verified |
| Human Resource Certification | Human Resource Certification | Human Resource Certification | No change | Human Resource Certification | No change | `/training/human-resource-certification` | `/human-resource-certification` | Verified |
| Human Resource Classes | Human Resource Classes | Human Resource Classes | No change | Human Resource Classes | No change | `/training/human-resource-classes` | `/human-resource-classes` | Verified |
| Human Resource Courses | Human Resource Courses | Human Resource Courses | No change | Human Resource Courses | No change | `/training/human-resource-courses` | `/human-resource-courses` | Verified |
| Human Resource Management Courses in Pune | Human Resource Management Courses in Pune | Human Resource Management Courses in Pune | No change | Human Resource Management Courses in Pune | No change | `/training/human-resource-management-courses-in-pune` | `/human-resource-management-courses-pune` | Verified |
| Medical Coding Classes | Medical Coding Classes | Medical Coding Classes | No change | Medical Coding Classes | No change | `/training/medical-coding-classes` | `/medical-coding-classes` | Verified |
| Medical Coding Classes in Pune | Medical Coding Classes in Pune | Medical Coding Classes in Pune | No change | Medical Coding Classes in Pune | No change | `/training/medical-coding-classes-in-pune` | `/medical-coding-classes-pune` | Verified |
| Medical Coding Practical Training | Medical Coding Practical Training | Medical Coding Practical Training | No change | Medical Coding Practical Training | No change | `/training/medical-coding-practical-training` | `/medical-coding-practical-training` | Verified |
| Medical Writing Course | Medical Writing Course | Medical Writing Course | No change | Medical Writing Course | No change | `/training/medical-writing-course` | `/medical-writing-course` | Verified |
| Payroll Training in Pune | Payroll Training in Pune | Payroll Training in Pune | No change | Payroll Training in Pune | No change | `/training/payroll-training-in-pune` | `/payroll-training-pune` | Verified |
| Performance Management System Training | Performance Management System Training | Performance Management System Training | No change | Performance Management System Training | No change | `/training/performance-management-system-training` | `/performance-management-system-training` | Verified |
| PG Diploma in Clinical Research in Pune | PG Diploma in Clinical Research in Pune | PG Diploma in Clinical Research in Pune | No change | PG Diploma in Clinical Research in Pune | No change | `/training/pg-diploma-in-clinical-research-in-pune` | `/pg-diploma-in-clinical-research-pune` | Verified |
| PG Diploma in HRM | PG Diploma in HRM | PG Diploma in HRM | No change | PG Diploma in HRM | No change | `/training/pg-diploma-in-hrm` | `/pg-diploma-in-hrm` | Verified |
| PG Diploma in Human Resource | PG Diploma in Human Resource | PG Diploma in Human Resource | No change | PG Diploma in Human Resource | No change | `/training/pg-diploma-in-human-resource` | `/pg-diploma-in-human-resource` | Verified |
| PG Diploma in Human Resource Management | PG Diploma in Human Resource Management | PG Diploma in Human Resource Management | No change | PG Diploma in Human Resource Management | No change | `/training/pg-diploma-in-human-resource-management` | `/pg-diploma-in-human-resource-management` | Verified |
| Pharmacovigilance Course in Pune | Pharmacovigilance Course in Pune | Pharmacovigilance Course in Pune | No change | Pharmacovigilance Course in Pune | No change | `/training/pharmacovigilance-course-in-pune` | `/pharmacovigilance-course-pune` | Verified |
| Post Graduate Diploma in Clinical Research | Post Graduate Diploma in Clinical Research | Post Graduate Diploma in Clinical Research | No change | Post Graduate Diploma in Clinical Research | No change | `/training/post-graduate-diploma-in-clinical-research` | `/post-graduate-diploma-in-clinical-research` | Verified |
| Post Graduate Diploma in HR | Post Graduate Diploma in HR | Post Graduate Diploma in HR | No change | Post Graduate Diploma in HR | No change | `/training/post-graduate-diploma-in-hr` | `/post-graduate-diploma-in-hr` | Verified |
| Post Graduate Diploma in Human Resource Management | Post Graduate Diploma in Human Resource Management | Post Graduate Diploma in Human Resource Management | No change | Post Graduate Diploma in Human Resource Management | No change | `/training/post-graduate-diploma-in-human-resource-management` | `/post-graduate-diploma-in-human-resource-management` | Verified |
| Practical Clinical Research Training | Practical Clinical Research Training | Practical Clinical Research Training | No change | Practical Clinical Research Training | No change | `/training/practical-clinical-research-training` | `/practical-clinical-research-training` | Verified |
| Regulatory Affairs Course | Regulatory Affairs Course | Regulatory Affairs Course | No change | Regulatory Affairs Course | No change | `/training/regulatory-affairs-course` | `/regulatory-affairs-course` | Verified |
| All Practical Training | Information page: Practical Training Programmes | All Practical Training | Practical Training Programmes | All Practical Training Programmes | Practical Training Programmes | `/training` | No change | Verified |
| How practical training works | Information page: Training Methodology | How practical training works | Training Methodology | Training Methodology | No change | `/training-methodology` | No change | Verified |
| Start Up India Learning Programme | On hold (your decision) | Start Up India Learning Programme | No change | Start Up India Learning Programme for First-time Founders | No change | `/training/entrepreneurship/start-up-india-learning-programme` | No change | Not changed |
| HR interview questions for freshers, with how to answer them | HR Interview Questions for Freshers | HR interview questions for freshers, with how to answer them | HR Interview Questions for Freshers | HR Interview Questions for Freshers – With Answer Tips | HR Interview Questions for Freshers | `/blog/hr-interview-questions-for-freshers` | No change | Verified |
| Payroll career path: from payroll executive to payroll manager | Payroll Career Path | Payroll career path: from payroll executive to payroll manager | Payroll Career Path | Payroll Career Path in India – Roles, Skills and Next Steps | Payroll Career Path | `/blog/payroll-career-path` | No change | Verified |
| Pharmacovigilance careers: what drug safety associates do and how to start | Pharmacovigilance Career | Pharmacovigilance careers: what drug safety associates do and how to start | Pharmacovigilance Career | Pharmacovigilance Career Guide – Drug Safety Associate Role | Pharmacovigilance Career | `/blog/pharmacovigilance-career-guide` | No change | Verified |
| Practical training vs theoretical education: what employers actually test | Practical Training vs Theoretical Education | Practical training vs theoretical education: what employers actually test | Practical Training vs Theoretical Education | Practical Training vs Theory – What Employers Actually Test | Practical Training vs Theoretical Education | `/blog/practical-training-vs-theory` | No change | Verified |
| SEO interview questions for freshers and how to prepare | SEO Interview Questions for Freshers | SEO interview questions for freshers and how to prepare | SEO Interview Questions for Freshers | SEO Interview Questions for Freshers – How to Prepare | SEO Interview Questions for Freshers | `/blog/seo-interview-questions` | No change | Verified |
| What does an HR generalist do? Responsibilities, skills and a typical week | HR Generalist Roles and Responsibilities | What does an HR generalist do? Responsibilities, skills and a typical week | HR Generalist Roles and Responsibilities | What Does an HR Generalist Do? Roles, Skills & Typical Week | HR Generalist Roles and Responsibilities | `/blog/what-does-an-hr-generalist-do` | No change | Verified |
| Plan your next step privately | Information page: Free Career Tools for Students | Plan your next step privately | Free Career Tools for Students | Free Career Tools for Students | No change | `/free-student-tools` | No change | Verified |
| Career Path Finder | Career Path Finder | Career Path Finder | No change | Career Path Finder — Free Student Tool | Career Path Finder | `/free-student-tools/career-path-finder` | No change | Verified |
| Career Roadmap Generator | Career Roadmap Generator | Career Roadmap Generator | No change | Career Roadmap Generator — Free Student Tool | Career Roadmap Generator | `/free-student-tools/career-roadmap` | No change | Verified |
| Industry Readiness Assessment | Industry Readiness Assessment | Industry Readiness Assessment | No change | Industry Readiness Assessment — Free Student Tool | Industry Readiness Assessment | `/free-student-tools/industry-readiness` | No change | Verified |
| Mock Interview Practice | Mock Interview Practice | Mock Interview Practice | No change | Mock Interview Practice — Free Student Tool | Mock Interview Practice | `/free-student-tools/mock-interview` | No change | Verified |
| Resume Readiness Checker | Resume Readiness Checker | Resume Readiness Checker | No change | Resume Readiness Checker — Free Student Tool | Resume Readiness Checker | `/free-student-tools/resume-checker` | No change | Verified |
| Skill Gap Analyser | Skill Gap Analyser | Skill Gap Analyser | No change | Skill Gap Analyser — Free Student Tool | Skill Gap Analyser | `/free-student-tools/skill-gap` | No change | Verified |
| Workplace Challenge | Workplace Challenge | Workplace Challenge | No change | Workplace Challenge — Free Student Tool | Workplace Challenge | `/free-student-tools/workplace-challenge` | No change | Verified |
| An HR company that teaches the work it does. | Information page: About HR Remedy India | An HR company that teaches the work it does. | About HR Remedy India | About HR Remedy India | No change | `/about` | No change | Verified |
| Career guides and practical advice | Information page: Career Guides and Practical Advice | Career guides and practical advice | Career Guides and Practical Advice | Career Guides and Practical Training Blog | Career Guides and Practical Advice | `/blog` | No change | Verified |
| Cancellation Policy | Utility page | Cancellation Policy | No change | Cancellation Policy | No change | `/cancellation-policy` | No change | No change needed (noindex) |
| Certifications, awards and recognition | Information page: Certifications, Awards and Recognition | Certifications, awards and recognition | Certifications, Awards and Recognition | Certifications, Awards & Recognition | Certifications, Awards and Recognition | `/certifications-and-awards` | No change | Verified |
| Compare programmes | Utility page | Compare programmes | No change | Compare Practical Training Programmes | No change | `/compare` | No change | No change needed (noindex) |
| Talk to the training desk | Information page: Contact Us | Talk to the training desk | Contact Us | Contact & Location \| HR Remedy India Education | Contact Us | `/contact` | No change | Verified |
| Talk to a counsellor | Information page: Free Career Counselling | Talk to a counsellor | Free Career Counselling | Free Career Counselling for Practical Training | Free Career Counselling | `/counselling` | No change | Verified |
| Frequently asked questions | Information page: Frequently Asked Questions | Frequently asked questions | Frequently Asked Questions | Frequently Asked Questions about Practical Training | Frequently Asked Questions | `/faq` | No change | Verified |
| Contact and Grievance Redressal | Utility page | Contact and Grievance Redressal | No change | Contact and Grievance Redressal | No change | `/grievance` | No change | No change needed (noindex) |
| A legacy built across industries | Information page: Industry Connections | A legacy built across industries | Industry Connections | Industry Connections — Organisations We Have Worked With | Industry Connections | `/industry-connections` | No change | Verified |
| Experts for every practical skill | Information page: Industry Expert Trainers | Experts for every practical skill | Industry Expert Trainers | Our Industry Expert Trainers | Industry Expert Trainers | `/industry-expert-trainers` | No change | Verified |
| Our journey through the years | Information page: Leadership and Company History | Our journey through the years | Leadership and Company History | Leadership & Our Journey Since 2007 | Leadership and Company History | `/leadership` | No change | Verified |
| Live online practical training | Online Practical Training | Live online practical training | Online Practical Training | Online Practical Training – Live HR, Marketing & Data Classes | Online Practical Training | `/online-training` | No change | Verified |
| From practical training to your first role | Information page: Placements & Career Support | From practical training to your first role | Placements & Career Support | Placements & Career Support | No change | `/placements` | No change | Verified |
| Privacy Policy | Utility page | Privacy Policy | No change | Privacy Policy | No change | `/privacy-policy` | No change | No change needed (noindex) |
| Refund Policy | Utility page | Refund Policy | No change | Refund Policy | No change | `/refund-policy` | No change | No change needed (noindex) |
| Saved programmes | Utility page | Saved programmes | No change | Saved Training Programmes | No change | `/saved` | No change | No change needed (noindex) |
| Student Success Stories | Student Success Stories | Student Success Stories | No change | Student Success Stories | No change | `/student-success-stories` | No change | Verified |
| Terms and Conditions | Utility page | Terms and Conditions | No change | Terms and Conditions | No change | `/terms` | No change | No change needed (noindex) |
| Clinical Research Training in Pune | Clinical Research Training in Pune | Clinical Research Training in Pune | No change | Clinical Research Training in Pune | No change | `/training/clinical-research-training-in-pune` | `/clinical-research-training-pune` | Verified |
| HR Training in Pune | HR Training in Pune | HR Training in Pune | No change | HR Training in Pune | No change | `/training/hr-training-in-pune` | `/hr-training-pune` | Verified |
| Verify a certificate | Utility page | Verify a certificate | No change | Verify a Certificate | No change | `/verify-certificate` | No change | No change needed (noindex) |
