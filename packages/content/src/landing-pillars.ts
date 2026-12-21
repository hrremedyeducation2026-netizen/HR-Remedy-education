import type { LandingPage } from '@hrri/shared';

const UPDATED = '2026-12-21';
const VENUE = 'Classroom batches run from the HR Remedy India training centre in Baner, Pune. Learners who cannot travel can join the same programmes as live online sessions.';
const NO_PROMISE = 'HR Remedy India gives placement assistance (CV preparation, interview practice and job-portal guidance). It does not promise a job, and fees and batch dates are confirmed by a counsellor, not published here.';

/**
 * Keyword pillar pages for the two priority clusters (HR and clinical research), written for the way people search
 * ("hr practical training", "clinical research course"). Close variants (practical hr training, hr training,
 * clinical research training) are 301 redirects to the same page so Google sees ONE strong URL per intent, not
 * competing near-duplicates. Facts come from the official programme pages and brochures; no fees, no placement
 * statistics, no job guarantees.
 */
export const PILLAR_PAGES: LandingPage[] = [
  {
    path: '/hr-practical-training',
    type: 'hub',
    intent: 'commercial',
    categorySlug: 'hr',
    programmeSlugs: ['generalist', 'pg-diploma-hrm', 'payroll', 'analytics', 'hr-business-partner', 'advanced-hr-practices'],
    status: 'published',
    seo: {
      title: 'HR Practical Training in Pune & Online | HR Remedy India',
      description: 'HR practical training at HR Remedy India: practical HR training in recruitment, payroll, compliance and analytics since 2007. Classroom in Pune or live online.',
      h1: 'HR Practical Training: Practical HR Training Course by HR Remedy India',
      primaryKeyword: 'hr practical training',
      secondaryKeywords: ['practical hr training', 'hr training', 'hr training course', 'hr training institute in pune', 'hr course with practical training'],
    },
    hero: {
      eyebrow: 'HR practical training · HR Remedy India',
      lead: 'HR practical training means you learn HR by doing the work: shortlisting on job portals, running a mock payroll, handling statutory compliance and writing HR documents. HR Remedy India has taught practical HR training in Pune since 2007, in the classroom and live online.',
    },
    sections: [
      {
        heading: 'What is HR practical training?',
        body: [
          'HR practical training is an HR course built around tasks, not slides. Instead of only reading about recruitment or payroll, you do the job on the same formats, portals and spreadsheets that HR teams use every day, and a trainer who has done that work reviews it.',
          'That is the difference between a practical HR training course and a theory-only HR course. Employers hiring HR executives, recruiters and payroll executives look for people who can start contributing in the first weeks, which is what practical HR training is designed to prepare you for.',
        ],
      },
      {
        heading: 'What you learn in practical HR training at HR Remedy India',
        body: ['The HR Generalist practical training covers the core of a working HR role. The PG Diploma in HRM adds the advanced and strategic modules on top.'],
        bullets: [
          'Recruitment and selection: sourcing, screening, interviewing and offers, with job-portal and applicant-tracking practice',
          'HR operations, HR administration and core HR: joining, records, policies and employee lifecycle',
          'Payroll and statutory compliance: salary structures, deductions and returns, practised in Excel',
          'Labour laws and Prevention of Sexual Harassment (POSH) compliance',
          'In the PG Diploma in HRM: strategic HRM, HR business partnering, HR analytics, performance management systems and AI in HR',
        ],
      },
      {
        heading: 'Choose your HR practical training programme',
        body: [
          'Fresher or career switcher: start with HR Generalist Practical Training, which covers recruitment, core HR, payroll, statutory compliance and labour-law basics.',
          'Graduate who wants a complete HR qualification: the PG Diploma in Human Resource Management (9 months, as published on the official programme page) adds strategic HRM, HRBP, HR analytics, performance management and AI in HR.',
          'Working HR professional: add a focused master certification in HR Analytics, HR Audit, Advanced Payroll Management, Compensation and Benefits, Performance Management System, HR Business Partner, Digital HR, AI in HR or Global Payroll.',
          'Experienced HR leader: the Executive Master Certification in Advanced HR Practices runs over 8 to 10 months of practical learning.',
        ],
      },
      {
        heading: 'How practical HR training works here',
        body: [
          'HR Remedy India has worked with employers on recruitment, payroll and HR services since 2007, and that work feeds the classroom: trainers use real formats, and learners practise on software and portals such as Naukri, Foundit, Keka, Darwinbox and Excel where the programme includes them.',
          VENUE,
          NO_PROMISE,
        ],
      },
      {
        heading: 'Who can join HR practical training',
        body: ['The official programme pages state that graduates with or without an MBA can join, as can working professionals moving into or up within HR. You do not need prior HR experience for the HR Generalist programme.'],
      },
      {
        heading: 'HR careers after practical HR training',
        body: ['Practical HR training prepares you for entry and mid-level roles such as HR executive, recruiter or talent acquisition executive, payroll executive, HR operations executive, compliance executive and HR analyst. With experience and the advanced certifications, learners move towards HR business partner and HR manager roles. Outcomes depend on the individual, the market and the interview.'],
      },
    ],
    faqs: [
      { q: 'What is HR practical training?', a: 'HR practical training is an HR course where you learn by doing real HR tasks (recruitment, payroll, statutory compliance, HR documentation) with trainers from industry, instead of only studying theory.' },
      { q: 'What is the difference between practical HR training and an HR course?', a: 'A practical HR training course spends most of its time on hands-on work such as mock payroll, job-portal sourcing and interview practice. A theory-based HR course focuses on concepts. HR Remedy India teaches the concepts, then makes you apply them.' },
      { q: 'Is HR practical training good for freshers?', a: 'Yes. HR Generalist Practical Training is designed for freshers and career switchers and starts from the basics of recruitment, core HR, payroll and compliance.' },
      { q: 'How long is HR practical training?', a: 'It depends on the programme. HR Generalist Practical Training is published as 100+ hours of learning, the PG Diploma in HRM as 9 months, and the Executive Master Certification in Advanced HR Practices as 8 to 10 months. A counsellor confirms the current schedule.' },
      { q: 'Can I do practical HR training online?', a: 'Yes. The same HR programmes run as live online sessions as well as classroom batches in Baner, Pune.' },
      { q: 'Do I need an MBA to join?', a: 'No. Graduates with or without an MBA in HR can join, as can working professionals.' },
      { q: 'Does HR Remedy India guarantee a job?', a: 'No. It provides placement assistance (CV, interview preparation and job-portal guidance) but does not guarantee a job.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/clinical-research-practical-training',
    type: 'hub',
    intent: 'commercial',
    categorySlug: 'clinical-research',
    programmeSlugs: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance', 'regulatory-affairs', 'medical-writing', 'medical-coding'],
    status: 'published',
    seo: {
      title: 'Clinical Research Course & Practical Training | HR Remedy India',
      description: 'Clinical research course at HR Remedy India: practical training in trials, data management, pharmacovigilance and medical coding. Pune classroom or online.',
      h1: 'Clinical Research Course: Practical Clinical Research Training at HR Remedy India',
      primaryKeyword: 'clinical research course',
      secondaryKeywords: ['clinical research training', 'clinical research practical training', 'pg diploma in clinical research', 'clinical research course after b pharm'],
    },
    hero: {
      eyebrow: 'Clinical research course · HR Remedy India',
      lead: 'A clinical research course should show you how a medicine is tested on people, safely and ethically, and let you practise the jobs behind it. HR Remedy India teaches clinical research practical training in Pune and online, from trial monitoring to pharmacovigilance and medical coding.',
    },
    sections: [
      {
        heading: 'What is clinical research practical training?',
        body: [
          'Clinical research is the work of testing whether new medicines, devices and treatments are safe and effective in people. Clinical research practical training teaches the roles that make a trial run: the people who monitor sites, manage the data, track drug safety, prepare regulatory submissions and write the documents.',
          'In a practical clinical research course you work on the documents, case forms and coding systems those teams use, rather than only learning the definitions.',
        ],
      },
      {
        heading: 'What the clinical research course covers',
        body: ['The PG Diploma in Clinical Research covers seven areas, in the order a medicine reaches patients:'],
        bullets: [
          'Introduction to clinical research',
          'Clinical trials: how they are designed, run and monitored',
          'Clinical data management (CDM)',
          'Pharmacovigilance and drug safety reporting',
          'Regulatory affairs',
          'Medical writing',
          'Medical coding',
        ],
      },
      {
        heading: 'Theory first, then a practical phase',
        body: [
          'The official programme page describes about 2 months of theory followed by about 4 months of practical training. The training desk confirms in writing how the practical phase is arranged for your batch before you enrol.',
          VENUE,
        ],
      },
      {
        heading: 'Choose the full diploma or one specialisation',
        body: [
          'If you want the whole picture and the widest choice of roles, choose the PG Diploma in Clinical Research. If you already know your direction, each area also runs as a focused programme: Clinical Trials, Clinical Data Management, Pharmacovigilance, Medical Coding, Regulatory Affairs and Medical Writing.',
        ],
      },
      {
        heading: 'Who can join a clinical research course',
        body: ['Pharmacy, life-science, nursing, medical and allied-health graduates are the main groups. Some roles, such as medical coding, also accept other science graduates, and employers set their own criteria. If you are not sure whether your degree qualifies, ask a counsellor before you decide.'],
      },
      {
        heading: 'Clinical research careers',
        body: ['Entry roles include clinical research coordinator, clinical research associate, clinical data coordinator, drug safety associate, regulatory affairs executive, medical writer and medical coder. They sit in contract research organisations, pharmaceutical companies, hospitals running trials and data management centres. ' + NO_PROMISE],
      },
    ],
    faqs: [
      { q: 'What is a clinical research course?', a: 'It is training in how clinical trials are planned, run and reported, and in the specialist jobs around them: monitoring, data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.' },
      { q: 'Can a B.Pharm graduate join a clinical research course?', a: 'Yes. Pharmacy graduates are one of the main groups who join, along with life-science, nursing, medical and allied-health graduates.' },
      { q: 'How long is the clinical research course?', a: 'The official page for the PG Diploma in Clinical Research describes about 2 months of theory followed by about 4 months of practical training. A counsellor confirms the current schedule for each batch.' },
      { q: 'Is there practical training in the clinical research course?', a: 'Yes. The course has a practical phase after the theory phase. The training desk confirms how it is arranged for your batch before enrolment.' },
      { q: 'Can I learn clinical research online?', a: 'Yes. Clinical research programmes run as live online sessions as well as classroom batches in Baner, Pune.' },
      { q: 'Does HR Remedy India guarantee a clinical research job?', a: 'No. It provides placement assistance (CV, interview preparation and job guidance) but does not guarantee a job.' },
    ],
    updatedAt: UPDATED,
  },
];

/** Close keyword variants that 301 to the pillar so one URL carries the ranking signals for each intent. */
export const PILLAR_VARIANT_REDIRECTS: { source: string; destination: string }[] = [
  { source: '/practical-hr-training', destination: '/hr-practical-training' },
  { source: '/hr-training', destination: '/hr-practical-training' },
  { source: '/hr-training-course', destination: '/hr-practical-training' },
  { source: '/hr-course', destination: '/hr-practical-training' },
  { source: '/clinical-research-training', destination: '/clinical-research-practical-training' },
  { source: '/clinical-research-course', destination: '/clinical-research-practical-training' },
  { source: '/practical-clinical-research-training', destination: '/clinical-research-practical-training' },
];
