import type { LandingPage } from '@hrri/shared';

const UPDATED = '2026-12-22';

/**
 * Keyword landing pages for the HR clusters (33 target keywords: general HR courses, PG diploma in HR, HR analytics
 * and HR audit; see docs/seo/HR-KEYWORD-MASTER-MAP.md). One URL per distinct search intent: synonym, plural and
 * word-order variants are 301 redirects to the page that owns the intent (HR_KEYWORD_REDIRECTS), never thin copies.
 * Facts come only from the published programme records and the contact settings: no fees, no durations that are
 * not published, no placement numbers, no accreditation. Brand rule: slugs, titles, descriptions and H1s carry no
 * company name; the H1 is the keyword.
 */

const WHO = 'Graduates and postgraduates (BBA, MBA HR, B.Com and others), with or without an MBA, and working professionals moving into HR. A counsellor confirms eligibility for each programme.';
const VENUE = 'Classroom batches run from the training centre at 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.';
const ONLINE = 'Every HR programme is also offered as live online sessions, with recorded session support and doubt-resolution sessions.';
const CERT = 'On completing the training and assessments you receive a programme completion certificate from HR Remedy India. It is a training certificate, not a university degree or a licence from an external body.';
const COUNSEL = 'Fees and upcoming batch dates are not published on this page. A counsellor confirms them when you enquire.';
const NO_JOB = 'Placement assistance covers CV preparation, interview practice and job-portal guidance. It does not promise a job or a salary.';
const ROLES = [
  'HR Executive / HR Generalist: hiring support, onboarding, employee records and day-to-day HR operations',
  'Recruiter / Talent Acquisition Associate: sourcing on job portals, screening, scheduling interviews and offers',
  'Payroll Executive: attendance inputs, salary structures, payroll processing and statutory deductions',
  'HR Analyst: HR dashboards, attrition and hiring metrics, and reports for managers',
];

type Draft = Omit<LandingPage, 'status' | 'updatedAt' | 'categorySlug'>;
const page = (d: Draft): LandingPage => ({ ...d, categorySlug: 'hr', status: 'published', updatedAt: UPDATED });

