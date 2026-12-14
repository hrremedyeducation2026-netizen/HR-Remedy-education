# HR Remedy India Education — Master Specification

> Saved verbatim-in-substance from the project owner's master prompt (received 2026-12-14).
> This is the authoritative specification. All development must follow it.

- **Project name:** HR REMEDY INDIA EDUCATION
- **Project type:** Production-grade EdTech platform
- **Development mode:** Fresh development from scratch
- **Primary objective:** Organic SEO, lead generation and enrolments

---

## 01 — Critical workspace instructions

The ONLY authorised development directory is `C:\Users\nagar\hr-remedy-education`. All frontend, backend,
database schemas, configuration, documentation, assets, scripts and tests live here. The directory itself
is the project root (no nested `hr-remedy-education` folder).

Do NOT create the project in: Desktop, OneDrive Desktop, Ascreeshots, HR-Remedy-Final-Prototype, any
existing assignment directory, any unrelated or sibling project directory.

Procedure: verify the cwd; inspect only this directory; check for Git; preserve user files; never delete or
overwrite unrelated work; never modify the previous prototype; do not search the computer for another master
prompt. This document is the complete master prompt. Maintain `docs/PROGRESS.md`.

## 02 — Role and responsibilities

Act as a senior team: full-stack, React, Next.js, Node/Express, MongoDB architect, technical SEO,
international SEO, UI/UX, frontend performance, CRO, EdTech product architecture, accessibility, application
security, QA, DevOps, content strategy. Use relevant skills, MCP tools, browser testing, official docs and
specialised agents. Prefer project-local installs; no unnecessary global software; no untrusted install scripts.

Implement completely: not a plan, not a prototype, not only the homepage, not empty API routes. Implement,
test, review and improve every achievable feature.

## 03 — Primary design reference

`https://hr-remedy-final-prototype.vercel.app/` is the PRIMARY VISUAL REFERENCE. Inspect homepage, header,
contact bar, navigation, dropdowns, mega menus, search, hero, typography, colours, background animations,
image positioning, buttons, training cards, category sections, programme detail pages, success stories,
placement pages, logo sliders, certifications, awards, methodology, industry experts, student tools, career
assessment, counselling forms, student login, mobile navigation, footer, public dashboard designs.

Capture reference screenshots at 320, 360, 390, 768, 1024, 1366, 1440, 1920px. Create `docs/PROTOTYPE-AUDIT.md`
(design system, routes, functionality, weaknesses, spacing problems, improvement opportunities). The prototype is
reference only — build a fresh production application. Do not modify the original website or the prototype.

## 04 — Design philosophy

Premium, established, modern, trustworthy Indian EdTech. Audience: college students, fresh graduates, job
seekers, working professionals, career switchers, MBA students, HR/healthcare professionals, digital
marketing and technology learners, practical-training seekers.

Preserve: dark green contact bar, white navigation, green accents, premium serif headings, clean modern body
type, white backgrounds, gold heritage accents, soft shadows, authentic student photographs, layered
photographs, rounded image containers, well-designed training cards, professional animations, clean alignment.

Solve: unnecessary vertical/horizontal gaps, empty sections, excessive padding, oversized containers, blank
areas, image/text alignment, mobile spacing, typography consistency, hierarchy, CTA visibility, navigation
clarity, loading experience, long-page appearance.

Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72px; responsive clamp(). Section spacing targets:
desktop 48–72px, tablet 40–56px, mobile 28–48px (adjust after inspection; not mechanical). Avoid generic AI
styling: excessive gradients, glassmorphism, random floating shapes, oversized cards, needless borders,
repetitive layouts.

## 05 — Image quality

Use authentic, authorised HR Remedy India photographs (classrooms, training sessions, certificates, trainers,
groups, corporate environments, Indian students, real workplaces). Natural lighting, soft consistent tone,
balanced contrast, correct aspect ratios, sharp faces, rounded corners, subtle shadows. No stretching, no heavy
blur, no repeating the same image on every training page. Never generate fake students presented as real
graduates; never invent testimonials or placement photos.

