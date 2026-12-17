import type { TrainingCategory } from '@hrri/shared';

const OFFICIAL = 'https://www.hrremedyindia.com/';

const COMMON_FAQS = [
  {
    q: 'Are fees published on the website?',
    a: 'Not yet. Fees depend on the programme, batch and training mode, so the training desk shares the current fee and any EMI options when you request it. You will not be asked to pay anything to receive fee details.',
  },
];

/** Six verified families (official training menu, checked 2026-12-14) + nine proposed families from the prototype (drafts). */
export const CATEGORIES: TrainingCategory[] = [
  {
    slug: 'hr',
    code: 'hr',
    name: 'HR Practical Training',
    shortName: 'Human Resources',
    intro: 'Recruitment, payroll, statutory compliance, analytics and the everyday work of an HR team, practised on the formats HR teams actually use.',
    description:
      'Practical HR training is the oldest and largest training family at HR Remedy India, which has worked in recruitment, payroll and HR services since 2007. Trainers bring the documents, registers and portals they use with client companies into the classroom, so learners practise sourcing candidates, building salary structures, preparing PF and ESIC working and running a mock payroll instead of only reading about them. Programmes range from the foundation HR Generalist Practical Training to master certifications in analytics, audit, payroll, compensation and benefits, performance management and HR business partnering.',
    eligibility:
      'Graduates and postgraduates (BBA, MBA HR, B.Com and others), with or without an MBA, and working professionals moving into HR. Eligibility for each programme is confirmed by a counsellor.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Practice on real HR formats and portals', 'Mock payroll in Excel', 'Weekend batches for working professionals'],
    careers: [
      { role: 'HR Executive / HR Generalist', work: 'Hiring support, onboarding, employee records and day-to-day HR operations.' },
      { role: 'Recruiter / Talent Acquisition Associate', work: 'Sourcing on job portals, screening, scheduling interviews and offers.' },
      { role: 'Payroll Executive', work: 'Attendance inputs, salary structures, payroll processing and statutory deductions.' },
      { role: 'HR Analyst', work: 'HR dashboards, attrition and hiring metrics, and reports for managers.' },
    ],
    image: 'classroom-batch',
    accent: '#066246',
    status: 'published',
    order: 1,
    officialUrl: `${OFFICIAL}hr-training-courses-in-pune/`,
    seo: {
      title: 'HR Practical Training & Certification | HR Remedy India',
      description:
        'Practical HR training since 2007: HR generalist, payroll, HR analytics, HR audit and HRBP certification. Classroom in Pune or live online. Talk to a counsellor.',
      h1: 'Practical HR training in Pune and online',
      primaryKeyword: 'practical hr training',
      secondaryKeywords: ['hr training', 'hr courses', 'hr certification courses', 'online hr training in india', 'hr courses with placement assistance'],
    },
    faqs: [
      { q: 'Do I need an MBA in HR to join practical HR training?', a: 'No. The official programme pages state that graduates with or without an MBA can join, as can working professionals moving into HR.' },
      { q: 'Which HR programme should a fresher start with?', a: 'Most freshers start with HR Generalist Practical Training because it covers recruitment, core HR, payroll, statutory compliance and labour law basics. Specialisations such as HR analytics or payroll can follow.' },
      { q: 'Is there a weekend batch?', a: 'Weekend batches for working professionals are listed on the official site. A counsellor confirms which weekday and weekend batches are open.' },
      ...COMMON_FAQS,
    ],
  },
  {
    slug: 'digital-marketing',
    code: 'dm',
    name: 'Digital Marketing Practical Training',
    shortName: 'Digital Marketing',
    intro: 'SEO, social media, Google and Meta ads, analytics and AI tools, learned by planning and running real campaign formats.',
    description:
      'Digital marketing training at HR Remedy India covers the channels a marketing team or agency manages every week: search engine optimisation, social media, paid search and social ads, email and content, analytics and, increasingly, AI tools for research and content. Learners plan campaigns, write ad copy, read reports and build a portfolio of work. Business owners can apply what they learn to their own brand during the programme.',
    eligibility: 'Students, graduates, job seekers, working professionals, business owners, and people returning after a career break. No coding is required.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Live projects and case studies', 'Campaign simulations', 'Recorded session support'],
    careers: [
      { role: 'Digital Marketing Executive', work: 'Runs day-to-day campaigns across search, social and email.' },
      { role: 'SEO Executive', work: 'Keyword research, on-page fixes, content briefs and ranking reports.' },
      { role: 'Performance / PPC Executive', work: 'Manages Google and Meta ad campaigns against cost and conversion targets.' },
      { role: 'Social Media Executive', work: 'Plans content calendars, publishes posts and reports engagement.' },
    ],
    image: 'learners-office-group',
    accent: '#0f6e64',
    status: 'published',
    order: 2,
    officialUrl: `${OFFICIAL}digital-marketing/`,
    seo: {
      title: 'Digital Marketing Practical Training with AI | HR Remedy',
      description:
        'Practical digital marketing training with AI tools: SEO, Google Ads, Meta Ads, social media and analytics. Classroom in Pune or live online with live projects.',
      h1: 'Practical digital marketing training with AI',
      primaryKeyword: 'practical digital marketing training',
      secondaryKeywords: ['digital marketing training', 'digital marketing course online', 'digital marketing certification'],
    },
    faqs: [
      { q: 'Do I need a technical background for digital marketing?', a: 'No. The training starts from the basics. Comfort with a computer, the internet and spreadsheets is enough to begin.' },
      { q: 'Can business owners join?', a: 'Yes. The official programme page lists business owners as a key audience, and they can work on their own brand during the programme.' },
      ...COMMON_FAQS,
    ],
  },
  {
    slug: 'clinical-research',
    code: 'cr',
    name: 'Clinical Research Practical Training',
    shortName: 'Clinical Research',
    intro: 'Clinical trials, data management, drug safety, medical coding, regulatory affairs and medical writing, explained in the order a medicine reaches patients.',
    description:
      'Clinical research training covers how new medicines are tested on people safely and ethically, and the specialist jobs that support that work. The official programme combines classroom or online theory with a practical phase, and covers seven areas: introduction to clinical research, trial monitoring, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding. Each specialisation also runs as a focused programme.',
    eligibility: 'Usually life-science, pharmacy, nursing, medical and allied-health graduates. Employer requirements vary by role, so a counsellor confirms eligibility.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Case-based learning on study documents', 'Practical phase (details confirmed by the training desk)'],
    careers: [
      { role: 'Clinical Research Coordinator', work: 'Supports trial sites: participant visits, consent records and study documents.' },
      { role: 'Drug Safety Associate', work: 'Collects, assesses and reports adverse events.' },
      { role: 'Clinical Data Associate', work: 'Enters, cleans and validates trial data.' },
      { role: 'Medical Coder', work: 'Converts diagnoses and procedures into standard medical codes.' },
    ],
    image: 'learners-with-certificates',
    accent: '#23734a',
    status: 'published',
    order: 3,
    officialUrl: `${OFFICIAL}post-graduate-diploma-in-clinical-research/`,
    seo: {
      title: 'Clinical Research Training & Certification | HR Remedy',
      description:
        'Practical clinical research training: clinical trials, CDM, pharmacovigilance, medical coding, regulatory affairs and medical writing. Pune classroom or online.',
      h1: 'Practical clinical research training',
      primaryKeyword: 'clinical research training',
      secondaryKeywords: ['clinical research course', 'clinical research certification', 'clinical research course online'],
    },
    faqs: [
      { q: 'Who usually joins clinical research training?', a: 'Pharmacy, life-science, nursing, medical and allied-health graduates. Some roles, such as medical coding, also accept other science graduates; employers set their own requirements.' },
      { q: 'Is there a practical phase?', a: 'The official programme page describes a theory phase followed by a practical phase. The training desk confirms the current arrangement for each batch before you enrol.' },
      ...COMMON_FAQS,
    ],
  },
  {
    slug: 'pharmaceutical',
    code: 'pharma',
    name: 'Pharmaceutical Practical Training',
    shortName: 'Pharmaceutical',
    intro: 'Pharma sales and marketing, brand management, quality control and assurance, and manufacturing, for pharmacy and science graduates.',
    description:
      'Pharmaceutical training prepares pharmacy and science graduates for the commercial and plant-side roles in the industry: selling and marketing medicines responsibly, managing a pharma brand, testing and assuring quality, and working on a manufacturing floor. Training is practical and built around the documents and decisions each role deals with.',
    eligibility: 'B.Pharm, M.Pharm, D.Pharm, B.Sc and M.Sc graduates, and professionals already in pharma roles. A counsellor confirms eligibility for each programme.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Case studies from pharma operations', 'Document and SOP practice'],
    careers: [
      { role: 'Medical Representative / Pharma Sales Executive', work: 'Promotes products ethically to doctors, chemists and hospitals.' },
      { role: 'Product / Brand Executive', work: 'Supports brand plans, launches and market tracking.' },
      { role: 'QC / QA Executive', work: 'Tests samples, reviews documents and supports audits.' },
      { role: 'Production Officer', work: 'Runs manufacturing batches and maintains batch records.' },
    ],
    image: 'workshop-venue-group',
    accent: '#7a5a22',
    status: 'published',
    order: 4,
    officialUrl: `${OFFICIAL}pharmaceutical-practical-training/`,
    seo: {
      title: 'Pharmaceutical Training for Pharmacy & Science Graduates',
      description:
        'Practical pharmaceutical training in Pune and online: pharma sales and marketing, brand management, QC and QA, and production. For B.Pharm and science graduates.',
      h1: 'Practical pharmaceutical training for pharmacy and science graduates',
      primaryKeyword: 'pharmaceutical training',
      secondaryKeywords: ['pharma courses', 'pharmaceutical courses after b pharm', 'pharma industry training'],
    },
    faqs: [
      { q: 'Which pharmaceutical programme suits a B.Pharm graduate?', a: 'It depends on the role you want. Sales and brand roles suit people who enjoy communication; QC, QA and production roles suit people who prefer laboratory and plant work. A counsellor can help you choose.' },
      ...COMMON_FAQS,
    ],
  },
  {
    slug: 'data-science',
    code: 'ds',
    name: 'Data Science & AI Practical Training',
    shortName: 'Data Science & AI',
    intro: 'Python, data analytics, machine learning, deep learning and generative AI, practised on projects with real datasets.',
    description:
      'Data science training moves from Python and data preparation through analytics and visualisation to machine learning, deep learning and generative AI. The official curriculum lists 27 topics, from data-analytics thinking and data mining to recommender systems and applications of generative AI. Learners build projects such as predictive models, sentiment analysis and data-cleaning pipelines to show employers.',
    eligibility: 'Graduates in engineering, science, commerce, mathematics or statistics, and working professionals. Comfort with numbers helps; programming is taught from the start.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Projects on real datasets', 'Notebook-based practice'],
    careers: [
      { role: 'Data Analyst', work: 'Cleans data, builds dashboards and answers business questions.' },
      { role: 'Data Scientist', work: 'Builds and evaluates predictive models.' },
      { role: 'Machine Learning Engineer', work: 'Trains, deploys and monitors models.' },
      { role: 'Business Analyst', work: 'Turns data into recommendations for business teams.' },
    ],
    image: 'batch-group-office',
    accent: '#1f5f8b',
    status: 'published',
    order: 5,
    officialUrl: `${OFFICIAL}data-science/`,
    seo: {
      title: 'Practical Data Science & AI Training | HR Remedy India',
      description:
        'Practical data science training: Python, data analytics, machine learning, deep learning and generative AI with projects. Classroom in Pune or live online.',
      h1: 'Practical data science and AI training',
      primaryKeyword: 'practical data science training',
      secondaryKeywords: ['data science course', 'data science course online', 'data science certification'],
    },
    faqs: [
      { q: 'How long does data science training take?', a: 'The official data science pages describe a duration of 3 to 6 months, depending on the programme and pace. A counsellor confirms the duration for your batch.' },
      { q: 'Do I need to know programming?', a: 'No. Python is taught from the basics. Comfort with numbers and logical thinking helps.' },
      ...COMMON_FAQS,
    ],
  },
  {
    slug: 'entrepreneurship',
    code: 'ent',
    name: 'Entrepreneurship Practical Training',
    shortName: 'Entrepreneurship',
    intro: 'Turn an idea into a business plan: business models, finance, legal setup, funding, marketing, operations and a business simulation.',
    description:
      'The Entrepreneurship Development Programme is organised into nine modules totalling around 130 hours on the official syllabus: an overview of entrepreneurship, the business environment, accounting and finance for entrepreneurs, building a legal foundation, fundraising and valuation, marketing strategy and team, operations, an entrepreneurship simulation in which teams run competing companies, and a final business-plan presentation.',
    eligibility: 'Aspiring founders, small-business owners, family-business successors, students and professionals planning a venture.',
    methods: ['Classroom training in Pune', 'Live online sessions', 'Business simulation in teams', 'Business plan presentation'],
    careers: [
      { role: 'Founder / Co-founder', work: 'Plans, funds and launches a new venture.' },
      { role: 'Small-business owner', work: 'Runs and grows an existing business with better planning and numbers.' },
      { role: 'Family-business successor', work: 'Takes on operations, finance and growth decisions.' },
    ],
    image: 'batch-group-selfie',
    accent: '#b4441c',
    status: 'published',
    order: 6,
    officialUrl: `${OFFICIAL}entrepreneurship-development-program/`,
    seo: {
      title: 'Entrepreneurship Practical Training | HR Remedy India',
      description:
        'A practical entrepreneurship development programme: business models, finance, legal setup, funding, marketing and a team business simulation. Pune or online.',
      h1: 'Entrepreneurship development training',
      primaryKeyword: 'entrepreneurship development program',
      secondaryKeywords: ['business startup course in pune', 'entrepreneurship course', 'startup training'],
    },
    faqs: [
      { q: 'Do I need a business idea before joining?', a: 'No. The first modules cover idea identification and assessment, so you can join with an idea or to find one.' },
      { q: 'What is the business simulation?', a: 'According to the official syllabus, the batch is divided into teams and each team runs a company, competing against the others. It takes about 20 hours.' },
      ...COMMON_FAQS,
    ],
  },
  ...proposedFamilies(),
];

