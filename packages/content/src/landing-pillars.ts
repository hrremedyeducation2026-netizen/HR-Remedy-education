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
          'HR Remedy India has taught practical HR training in Pune since 2007. The programmes below are the ones published on the official programme pages; a counsellor confirms current batches, timings and fees.',
        ],
      },
      {
        heading: 'Practical HR training vs a theory-based HR course',
        body: ['Both have a place. The difference is what you can show an interviewer at the end.'],
        bullets: [
          'Practical HR training: you shortlist resumes, build a salary sheet, draft HR letters and prepare compliance records yourself, then get feedback.',
          'Theory-based HR course: you learn the concepts and definitions, usually with little hands-on work.',
          'Practical HR training answers interview questions such as "How would you process this payroll?" with something you have actually done.',
          'The best results come from learning the concept first and applying it straight away, which is how the HR Remedy India classes are structured.',
        ],
      },
      {
        heading: 'What you learn in HR practical training: the HR Generalist modules',
        body: ['HR Generalist Practical Training covers five working areas of a core HR role. The topics below are from the official programme brochure.'],
        bullets: [
          'Recruitment and selection (20 hours): recruitment lifecycle, manpower planning and requisitions, job descriptions and competencies, candidate sourcing and Boolean search, resume screening and shortlisting, interview coordination, campus and bulk recruitment, offers and reference checks, applicant tracking system (ATS) and recruitment reporting.',
          'HR operations, HR administration and core HR (22 hours): joining, onboarding and induction, employee master data and files, HR letters and documentation, attendance, leave and shift administration, grievance recording, probation and confirmation, training needs analysis, HR policies and SOPs, resignation and exit management.',
          'Payroll and statutory compliance (24 hours): payroll cycle, CTC and salary structure, gross-to-net calculation, payroll inputs and reconciliation, payslips and registers, EPF and ESI fundamentals, professional tax and TDS on salary, bonus, gratuity, leave encashment, full and final settlement, payroll audit and MIS.',
          'Labour laws (2 hours): employment conditions, wages and working hours, social security, statutory registers and notices, contract labour fundamentals and compliance calendars.',
          'Prevention of Sexual Harassment, POSH (2 hours): the POSH Act, employer and employee responsibilities, the Internal Committee, and complaint handling with confidentiality.',
        ],
      },
      {
        heading: 'Advanced HR practical training: what the PG Diploma in HRM adds',
        body: ['The PG Diploma in Human Resource Management (9 months, as published on the official programme page) includes the HR Generalist modules and adds five advanced modules.'],
        bullets: [
          'Strategic Human Resource Management (8 hours): how HR supports business goals, workforce planning and HR metrics.',
          'HR Business Partner, advanced (16 hours): the HRBP operating model, workforce and manpower budgeting, talent management, succession planning, organisational development, retention and HRBP scorecards.',
          'HR Analytics (18 hours): cleaning and validating HR data, Excel formulas, PivotTables, recruitment, headcount, attrition and absenteeism analytics, KPI reports and an introduction to Power BI dashboards.',
          'Performance Management System, advanced (12 hours): KRAs, KPIs and SMART goals, rating scales, 180 and 360-degree feedback, calibration, performance improvement plans and linking performance with rewards.',
          'Artificial Intelligence in HR (6 hours): using AI tools such as ChatGPT for job descriptions, resume screening, HR documents, onboarding, engagement and analytics.',
        ],
      },
      {
        heading: 'Choose your HR practical training programme',
        body: [
          'Fresher or career switcher: start with HR Generalist Practical Training (published as 100+ hours of learning). It covers recruitment, core HR, payroll, statutory compliance and labour-law basics.',
          'Graduate who wants a complete HR qualification: the PG Diploma in Human Resource Management adds strategy, HRBP, analytics, performance management and AI in HR.',
          'Working HR professional: add a focused master certification in HR Analytics, HR Audit, Advanced Payroll Management, Compensation and Benefits, Performance Management System, HR Business Partner, Digital HR, AI in HR or Global Payroll.',
          'Experienced HR leader: the Executive Master Certification in Advanced HR Practices runs over 8 to 10 months of practical learning, covering HR analytics and AI, strategic HRBP, total rewards, HR audit, digital performance management and salary benchmarking.',
        ],
      },
      {
        heading: 'How practical HR training works at HR Remedy India',
        body: [
          'HR Remedy India has worked with employers on recruitment, payroll and HR services since 2007, and that work feeds the classroom: trainers use real formats, and learners practise on tools such as Naukri, Foundit, Keka, Darwinbox and Excel where the programme includes them.',
          VENUE,
          'Training is led by working practitioners. See the industry expert trainers page for the trainers who teach each programme.',
          NO_PROMISE,
        ],
      },
      {
        heading: 'Who can join HR practical training',
        body: [
          'The official programme pages state that graduates with or without an MBA can join, as can working professionals moving into or up within HR. You do not need prior HR experience for HR Generalist Practical Training.',
          'Typical learners are final-year students and fresh graduates, career switchers from sales, operations or IT, and HR executives who want to add payroll, analytics or HRBP skills.',
        ],
      },
      {
        heading: 'HR careers after practical HR training',
        body: [
          'Practical HR training prepares you for entry and mid-level roles such as HR executive, recruiter or talent acquisition executive, payroll executive, HR operations executive, compliance executive and HR analyst. With experience and the advanced certifications, learners move towards HR business partner and HR manager roles.',
          'The PG Diploma in HRM outlines the HR career ladder as HR Executive, HR Officer, HR Manager, HR Business Partner and CHRO. Outcomes depend on the individual, the market and the interview.',
        ],
      },
    ],
    faqs: [
      { q: 'What is HR practical training?', a: 'HR practical training is an HR course where you learn by doing real HR tasks (recruitment, payroll, statutory compliance, HR documentation) with trainers from industry, instead of only studying theory.' },
      { q: 'What is the difference between practical HR training and an HR course?', a: 'A practical HR training course spends most of its time on hands-on work such as mock payroll, job-portal sourcing and interview practice. A theory-based HR course focuses on concepts. HR Remedy India teaches the concepts, then makes you apply them.' },
      { q: 'Is HR practical training good for freshers?', a: 'Yes. HR Generalist Practical Training is designed for freshers and career switchers and starts from the basics of recruitment, core HR, payroll and compliance.' },
      { q: 'What will I learn in HR practical training?', a: 'Recruitment and selection, HR operations and documentation, payroll and statutory compliance (EPF, ESI, professional tax, TDS), labour laws and POSH. The PG Diploma in HRM adds strategic HRM, HRBP, HR analytics, performance management and AI in HR.' },
      { q: 'How long is HR practical training?', a: 'It depends on the programme. HR Generalist Practical Training is published as 100+ hours of learning, the PG Diploma in HRM as 9 months, and the Executive Master Certification in Advanced HR Practices as 8 to 10 months. A counsellor confirms the current schedule.' },
      { q: 'Can I do practical HR training online?', a: 'Yes. The same HR programmes run as live online sessions as well as classroom batches in Baner, Pune.' },
      { q: 'Do I need an MBA to join?', a: 'No. Graduates with or without an MBA in HR can join, as can working professionals.' },
      { q: 'Do I learn payroll in HR practical training?', a: 'Yes. The HR Generalist programme has a 24-hour payroll and statutory compliance module covering salary structure, gross-to-net, EPF, ESI, professional tax, TDS on salary, full and final settlement and payroll audit.' },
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
          'HR Remedy India teaches clinical research in Pune and online. The programme below is the one published on the official programme page; a counsellor confirms current batches, timings and fees.',
        ],
      },
      {
        heading: 'What the clinical research course covers',
        body: ['The PG Diploma in Clinical Research covers seven areas, in the order a medicine reaches patients.'],
        bullets: [
          'Module 1, introduction to clinical research: what clinical research is, how new medicines are developed and where each job fits.',
          'Module 2, clinical trials: how trials are designed, run and monitored.',
          'Module 3, clinical data management (CDM): collecting, cleaning and validating trial data so results can be trusted.',
          'Module 4, pharmacovigilance: recording, assessing and reporting the safety of medicines, including adverse events.',
          'Module 5, regulatory affairs: preparing and maintaining the documents regulators need to approve and monitor a medicine.',
          'Module 6, medical writing: clear, accurate scientific and regulatory documents.',
          'Module 7, medical coding: converting diagnoses, procedures and adverse events into standard medical codes.',
        ],
      },
      {
        heading: 'How a clinical trial works: the background every learner needs',
        body: [
          'Before a medicine reaches patients it goes through trial phases. Phase I checks safety in a small group, Phase II looks at whether it works and at the right dose, Phase III compares it with existing treatment in a large group, and Phase IV continues to watch safety after approval.',
          'Every trial follows a written protocol, needs approval from an ethics committee and regulators, and starts only after each participant gives informed consent. Good Clinical Practice (GCP) is the international quality standard that governs how trials are run and recorded.',
          'Each role in clinical research exists to make one part of this process accurate, safe and traceable, which is why the course teaches the roles together before you specialise.',
        ],
      },
      {
        heading: 'Which clinical research path suits you?',
        body: ['If you enjoy one kind of work more than the others, this is a simple way to choose. A counsellor can help you decide with your degree and goals in mind.'],
        bullets: [
          'You like working with people and sites: clinical trials and clinical research coordination.',
          'You like detail and numbers: clinical data management.',
          'You like safety science and case assessment: pharmacovigilance.',
          'You like documents and rules: regulatory affairs.',
          'You like writing clearly about science: medical writing.',
          'You like precision with terminology and want the quickest entry route: medical coding.',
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
        heading: 'The clinical research jobs this training points to',
        body: ['Each module lines up with a type of role. This is general industry information about the roles, not a job promise.'],
        bullets: [
          'Clinical research coordinator or associate: runs and monitors trial activity at sites.',
          'Clinical data coordinator or data manager: handles trial data and queries.',
          'Drug safety associate: processes and reports adverse events (pharmacovigilance).',
          'Regulatory affairs executive: prepares and tracks regulatory documents.',
          'Medical writer: drafts protocols, reports and patient documents.',
          'Medical coder: assigns standard codes to medical terms and events.',
        ],
      },
      {
        heading: 'Choose the full diploma or one specialisation',
        body: [
          'If you want the whole picture and the widest choice of roles, choose the PG Diploma in Clinical Research.',
          'If you already know your direction, each area also runs as a focused programme: Clinical Trials, Clinical Data Management, Pharmacovigilance, Medical Coding, Regulatory Affairs and Medical Writing. Medical coding is the one most open to graduates outside pharmacy and life sciences.',
        ],
      },
      {
        heading: 'Who can join a clinical research course',
        body: [
          'Pharmacy, life-science, nursing, medical and allied-health graduates are the main groups. Some roles, such as medical coding, also accept other science graduates, and employers set their own criteria.',
          'A B.Pharm, M.Pharm, B.Sc or M.Sc in a life-science subject, BDS, BAMS, BHMS, nursing or allied-health degree is a typical starting point. If you are not sure whether your degree qualifies, ask a counsellor before you decide.',
        ],
      },
      {
        heading: 'Where clinical research professionals work',
        body: ['Clinical research jobs sit in contract research organisations (CROs), pharmaceutical and biotechnology companies, hospitals running trials, and data management and pharmacovigilance centres. Pune and the wider Maharashtra region host many of these. ' + NO_PROMISE],
      },
    ],
    faqs: [
      { q: 'What is a clinical research course?', a: 'It is training in how clinical trials are planned, run and reported, and in the specialist jobs around them: monitoring, data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.' },
      { q: 'Can a B.Pharm graduate join a clinical research course?', a: 'Yes. Pharmacy graduates are one of the main groups who join, along with life-science, nursing, medical and allied-health graduates.' },
      { q: 'What does the clinical research course cover?', a: 'Seven areas: introduction to clinical research, clinical trials, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.' },
      { q: 'How long is the clinical research course?', a: 'The official page for the PG Diploma in Clinical Research describes about 2 months of theory followed by about 4 months of practical training. A counsellor confirms the current schedule for each batch.' },
      { q: 'Is there practical training in the clinical research course?', a: 'Yes. The course has a practical phase after the theory phase. The training desk confirms how it is arranged for your batch before enrolment.' },
      { q: 'Can I learn clinical research online?', a: 'Yes. Clinical research programmes run as live online sessions as well as classroom batches in Baner, Pune.' },
      { q: 'Which clinical research specialisation should I choose?', a: 'Choose the full PG Diploma if you want the widest choice of roles. Choose a single specialisation, for example pharmacovigilance or medical coding, if you already know the role you want.' },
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
