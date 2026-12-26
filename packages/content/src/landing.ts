import type { LandingPage } from '@hrri/shared';
import { PILLAR_PAGES } from './landing-pillars';
import { KEYWORD_PAGES } from './landing-keywords';
import { approvedHeading, publicPath } from './paths';

const UPDATED = '2026-12-14';
const VENUE = 'Classroom batches run from the HR Remedy India training centre in Baner, Pune. Learners who cannot travel can join the same programmes as live online sessions.';

/**
 * Keyword-specific landing pages. Each targets one primary keyword that no other page targets.
 * Location pages exist only for Pune (the verified training location). Do not add cities without a real centre.
 */
export const LANDING_PAGES: LandingPage[] = [
  {
    path: '/hr-training-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'hr',
    programmeSlugs: ['generalist', 'payroll', 'analytics', 'pg-diploma-hrm', 'hr-business-partner'],
    status: 'published',
    seo: {
      title: 'HR Training in Pune',
      description: 'HR training in Pune compared: short practical courses, PG diploma and specialist certifications, classroom or live online, and how to choose between them.',
      h1: 'HR Training in Pune',
      primaryKeyword: 'hr training in pune',
      secondaryKeywords: ['practical hr training in pune', 'hr certification in pune'],
    },
    hero: { eyebrow: 'Compare your options · Pune', lead: 'HR training in Pune comes in several forms, from a short practical course to a nine-month diploma. This page compares the options, shows which path fits which starting point and gives you the questions to settle before you pick one.' },
    sections: [
      {
        heading: 'HR training options in Pune compared',
        body: ['The options differ in length, depth and what you can show an employer at the end.'],
        bullets: [
          'General practical course: HR Generalist Practical Training covers recruitment, core HR, payroll, compliance and labour laws in 100+ hours of learning',
          'Diploma: the PG Diploma in Human Resource Management is published as nine months and adds analytics, audit and business partnering',
          'Specialist certification: payroll, HR analytics, HR audit, compensation and benefits, or performance management, for one skill in depth',
          'University degree: an MBA in HR is an academic route. Practical training does not replace it, but it can follow one',
        ],
      },
      {
        heading: 'Course paths by starting point',
        body: ['Start from where you are now, not from the course name.'],
        bullets: [
          'Fresher from any stream: HR generalist training first, then a specialism once you know which work you like',
          'Graduate who wants one complete qualification: the PG diploma',
          'Commerce or accounts background: payroll, because it sits between HR and finance',
          'Already working in HR: a single certification such as HR analytics, HR audit or HR business partner',
        ],
      },
      {
        heading: 'Classroom or live online',
        body: [
          'Every HR programme runs in the Pune classroom and as live online sessions. Classroom batches suit people who learn faster with a trainer beside them. Online sessions suit people who live far from the centre or work shifts.',
          'Weekday batches suit freshers and students; weekend batches are offered for working professionals. If you want to attend in person, the page on practical HR classes in Baner covers the venue, the class format and how to visit.',
        ],
      },
      {
        heading: 'How to choose',
        body: ['Settle these points before you compare anything else.'],
        bullets: [
          'Goal: the job title you want next, and the tasks that job involves',
          'Time: hours you can give each week, and whether you need weekends',
          'Proof: the work you will be able to show, such as a payroll sheet or an HR dashboard',
          'Certificate: who issues it, and whether it is a training certificate or a degree',
          'Cost: the fee, the batch date and the refund terms, confirmed in writing',
        ],
      },
      {
        heading: 'Why learn HR in Pune',
        body: [
          'Pune has a large base of IT and IT-enabled services companies, automotive and engineering manufacturers, and a growing number of start-ups and shared-service centres. Each of them needs recruiters, HR generalists and payroll executives, and many hire freshers who can show practical skills.',
          'HR Remedy India has worked with employers in Pune since 2007 on recruitment, payroll and HR services. Trainers use the formats and portals they use with clients, and placement assistance draws on the same network.',
        ],
      },
    ],
    faqs: [
      { q: 'Which HR training in Pune is best for a fresher?', a: 'HR generalist training is the usual first step, because entry-level HR roles mix hiring, records, payroll and compliance. A counsellor can check whether it fits your background.' },
      { q: 'Is a diploma better than a short HR course?', a: 'It depends on your time and goal. A diploma is broader and takes longer. A short course gets you to practical work sooner, and you can add a certification later.' },
      { q: 'Can I switch between classroom and online?', a: 'Ask a counsellor. Where the same programme runs in both modes, the training desk can advise whether switching is possible for your batch.' },
      { q: 'What does HR training in Pune cost?', a: 'The fee depends on the programme, batch and mode. It is not published here; a counsellor confirms it when you enquire.' },
    ],
    related: ['/practical-hr-classes-in-baner', '/hr-courses-in-pune', '/hr-training-institute-pune', '/hr-generalist-training-pune', '/pg-diploma-in-hr', '/hr-certification-courses'],
    updatedAt: '2026-12-26',
  },
  {
    path: '/digital-marketing-course-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'digital-marketing',
    programmeSlugs: ['digital-marketing-with-ai', 'seo', 'google-ads', 'meta-ads', 'social-media-marketing'],
    status: 'published',
    seo: {
      title: 'Digital Marketing Course in Pune',
      description: 'Digital marketing classes in Pune with AI tools: SEO, Google Ads, Meta Ads, social media and analytics, with live projects. Classroom in Baner or live online.',
      h1: 'Digital Marketing Course in Pune',
      primaryKeyword: 'digital marketing course in pune',
      secondaryKeywords: ['digital marketing training in pune', 'digital marketing classes in pune', 'digital marketing institute in pune'],
    },
    hero: { eyebrow: 'Digital marketing · Baner, Pune', lead: 'Learn digital marketing in Pune by running campaign formats with AI tools, guided by trainers who work on live accounts.' },
    sections: [
      {
        heading: 'Digital marketing jobs in Pune',
        body: [
          'Pune’s agencies, start-ups, education businesses and manufacturers all market online. Entry-level roles usually ask for practical skill in one or two channels — SEO, paid ads or social media — plus the ability to read reports.',
          'The Pune classroom programme focuses on exactly that: planning a campaign, building it, measuring it and explaining the results.',
        ],
      },
      {
        heading: 'How the Pune batches work',
        body: [VENUE, 'Business owners in Pune can work on their own brand during the programme, which the official programme page lists as an option.'],
        bullets: ['Live projects and case studies', 'Google Ads and Meta Ads practice', 'AI tools for research and content', 'Portfolio of campaign work'],
      },
    ],
    faqs: [
      { q: 'Which digital marketing course in Pune should I start with?', a: 'Digital Marketing with AI covers every major channel and suits most beginners. Choose SEO, Google Ads or Meta Ads if you already know which channel you want to specialise in.' },
      { q: 'Do I need a laptop?', a: 'A laptop is strongly recommended for practice and projects. Ask the training desk about classroom arrangements.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/clinical-research-training-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'clinical-research',
    programmeSlugs: ['pg-diploma-clinical-research', 'pharmacovigilance', 'clinical-data-management', 'medical-coding'],
    status: 'published',
    seo: {
      title: 'Clinical Research Training in Pune',
      description: 'Clinical research training in Pune: trials, CDM, pharmacovigilance and medical coding in a Baner classroom, with a practical phase. For pharmacy and life-science graduates.',
      h1: 'Clinical Research Training in Pune',
      primaryKeyword: 'clinical research training in pune',
      secondaryKeywords: ['clinical research training in baner', 'clinical research practical training in pune'],
    },
    hero: { eyebrow: 'Clinical research · Baner, Pune', lead: 'Clinical research training in Pune for pharmacy, life-science and nursing graduates, with theory followed by a practical phase.' },
    sections: [
      {
        heading: 'Clinical research careers from Pune',
        body: [
          'Pune and the wider Maharashtra region host contract research organisations, hospitals running trials, pharmacovigilance teams and data management centres. Entry roles include clinical research coordinator, drug safety associate, clinical data associate and medical coder.',
          'The Pune programme explains how each of these roles fits into the life of a clinical trial, so you can choose a direction before you specialise.',
        ],
      },
      {
        heading: 'Matching your degree to a role',
        body: [
          'A pharmacy degree fits naturally with drug safety and regulatory work, because you already know how medicines are named, dosed and classified. Nursing and clinical backgrounds help in trial coordination, where you deal with participants and hospital staff.',
          'Life-science and biotechnology graduates often move towards data management, coding or medical writing. None of these is a rule. Use the theory phase to try each area, note which exercises you finish without being pushed, and use that when you choose where to apply in Pune.',
        ],
      },
      {
        heading: 'What to bring to your first visit',
        body: ['A short visit to the Baner centre is more useful if you come prepared.'],
        bullets: ['Your degree or latest mark sheets, so that eligibility can be checked', 'Two or three job adverts that interest you', 'The days and hours you could attend', 'Questions about the practical phase, the fee and the certificate'],
      },
      { heading: 'Classroom and practical phase', body: [VENUE, 'The official programme describes a theory phase followed by a practical phase. The training desk confirms in writing where and how the practical phase runs for your batch.'] },
    ],
    faqs: [
      { q: 'Can a B.Pharm graduate join clinical research training in Pune?', a: 'Yes. Pharmacy graduates are one of the main groups who join. Life-science, nursing and allied-health graduates also join.' },
      { q: 'Is the practical phase in Pune?', a: 'The training desk confirms the practical-phase arrangement for each batch before enrolment.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/pharma-courses-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'pharmaceutical',
    programmeSlugs: ['sales-marketing', 'brand-management', 'quality-control-assurance', 'production-manufacturing'],
    status: 'published',
    seo: {
      title: 'Pharma Courses in Pune',
      description: 'Pharma courses in Pune for B.Pharm and science graduates: pharma sales and marketing, brand management, QC and QA, and production. Classroom or online.',
      h1: 'Pharma Courses in Pune',
      primaryKeyword: 'pharma courses in pune',
      secondaryKeywords: ['pharmaceutical training in pune', 'pharma training institute in pune'],
    },
    hero: { eyebrow: 'Pharmaceutical · Baner, Pune', lead: 'Practical pharmaceutical training in Pune for the commercial and plant-side roles that pharmacy graduates move into.' },
    sections: [
      {
        heading: 'Pharma roles around Pune',
        body: [
          'Maharashtra has a substantial pharmaceutical manufacturing and distribution base, and Pune-area plants, marketing teams and distributors recruit pharmacy and science graduates for sales, quality and production roles.',
          'Each programme in Pune focuses on the documents and decisions of one role family, so you can show employers you understand the work.',
        ],
      },
      {
        heading: 'Choosing between the pharma programmes',
        body: ['The four pharmaceutical programmes split into two directions. Pick the one that matches the work you want to do every day, not only the job title.'],
        bullets: [
          'Pharma sales and marketing — how products are promoted to doctors, chemists and hospitals, ethically and within the rules that govern pharma promotion.',
          'Brand management — how a pharma brand is positioned, launched and managed across its life cycle, working with sales and medical teams.',
          'Quality control and quality assurance — how quality is tested, documented and assured under good manufacturing practice.',
          'Production and manufacturing — how medicines are produced on the plant floor and how production stays compliant and documented.',
        ],
      },
      { heading: 'Training format', body: [VENUE, 'Each programme is practical: you work with the documents, formats and decisions of the role rather than only reading about them, and a counsellor can confirm the next batch dates and fees.'] },
    ],
    faqs: [
      { q: 'Which pharma course in Pune suits a fresher?', a: 'It depends on whether you prefer field and communication work (sales, brand) or laboratory and plant work (QC, QA, production). A counsellor can help you decide.' },
      { q: 'Can I join the pharma programmes online from outside Pune?', a: 'Yes. The same programmes run as live online sessions for learners who cannot attend the Baner centre.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/data-science-course-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'data-science',
    programmeSlugs: ['data-analytics', 'python', 'machine-learning', 'generative-ai'],
    status: 'published',
    seo: {
      title: 'Data Science Course in Pune',
      description: 'Data science course in Pune: Python, data analytics, Power BI, machine learning, deep learning and generative AI with projects. Classroom in Baner or online.',
      h1: 'Data Science Course in Pune',
      primaryKeyword: 'data science course in pune',
      secondaryKeywords: ['data science training in pune', 'data science classes in pune', 'data science institute in pune'],
    },
    hero: { eyebrow: 'Data science · Baner, Pune', lead: 'Hands-on data science training in Pune, from Python and dashboards to machine learning and generative AI.' },
    sections: [
      {
        heading: 'Data careers in Pune',
        body: [
          'Pune is one of India’s larger technology hubs, with IT services companies, product companies and analytics teams in sectors from automotive to banking. Data analyst roles are the most common entry point; data scientist and machine learning roles usually follow experience.',
          'The Pune programme builds a project portfolio — predictive models, sentiment analysis, dashboards — that you can show in interviews.',
        ],
      },
      { heading: 'Training format', body: [VENUE, 'The official data science pages describe a duration of 3 to 6 months depending on the programme.'] },
    ],
    faqs: [{ q: 'Is data science training in Pune suitable for non-engineers?', a: 'Yes, if you are comfortable with numbers. Commerce, science and statistics graduates often start with data analytics and Python.' }],
    updatedAt: UPDATED,
  },
  {
    path: '/entrepreneurship-course-pune',
    type: 'location',
    intent: 'local',
    location: 'pune',
    categorySlug: 'entrepreneurship',
    programmeSlugs: ['entrepreneurship-training', 'business-start-up', 'profitable-small-business'],
    status: 'published',
    seo: {
      title: 'Entrepreneurship Course in Pune',
      description: 'Entrepreneurship training in Pune: business models, finance, legal setup, funding, marketing and a team simulation. Classroom or online.',
      h1: 'Entrepreneurship Course in Pune',
      // The programme page Business Startup Course in Pune owns "business startup course in pune".
      primaryKeyword: 'entrepreneurship course in pune',
      secondaryKeywords: ['entrepreneurship training in pune', 'startup training in pune'],
    },
    hero: { eyebrow: 'Entrepreneurship · Baner, Pune', lead: 'Plan, register, fund and launch a business with structured entrepreneurship training in Pune.' },
    sections: [
      {
        heading: 'Starting up in Pune',
        body: [
          'Pune has an active start-up and small-business community across technology, manufacturing, food, education and services. Founders here need the same fundamentals anywhere: a viable model, clean finances, the right legal entity and a route to customers.',
          'The programme follows the official nine-module entrepreneurship syllabus and ends with a team business simulation and business-plan presentation.',
        ],
      },
      {
        heading: 'Which entrepreneurship programme fits you',
        body: ['Three programmes cover different stages of the journey. Choose by where you are today.'],
        bullets: [
          'Entrepreneurship training — the complete nine-module programme, from the business environment to a team business simulation and a business-plan presentation.',
          'Business start-up — turning an idea into a plan you can act on: idea assessment, business model, registration choices, basic finance and first customers.',
          'How to run a profitable small business — for people already trading: pricing, costs, cash flow and steady sales growth.',
        ],
      },
      { heading: 'Training format', body: [VENUE, 'Sessions are practical and discussion-based: you work on your own idea or business wherever possible, so the plan you leave with is one you can use.'] },
    ],
    faqs: [
      { q: 'Is this programme suitable for existing business owners?', a: 'Yes. Owners often join to strengthen finance, marketing and operations, and some choose How to Run a Profitable Small Business instead.' },
      { q: 'Do I need a business idea before joining?', a: 'No. Business start-up training begins with idea assessment, so you can join with an idea to test. A counsellor can suggest the right programme if you are still exploring.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/online-training',
    type: 'mode',
    intent: 'commercial',
    programmeSlugs: ['generalist', 'analytics', 'digital-marketing-with-ai', 'pg-diploma-clinical-research', 'data-analytics'],
    status: 'published',
    seo: {
      title: 'Online Practical Training',
      description: 'Live online practical training: HR, digital marketing, clinical research, data science and more, taught by industry trainers across India.',
      h1: 'Online Practical Training',
      primaryKeyword: 'online practical training',
      secondaryKeywords: ['online hr training in india', 'live online hr classes', 'online digital marketing course'],
    },
    hero: { eyebrow: 'Live online · Across India', lead: 'The same practical programmes as the Pune classroom, delivered as live interactive sessions you can join from anywhere in India.' },
    sections: [
      {
        heading: 'How online practical training works',
        body: [
          'Online batches are live and interactive, not pre-recorded courses. Trainers demonstrate tasks on screen, learners practise on the same sample data and formats, and doubts are resolved in session.',
          'Recorded session support is provided for revision, as listed on the official programme pages. Assignments and projects are submitted and reviewed through the student portal.',
        ],
        bullets: ['Live interactive sessions', 'Practice on real formats and tools', 'Recorded sessions for revision', 'Assignments reviewed by trainers', 'CV and interview preparation'],
      },
      {
        heading: 'What you need',
        body: ['A laptop or desktop with a stable internet connection, a headset and Microsoft Excel or an equivalent spreadsheet. Specific programmes may need free software, which the trainer helps you install.'],
      },
    ],
    faqs: [
      { q: 'Are online classes live or recorded?', a: 'Live. Recordings are provided for revision, but sessions are taught live with interaction.' },
      { q: 'Is the certificate different for online learners?', a: 'No. The programme completion certificate is the same for classroom and online learners who complete the programme.' },
    ],
    updatedAt: UPDATED,
  },
  {
    path: '/classroom-training-pune',
    type: 'mode',
    intent: 'local',
    location: 'pune',
    programmeSlugs: ['generalist', 'payroll', 'digital-marketing-with-ai', 'pharmacovigilance', 'entrepreneurship-training'],
    status: 'published',
    seo: {
      title: 'Classroom Training in Pune',
      description: 'Classroom practical training at the Baner, Pune centre: HR, digital marketing, clinical research, pharma, data science and entrepreneurship.',
      h1: 'Classroom Training in Pune',
      primaryKeyword: 'classroom training in pune',
      secondaryKeywords: ['offline hr classes in pune', 'practical training institute in pune'],
    },
    hero: { eyebrow: 'Classroom · Baner, Pune', lead: 'Learn face to face with trainers and a batch of peers at the HR Remedy India training centre in Baner, Pune.' },
    sections: [
      {
        heading: 'Why choose classroom training',
        body: [
          'Classroom training suits learners who want structure, immediate feedback and the energy of a batch. Practice happens side by side with the trainer, which helps with hands-on tasks such as payroll working, campaign set-up or data cleaning.',
          'The centre is in Baner, Pune. Visit the contact page for the address and call the training desk before visiting.',
        ],
        bullets: ['Face-to-face practice with trainers', 'Peer learning in small batches', 'Weekday and weekend batches', 'Same certificate as online'],
      },
    ],
    faqs: [{ q: 'Can I visit before enrolling?', a: 'Yes. Call the training desk to book a counselling visit.' }],
    updatedAt: UPDATED,
  },
];

/**
 * Review drafts (2026-12-17 keyword research, docs/seo-audit/TRAINING-KEYWORDS.csv). status 'draft' keeps them off
 * the site, the sitemap and search until management checks the facts and publishes them. Every statement below is
 * taken from the published programme records; nothing about fees, dates or outcomes is added.
 */
LANDING_PAGES.push(
  {
    path: '/training/hr/freshers',
    type: 'guide',
    intent: 'commercial',
    location: null,
    categorySlug: 'hr',
    programmeSlugs: ['generalist', 'payroll', 'pg-diploma-hrm', 'digital-hr'],
    status: 'draft',
    seo: {
      title: 'HR Practical Training for Freshers – Start an HR Career',
      description: 'HR practical training for freshers and recent graduates: recruitment, onboarding, payroll and HR operations practised on real formats. Classroom in Pune or online.',
      h1: 'HR practical training for freshers',
      primaryKeyword: 'hr training for freshers',
      secondaryKeywords: ['hr course for freshers', 'hr training for graduates', 'how to start a career in hr', 'hr jobs for freshers training'],
    },
    hero: { eyebrow: 'HR Practical Training · for freshers', lead: 'For graduates with no HR experience who want to learn the daily work of an HR executive before their first interview.' },
    sections: [
      {
        heading: 'Where freshers usually start',
        body: [
          'Freshers usually begin with HR Generalist Practical Training: recruitment, onboarding, employee records and day-to-day HR operations. Graduates who want a complete qualification choose the PG Diploma in Human Resource Management.',
          'Commerce graduates often add payroll, because payroll sits between HR and accounts. Employer requirements vary, so a counsellor helps you choose.',
        ],
        bullets: ['Sourcing and screening practice on job portals', 'Onboarding and employee record formats', 'Monthly payroll and statutory working in Excel', 'CV preparation and interview practice'],
      },
      {
        heading: 'Who it suits',
        body: ['Graduates and postgraduates (BBA, MBA HR, B.Com and others), with or without an MBA. Eligibility for each programme is confirmed by a counsellor.'],
      },
      {
        heading: 'Roles freshers prepare for',
        body: ['HR Executive or HR Generalist, Recruiter or Talent Acquisition Associate, and Payroll Executive. Placement assistance covers CV preparation, mock interviews and job openings shared with learners; no placement is guaranteed.'],
      },
    ],
    faqs: [
      { q: 'Can I join HR training without HR experience?', a: 'Yes. The HR Generalist and PG Diploma programmes are designed for graduates starting in HR. A counsellor confirms eligibility.' },
      { q: 'Is the training available online?', a: 'Yes. The HR programmes run as classroom batches in Baner, Pune and as live online sessions.' },
      { q: 'What is the fee?', a: 'The fee depends on the programme, batch and mode. Use “Request fee details” and the training desk will share the current fee.' },
    ],
    updatedAt: '2026-12-17',
  },
  {
    path: '/training/clinical-research/life-science-graduates',
    type: 'guide',
    intent: 'commercial',
    location: null,
    categorySlug: 'clinical-research',
    programmeSlugs: ['pg-diploma-clinical-research', 'clinical-data-management', 'pharmacovigilance', 'medical-coding'],
    status: 'draft',
    seo: {
      title: 'Clinical Research Practical Training for Life Science Graduates',
      description: 'Clinical research practical training for life science, pharmacy, nursing and allied-health graduates: trials, data management, pharmacovigilance and coding.',
      h1: 'Clinical research practical training for life science graduates',
      primaryKeyword: 'clinical research course for life science graduates',
      secondaryKeywords: ['clinical research after bsc', 'clinical research after b pharm', 'pharmacovigilance course for freshers', 'cdm course for life science graduates'],
    },
    hero: { eyebrow: 'Clinical Research Practical Training', lead: 'For life science and pharmacy graduates choosing between clinical trials, clinical data management, pharmacovigilance and medical coding.' },
    sections: [
      {
        heading: 'Choosing a clinical research area',
        body: ['The PG Diploma in Clinical Research covers the whole trial process. Graduates who already know their area can take a focused practical training: Clinical Data Management, Pharmacovigilance or Medical Coding.'],
      },
      {
        heading: 'How the training runs',
        body: [VENUE],
      },
    ],
    faqs: [
      { q: 'Which graduates can join?', a: 'Usually life-science, pharmacy, nursing, medical and allied-health graduates. Employer requirements vary by role, so a counsellor confirms eligibility.' },
      { q: 'What is the fee?', a: 'The fee depends on the programme, batch and mode. Use “Request fee details” and the training desk will share the current fee.' },
    ],
    updatedAt: '2026-12-17',
  },
);

// Keyword pillar pages (hr-practical-training, clinical-research-course, ...).
LANDING_PAGES.push(...PILLAR_PAGES, ...KEYWORD_PAGES);

export const PUBLISHED_LANDING_PAGES = LANDING_PAGES.filter((p) => p.status === 'published');
export const getLandingPage = (path: string) => LANDING_PAGES.find((p) => p.path === path);
/** True when the title and H1 of a page come from this repository (paths.ts or a keyword page), whatever the CMS holds. */
export const hasApprovedHeading = (path: string | null) => !!path && (!!approvedHeading(path) || [...PILLAR_PAGES, ...KEYWORD_PAGES].some((p) => p.path === publicPath(path)));