/** Families that appear only in the prototype. Drafts until management confirms availability. */
function proposedFamilies(): TrainingCategory[] {
  const list: [string, string, string, string, string][] = [
    ['finance', 'fin', 'Finance Practical Training', 'Finance', 'Accounting, financial statements, budgeting, GST and financial modelling, practised in Excel on realistic business data.'],
    ['supply-chain-management', 'scm', 'Supply Chain Management Practical Training', 'Supply Chain', 'Procurement, inventory, warehousing, logistics and planning, practised on realistic sample data.'],
    ['marketing', 'mkt', 'Marketing Practical Training', 'Marketing', 'Market research, positioning, campaigns and sales planning behind every brand, online and offline.'],
    ['operations-management', 'ops', 'Operations Management Practical Training', 'Operations', 'Process, quality, planning and productivity for service and manufacturing operations.'],
    ['healthcare-management', 'hcm', 'Healthcare Management Practical Training', 'Healthcare Management', 'Hospital operations, patient services, quality and healthcare administration.'],
    ['international-business', 'ib', 'International Business Practical Training', 'International Business', 'Export-import documentation, trade finance, logistics and global market entry.'],
    ['information-technology', 'it', 'Information Technology Practical Training', 'Information Technology', 'Programming, databases, web development and IT support skills for entry-level IT roles.'],
    ['artificial-intelligence', 'ai', 'Artificial Intelligence Technology Practical Training', 'AI Technology', 'Applied AI: machine learning, large language models, retrieval and automation workflows.'],
    ['cloud-technology', 'cloud', 'Cloud Technology Practical Training', 'Cloud Technology', 'Linux, networking, containers, CI/CD, infrastructure as code and monitoring.'],
  ];
  return list.map(([slug, code, name, shortName, intro], i) => ({
    slug,
    code,
    name,
    shortName,
    intro,
    description: `${intro} This training area appeared in the approved prototype but is not yet listed on the official HR Remedy India training menu. It stays unpublished until management confirms trainers, syllabus and availability.`,
    eligibility: 'To be confirmed by management.',
    methods: [],
    careers: [],
    image: 'classroom-batch',
    accent: '#414843',
    status: 'draft',
    order: 20 + i,
    seo: {
      title: `${name} | HR Remedy India`,
      description: intro,
      h1: name,
      primaryKeyword: `${shortName.toLowerCase()} training`,
      secondaryKeywords: [],
      noindex: true,
    },
    faqs: [],
  }));
}

export const PUBLISHED_CATEGORIES = CATEGORIES.filter((c) => c.status === 'published');
export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