Implement responsive images, AVIF/WebP, PNG/SVG support, retina, automatic resizing, focal points, width/height
attributes, meaningful alt, lazy loading below the fold, hero priority, CDN-ready delivery, blur placeholders.
Centralised image management + asset inventory (original URL, source, permission status, dimensions, category, usage).

## 06 — Branding and company information

- Website name: HR Remedy India Education; company: HR Remedy India; heritage: Since 2007.
- "19+ years of practical learning in 2026" — compute dynamically from the founding year.
- Phone +91 9921004643; email training@hrremedyindia.com; website https://www.hrremedyindia.com/
- Official logo with original proportions; keep the prototype's Education brand treatment.
- Phone and email accessible from header and footer with working tel:/mailto: links.

Terminology: Practical Training, Practical HR Training, Professional Training, Training Programmes,
Certification Programmes, Industry Training, Explore Practical Training, Talk to a Counsellor, Enrol Now.
Avoid "Courses" as primary navigation/branding (allowed in keyword-driven natural content). No promotional
programme counts. Education only — no sales pages for recruitment consultancy, staffing, payroll outsourcing,
HR outsourcing, recruitment franchise or unrelated corporate HR services.

## 07 — Technology stack

Frontend: React, Next.js App Router, TypeScript, Tailwind CSS (or equivalent), CSS Modules where appropriate,
Motion or light CSS animation, accessible reusable components, React Hook Form where useful, Zod, Server Components.

Backend: Node.js, Express, TypeScript, REST, MongoDB, Mongoose, authN/authZ middleware, central error handling,
request validation, structured logging, background jobs.

Database: MongoDB (Atlas production + local dev), indexes, schema validation, migrations, seeds, backup/restore.

Integrations: EmailJS, payment gateway abstraction (Razorpay test as provisional default), GA4, Search Console,
GTM readiness, cloud object storage, CDN readiness.

Testing: Playwright, Vitest/Jest, API integration tests, RTL, accessibility testing, Lighthouse, automated SEO audit.
Current stable compatible versions; check official docs; lockfile.

## 08 — Project structure

Monorepo: `apps/web`, `apps/api` (config, controllers, models, routes, middleware, services, repositories,
validators, utils, integrations), `apps/worker` (jobs, queues, processors), `packages/{shared,ui,validation,seo}`,
`scripts/{database,seo,imports,media,testing}`, `tests/{unit,integration,e2e}`, `docs`, `infrastructure`,
`.env.example`, `.gitignore`, `package.json`, `README.md`. Improve if needed. No duplicated business logic; shared
types; DB access server-only; root-level dev commands.

## 09 — SEO is the highest priority

Every decision considers crawlability, indexability, relevance, speed, intent, internal linking, mobile
usability, UX, conversion, maintainability. Not a client-only SPA: SSR, SSG, ISR, Server Components, caching,
on-demand revalidation, semantic HTML. Meaningful content in initial HTML. Independent URLs, no hash routing,
real HTML links, consistent status codes. Do not carry the prototype's noindex into production; keep
staging/dev noindex; production indexing controlled by verified env configuration.

## 10 — Training catalogue research

Research https://www.hrremedyindia.com/ and /courses/ and compare with the prototype (previously 49 programmes in
15 categories — revalidate). Research inventory:

- **A. HR:** HR Generalist, PGDHRM, HR Analytics, HR Audit, Advanced Payroll, Global Payroll, Compensation &
  Benefits, PMS, HRBP, Advanced HR Practices, Digital HR, AI in HR, Recruitment & TA, HR Operations, Statutory
  Compliance, Employee Engagement, HR Documentation, HR MIS, Labour Law, HR Excel.
- **B. Digital marketing:** DM with AI, SEO, Advanced SEO, Google Ads, SEM, SMM, SMM for Business, Google
  Analytics, Affiliate, Meta Ads, Performance Marketing, Email Marketing, Content Marketing, Marketing Automation.
- **C. Clinical research:** Clinical Research, Clinical Trials, CDM, Pharmacovigilance, Medical Coding, Medical
  Writing, Regulatory Affairs.
