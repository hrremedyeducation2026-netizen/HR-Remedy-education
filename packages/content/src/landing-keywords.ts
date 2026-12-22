import type { LandingPage } from '@hrri/shared';
import { HR_KEYWORD_PAGES, HR_KEYWORD_REDIRECTS } from './landing-keywords-hr';

const UPDATED = '2026-12-21';

/**
 * Keyword landing pages for the clinical research, clinical data management, pharmacovigilance and medical
 * coding clusters (25 target keywords, see docs/seo/KEYWORD-MAP.md). One URL per distinct search intent: pure
 * singular/plural or synonym pairs are 301 redirects to the stronger page (KEYWORD_REDIRECTS), never thin copies.
 * Facts come only from the published programme records: no fees, no placement percentages, no job guarantees.
 * Brand rule: slugs, titles and descriptions carry no company name; the H1 is the keyword.
 */

const WHO = 'Usually life-science, pharmacy, nursing, medical and allied-health graduates. Employer requirements vary by role, so a counsellor confirms eligibility for your degree.';
const MODE = 'Theory runs in the classroom at the training centre in Baner, Pune, or as live online sessions. A practical phase follows, and the training desk confirms its format for each batch.';
const CERT = 'On completion you receive a programme completion certificate from HR Remedy India. Any additional internship or partner certificate is confirmed in writing before you enrol.';
const COUNSEL = 'Fees, batch dates and timings are not published on this page. A counsellor confirms them when you enquire.';
const NO_JOB = 'HR Remedy India gives placement assistance (CV preparation, interview practice and job-portal guidance). It does not promise a job or a salary.';
const CR_AREAS = ['Clinical trials', 'Clinical data management', 'Pharmacovigilance', 'Regulatory affairs', 'Medical writing', 'Medical coding'];
const CR_SLUGS = ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance', 'regulatory-affairs', 'medical-writing', 'medical-coding'];

type Draft = Omit<LandingPage, 'status' | 'updatedAt' | 'categorySlug'>;
const page = (d: Draft): LandingPage => ({ ...d, categorySlug: 'clinical-research', status: 'published', updatedAt: UPDATED });