export const HR_KEYWORD_PAGES: LandingPage[] = [
  // ───────────────────────── General HR courses ─────────────────────────
  page({
    path: '/hr-courses',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['generalist', 'pg-diploma-hrm', 'payroll', 'analytics', 'audit', 'hr-business-partner', 'advanced-hr-practices'],
    seo: {
      title: 'HR Courses: Foundation, Diploma & Specialist Options',
      description: 'HR courses from foundation to specialist level: HR generalist, PG diploma, payroll, HR analytics, HR audit and HRBP. Compare them and choose the right one.',
      h1: 'HR Courses',
      primaryKeyword: 'hr courses',
      secondaryKeywords: ['human resource courses', 'hr classes', 'human resource classes', 'list of hr courses', 'which hr course is best'],
    },
    hero: {
      eyebrow: 'Twelve HR programmes · Classroom in Pune or live online',
      lead: 'HR courses range from a first practical course for freshers to a nine-month diploma and short specialist certifications for working HR professionals. This page lays out all twelve published HR programmes by level, so you can pick the one that fits where you are now.',
    },
    sections: [
      {
        heading: 'HR courses by level',
        body: ['The published HR programmes fall into four groups.'],
        bullets: [
          'Foundation: HR Generalist Practical Training (recruitment, core HR, payroll, statutory compliance and labour laws; published as 100+ hours of learning)',
          'Diploma: PG Diploma in Human Resource Management (ten modules; published as nine months)',
          'Specialist master certifications: Advanced Payroll Management, HR Analytics, HR Audit, Compensation and Benefits, Performance Management System and HR Business Partner',
          'Combined and new-skill programmes: Executive Master Certification in Advanced HR Practices (published as 8 to 10 months), Digital HR, AI in HR and Global Payroll',
        ],
      },
      {
        heading: 'Which HR course suits you',
        body: [
          'If you are a fresher or switching into HR, start with HR generalist training: it covers the work an entry-level HR executive does every day.',
          'If you want one complete qualification after graduation, the PG diploma moves from HR basics through operations to analytics, audit and business partnering.',
          'If you already work in HR, a master certification adds one specialist skill, such as payroll, analytics or audit, without repeating the basics.',
        ],
      },
      {
        heading: 'What every HR course here has in common',
        body: ['The courses are built around practice on real formats rather than theory alone.'],
        bullets: [
          'Assignments in Microsoft Excel, from a mock payroll to HR dashboards',
          'Sourcing practice on job portals and HR letter and policy templates',
          'Classroom training in Pune or live online sessions, with recorded session support',
          'A programme completion certificate after the training and assessments',
          'Placement assistance: CV preparation, interview practice and job-portal guidance',
        ],
      },
      {
        heading: 'HR courses and HR classes: is there a difference?',
        body: [
          'People search for "HR courses", "HR classes", "human resource courses" and "human resource classes" when they mean the same thing: a structured programme that teaches HR work. On this site they all lead to this page, and each programme page shows its own modules, mode and certificate.',
        ],
      },
      {
        heading: 'Who can join',
        body: [WHO, COUNSEL],
      },
      {
        heading: 'Careers after an HR course',
        body: ['Entry-level and early-career HR roles include:'],
        bullets: [...ROLES],
      },
    ],
    faqs: [
      { q: 'Which HR course is best for freshers?', a: 'HR Generalist Practical Training. It covers recruitment, core HR, payroll, statutory compliance and labour laws, which is the everyday work of an entry-level HR executive.' },
      { q: 'Do I need an MBA to join an HR course?', a: 'No. Graduates with or without an MBA can join. A counsellor confirms eligibility for the programme you choose.' },
      { q: 'Are the HR courses available online?', a: 'Yes. Each HR programme is offered in the classroom in Pune and as live online sessions.' },
      { q: 'What certificate do I get?', a: 'A programme completion certificate from HR Remedy India after the training and assessments. It is not a university degree.' },
      { q: 'What do HR courses cost?', a: 'Fees are not published online. A counsellor confirms the fee and the next batch when you enquire.' },
    ],
    related: ['/hr-courses-in-pune', '/hr-certification-courses', '/hr-training-online-classes', '/pg-diploma-in-hr', '/hr-practical-training'],
  }),

  page({
    path: '/hr-courses-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['generalist', 'pg-diploma-hrm', 'payroll', 'analytics', 'audit', 'hr-business-partner'],
    seo: {
      title: 'HR Courses in Pune: Classroom Batches in Baner',
      description: 'HR courses in Pune at a Baner classroom: HR generalist, PG diploma in HRM, payroll, HR analytics and HR audit, with weekday and weekend batches.',
      h1: 'HR Courses in Pune',
      primaryKeyword: 'hr courses in pune',
      secondaryKeywords: ['hr courses pune', 'hr course in pune', 'hr classes in pune', 'hr training courses in pune', 'human resource management courses in pune'],
    },
    hero: {
      eyebrow: 'Classroom HR courses · Baner, Pune',
      lead: 'If you want to learn HR in a Pune classroom, every HR programme here runs from the training centre in Baner, with weekday batches for freshers and weekend batches for working professionals. This page covers where the classes are held, which courses you can take and how a classroom batch works.',
    },
    sections: [
      {
        heading: 'Where the HR classes are held',
        body: [
          VENUE,
          'Baner is in west Pune, close to the Hinjewadi and Balewadi business areas. Contact the training desk for directions before your first visit, and ask for a counselling session at the centre if you want to see the classroom before you enrol.',
        ],
      },
      {
        heading: 'HR courses you can take in Pune',
        body: ['All twelve published HR programmes are available in the Pune classroom. The most requested are:'],
        bullets: [
          'HR Generalist Practical Training: the starting course for freshers',
          'PG Diploma in Human Resource Management: ten modules, published as nine months',
          'Master Certification in Advanced Payroll Management',
          'Master Certification in HR Analytics, with Excel and Power BI',
          'Master Certification in HR Audit',
          'Master HR Business Partner Certification',
        ],
      },
      {
        heading: 'How a Pune classroom batch works',
        body: [
          'Classes are practical: you work on sample company data in the room, with the trainer reviewing it. Typical exercises are sourcing candidates on job portals, a mock payroll in Excel from attendance to payslip and EPF and ESIC working on sample data.',
          'Weekday batches suit freshers and students. Weekend batches are listed for working professionals. A counsellor confirms which batches are open now.',
        ],
      },
      {
        heading: 'Human resource management courses in Pune for graduates',
        body: [
          'Graduates who want a complete human resource management qualification usually choose the PG diploma. Those who want to start work sooner take HR generalist training first and add a specialist certification later.',
          WHO,
        ],
      },
      {
        heading: 'Certificate, fees and placement help',
        body: [CERT, COUNSEL, NO_JOB],
      },
    ],
    faqs: [
      { q: 'Where are the HR courses in Pune held?', a: 'At the training centre at 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.' },
      { q: 'Is there a weekend HR batch in Pune?', a: 'Weekend batches are listed for working professionals. A counsellor confirms which batches are open now.' },
      { q: 'Which HR course should I take in Pune as a fresher?', a: 'HR Generalist Practical Training. It covers the everyday work of an HR executive and is the usual first course.' },
      { q: 'Can I start in the classroom and continue online?', a: 'Ask a counsellor. Where the same programme runs in both modes, the training desk advises whether switching is possible for your batch.' },
    ],
    related: ['/training/hr/pune', '/hr-training-institute-in-pune', '/hr-courses', '/hr-audit-course-in-pune', '/pg-diploma-in-hr'],
  }),

  page({
    path: '/hr-training-institute-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['generalist', 'pg-diploma-hrm', 'analytics', 'hr-business-partner'],
    seo: {
      title: 'HR Training Institute in Pune: How to Choose One',
      description: 'Choosing an HR training institute in Pune: what to check before you enrol, the questions to ask, and what this Baner institute offers since 2007.',
      h1: 'HR Training Institute in Pune',
      primaryKeyword: 'hr training institute in pune',
      secondaryKeywords: ['hr institute in pune', 'best hr training institute in pune', 'hr coaching in pune'],
    },
    hero: {
      eyebrow: 'Choosing where to learn HR · Baner, Pune',
      lead: 'Most HR institutes in Pune teach the same topics, so the difference lies in how they teach and what support you get afterwards. This page gives you a checklist for comparing HR training institutes, and the facts about this institute so you can apply the checklist to it.',
    },
    sections: [
      {
        heading: 'What to check before choosing an HR training institute',
        body: ['Ask every institute the same questions and compare the answers.'],
        bullets: [
          'Is the syllabus published, module by module?',
          'How much of the course is practical: payroll in Excel, job-portal sourcing, statutory working?',
          'Have the trainers done HR work themselves, and in which areas?',
          'What exactly does placement assistance include, in writing?',
          'What certificate do you receive, and who issues it?',
          'Are fees and batch timings confirmed in writing before you pay?',
        ],
      },
      {
        heading: 'About this institute',
        body: [
          'HR Remedy India has worked in Pune since 2007 on recruitment, payroll and HR services for employers, and trains HR learners alongside that work. Trainers use the same formats and job portals they use with clients.',
          VENUE,
        ],
      },
      {
        heading: 'Programmes taught',
        body: ['Twelve HR programmes are published, from a first practical course to specialist certifications:'],
        bullets: [
          'HR Generalist Practical Training',
          'PG Diploma in Human Resource Management',
          'Master certifications in payroll, HR analytics, HR audit, compensation and benefits, performance management and HR business partnering',
          'Executive Master Certification in Advanced HR Practices',
          'Digital HR, AI in HR and Global Payroll',
        ],
      },
      {
        heading: 'What you get as a learner',
        body: [ONLINE, CERT, NO_JOB],
      },
      {
        heading: 'Visit before you enrol',
        body: ['A counselling session at the Baner centre lets you see the classroom, ask the checklist questions above and confirm fees and batches. You can also book a counselling call if you cannot visit.', COUNSEL],
      },
    ],
    faqs: [
      { q: 'How do I choose an HR training institute in Pune?', a: 'Compare the published syllabus, the share of practical work, the trainers’ HR experience, what placement assistance includes, the certificate and whether fees are confirmed in writing.' },
      { q: 'Where is the institute located?', a: '3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.' },
      { q: 'Since when has the institute been training HR learners?', a: 'HR Remedy India was founded in Pune in 2007.' },
      { q: 'Does the institute guarantee a job?', a: 'No. It gives placement assistance: CV preparation, interview practice and job-portal guidance.' },
    ],
    related: ['/hr-courses-in-pune', '/training/hr/pune', '/hr-practical-training', '/hr-certification-courses'],
  }),

  page({
    path: '/hr-training-online-classes',
    type: 'guide',
    intent: 'commercial',
    location: null,
    programmeSlugs: ['generalist', 'pg-diploma-hrm', 'analytics', 'payroll', 'ai-in-hr'],
    seo: {
      title: 'HR Training Online Classes: Live Sessions & Practice',
      description: 'HR training online classes as live sessions with recorded support: payroll in Excel, job-portal sourcing and HR analytics practice from anywhere in India.',
      h1: 'HR Training Online Classes',
      primaryKeyword: 'hr training online classes',
      secondaryKeywords: ['online hr training', 'hr course online', 'online hr classes', 'live online hr training'],
    },
    hero: {
      eyebrow: 'Live online · Anywhere in India',
      lead: 'Online HR classes here are live sessions with a trainer, not a library of pre-recorded videos. You join from home, work on the same assignments as the Pune classroom and get recordings and doubt-resolution sessions to catch up.',
    },
    sections: [
      {
        heading: 'How the online HR classes work',
        body: [ONLINE, 'You see the trainer’s screen, ask questions as the class runs and share your own work for review.'],
        bullets: ['Live sessions with a trainer', 'Recordings to revise or catch up', 'Doubt-resolution sessions', 'The same assignments and certificate as the classroom batches'],
      },
      {
        heading: 'Practical work you can do online',
        body: ['HR practice is screen-based, so most of it transfers well to online classes:'],
        bullets: [
          'A mock payroll in Excel, from attendance to payslip',
          'EPF and ESIC working on sample data',
          'Boolean search and sourcing on job portals',
          'HR dashboards in Excel and, in HR analytics, Power BI',
        ],
      },
      {
        heading: 'What you need',
        body: ['A laptop or desktop computer with Microsoft Excel, a stable internet connection and a headset. Power BI Desktop is needed for the HR analytics programme. The training desk shares joining links and any software notes before the first class.'],
      },
      {
        heading: 'HR programmes available online',
        body: ['All twelve published HR programmes are offered online, including HR Generalist Practical Training, the PG Diploma in HRM, the master certifications and AI in HR.'],
      },
      {
        heading: 'Who online classes suit',
        body: ['Working professionals who cannot travel to Baner, learners outside Pune and students who want to fit HR training around college. ' + WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Are online HR classes live or recorded?', a: 'Live, with a trainer. Recordings and doubt-resolution sessions support them.' },
      { q: 'Is the certificate different for online learners?', a: 'No. You receive the same programme completion certificate after the training and assessments.' },
      { q: 'What software do I need?', a: 'Microsoft Excel for most programmes, and Power BI Desktop for HR analytics. The training desk confirms before the first class.' },
      { q: 'Can I join from outside Pune?', a: 'Yes. Online classes can be attended from anywhere in India.' },
    ],
    related: ['/online-training', '/hr-courses', '/hr-analytics-certification-course-online', '/hr-certification-courses'],
  }),

  page({
    path: '/hr-certification-courses',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['analytics', 'audit', 'payroll', 'compensation-benefits', 'performance-management', 'hr-business-partner', 'advanced-hr-practices'],
    seo: {
      title: 'HR Certification Courses: Master Certifications Compared',
      description: 'HR certification courses in payroll, HR analytics, HR audit, compensation, performance management and HRBP. What each covers and what the certificate means.',
      h1: 'HR Certification Courses',
      primaryKeyword: 'hr certification courses',
      secondaryKeywords: ['hr certification', 'hr certification classes', 'human resource certification', 'hr certificate course'],
    },
    hero: {
      eyebrow: 'Specialist HR certifications · Classroom or online',
      lead: 'An HR certification course teaches one HR specialism in depth and ends with a certificate you can show an employer. This page compares the six master certifications, explains what the certificate is and is not, and helps you choose by the role you want.',
    },
    sections: [
      {
        heading: 'The HR certification courses',
        body: ['Each master certification has its own published modules:'],
        bullets: [
          'Advanced Payroll Management: salary structuring, statutory deductions, payroll processing, settlements and bonus',
          'HR Analytics: HR metrics, analytics in Excel, Excel dashboards and Power BI',
          'HR Audit: audit steps, types of audit, methodologies and tools, and the audit report',
          'Compensation and Benefits: total rewards, compensation, benefits, work-life and recognition',
          'Performance Management System: role scorecards, competencies, development plans and reward',
          'HR Business Partner: HR metrics, employee experience, business acumen, basic finance and consulting skills',
        ],
      },
      {
        heading: 'Choose by the role you want',
        body: ['Match the certification to the work you want to do next.'],
        bullets: [
          'Payroll executive or payroll lead: Advanced Payroll Management, then Global Payroll',
          'HR analyst: HR Analytics',
          'HR compliance or HR consulting: HR Audit',
          'Reward or C&B roles: Compensation and Benefits',
          'HR manager or HRBP: Performance Management System and HR Business Partner',
          'All five specialisms together: the Executive Master Certification in Advanced HR Practices, published as 8 to 10 months',
        ],
      },
      {
        heading: 'What the HR certificate is, and what it is not',
        body: [
          CERT,
          'Some people searching for "HR certification" mean an exam-based credential from a professional body. These courses do not award such a credential. They teach practical HR skills and certify that you completed the training and its assessments.',
        ],
      },
      {
        heading: 'How the certification classes run',
        body: ['Classes are practical, with assignments on sample HR data and templates. ' + ONLINE, VENUE],
      },
      {
        heading: 'Who can join',
        body: ['The master certifications suit HR executives and managers adding a specialism, and graduates who already know which HR area they want. ' + WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Which HR certification is best?', a: 'The one that matches the role you want: payroll for payroll roles, analytics for HR analyst roles, audit for compliance work and HR business partner for HRBP roles.' },
      { q: 'Who issues the HR certificate?', a: 'HR Remedy India issues a programme completion certificate after the training and assessments.' },
      { q: 'Is this an exam-based HR credential from a professional body?', a: 'No. It is a training completion certificate. Ask a counsellor if you need a specific external credential.' },
      { q: 'Can I take an HR certification without HR experience?', a: 'Some certifications, such as payroll and analytics, suit graduates. A counsellor confirms eligibility for the one you choose.' },
      { q: 'Are HR certification classes available online?', a: 'Yes, as live online sessions with recorded session support.' },
    ],
    related: ['/hr-courses', '/hr-analytics-course', '/hr-audit-course', '/pg-diploma-in-hr', '/hr-training-online-classes'],
  }),

  // ───────────────────────── PG diploma in HR ─────────────────────────
  page({
    path: '/pg-diploma-in-hr',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['pg-diploma-hrm'],
    seo: {
      title: 'PG Diploma in HR: Modules, Eligibility & Duration',
      description: 'PG diploma in HR with ten modules, from HR basics and payroll to analytics, audit and HRBP, published as nine months. Classroom in Pune or live online.',
      h1: 'PG Diploma in HR',
      primaryKeyword: 'pg diploma in hr',
      secondaryKeywords: ['post graduate diploma in hr', 'pg diploma in human resource', 'pg diploma in hrm', 'pg diploma in human resource management', 'post graduate diploma in human resource management'],
    },
    hero: {
      eyebrow: 'Post graduate diploma · Pune and live online',
      lead: 'A PG diploma in HR is for graduates who want a complete grounding in human resource management rather than a single skill. This programme, the PG Diploma in Human Resource Management, has ten modules and is published as a nine-month HR diploma after graduation that includes practical learning.',
    },
    sections: [
      {
        heading: 'One programme, several names',
        body: [
          '"PG diploma in HR", "post graduate diploma in HR", "PG diploma in HRM" and "post graduate diploma in human resource management" all describe the same kind of programme. Here it is the PG Diploma in Human Resource Management, and all those searches lead to this page.',
        ],
      },
      {
        heading: 'PG diploma in HR modules',
        body: ['The published syllabus has ten modules:'],
        bullets: [
          'Basics of human resource management',
          'Recruitment',
          'HR administration (core HR)',
          'Payroll management',
          'Statutory compliances',
          'Labour laws',
          'Benefits and compensation',
          'HR data and analytics',
          'HR audit',
          'HR business partner',
        ],
      },
      {
        heading: 'Practical work in the diploma',
        body: ['The diploma includes practical learning on sample company data:'],
        bullets: ['Mock payroll and statutory working', 'An HR audit checklist on sample records', 'An HR metrics dashboard', 'An HR policy and audit review for a sample organisation'],
      },
      {
        heading: 'Eligibility',
        body: [WHO, 'The diploma suits graduates who want a complete HR qualification, MBA students adding practical HR depth and professionals switching to HR.'],
      },
      {
        heading: 'Duration, mode and certificate',
        body: [
          'The programme is published as nine months. ' + ONLINE,
          'You receive a programme completion certificate from HR Remedy India after the training and assessments. The diploma is not presented as a university degree or as accredited by an external body.',
          COUNSEL,
        ],
      },
      {
        heading: 'PG diploma or HR generalist training?',
        body: ['HR generalist training covers five operational modules and is published as 100+ hours of learning, so you can start work sooner. The PG diploma adds HR basics, compensation, analytics, audit and business partnering, which prepares you for a wider range of roles.'],
      },
      {
        heading: 'Careers after the PG diploma in HR',
        body: ['Roles the diploma prepares you for include:', NO_JOB],
        bullets: [...ROLES],
      },
    ],
    faqs: [
      { q: 'How long is the PG diploma in HR?', a: 'It is published as nine months. The training desk confirms the schedule for your batch.' },
      { q: 'Is a PG diploma in HRM the same as a PG diploma in HR?', a: 'Yes. They are two names for the same kind of programme, and this page covers both.' },
      { q: 'Who can join the PG diploma in HR?', a: 'Graduates and postgraduates, with or without an MBA, and professionals moving into HR. A counsellor confirms eligibility.' },
      { q: 'Is the PG diploma accredited or a university degree?', a: 'No. You receive a programme completion certificate from HR Remedy India after the training and assessments.' },
      { q: 'Can I study the PG diploma in HR online?', a: 'Yes, as live online sessions with recorded session support, or in the classroom in Baner, Pune.' },
    ],
    related: ['/hr-courses', '/hr-certification-courses', '/hr-analytics-course', '/hr-audit-course', '/hr-courses-in-pune'],
  }),

  // ───────────────────────── HR analytics ─────────────────────────
  page({
    path: '/hr-analytics-course',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['analytics', 'advanced-hr-practices'],
    seo: {
      title: 'HR Analytics Course: HR Metrics, Excel & Power BI',
      description: 'HR analytics course in ten modules: HR metrics, people analytics, Excel analysis and dashboards, then Power BI reports. Classroom in Pune or live online.',
      h1: 'HR Analytics Course',
      primaryKeyword: 'hr analytics course',
      secondaryKeywords: ['human resource analytics course', 'people analytics course', 'hr analytics syllabus', 'hr analytics using excel and power bi'],
    },
    hero: {
      eyebrow: 'HR data and dashboards · Pune and live online',
      lead: 'An HR analytics course teaches you to answer people questions with data: why attrition rose, which hiring sources work, where overtime is building up. This course, the Master Certification in HR Analytics, goes from choosing HR metrics to publishing a Power BI report that managers can use.',
    },
    sections: [
      {
        heading: 'HR analytics course syllabus',
        body: ['The published syllabus has ten modules:'],
        bullets: [
          'Introduction to people analytics',
          'Value through data and HR metrics',
          'HR analytics value pyramid',
          'Creating strategic value',
          'HR analytics capabilities in HR',
          'HR analytics skills in HR',
          'HR analytics in Excel',
          'Dashboards in Excel',
          'Connecting HR data using Power BI',
          'Visualising and publishing HR data using Power BI',
        ],
      },
      {
        heading: 'What you will be able to do',
        body: ['The course is built around tasks an HR analyst does:'],
        bullets: ['Choose HR metrics that answer business questions', 'Clean and analyse HR data in Excel', 'Build HR dashboards in Excel', 'Connect, visualise and publish HR data in Power BI'],
      },
      {
        heading: 'Practical exercises',
        body: ['You practise on sample HR datasets:'],
        bullets: ['An attrition analysis', 'An Excel HR dashboard', 'A Power BI report published for managers', 'A project: explain a rise in attrition to a leadership team with evidence'],
      },
      {
        heading: 'Who the HR analytics course suits',
        body: ['HR executives who want to move into analytics, MBA HR students and HR managers who present to leadership. ' + WHO, 'You do not need to know Power BI before joining: it is taught in the course.'],
      },
      {
        heading: 'Mode, certificate and fees',
        body: [ONLINE, VENUE, CERT, 'The duration is not published yet. ' + COUNSEL],
      },
      {
        heading: 'Careers',
        body: ['The course prepares HR professionals for analyst work, such as building HR dashboards, tracking attrition and hiring metrics and preparing reports for managers. ' + NO_JOB],
      },
    ],
    faqs: [
      { q: 'What tools does the HR analytics course use?', a: 'Microsoft Excel, Power BI and HR dashboard templates.' },
      { q: 'Do I need Power BI experience before joining?', a: 'No. Connecting, visualising and publishing HR data in Power BI are taught in the course.' },
      { q: 'Is the human resource analytics course the same as this HR analytics course?', a: 'Yes. Both names describe the same subject, and this page covers both.' },
      { q: 'How long is the HR analytics course?', a: 'The duration is not published yet. A counsellor confirms it with the batch dates.' },
    ],
    related: ['/hr-analytics-certification-course-online', '/hr-certification-courses', '/pg-diploma-in-hr', '/hr-courses'],
  }),

  page({
    path: '/hr-analytics-certification-course-online',
    type: 'guide',
    intent: 'commercial',
    location: null,
    programmeSlugs: ['analytics'],
    seo: {
      title: 'HR Analytics Certification Course Online: Live Classes',
      description: 'HR analytics certification course online as live classes: Excel analysis, HR dashboards and Power BI reports, with recordings and a completion certificate.',
      h1: 'HR Analytics Certification Course Online',
      primaryKeyword: 'hr analytics certification course online',
      secondaryKeywords: ['hr analytics certification', 'online hr analytics course', 'hr analytics certification online'],
    },
    hero: {
      eyebrow: 'Live online · Certificate on completion',
      lead: 'If you want an HR analytics certification without travelling to a classroom, the Master Certification in HR Analytics runs as live online classes. You build the same Excel dashboards and Power BI reports as the Pune batch and receive the same completion certificate.',
    },
    sections: [
      {
        heading: 'How the online certification runs',
        body: [ONLINE],
        bullets: ['Live sessions with screen sharing for Excel and Power BI work', 'Recordings to revise each module', 'Doubt-resolution sessions when you are stuck on a dataset', 'Assignments reviewed by the trainer'],
      },
      {
        heading: 'What the certification covers',
        body: ['Ten modules: from people analytics and HR metrics, through the HR analytics value pyramid and strategic value, to analysis and dashboards in Excel and connecting, visualising and publishing HR data in Power BI.'],
      },
      {
        heading: 'Your setup for online classes',
        body: ['A computer with Microsoft Excel and Power BI Desktop, a stable internet connection and a headset. Power BI Desktop runs on Windows; ask the training desk about options if you use another system.'],
      },
      {
        heading: 'The HR analytics certificate',
        body: [CERT, 'To earn it you complete the assignments, including an attrition analysis, an Excel HR dashboard and a Power BI report published for managers.'],
      },
      {
        heading: 'Who should take it online',
        body: ['Working HR professionals outside Pune or with fixed office hours, and MBA HR students elsewhere in India. ' + WHO, COUNSEL],
      },
    ],
    faqs: [
      { q: 'Is the HR analytics certification available fully online?', a: 'Yes. The classes run as live online sessions with recordings and doubt-resolution sessions.' },
      { q: 'Is the online certificate the same as the classroom one?', a: 'Yes. Online and classroom learners receive the same programme completion certificate.' },
      { q: 'What software do I need?', a: 'Microsoft Excel and Power BI Desktop, plus a stable internet connection.' },
      { q: 'Who issues the HR analytics certification?', a: 'HR Remedy India, as a programme completion certificate after the training and assessments.' },
    ],
    related: ['/hr-analytics-course', '/hr-training-online-classes', '/hr-certification-courses', '/online-training'],
  }),

  // ───────────────────────── HR audit ─────────────────────────
  page({
    path: '/hr-audit-course',
    type: 'guide',
    intent: 'commercial',
    programmeSlugs: ['audit', 'advanced-hr-practices'],
    seo: {
      title: 'HR Audit Course: Audit Steps, Tools & Reports',
      description: 'HR audit course in six modules: audit steps, types of HR audit, checklists and sampling, and writing the HR audit report. Classroom in Pune or online.',
      h1: 'HR Audit Course',
      primaryKeyword: 'hr audit course',
      secondaryKeywords: ['hr audit training', 'certified hr auditor course', 'hr audit certification', 'hr compliance audit training'],
    },
    hero: {
      eyebrow: 'HR records and compliance · Pune and live online',
      lead: 'An HR audit checks whether an organisation’s HR policies, records and compliance work as intended, and finds gaps before they become disputes or penalties. This course, the Master Certification in HR Audit, teaches you to plan an audit, review records and write a report with prioritised findings.',
    },
    sections: [
      {
        heading: 'HR audit course modules',
        body: ['The published syllabus has six modules:'],
        bullets: ['Introduction to audit', 'Steps in conducting an HR management audit', 'Types of HR management audit', 'Audit methodologies and tools', 'HR audit skills', 'HR management audit report'],
      },
      {
        heading: 'What you will be able to do',
        body: ['The training follows the work of an HR audit from start to finish:'],
        bullets: ['Plan an HR management audit step by step', 'Choose the right type of audit for the question', 'Use audit checklists, sampling and interviews', 'Write an audit report with prioritised findings'],
      },
      {
        heading: 'Practical HR audit training',
        body: ['You audit sample material rather than reading about it:'],
        bullets: ['An audit of sample employee files and statutory registers', 'A findings log with risk ratings', 'A complete HR audit report for a sample organisation'],
      },
      {
        heading: 'Certificate: what "certified HR auditor" means here',
        body: [
          CERT,
          'Some searches ask for a "certified HR auditor course". This course does not grant an external auditor licence or a professional body’s credential. It certifies that you completed practical HR audit training and its assessments.',
        ],
      },
      {
        heading: 'Who the HR audit course suits',
        body: ['HR executives handling compliance, HR consultants and professionals preparing for HR manager roles. ' + WHO],
      },
      {
        heading: 'Mode and fees',
        body: [ONLINE, VENUE, 'The duration is not published yet. ' + COUNSEL],
      },
    ],
    faqs: [
      { q: 'What does an HR audit course cover?', a: 'Audit steps, types of HR audit, methodologies and tools, HR audit skills and writing the HR management audit report.' },
      { q: 'Is HR audit training the same as this HR audit course?', a: 'Yes. Both describe the same programme, and this page covers both.' },
      { q: 'Does the course make me a certified HR auditor?', a: 'It gives a programme completion certificate from HR Remedy India. It is not an external auditor licence or a professional body’s credential.' },
      { q: 'Do I need HR experience?', a: 'It helps, because the course reviews HR records and compliance. A counsellor confirms eligibility.' },
    ],
    related: ['/hr-audit-course-in-pune', '/hr-certification-courses', '/pg-diploma-in-hr', '/hr-courses'],
  }),

  page({
    path: '/hr-audit-course-in-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['audit'],
    seo: {
      title: 'HR Audit Course in Pune: Classroom Training in Baner',
      description: 'HR audit course in Pune at a Baner classroom: audit sample employee files and statutory registers and write an HR audit report, with a trainer reviewing it.',
      h1: 'HR Audit Course in Pune',
      primaryKeyword: 'hr audit course in pune',
      secondaryKeywords: ['hr audit training in pune', 'hr audit classes in pune'],
    },
    hero: {
      eyebrow: 'Classroom HR audit training · Baner, Pune',
      lead: 'The HR audit course runs as classroom training in Baner for learners who prefer to work through audit files in the room with a trainer. You review sample employee records and statutory registers, log findings and write a full HR audit report.',
    },
    sections: [
      {
        heading: 'Where the course is held',
        body: [VENUE, 'Contact the training desk for directions, or book a counselling session at the centre before you enrol.'],
      },
      {
        heading: 'Why HR audit skills matter for Pune employers',
        body: [
          'Pune has a large base of IT and IT-enabled services companies, automotive and engineering manufacturers and shared-service centres. Each keeps employee files, statutory registers and HR policies that need regular review, so HR teams value people who can run that review.',
        ],
      },
      {
        heading: 'What you do in the classroom',
        body: ['The six modules move from audit basics to the final report. In class you work on:'],
        bullets: ['An audit of sample employee files and statutory registers', 'Audit checklists, sampling and interviews', 'A findings log with risk ratings', 'A complete HR audit report for a sample organisation'],
      },
      {
        heading: 'Batches and alternatives',
        body: ['A counsellor confirms the current classroom timetable. If you cannot travel to Baner, the same course runs as live online sessions with recorded session support.', COUNSEL],
      },
      {
        heading: 'Certificate',
        body: [CERT],
      },
    ],
    faqs: [
      { q: 'Where is the HR audit course in Pune held?', a: 'At 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.' },
      { q: 'Is there a weekend batch?', a: 'A counsellor confirms which classroom batches are open now.' },
      { q: 'Can I take the HR audit course online instead?', a: 'Yes. It also runs as live online sessions with recorded session support.' },
      { q: 'What do I produce in the course?', a: 'An audit of sample employee files and statutory registers, a findings log with risk ratings and a complete HR audit report.' },
    ],
    related: ['/hr-audit-course', '/hr-courses-in-pune', '/hr-training-institute-in-pune', '/training/hr/pune'],
  }),
];

/** Synonym, plural, word-order and local variants of the HR keywords, each a 301 to the page that owns the intent. */
export const HR_KEYWORD_REDIRECTS: { source: string; destination: string; keyword: string; reason: string }[] = [
  { source: '/hr-training-courses', destination: '/hr-practical-training', keyword: 'hr training courses', reason: 'Same intent as "hr training", which the HR pillar owns' },
  { source: '/hr-training-in-pune', destination: '/training/hr/pune', keyword: 'hr training in pune', reason: 'The existing Pune HR page already targets this keyword' },
  { source: '/hr-courses-pune', destination: '/hr-courses-in-pune', keyword: 'hr courses pune', reason: 'Same local intent as "hr courses in pune"' },
  { source: '/hr-course-in-pune', destination: '/hr-courses-in-pune', keyword: 'hr course in pune', reason: 'Singular of "hr courses in pune"' },
  { source: '/hr-classes-in-pune', destination: '/hr-courses-in-pune', keyword: 'hr classes in pune', reason: 'Same local intent as "hr courses in pune"' },
  { source: '/hr-training-courses-in-pune', destination: '/hr-courses-in-pune', keyword: 'hr training courses in pune', reason: 'Same local intent as "hr courses in pune"' },
  { source: '/human-resource-management-courses-in-pune', destination: '/hr-courses-in-pune', keyword: 'human resource management courses in pune', reason: 'Long form of "hr courses in pune"' },
  { source: '/human-resource-courses', destination: '/hr-courses', keyword: 'human resource courses', reason: 'Long form of "hr courses"' },
  { source: '/hr-classes', destination: '/hr-courses', keyword: 'hr classes', reason: 'Same intent as "hr courses"' },
  { source: '/human-resource-classes', destination: '/hr-courses', keyword: 'human resource classes', reason: 'Same intent as "hr courses"' },
  { source: '/hr-certification', destination: '/hr-certification-courses', keyword: 'hr certification', reason: 'The page owns certification intent and explains what the certificate is' },
  { source: '/hr-certification-classes', destination: '/hr-certification-courses', keyword: 'hr certification classes', reason: 'Same intent as "hr certification courses"' },
  { source: '/human-resource-certification', destination: '/hr-certification-courses', keyword: 'human resource certification', reason: 'Long form of "hr certification"' },
  { source: '/post-graduate-diploma-in-hr', destination: '/pg-diploma-in-hr', keyword: 'post graduate diploma in hr', reason: 'Same programme and intent as "pg diploma in hr"' },
  { source: '/pg-diploma-in-human-resource', destination: '/pg-diploma-in-hr', keyword: 'pg diploma in human resource', reason: 'Same programme and intent as "pg diploma in hr"' },
  { source: '/pg-diploma-in-hrm', destination: '/pg-diploma-in-hr', keyword: 'pg diploma in hrm', reason: 'Same programme and intent as "pg diploma in hr"' },
  { source: '/pg-diploma-in-human-resource-management', destination: '/pg-diploma-in-hr', keyword: 'pg diploma in human resource management', reason: 'Same programme and intent as "pg diploma in hr"' },
  { source: '/post-graduate-diploma-in-human-resource-management', destination: '/pg-diploma-in-hr', keyword: 'post graduate diploma in human resource management', reason: 'Same programme and intent as "pg diploma in hr" (source list spelled "managment")' },
  { source: '/human-resource-analytics-course', destination: '/hr-analytics-course', keyword: 'human resource analytics course', reason: 'Long form of "hr analytics course"' },
  { source: '/hr-analytics-certification', destination: '/hr-analytics-certification-course-online', keyword: 'hr analytics certification', reason: 'Certification intent; the online page explains the certificate' },
  { source: '/hr-audit-training', destination: '/hr-audit-course', keyword: 'hr audit training', reason: 'Same intent as "hr audit course"' },
  { source: '/certified-hr-auditor-course', destination: '/hr-audit-course', keyword: 'certified hr auditor course', reason: 'No external auditor credential is offered; the course page explains the certificate honestly' },
];