- **D. Pharmaceutical:** Pharma Sales & Marketing, Pharma Brand Management, QC, QA, Production & Manufacturing.
- **E. Data science:** Data Science, AI, ML, Python, Deep Learning, Generative AI, Data Analytics, Data Visualisation.
- **F. Entrepreneurship:** Entrepreneurship Development, Business Start-up, Business Growth, Start-up Strategy,
  Start-up India learning programmes.
- **G. Other prototype areas:** Practical Finance, Supply Chain, Marketing Management, Operations Management,
  Healthcare Management, International Business, IT, AI Technology, Cloud Technology.

Determine verified standalone programmes vs modules vs needing management approval. Never advertise unverified
programmes. Create `docs/TRAINING-CATALOGUE.csv`, `docs/CONTENT-SOURCE-REGISTER.csv`, `docs/CONTENT-REVIEW-QUEUE.md`
with fields: Programme ID, name, category, original source, source URL, verification date, original syllabus,
updated syllabus, eligibility, duration, mode, certification, fees, training location, availability, publication
status, SEO slug, missing information. Never invent fees, placement numbers, qualifications, certification
partnerships or availability.

## 11 — Keyword research

For every verified programme; India market, initial emphasis Pune and verified online training. Sources:
Google SERPs, related searches, PAA, Trends, Keyword Planner, Search Console, authorised SEO tools, competitors,
existing HRRI content, student questions. Identify primary/secondary/long-tail/short-tail/local/transactional/
informational/commercial/certification/career/comparison/question/industry/semantic/branded/non-branded.
Modifiers: training, course, classes, institute, certification, diploma, online, offline, classroom, weekend,
practical, advanced, beginner, fees, duration, eligibility, syllabus, placement assistance, freshers, working
professionals, interview preparation, career opportunities. (Example HR keyword list provided in the original
prompt: HR training in Pune, practical HR training in Pune, HR courses in Pune, HR classes in Pune, HR training
institute in Pune, HR generalist training in Pune, HR certification in Pune, HR practical training for freshers,
HR training for MBA students, online HR training in India, HR courses with placement assistance, payroll
training in Pune, HR analytics training in Pune, HR certification for working professionals, HR business partner
certification, HR recruitment training, HR operations training, advanced payroll courses, global payroll
certification, AI in HR training, HR training fees, HR generalist syllabus, HR training duration, HR interview
preparation.) Understand intent; do not just permute. Never invent volume, CPC, KD, rankings or competitor
performance — leave blank and flag as research candidate.

Create `docs/SEO-KEYWORD-MASTER.csv` with: serial, category, programme, primary keyword, secondary keyword,
intent, target location, volume, KD, CPC, research source, research date, priority, target URL, page type, SEO
title, meta description, H1, current ranking, previous ranking, ranking change, publication status, notes. Also an
Excel-compatible monthly ranking tracker.

## 12 — Keyword-specific page architecture

Dedicated landing pages per distinct intent; every targeted keyword has a recorded destination; one main keyword
per indexable page. Example URLs: `/`, `/training`, `/training/hr`, `/training/hr/pune`,
`/training/hr/generalist`, `/training/hr/analytics`, `/training/hr/payroll`, `/training/hr/global-payroll`,
`/training/hr/hr-business-partner`, `/training/hr/ai-in-hr`, `/training/digital-marketing`,
`/training/digital-marketing/{seo,google-ads,meta-ads}`, `/training/clinical-research`,
`/training/clinical-research/{pharmacovigilance,medical-coding}`, `/training/data-science/{python,machine-learning}`,
`/training/pharmaceutical`, `/online-training`, `/classroom-training`, `/upcoming-batches`, `/guides`, `/blog`.
Validate against research. Page types: programme detail, category, verified location, online, classroom,
certification, comparison, career guidance, syllabus, projects, tools, interview prep, student questions.

No doorway pages, no city-swapped clones, no fake centres, no thin pages. Scalable DB-driven SEO page system
(thousands of legitimate pages). Auto-detect duplicate titles/descriptions/primary keywords, cannibalisation,
near-duplicates, broken links, orphans, missing canonicals, thin content, invalid location claims. Generate real
pages and content, not only the generator.