export const KEYWORD_PAGES: LandingPage[] = [
  // ───────────────────────── Clinical research ─────────────────────────
  page({
    path: '/pg-diploma-in-clinical-research',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pg-diploma-clinical-research'],
    seo: {
      title: 'PG Diploma in Clinical Research: Syllabus & Eligibility',
      description: 'PG diploma in clinical research: seven modules from trials to medical coding, about 2 months of theory plus a practical phase. Pune or live online.',
      h1: 'PG Diploma in Clinical Research',
      primaryKeyword: 'pg diploma in clinical research',
      secondaryKeywords: ['post graduate diploma in clinical research', 'pg diploma clinical research syllabus', 'pg diploma in clinical research in pune', 'pg diploma clinical research eligibility'],
    },
    hero: {
      eyebrow: 'Post graduate diploma · Pune and live online',
      lead: 'A PG diploma in clinical research is a structured programme that takes you through all seven working areas of the field, from the basics of a clinical trial to drug safety, regulatory work, medical writing and medical coding. This programme is published as about two months of theory followed by about four months of practical training.',
    },
    sections: [
      {
        heading: 'About the PG diploma in clinical research',
        body: [
          'Clinical research is the work of testing medicines and medical products on people in a safe, ethical and well-documented way. A post graduate diploma covers the whole picture, so you can choose a role afterwards instead of committing to one function on day one.',
          'The programme is taught by HR Remedy India, a Pune training organisation founded in 2007. "PG diploma in clinical research" and "post graduate diploma in clinical research" are two spellings of the same programme, so both searches lead to this page.',
        ],
      },
      {
        heading: 'PG diploma in clinical research syllabus: seven modules',
        body: ['The published module list is:'],
        bullets: [
          'Module 1: Introduction to clinical research',
          'Module 2: Clinical trials',
          'Module 3: Clinical data management',
          'Module 4: Pharmacovigilance',
          'Module 5: Regulatory affairs',
          'Module 6: Medical writing',
          'Module 7: Medical coding',
        ],
      },
      {
        heading: 'What you will be able to do',
        body: ['The programme is built around tasks you can show an interviewer.'],
        bullets: [
          'Explain trial phases, roles and ethics',
          'Understand site monitoring and the documents a trial needs',
          'Follow clinical data management and drug safety processes',
          'See how regulatory, writing and coding roles fit together',
          'Practise on sample material: reviewing an informed consent form, raising data queries on sample CRFs and writing an adverse event case narrative',
        ],
      },
      {
        heading: 'PG diploma in clinical research eligibility',
        body: [WHO, 'If you are unsure whether your degree qualifies, ask before you enrol: the counsellor checks it against the roles you are aiming for.'],
      },
      {
        heading: 'Duration, mode and certificate',
        body: ['About 2 months of theory followed by about 4 months of practical training, as published. ' + MODE, CERT, COUNSEL],
      },
      {
        heading: 'Careers after the PG diploma',
        body: ['The programme prepares you for entry-level roles such as clinical research coordinator, drug safety associate, clinical data associate and medical coder.', NO_JOB],
      },
    ],
    faqs: [
      { q: 'What is a PG diploma in clinical research?', a: 'It is a structured post graduate programme covering the main areas of clinical research: trials, data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.' },
      { q: 'Is "PG diploma in clinical research" the same as "post graduate diploma in clinical research"?', a: 'Yes. They are two ways of writing the same programme, and this page covers both.' },
      { q: 'How long is the PG diploma in clinical research?', a: 'It is published as about 2 months of theory followed by about 4 months of practical training. The training desk confirms the exact schedule for your batch.' },
      { q: 'Who can join the PG diploma in clinical research?', a: 'Usually life-science, pharmacy, nursing, medical and allied-health graduates. A counsellor confirms eligibility for your degree.' },
      { q: 'Can I study the PG diploma online?', a: 'Theory can be attended as live online sessions. The practical phase format is confirmed for each batch.' },
    ],
    related: ['/diploma-in-clinical-research', '/clinical-research-course', '/clinical-research-certification', '/clinical-research-course-in-pune', '/clinical-research-courses'],
  }),

  page({
    path: '/diploma-in-clinical-research',
    type: 'guide',
    intent: 'informational',
    programmeSlugs: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance'],
    seo: {
      title: 'Diploma in Clinical Research: PG Diploma vs Short Courses',
      description: 'Diploma in clinical research explained: how the PG diploma differs from shorter single-area courses, who can join and how to choose between them.',
      h1: 'Diploma in Clinical Research',
      primaryKeyword: 'diploma in clinical research',
      secondaryKeywords: ['clinical research diploma', 'diploma vs pg diploma clinical research', 'diploma or certificate in clinical research'],
    },
    hero: {
      eyebrow: 'Choosing a qualification · Pune and live online',
      lead: 'People searching for a diploma in clinical research usually want to know which qualification to take and how long it will take. Here the diploma-level programme is the PG diploma, and shorter single-area courses sit beside it. This page explains the difference so you can choose.',
    },
    sections: [
      {
        heading: 'What "diploma" means here',
        body: [
          'HR Remedy India publishes one diploma-level clinical research programme: the PG diploma in clinical research. It covers all seven working areas and is published as about 2 months of theory followed by about 4 months of practical training.',
          'It does not publish a separate, shorter non-PG diploma, so this page does not describe one.',
        ],
      },
      {
        heading: 'Diploma-level or a shorter course?',
        body: ['Compare the two routes.'],
        bullets: [
          'PG diploma: all seven areas (introduction, trials, data management, pharmacovigilance, regulatory affairs, medical writing, medical coding), then a practical phase',
          'Single-area courses: one function only, for example clinical data management, pharmacovigilance or medical coding, with its own modules and certificate',
          'Choose the PG diploma if you want to see the whole field before choosing a role',
          'Choose a single-area course if you already know the role you want',
        ],
      },
      {
        heading: 'Who can join',
        body: [WHO],
      },
      {
        heading: 'Certificate, mode and fees',
        body: [CERT, MODE, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Is there a diploma in clinical research?', a: 'Yes, at post graduate level: the PG diploma in clinical research. Shorter single-area courses are also available.' },
      { q: 'What is the difference between a diploma and a PG diploma?', a: 'In general a PG diploma assumes you already hold a degree. Here eligibility is usually life-science, pharmacy, nursing, medical and allied-health graduates, and a counsellor confirms it for your degree.' },
      { q: 'Which is faster, the diploma or a single-area course?', a: 'A single-area course covers one function, so it is narrower. The PG diploma is published as about 2 months of theory plus about 4 months of practical training.' },
      { q: 'Can I take the diploma online?', a: 'Theory is available as live online sessions; the practical phase format is confirmed for each batch.' },
    ],
    related: ['/pg-diploma-in-clinical-research', '/clinical-research-courses', '/clinical-research-certification', '/clinical-research-course'],
  }),

  page({
    path: '/clinical-research-courses',
    type: 'hub',
    intent: 'commercial',
    programmeSlugs: CR_SLUGS,
    seo: {
      title: 'Clinical Research Courses: Compare All 7 Programmes',
      description: 'Compare the clinical research courses on offer: PG diploma, clinical trials, data management, pharmacovigilance, regulatory affairs, writing and coding.',
      h1: 'Clinical Research Courses',
      primaryKeyword: 'clinical research courses',
      secondaryKeywords: ['list of clinical research courses', 'types of clinical research courses', 'clinical research courses after b pharm', 'which clinical research course is best'],
    },
    hero: {
      eyebrow: 'Compare programmes · Classroom and online',
      lead: 'There is more than one clinical research course, and the right one depends on the job you want. Use this page to compare the seven programmes side by side, then open the one that fits.',
    },
    sections: [
      {
        heading: 'The seven clinical research courses at a glance',
        body: ['Each course below has its own page with modules, eligibility and certificate details.'],
        bullets: [
          'PG diploma in clinical research: all seven areas, about 2 months of theory plus about 4 months of practical training',
          'Clinical trials: protocols, site management, documentation, monitoring and close-out',
          'Clinical data management: CRF design, validation checks, queries and database lock',
          'Pharmacovigilance: adverse event reporting, case processing, narratives and signals',
          'Regulatory affairs: approval pathways, dossiers, labelling and lifecycle management',
          'Medical writing: regulatory and scientific documents, review and editing',
          'Medical coding: MedDRA and WHODD, coding guidelines and mock tests',
        ],
      },
      {
        heading: 'How to choose between them',
        body: [
          'Pick by the kind of work you enjoy. If you like organising people and paperwork at a hospital site, look at clinical trials. If you like checking data, look at clinical data management. If you like reading case reports and applying rules, look at pharmacovigilance or medical coding. If writing is your strength, look at medical writing or regulatory affairs.',
          'If you cannot decide, the PG diploma lets you see every area before you settle on a role.',
        ],
      },
      {
        heading: 'What every course has in common',
        body: [MODE, CERT, COUNSEL],
      },
      {
        heading: 'Who can join',
        body: [WHO, 'The same eligibility check applies to every programme, so one conversation with a counsellor covers all of them.'],
      },
    ],
    faqs: [
      { q: 'How many clinical research courses are there?', a: 'Seven are published: the PG diploma plus six single-area programmes (clinical trials, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding).' },
      { q: 'Which clinical research course is best for freshers?', a: 'It depends on your degree and your interests. The PG diploma gives the widest start; a single programme is faster if you already know the role you want.' },
      { q: 'Can I take more than one course?', a: 'Yes. Many learners start with one area and add another later. A counsellor can suggest a sensible order.' },
      { q: 'Is the clinical research course the same as the PG diploma?', a: 'No. The PG diploma covers all areas in one programme. A clinical research course can also mean any one of the single-area programmes.' },
    ],
    related: ['/clinical-research-course', '/pg-diploma-in-clinical-research', '/clinical-data-management-course', '/pharmacovigilance-courses', '/medical-coding-course'],
  }),

  page({
    path: '/clinical-research-course-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: CR_SLUGS,
    seo: {
      title: 'Clinical Research Course in Pune: Classroom & Online',
      description: 'Clinical research course in Pune: classroom batches in Baner or live online. PG diploma, trials, data management, pharmacovigilance and coding.',
      h1: 'Clinical Research Course in Pune',
      primaryKeyword: 'clinical research course in pune',
      secondaryKeywords: ['clinical research courses pune', 'clinical research classes in pune', 'clinical research training in pune', 'clinical research institute in pune'],
    },
    hero: {
      eyebrow: 'Baner, Pune · Weekday and weekend options',
      lead: 'If you want to learn clinical research in Pune, you can attend the theory in the classroom at the Baner training centre and then continue into a practical phase. Learners who cannot travel can join the same programmes as live online sessions.',
    },
    sections: [
      {
        heading: 'Learning clinical research in Pune',
        body: [
          'Pune has pharmaceutical companies, contract research and healthcare organisations, and many life-science and pharmacy colleges, so there is a steady flow of graduates looking for their first role in clinical research.',
          'HR Remedy India has trained learners in Pune since 2007. Its clinical research programmes run in a classroom at the Baner centre, and the same content is available live online.',
        ],
      },
      {
        heading: 'What a Pune classroom batch involves',
        body: [MODE],
        bullets: ['Trainer-led theory sessions in the classroom', 'Sample protocols, CRF templates and safety case forms to practise on', 'A practical phase confirmed by the training desk for each batch', 'A counsellor who confirms timings and eligibility'],
      },
      {
        heading: 'Programmes you can join in Pune',
        body: ['The PG diploma in clinical research, and the single-area programmes in clinical trials, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.'],
      },
      {
        heading: 'Eligibility, fees and batch dates',
        body: [WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Where is the clinical research course held in Pune?', a: 'Classroom batches run at the HR Remedy India training centre in Baner, Pune.' },
      { q: 'Are there weekend batches?', a: 'Batch timings change by programme and season, so the counsellor confirms what is open when you enquire.' },
      { q: 'Can I attend from outside Pune?', a: 'Yes. The same programmes run as live online sessions.' },
      { q: 'Are "clinical research courses in Pune" and "clinical research course in Pune" different?', a: 'No. They describe the same offer, so this one page covers both.' },
    ],
    related: ['/clinical-research-course', '/clinical-research-institute', '/pg-diploma-in-clinical-research', '/pharmacovigilance-courses-in-pune', '/medical-coding-course-in-pune'],
  }),

  page({
    path: '/clinical-research-institute',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: CR_SLUGS,
    seo: {
      title: 'Clinical Research Institute in Pune: What to Check',
      description: 'How to choose a clinical research institute: the questions to ask, what to compare and what to expect from practical training in Pune or live online.',
      h1: 'Clinical Research Institute',
      primaryKeyword: 'clinical research institute',
      secondaryKeywords: ['clinical research institute in pune', 'clinical research training institute', 'how to choose a clinical research institute'],
    },
    hero: {
      eyebrow: 'Choosing an institute · Pune',
      lead: 'A clinical research institute should teach you the work, not just the theory, and should be honest about what it can and cannot promise. This page lists what to check and shows how HR Remedy India answers each point.',
    },
    sections: [
      {
        heading: 'What to check before you choose a clinical research institute',
        body: ['Ask every institute the same questions, and compare the answers in writing.'],
        bullets: [
          'Which areas are covered: trials, data management, pharmacovigilance, regulatory affairs, writing and coding',
          'How much of the course is practice on sample documents, not slides',
          'Who the trainers are and what industry work they have done',
          'What certificate you receive, and whether any internship or partner certificate is confirmed in writing',
          'Whether fees, batch dates and eligibility are explained plainly',
          'Whether placement help is described honestly, without promises of a job',
        ],
      },
      {
        heading: 'How HR Remedy India answers',
        body: [
          'HR Remedy India has been a Pune training and recruitment organisation since 2007. Its clinical research programmes cover all six working areas plus a PG diploma, and learners practise on sample protocols, CRF templates and safety case forms.',
          CERT,
          NO_JOB,
        ],
      },
      {
        heading: 'Classroom or online',
        body: [MODE],
      },
      {
        heading: 'Next step',
        body: ['Compare the programmes, then speak to a counsellor about eligibility, fees and the next batch. ' + COUNSEL],
      },
    ],
    faqs: [
      { q: 'What does a clinical research institute teach?', a: 'The working areas of clinical research: running trials, managing trial data, drug safety, regulatory affairs, medical writing and medical coding.' },
      { q: 'Is there a clinical research institute in Pune?', a: 'Yes. HR Remedy India runs clinical research programmes from its training centre in Baner, Pune, and online.' },
      { q: 'How do I compare institutes fairly?', a: 'Use the same checklist for each: areas covered, practical work, trainers, certificate, fees in writing and honest placement help.' },
      { q: 'Is placement promised by the institute?', a: 'No. It provides placement assistance only: CV preparation, interview practice and job-portal guidance.' },
    ],
    related: ['/best-clinical-research-institute-in-india', '/clinical-research-course-in-pune', '/clinical-research-course', '/clinical-research-certification'],
  }),

  page({
    path: '/best-clinical-research-institute-in-india',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance'],
    seo: {
      title: 'Best Clinical Research Institute in India: How to Judge',
      description: 'No ranking can name the best clinical research institute in India for everyone. Use this checklist to judge fit, then compare practical programmes.',
      h1: 'Best Clinical Research Institute in India',
      primaryKeyword: 'best clinical research institute in india',
      secondaryKeywords: ['top clinical research institute in india', 'best clinical research training institute', 'clinical research institute in india'],
    },
    hero: {
      eyebrow: 'Nationwide search · Classroom and live online',
      lead: 'There is no official ranking that names one best clinical research institute in India, and any page that claims one is selling something. The best institute for you is the one that fits your degree, your goals and your budget. This page gives you the questions to ask.',
    },
    sections: [
      {
        heading: 'How "best" should be judged',
        body: ['Judge an institute on evidence you can check yourself, not on adjectives.'],
        bullets: [
          'Syllabus: is it written out module by module?',
          'Practice: do you work on sample protocols, CRFs and case forms?',
          'Trainers: can you ask who teaches and what they have done?',
          'Certificate: is it named clearly, and are internship or partner certificates confirmed in writing?',
          'Honesty: are fees, eligibility and placement help explained without guarantees?',
        ],
      },
      {
        heading: 'Studying from anywhere in India',
        body: ['If you live outside Pune you do not need to move. The theory can be attended as live online sessions, and the training desk confirms how the practical phase works for your batch.', MODE],
      },
      {
        heading: 'What HR Remedy India offers',
        body: [
          'A PG diploma in clinical research and single-area programmes in clinical trials, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding, from an organisation that has trained learners in Pune since 2007.',
          CERT,
          NO_JOB,
        ],
      },
      {
        heading: 'Make the decision on facts',
        body: ['Open the programme pages, read the modules and eligibility, and then ask a counsellor your questions. ' + COUNSEL],
      },
    ],
    faqs: [
      { q: 'Which is the best clinical research institute in India?', a: 'There is no official ranking. Compare syllabus, practical work, trainers, certificate and honesty about placement, then choose the one that fits your goals.' },
      { q: 'Can I join from outside Pune?', a: 'Yes. Theory is available as live online sessions.' },
      { q: 'Does HR Remedy India claim to be the best?', a: 'No. It publishes its programmes, eligibility and limits openly so you can judge for yourself.' },
      { q: 'What should I ask before paying?', a: 'Ask for the syllabus, fee, certificate wording, batch dates and the refund terms in writing.' },
    ],
    related: ['/clinical-research-institute', '/clinical-research-course', '/clinical-research-certification'],
  }),

  page({
    path: '/clinical-research-certification',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance'],
    seo: {
      title: 'Clinical Research Certification: What You Receive',
      description: 'Clinical research certification explained: what the programme completion certificate is, what it is not, and how to pick a certificate programme.',
      h1: 'Clinical Research Certification',
      primaryKeyword: 'clinical research certification',
      secondaryKeywords: ['clinical research certificate course', 'clinical research certificate', 'clinical research certification course'],
    },
    hero: {
      eyebrow: 'Certificate programmes · Classroom and live online',
      lead: 'Clinical research certification means a certificate that proves you completed a training programme. It helps most when it comes with real practice, so you can explain what you did. This page says exactly what the certificate from HR Remedy India is.',
    },
    sections: [
      {
        heading: 'What the certificate is',
        body: [CERT, 'It is a training completion certificate. It is not a government licence, and it does not replace any registration an employer or regulator may require for a particular role.'],
      },
      {
        heading: 'Which programmes lead to a certificate',
        body: ['Each clinical research programme ends with the programme completion certificate:'],
        bullets: ['PG diploma in clinical research', 'Clinical trials', 'Clinical data management', 'Pharmacovigilance', 'Regulatory affairs', 'Medical writing', 'Medical coding'],
      },
      {
        heading: 'Choosing a certification programme',
        body: ['Read the module list first, then check the practical work, the eligibility and the mode.', MODE],
      },
      {
        heading: 'Eligibility and fees',
        body: [WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'What is clinical research certification?', a: 'A certificate showing you completed a clinical research training programme.' },
      { q: 'What certificate do I get?', a: 'A programme completion certificate from HR Remedy India. Any additional internship or partner certificate is confirmed in writing before you enrol.' },
      { q: 'Is the certificate a licence to work?', a: 'No. It certifies training completion. Employers may ask for other qualifications.' },
      { q: 'Can I earn the certification online?', a: 'Theory is available as live online sessions; the practical phase format is confirmed per batch.' },
    ],
    related: ['/pg-diploma-in-clinical-research', '/clinical-research-course', '/pharmacovigilance-certificate-course'],
  }),

  // ───────────────────────── Clinical data management ─────────────────────────
  page({
    path: '/clinical-data-management-course',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['clinical-data-management', 'pg-diploma-clinical-research'],
    seo: {
      title: 'Clinical Data Management Course: Modules & Eligibility',
      description: 'Clinical data management course covering CRF design, validation checks, data queries and database lock. Classroom in Pune or live online.',
      h1: 'Clinical Data Management Course',
      primaryKeyword: 'clinical data management course',
      secondaryKeywords: ['cdm course', 'clinical data management training', 'clinical data management course in pune', 'clinical data management course online'],
    },
    hero: {
      eyebrow: 'Clinical data management · Pune and live online',
      lead: 'The clinical data management course teaches how trial data is collected, checked and prepared for analysis, from the case report form to database lock. It is the programme to choose if you like accuracy, rules and clean data.',
    },
    sections: [
      {
        heading: 'What you learn',
        body: ['The published modules are the CDM lifecycle, CRF design, validation and queries, and database lock.'],
        bullets: ['Design and review case report forms', 'Write and run validation checks', 'Raise and resolve data queries', 'Prepare for database lock'],
      },
      {
        heading: 'Practice material',
        body: ['You work on sample eCRFs and Microsoft Excel, so the skills transfer to the tools data teams use. Programme-specific syllabus detail is confirmed by the trainer.'],
      },
      {
        heading: 'Who can join',
        body: [WHO],
      },
      {
        heading: 'Mode, certificate and fees',
        body: [MODE, CERT, COUNSEL],
      },
      {
        heading: 'Roles after the course',
        body: ['The course prepares you for entry-level clinical data associate roles. ' + NO_JOB],
      },
    ],
    faqs: [
      { q: 'What is a clinical data management course?', a: 'Training in how data from a clinical trial is collected, validated, queried and locked so it can be analysed.' },
      { q: 'What will I practise?', a: 'Sample eCRFs, validation checks, data queries and database lock steps, using Excel and sample forms.' },
      { q: 'Is the clinical data management course available online?', a: 'Yes. Theory runs as live online sessions as well as classroom batches in Pune.' },
      { q: 'Is it part of the PG diploma?', a: 'Yes. Clinical data management is Module 3 of the PG diploma in clinical research. You can also take it on its own.' },
    ],
    related: ['/clinical-data-management', '/clinical-data-management-courses', '/pg-diploma-in-clinical-research', '/pharmacovigilance-courses'],
  }),

  page({
    path: '/clinical-data-management',
    type: 'guide',
    intent: 'informational',
    programmeSlugs: ['clinical-data-management'],
    seo: {
      title: 'Clinical Data Management: What It Is and How It Works',
      description: 'Clinical data management explained: the CDM lifecycle, case report forms, validation checks, queries and database lock, and how to start a career in it.',
      h1: 'Clinical Data Management',
      primaryKeyword: 'clinical data management',
      secondaryKeywords: ['what is clinical data management', 'cdm in clinical research', 'clinical data management process', 'clinical data management career'],
    },
    hero: {
      eyebrow: 'Guide · Clinical research',
      lead: 'Clinical data management (CDM) is the work of making sure the information collected in a clinical trial is complete, consistent and trustworthy before anyone analyses it. This guide explains the process and shows where to learn it.',
    },
    sections: [
      {
        heading: 'What clinical data management is',
        body: ['A clinical trial produces large amounts of data about each participant. CDM teams design the forms that collect it, check it for errors, ask sites to fix problems and finally lock the database so the results cannot change.'],
      },
      {
        heading: 'The CDM lifecycle',
        body: ['Most programmes teach the process in the order it happens.'],
        bullets: [
          'Case report form (CRF) design: deciding what data is collected and how',
          'Database set-up and validation checks: rules that flag missing or odd values',
          'Data entry and cleaning, with queries raised to the site',
          'Query resolution and review',
          'Database lock, after which the data goes for analysis',
        ],
      },
      {
        heading: 'Skills a CDM role uses',
        body: ['Attention to detail, a clear writing style for queries, comfort with spreadsheets and a good understanding of trial documents.'],
      },
      {
        heading: 'Learning CDM',
        body: ['HR Remedy India teaches clinical data management as its own programme and as Module 3 of the PG diploma in clinical research. ' + MODE],
      },
      {
        heading: 'Careers',
        body: ['A typical starting role is clinical data associate. ' + NO_JOB],
      },
    ],
    faqs: [
      { q: 'What is clinical data management?', a: 'The process of collecting, checking and locking trial data so it is accurate and ready for analysis.' },
      { q: 'What is a CRF?', a: 'A case report form, the document or electronic form that records the data for each trial participant.' },
      { q: 'What is database lock?', a: 'The point at which the trial database is finalised and no further changes are made.' },
      { q: 'Where can I learn clinical data management in Pune?', a: 'At the HR Remedy India training centre in Baner, or live online.' },
    ],
    related: ['/clinical-data-management-course', '/clinical-data-management-courses', '/clinical-research-course'],
  }),

  page({
    path: '/clinical-data-management-courses',
    type: 'hub',
    intent: 'commercial',
    programmeSlugs: ['clinical-data-management', 'pg-diploma-clinical-research', 'pharmacovigilance'],
    seo: {
      title: 'Clinical Data Management Courses: Ways to Learn CDM',
      description: 'Ways to learn clinical data management: a standalone CDM programme or the PG diploma in clinical research. Compare both and see which suits you.',
      h1: 'Clinical Data Management Courses',
      primaryKeyword: 'clinical data management courses',
      secondaryKeywords: ['courses in clinical data management', 'cdm courses', 'clinical data management certification'],
    },
    hero: {
      eyebrow: 'Compare options · Classroom and online',
      lead: 'There are two routes into clinical data management here: a focused CDM programme, or the PG diploma in clinical research where CDM is one of seven modules. This page compares them so you can pick the right course.',
    },
    sections: [
      {
        heading: 'Option 1: the clinical data management programme',
        body: ['Choose this if you already know you want a data role. It covers the CDM lifecycle, CRF design, validation and queries, and database lock, using sample eCRFs and Excel.'],
      },
      {
        heading: 'Option 2: the PG diploma in clinical research',
        body: ['Choose this if you want to see the whole field first. Clinical data management is Module 3, alongside trials, pharmacovigilance, regulatory affairs, medical writing and medical coding, followed by a practical phase.'],
      },
      {
        heading: 'Which one should you pick?',
        body: ['If your goal is a data associate role, start with the focused programme. If you are not sure which clinical research function you want, the PG diploma costs more time but keeps more doors open. A counsellor can help you decide.'],
      },
      {
        heading: 'Eligibility, mode and fees',
        body: [WHO, MODE, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Which clinical data management course should I choose?', a: 'The focused CDM programme if you want a data role; the PG diploma if you want to explore all clinical research areas first.' },
      { q: 'Are "courses in clinical data management" and "clinical data management courses" different?', a: 'No. They are the same search, so this page covers both.' },
      { q: 'Do the courses include practical work?', a: 'Yes. You practise on sample eCRFs and validation checks.' },
    ],
    related: ['/clinical-data-management-course', '/clinical-data-management', '/pg-diploma-in-clinical-research'],
  }),

  // ───────────────────────── Pharmacovigilance ─────────────────────────
  page({
    path: '/pharmacovigilance-courses',
    type: 'hub',
    intent: 'commercial',
    programmeSlugs: ['pharmacovigilance', 'pg-diploma-clinical-research', 'medical-coding'],
    seo: {
      title: 'Pharmacovigilance Courses: Drug Safety Training',
      description: 'Pharmacovigilance courses in drug safety: adverse event reporting, case processing, narratives and signals. Classroom in Pune or live online.',
      h1: 'Pharmacovigilance Courses',
      primaryKeyword: 'pharmacovigilance courses',
      secondaryKeywords: ['pharmacovigilance course', 'drug safety course', 'pharmacovigilance training', 'pharmacovigilance course after b pharm'],
    },
    hero: {
      eyebrow: 'Drug safety · Pune and live online',
      lead: 'Pharmacovigilance is the monitoring of medicine safety after and during trials. These courses teach you how adverse events are reported, processed and assessed, and give you sample safety cases to practise on.',
    },
    sections: [
      {
        heading: 'What pharmacovigilance courses teach',
        body: ['The published modules are pharmacovigilance basics, case processing, coding and narratives, and reporting and signals.'],
        bullets: ['Understand adverse event reporting', 'Process safety cases', 'Write case narratives', 'Meet regulatory timelines'],
      },
      {
        heading: 'Where to start',
        body: ['Start with the pharmacovigilance programme for the drug-safety role. Take the PG diploma in clinical research if you want pharmacovigilance as one of seven areas. Add medical coding if you want to learn the MedDRA coding used in safety cases.'],
      },
      {
        heading: 'Who can join',
        body: [WHO],
      },
      {
        heading: 'Mode, certificate and fees',
        body: [MODE, CERT, COUNSEL],
      },
    ],
    faqs: [
      { q: 'What is pharmacovigilance?', a: 'The collection, assessment and reporting of adverse events and other medicine-safety information.' },
      { q: 'Which pharmacovigilance course should I take?', a: 'The standalone programme for a drug-safety role, or the PG diploma if you want to see all clinical research areas.' },
      { q: 'Do I practise on real cases?', a: 'You practise on sample safety case forms and write case narratives.' },
      { q: 'Is pharmacovigilance available in Pune?', a: 'Yes, in Baner, Pune and as live online sessions.' },
    ],
    related: ['/pharmacovigilance-courses-in-pune', '/pharmacovigilance-certificate-course', '/pharmacovigilance-course-with-placement', '/pharmacovigilance-training-online'],
  }),

  page({
    path: '/pharmacovigilance-certificate-course',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pharmacovigilance'],
    seo: {
      title: 'Pharmacovigilance Certificate Course: What You Get',
      description: 'Pharmacovigilance certificate course: modules, who can join and the programme completion certificate you receive. Classroom in Pune or live online.',
      h1: 'Pharmacovigilance Certificate Course',
      primaryKeyword: 'pharmacovigilance certificate course',
      secondaryKeywords: ['pharmacovigilance certification', 'pharmacovigilance certificate', 'pg diploma in pharmacovigilance'],
    },
    hero: {
      eyebrow: 'Certificate programme · Drug safety',
      lead: 'The pharmacovigilance certificate course is a focused drug-safety programme that ends with a programme completion certificate. This page explains what is taught, what the certificate means and what it does not.',
    },
    sections: [
      {
        heading: 'What the course covers',
        body: ['Pharmacovigilance basics, case processing, coding and narratives, and reporting and signals.'],
      },
      {
        heading: 'The certificate',
        body: [CERT, 'It is a training completion certificate. It is not a government licence, and employers may ask for additional qualifications for some roles.'],
      },
      {
        heading: 'Eligibility',
        body: [WHO],
      },
      {
        heading: 'Mode and fees',
        body: [MODE, COUNSEL],
      },
    ],
    faqs: [
      { q: 'What certificate does the pharmacovigilance course give?', a: 'A programme completion certificate from HR Remedy India. Any extra internship or partner certificate is confirmed in writing before you enrol.' },
      { q: 'Is the certificate recognised by regulators?', a: 'It certifies completion of training. It is not a regulatory licence.' },
      { q: 'How is this different from the pharmacovigilance courses page?', a: 'That page compares the ways to learn drug safety. This one explains the certificate programme itself.' },
    ],
    related: ['/pharmacovigilance-courses', '/clinical-research-certification', '/pharmacovigilance-course-with-placement'],
  }),

  page({
    path: '/pharmacovigilance-course-with-placement',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pharmacovigilance'],
    seo: {
      title: 'Pharmacovigilance Course with Placement Assistance',
      description: 'Pharmacovigilance course with placement assistance: CV preparation, interview practice and job-portal guidance. What is offered and what is not promised.',
      h1: 'Pharmacovigilance Course with Placement',
      primaryKeyword: 'pharmacovigilance course with placement',
      secondaryKeywords: ['pharmacovigilance course with placement assistance', 'pharmacovigilance jobs after course', 'drug safety associate career'],
    },
    hero: {
      eyebrow: 'Placement assistance · Drug safety',
      lead: 'Many people searching for a pharmacovigilance course with placement want to know what help they will really get. This page is plain about it: placement assistance, yes; a promise of a job, no.',
    },
    sections: [
      {
        heading: 'What placement assistance means here',
        body: [NO_JOB, 'In practice that is help turning your training into a CV, practice for the interview questions drug-safety employers ask, and guidance on using job portals to find openings.'],
      },
      {
        heading: 'What the course prepares you for',
        body: ['The course prepares you for entry-level drug safety associate roles, where you collect, assess and report adverse events. You practise adverse event case processing and narrative writing on sample safety case forms.'],
      },
      {
        heading: 'Questions to ask any course that mentions placement',
        body: ['A fair course should answer these in writing.'],
        bullets: ['Is any placement figure backed by named, checkable evidence?', 'Does it promise a job? Treat that as a warning sign.', 'Is the support described step by step?', 'What do fees include?'],
      },
      {
        heading: 'Eligibility, mode and fees',
        body: [WHO, MODE, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Is a job promised after the pharmacovigilance course?', a: 'No. Placement assistance covers CV preparation, interview practice and job-portal guidance. No job or salary is promised.' },
      { q: 'What roles does the course prepare for?', a: 'Entry-level drug safety associate roles.' },
      { q: 'Do you publish placement percentages?', a: 'Not on this page. Only evidence that can be checked is published.' },
    ],
    related: ['/pharmacovigilance-courses', '/pharmacovigilance-training-online', '/placements'],
  }),

  page({
    path: '/pharmacovigilance-training-online',
    type: 'mode',
    intent: 'commercial',
    programmeSlugs: ['pharmacovigilance'],
    seo: {
      title: 'Pharmacovigilance Training Online: Live Sessions',
      description: 'Pharmacovigilance training online as live sessions with a trainer: adverse event reporting, case processing and narratives. Join from anywhere in India.',
      h1: 'Pharmacovigilance Training Online',
      primaryKeyword: 'pharmacovigilance training online',
      secondaryKeywords: ['pharmacovigilance course online', 'online drug safety training', 'live online pharmacovigilance'],
    },
    hero: {
      eyebrow: 'Live online · Join from anywhere',
      lead: 'You can learn pharmacovigilance online in live sessions led by a trainer, so you can ask questions as you go. The content matches the classroom programme in Pune.',
    },
    sections: [
      {
        heading: 'How online pharmacovigilance training works',
        body: ['Theory is delivered as live online sessions rather than recorded videos only. ' + MODE],
      },
      {
        heading: 'What you will cover',
        body: ['Pharmacovigilance basics, case processing, coding and narratives, and reporting and signals, using sample safety case forms.'],
      },
      {
        heading: 'What you need',
        body: ['A stable internet connection and a laptop or desktop. Eligibility is the same as the classroom programme. ' + WHO],
      },
      {
        heading: 'Certificate and fees',
        body: [CERT, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Is the online course live?', a: 'Yes. Theory is delivered as live sessions with a trainer.' },
      { q: 'Is the online certificate the same?', a: 'Yes. Completion is certified in the same way as the classroom programme.' },
      { q: 'Can I switch between online and classroom?', a: 'Ask the counsellor when you enquire; batch arrangements decide what is possible.' },
    ],
    related: ['/pharmacovigilance-courses', '/pharmacovigilance-courses-in-pune', '/online-training'],
  }),

  page({
    path: '/pharmacovigilance-courses-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['pharmacovigilance', 'pg-diploma-clinical-research'],
    seo: {
      title: 'Pharmacovigilance Courses in Pune: Baner Classroom',
      description: 'Pharmacovigilance courses in Pune: classroom batches in Baner with a trainer, or live online. Adverse event reporting, case processing and narratives.',
      h1: 'Pharmacovigilance Courses in Pune',
      primaryKeyword: 'pharmacovigilance courses in pune',
      secondaryKeywords: ['pharmacovigilance course in pune', 'pharmacovigilance training in pune', 'drug safety course pune'],
    },
    hero: {
      eyebrow: 'Baner, Pune',
      lead: 'Pharmacovigilance is taught in a classroom at the HR Remedy India training centre in Baner, Pune. Learners who cannot travel can join the same programme as live online sessions.',
    },
    sections: [
      {
        heading: 'Pharmacovigilance training in Pune',
        body: ['Pune has pharmaceutical and healthcare organisations that need drug-safety staff, and a large pool of pharmacy and life-science graduates. A classroom batch gives you a trainer, a peer group and a desk for practical work.'],
      },
      {
        heading: 'What you will learn',
        body: ['Pharmacovigilance basics, case processing, coding and narratives, and reporting and signals.'],
      },
      {
        heading: 'Classroom details',
        body: [MODE, 'The training desk confirms timings, so ask about weekday and weekend options when you enquire.'],
      },
      {
        heading: 'Eligibility, certificate and fees',
        body: [WHO, CERT, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Where is the pharmacovigilance classroom in Pune?', a: 'At the HR Remedy India training centre in Baner, Pune.' },
      { q: 'Is there an online option?', a: 'Yes. The same programme runs as live online sessions.' },
      { q: 'Is pharmacovigilance suitable for B Pharm graduates?', a: 'Pharmacy graduates are among the usual eligible groups. A counsellor confirms eligibility for your degree.' },
    ],
    related: ['/pharmacovigilance-courses', '/clinical-research-course-in-pune', '/medical-coding-course-in-pune'],
  }),

  // ───────────────────────── Medical coding ─────────────────────────
  page({
    path: '/medical-coding-course',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['medical-coding', 'pg-diploma-clinical-research'],
    seo: {
      title: 'Medical Coding Course: MedDRA, WHODD & Practice',
      description: 'Medical coding course covering anatomy, terminology, MedDRA and WHODD with mock tests. Classroom in Pune or live online.',
      h1: 'Medical Coding Course',
      primaryKeyword: 'medical coding course',
      secondaryKeywords: ['medical coding classes', 'medical coding training', 'medical coding course online', 'medical coding course for freshers'],
    },
    hero: {
      eyebrow: 'Medical coding · Pune and live online',
      lead: 'The medical coding course teaches you to turn clinical documentation into standard codes. Here the focus is clinical research coding with MedDRA and WHODD, the dictionaries used in trial and drug-safety data.',
    },
    sections: [
      {
        heading: 'Syllabus',
        body: ['The published modules are:'],
        bullets: [
          'Introduction to clinical trials',
          'Anatomy, terminology and pathophysiology',
          'MedDRA',
          'MedDRA hierarchy',
          'Examples, case studies and a demo on the MedDRA website',
          'WHODD',
          'Mock tests',
          'A week-wise session plan',
        ],
      },
      {
        heading: 'What you will be able to do',
        body: ['Read clinical documentation, use code sets, apply coding guidelines and check coding accuracy.'],
      },
      {
        heading: 'Who can join',
        body: [WHO],
      },
      {
        heading: 'Mode, certificate and fees',
        body: [MODE, CERT, COUNSEL],
      },
      {
        heading: 'Careers',
        body: ['The course prepares you for entry-level medical coder roles. ' + NO_JOB],
      },
    ],
    faqs: [
      { q: 'What is medical coding?', a: 'Converting diagnoses, procedures, drugs and events into standard codes used for records, research and safety reporting.' },
      { q: 'What do I learn in this course?', a: 'Anatomy and terminology, MedDRA and its hierarchy, WHODD and practice through case studies and mock tests.' },
      { q: 'Are "medical coding classes" and "medical coding course" different?', a: 'No. This page covers both searches.' },
      { q: 'Is there an online version?', a: 'Yes. Theory runs as live online sessions.' },
    ],
    related: ['/medical-coding-course-in-pune', '/medical-coding-classes-online', '/medical-coding-institute-in-pune', '/pharmacovigilance-courses'],
  }),

  page({
    path: '/medical-coding-course-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['medical-coding'],
    seo: {
      title: 'Medical Coding Course in Pune: Classes in Baner',
      description: 'Medical coding course in Pune: MedDRA and WHODD with mock tests, taught in the Baner classroom or live online. Batches confirmed by a counsellor.',
      h1: 'Medical Coding Course in Pune',
      primaryKeyword: 'medical coding course in pune',
      secondaryKeywords: ['medical coding classes in pune', 'medical coding training in pune', 'medical coding course for freshers in pune'],
    },
    hero: {
      eyebrow: 'Baner, Pune',
      lead: 'If you want to learn medical coding in Pune, you can attend classroom sessions at the HR Remedy India training centre in Baner, or join the same course as live online sessions.',
    },
    sections: [
      {
        heading: 'Medical coding in Pune',
        body: ['Pune has a strong pharma, clinical research and healthcare services base, so clinical coding skills are a practical way in for life-science and pharmacy graduates.'],
      },
      {
        heading: 'Classroom batch details',
        body: [MODE, 'Ask about weekday and weekend timings when you enquire. Classes (the sessions) and course (the programme) are the same thing here.'],
      },
      {
        heading: 'What you learn',
        body: ['Anatomy, terminology and pathophysiology, MedDRA and its hierarchy, WHODD, case studies on the MedDRA website and mock tests.'],
      },
      {
        heading: 'Eligibility, certificate and fees',
        body: [WHO, CERT, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Where are medical coding classes in Pune held?', a: 'At the HR Remedy India training centre in Baner, Pune.' },
      { q: 'Is the Pune course different from the online course?', a: 'The content is the same; the delivery differs.' },
      { q: 'Can freshers join?', a: 'Eligible graduates, including freshers, can join. A counsellor confirms eligibility for your degree.' },
    ],
    related: ['/medical-coding-course', '/medical-coding-institute-in-pune', '/clinical-research-course-in-pune'],
  }),

  page({
    path: '/medical-coding-classes-online',
    type: 'mode',
    intent: 'commercial',
    programmeSlugs: ['medical-coding'],
    seo: {
      title: 'Medical Coding Classes Online: Live Trainer Sessions',
      description: 'Medical coding classes online in live sessions: MedDRA, WHODD, anatomy and terminology with mock tests. Join from anywhere in India.',
      h1: 'Medical Coding Classes Online',
      primaryKeyword: 'medical coding classes online',
      secondaryKeywords: ['medical coding course online', 'online medical coding training', 'live online medical coding'],
    },
    hero: {
      eyebrow: 'Live online · Join from anywhere',
      lead: 'Medical coding classes online run as live sessions with a trainer, so you can ask questions as you work through MedDRA and WHODD. The syllabus matches the classroom course.',
    },
    sections: [
      {
        heading: 'How the online classes work',
        body: ['Sessions are live, and the week-wise plan keeps you on track. ' + MODE],
      },
      {
        heading: 'What is covered',
        body: ['Introduction to clinical trials, anatomy and terminology, MedDRA and its hierarchy, a demo on the MedDRA website, WHODD and mock tests.'],
      },
      {
        heading: 'What you need',
        body: ['A laptop or desktop, a stable internet connection and a quiet place to practise. Eligibility is the same as the classroom course. ' + WHO],
      },
      {
        heading: 'Certificate and fees',
        body: [CERT, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Are the online classes live?', a: 'Yes, live with a trainer.' },
      { q: 'Do online learners get the same certificate?', a: 'Yes, the programme completion certificate.' },
      { q: 'How do I practise online?', a: 'Through case studies, a demo on the MedDRA website and mock tests.' },
    ],
    related: ['/medical-coding-course', '/medical-coding-course-in-pune', '/online-training'],
  }),

  page({
    path: '/medical-coding-institute-in-pune',
    type: 'guide',
    intent: 'commercial',
    location: 'pune',
    programmeSlugs: ['medical-coding'],
    seo: {
      title: 'Medical Coding Institute in Pune: What to Look For',
      description: 'How to choose a medical coding institute in Pune: syllabus, practice, trainers and certificate, and what a Baner classroom course covers.',
      h1: 'Medical Coding Institute in Pune',
      primaryKeyword: 'medical coding institute in pune',
      secondaryKeywords: ['medical coding training institute pune', 'best medical coding institute in pune', 'medical coding institute'],
    },
    hero: {
      eyebrow: 'Choosing an institute · Pune',
      lead: 'A medical coding institute should give you a written syllabus, real practice and an honest description of what happens after the course. This page lists what to check and shows what HR Remedy India offers in Baner, Pune.',
    },
    sections: [
      {
        heading: 'What to check',
        body: ['Compare institutes on the same points.'],
        bullets: ['Which code sets are taught (here: MedDRA and WHODD)', 'How much time goes on practice and mock tests', 'Who the trainers are', 'What certificate you receive', 'Whether fees and eligibility are explained clearly', 'Whether placement help is described honestly'],
      },
      {
        heading: 'What HR Remedy India offers',
        body: ['A medical coding course with a published module list, case studies, a demo on the MedDRA website and mock tests, taught in Baner or live online by a Pune training organisation founded in 2007. ' + CERT],
      },
      {
        heading: 'Placement help',
        body: [NO_JOB],
      },
      {
        heading: 'Eligibility and fees',
        body: [WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Is there a medical coding institute in Pune?', a: 'Yes. HR Remedy India teaches medical coding in Baner, Pune, and online.' },
      { q: 'How do I pick a medical coding institute?', a: 'Compare syllabus, practice time, trainers, certificate and honesty about placement and fees.' },
      { q: 'Do you claim to be the best institute?', a: 'No. The programme is published openly so you can judge it yourself.' },
    ],
    related: ['/medical-coding-course-in-pune', '/medical-coding-course', '/clinical-research-institute'],
  }),
];

/** Synonym and singular/plural variants that 301 to one stronger page, with the reason (see docs/seo/KEYWORD-MAP.md). */
export const KEYWORD_REDIRECTS: { source: string; destination: string; keyword: string; reason: string }[] = [
  { source: '/post-graduate-diploma-in-clinical-research', destination: '/pg-diploma-in-clinical-research', keyword: 'post graduate diploma in clinical research', reason: 'Same programme and intent as "pg diploma in clinical research"' },
  { source: '/clinical-research-courses-pune', destination: '/clinical-research-course-in-pune', keyword: 'clinical research courses pune', reason: 'Same local intent as "clinical research course in pune"' },
  { source: '/courses-in-clinical-data-management', destination: '/clinical-data-management-courses', keyword: 'courses in clinical data management', reason: 'Word-order variant of "clinical data management courses"' },
  { source: '/medical-coding-classes-in-pune', destination: '/medical-coding-course-in-pune', keyword: 'medical coding classes in pune', reason: 'Same local intent as "medical coding course in pune"' },
  { source: '/medical-coding-classes', destination: '/medical-coding-course', keyword: 'medical coding classes', reason: 'Same intent as "medical coding course"' },
  { source: '/clinical-research-practical-training', destination: '/clinical-research-course', keyword: '(previous pillar URL)', reason: 'The clinical research pillar now lives at the keyword URL' },
];

// The HR clusters live in their own file; every consumer (route, sitemap, category links, tests) reads these two lists.
KEYWORD_PAGES.push(...HR_KEYWORD_PAGES);
KEYWORD_REDIRECTS.push(...HR_KEYWORD_REDIRECTS);