## 13 — Individual programme landing page

Sections as supported by verified sources: breadcrumb, SEO H1, hero image, intro, key benefits, learning
outcomes, overview, eligibility, duration, mode, upcoming batches, fees, detailed syllabus, module curriculum,
tools, assignments, project examples, methodology, expert info, certification details, certificate sample,
career opportunities, placement assistance, success stories, organisation logos, FAQs, related programmes,
related articles, brochure download, counselling form, enrolment/payment.

Primary CTA "Enrol Now"; secondary "Talk to a Counsellor"; others: Download Syllabus, Request Fee Details, Book
Free Counselling, View Upcoming Batches, Compare Training, Call Training Desk. Enquiry completable on-page; no
unnecessary redirects or popups. Unknown pricing → working fee enquiry, never invented prices.

## 14 — Technical SEO

Per page: unique title, unique description, primary keyword, canonical, OG title/description/image, X metadata,
heading hierarchy, descriptive H1, semantic HTML, breadcrumbs, internal links, alt text, structured data,
published/modified dates. Dynamic robots.txt, sitemap index, programme/category/blog/landing/image sitemaps,
HTML sitemap — only published, canonical, indexable, 200 URLs. Structured data: Organization,
EducationalOrganization, WebSite, WebPage, BreadcrumbList, Course, Article, VideoObject, Event, FAQPage where
eligible (validate current Google docs). Never fake ratings/reviews/offers/certifications. 301 for changed slugs,
correct 404, 410 where appropriate, consistent trailing slash, lowercase URLs, canonical host, filter/pagination
handling, duplicate URL prevention, redirect loop detection. Private dashboards, checkout, internal search,
accounts and unpublished content noindex. Don't block JS/CSS/images. Automated SEO audit command over every route.

## 15 — Performance

Field: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Lighthouse lab targets: Performance 90+, Accessibility 95+,
Best Practices 95+, SEO 95+. Measure and document honestly. Minimal client JS, SSR/SSG/ISR, code splitting,
dynamic imports, optimised fonts, responsive/compressed images, caching, compression, lazy loading, critical
resource priority, query optimisation, API pagination, CDN, reduced third-party impact. No large animation
libraries for simple effects; no unnecessary preloads; don't load every logo on the homepage; test slow mobile.

## 16 — Homepage

Contact bar; brand navigation; Practical Training mega menu; global search; student login; Talk to a Counsellor;
heritage hero; Since 2007 identity; authentic image composition; Explore Practical Training CTA; career-objective
quick nav; industry connections; client logo animation; organisations where learners have worked; training
explorer; category filtering; training search; featured programmes; save & compare; career path assessment;
industry readiness assessment; student questions; placement assistance; methodology; industry experts; tools &
technologies; success stories; video testimonials; free student tools; certifications & awards; founder &
leadership; company timeline; FAQs; counselling form; footer. Follow prototype direction; reduce repetition and
excess length; no empty space; conversion-focused but not aggressive.

## 17 — Database architecture

Scale to 5,000+ logos, thousands of media assets, hundreds of programmes, thousands of SEO pages, large keyword
inventories, students, trainers, counsellors, enquiries, enrolments, transactions, certificates, blogs, schedules,
learning resources. Collections (combine where appropriate):

- Auth: users, roles, permissions, sessions, verificationTokens, passwordResetTokens
- Education: trainingCategories, trainingPrograms, trainingModules, lessons, trainers, batches, schedules, venues,
  assignments, submissions, attendance, learningProgress, enrollments
- SEO/content: seoPages, keywordMappings, seoMetadata, articles, blogCategories, faqs, redirects, pageRevisions,
  internalLinks, contentSources
- Media: mediaAssets, organizations, organizationRelationships, clientLogos, certifications, awards, galleries,
  testimonials, videoTestimonials, successStories
- Leads: leads, leadActivities, followUps, counsellingBookings, contactRequests, emailNotifications, notificationJobs
- Payments: orders, payments, invoices, refunds, paymentEvents, coupons
- Admin: siteSettings, navigationMenus, announcements, auditLogs, importJobs, applicationSettings

Relationships, validation, unique constraints, compound indexes, pagination, search indexes, timestamps,
publication status, audit history, soft delete, retention, backups, recovery. No unbounded embedded arrays.
Complete DB documentation + relationship diagram.

## 18 — 5,000+ logos and media management

Logos for clients, organisations, employers of former students, hiring partners, certifications, programmes,
tools, awards, educational partners. Central media system; no large binaries in ordinary documents; object
storage abstraction (local dev, cloud, CDN, optimised variants). Metadata: asset ID, organisation name, original
filename, display name, URL, storage key, alt, width, height, size, MIME, category, relationship type, source,
approval status, display priority, featured, checksum, created, updated.

Admin: single/bulk/drag-drop upload, CSV mapping, preview, duplicate detection, compression, replacement, category
assignment, search, filter, sort, pagination, bulk edit, import error reports, retry failed uploads.

Homepage: curated ~12–24 logos, smooth accessible animation; full directory via pagination + search. Never render
5,000 logos in the homepage DOM or payload. Separate categories: historical clients, verified hiring partners,
employers of former learners; don't imply all are current hiring partners. Load-test with 5,000 synthetic records;
never publish synthetic records.

## 19 — EmailJS and enquiry management

Reusable enquiry form: full name, mobile, email, programme of interest, preferred callback time, training mode,
message, contact consent. Attribution: landing page, programme ID, page title, CTA location, UTM
source/medium/campaign, referrer, timestamp.

Flow: validate → loading indicator → submit to Express API → server validation → save to MongoDB → durable
notification job → send via EmailJS → record status → confirm after storage → visible in admin. If EmailJS fails,
enquiry stays stored. Retry, duplicate protection, spam protection, rate limiting, error logging, delivery
tracking, admin retry, professional templates (new enquiry, counselling request, brochure request, student
acknowledgement, enrolment confirmation, payment confirmation, batch information). Local dev email capture until
credentials exist. Never falsely report delivery.

## 20 — Student portal

Registration, login, email verification, password recovery, profile, dashboard, purchased training, enrolled
programmes, saved programmes, progress, upcoming classes, calendar, online class links, materials, PDFs, videos,
assignments + submission, results, attendance, certificates, payment history, receipts, notifications, support
requests. Students access only their own records/authorised materials. Proper auth; no sensitive credentials in
insecure browser storage; secure sessions and recovery.

## 21 — Trainer dashboard

Assigned programmes and batches, student lists, attendance, calendar, lessons, resource uploads, assignment
creation and evaluation, feedback, assessments, progress. Access only to assigned programmes/authorised students.

## 22 — Counsellor dashboard and CRM

Metrics: today's, new, pending enquiries; follow-ups due today; overdue; interested; counselling scheduled and
completed; converted; lost; programme-wise; source-wise; counsellor performance.
Statuses: New, Assigned, Contacted, No Response, Interested, Follow-up, Counselling Scheduled, Counselling
Completed, Payment Pending, Enrolled, Not Interested, Lost.
Features: assignment, reassignment, call notes, reminders, activity history, next follow-up date, priority,
duplicate detection, search/filters, Excel export, date ranges, conversion reporting, lost reasons. "My Today's
Tasks" per counsellor with clearly highlighted overdue items. All data from real DB records.

## 23 — Admin dashboard and CMS

Modules: dashboard, users, roles, categories, programmes, modules, syllabus, fees, batches, trainers, students,
admissions, leads, counsellors, follow-ups, enrolments, payments, refunds, invoices, certificates, testimonials,
success stories, client logos, hiring organisations, certifications & awards, media library, blog, SEO, keywords,
landing pages, FAQs, announcements, navigation, contact info, email notification status, settings, reports, audit
logs. Operations: CRUD, archive, draft, preview, publish, scheduled publish, revision history, restore, bulk import,
CSV export, search, filter, pagination. Server-side permissions for administrators, editors, trainers,
counsellors, finance.

## 24 — SEO admin panel

Manage target/primary/secondary keywords, title, description, slug, canonical, H1, OG image, alt, internal links,
redirects, indexing, sitemap inclusion, structured data, publication status, SEO content, ranking history.
Page-level health report warnings: missing/duplicate title, missing/duplicate description, missing H1, broken
links, missing alt, invalid canonical, unpublished linked pages, keyword conflicts, orphans, missing structured
data. Landing page builder: programme, keyword, audience, location, intent, template, related programmes/blogs,
CTA, content, FAQs, metadata; preview before publish; prevent mass publication of low-quality duplicates.

## 25 — Payments and enrolment

Gateway-independent service; Razorpay test default. Programme and batch selection, student info, price summary,
coupons, checkout, server-created order, verification, webhooks, status, enrolment creation, receipts, history,
refund status. Statuses: Created, Pending, Paid, Failed, Cancelled, Refunded, Partially Refunded. Server-side
amounts; never trust browser success alone; no duplicate payments/enrolments; idempotent webhooks; test success,
failure, cancellation, retries, pending. Never process a real payment without explicit authorisation.

## 26 — Free student tools

Career Path Finder, Industry Readiness Assessment, Resume Readiness Checker, Mock Interview Practice, Skill Gap
Analyser, Career Roadmap Generator, Workplace Challenge, Training Comparison, Saved Training Programmes. Dedicated
public pages, introductions, working UI, useful results, explanations, training recommendations, transparent
scoring, no fake scientific/psychological claims, resume processing private in-browser, no contact gate for basic
results. Treat as organic acquisition channels.

## 27 — Blog

Blog home, categories, articles, authors, published/updated dates, reading time, TOC, related articles and
programmes, share, internal links, Article schema. Topics: HR careers, HR interview questions, payroll careers,
HR generalist responsibilities, HR analytics skills, digital marketing careers, SEO interview prep, clinical
research careers, pharmacovigilance careers, data science careers, career switching, resumes, certification
comparisons, practical vs theoretical education. Original, accurate; no unsupported medical/legal/salary claims;
no filler. 90-day content strategy with internal linking.

## 28 — Security and privacy

Password hashing, secure sessions, auth validation, RBAC, ownership checks, input validation, rate limiting,
CORS, CSRF where applicable, security headers, safe uploads, sanitisation, secret management, redacted logging,
audit trails, recovery, session expiry, staff MFA readiness, backup/restore. Never commit credentials, expose DB
credentials or private payment keys, or log passwords/tokens/unnecessary PII. Editable draft pages: Privacy,
Terms, Refund, Cancellation, Contact & grievance — marked for management review.

## 29 — Analytics

GA4, Search Console, GTM. Events: programme viewed/compared/saved, brochure requested, syllabus downloaded,
counselling clicked, enquiry saved, tel click, registration, checkout initiated, payment verified, enrolment
completed, assessment completed. No duplicate conversions; no PII in analytics. Reporting: organic traffic,
landing pages, programme enquiries, lead and enrolment conversion, source, device, visibility, keywords. Disabled
or isolated in development.

## 30 — Environment variables

Complete `.env.example`: environment, site URL, API URL, MongoDB, auth secrets, sessions, EmailJS service/public/
private keys and template IDs, payment key/secret/webhook secret, storage, CDN, analytics, Search Console
verification, revalidation, background jobs. Validation; required vs optional. `docs/CREDENTIALS-CHECKLIST.md`
(what, why, where, dependents, how to test). Local adapters until configured. Production must never silently
use simulated payments or email.

## 31 — Automated testing

Frontend (layouts, header, nav, dropdowns, search, filters, buttons, forms, modals, images, animations, mobile,
a11y); backend (APIs, auth, permissions, DB ops, validation, errors, enquiries, email queue, enrolment, payments,
media upload); SEO (raw HTML crawl, no-JS rendering, titles, descriptions, H1, canonicals, sitemap, robots,
structured data, internal links, broken links, duplicates, orphans, redirects, status codes); performance
(Lighthouse, bundle size, images, API times, DB queries, 5,000-logo test, mobile, CLS).

E2E: discover programme → open page → download syllabus → submit enquiry → stored in MongoDB → appears in
counsellor dashboard → email queued → counsellor schedules follow-up → student registers → test purchase →
verified enrolment → student accesses materials → trainer manages batch → certificate → admin manages record.
Test errors and recovery; fix and rerun; never claim unexecuted passes.

## 32 — Development setup (Windows)

Root commands: `npm install`, `npm run dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`,
`db:seed`, `db:migrate`, `seo:audit`, `media:load-test`, `readiness`. Docker Compose for MongoDB where appropriate;
supported alternative if Docker unavailable. `README.md`, `docs/LOCAL-SETUP.md`, `docs/DATABASE.md`,
`docs/API-DOCUMENTATION.md` with exact PowerShell commands.

## 33 — Deployment preparation

Vercel (frontend), Node host (API), MongoDB Atlas, object storage + CDN, persistent worker host. Production build,
env config, docs, health checks, indexes, errors, logging, cache, domain/HTTPS guidance, backup, rollback, CI.
Do not deploy publicly without approval, purchase infrastructure, change DNS, change the existing HRRI website, or
replace the prototype deployment.

## 34 — Phases

1 workspace · 2 audit · 3 architecture · 4 design system · 5 homepage · 6 navigation & public pages · 7 catalogue
· 8 keywords & SEO architecture · 9 programme & landing pages · 10 schemas & APIs · 11 auth & roles · 12 enquiries &
EmailJS · 13 admin CMS · 14 counsellor CRM · 15 student & trainer dashboards · 16 payments · 17 media · 18 tools &
blog · 19 SEO & performance · 20 testing · 21 defects & readiness. Parallelise where useful; don't wait for
confirmation between phases.

## 35 — Persistent documentation

MASTER-SPECIFICATION, PROGRESS, ARCHITECTURE, PROTOTYPE-AUDIT, DATABASE, API-DOCUMENTATION,
TRAINING-CATALOGUE.csv, SEO-KEYWORD-MASTER.csv, SEO-PAGE-MAP.csv, SEO-AUDIT, CONTENT-REVIEW-QUEUE,
CREDENTIALS-CHECKLIST, TEST-REPORT, PERFORMANCE-REPORT, DEPLOYMENT, FINAL-HANDOVER. Update PROGRESS after each
milestone (completed work, phase, changed files, tests executed/passed/failed, remaining tasks, missing
credentials, blockers, next action). Project CLAUDE.md with permanent instructions and resume procedure.

## 36 — Final acceptance criteria

Correct directory; no unrelated project modified; prototype unchanged; design followed; gaps removed; optimised
images; responsive; navigation works; meaningful public pages; verified programmes represented; keyword research
documented; mapped destinations; landing pages implemented; content in initial HTML; sitemap works; robots
correct per environment; MongoDB works; auth works; RBAC works; enquiries stored; EmailJS implemented; student,
trainer, counsellor, admin dashboards work; media works; 5,000-logo test done; payment test flows; enrolment;
student tools; production build; critical tests pass; external dependencies documented; no credentials committed.
Final independent code review: incomplete implementations, placeholders, unused components, dead links, console
errors, warnings, unnecessary dependencies, performance issues — fix within scope.

## 37 — Final handover

Report: location, stack, architecture, startup commands, local site URL, admin URL, student URL, API URL, DB status,
public page count, verified programme count, researched keyword count, landing page count, remaining drafts, SEO
audit results, actual Lighthouse results, test results, media load test, remaining defects, required credentials,
required approvals, deployment instructions, readiness status. Distinguish: verified locally / tested in sandbox /
awaiting production credentials / awaiting business confirmation / remaining work. Never claim 100% when
unfinished; never guarantee rankings or indexing timelines.

---

**Authorised root:** `C:\Users\nagar\hr-remedy-education` · **Design reference:**
https://hr-remedy-final-prototype.vercel.app/ · **Company content reference:** https://www.hrremedyindia.com/
