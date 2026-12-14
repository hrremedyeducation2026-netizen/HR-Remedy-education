import type { Article } from '@hrri/shared';

export const AUTHORS = {
  'training-desk': {
    name: 'HR Remedy India Training Desk',
    bio: 'The training and counselling team at HR Remedy India, which has delivered practical training in Pune since 2007. Articles are reviewed by trainers in the relevant field before publication.',
  },
} as const;

export const BLOG_CATEGORIES = [
  { slug: 'hr-careers', name: 'HR careers' },
  { slug: 'interview-preparation', name: 'Interview preparation' },
  { slug: 'clinical-research-careers', name: 'Clinical research careers' },
  { slug: 'digital-marketing-careers', name: 'Digital marketing careers' },
  { slug: 'learning', name: 'Learning and career switching' },
] as const;

export const ARTICLES: Article[] = [
  {
    slug: 'what-does-an-hr-generalist-do',
    category: 'hr-careers',
    title: 'What does an HR generalist do? Responsibilities, skills and a typical week',
    excerpt: 'An HR generalist handles hiring support, employee records, payroll inputs, compliance and employee questions. Here is what the role involves day to day and the skills it needs.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['hr/generalist', 'hr/payroll', 'hr/pg-diploma-hrm'],
    body: [
      {
        heading: 'The short answer',
        paragraphs: [
          'An HR generalist looks after most of the people-related work in an organisation rather than specialising in one area. In a small or mid-sized company, the generalist may be the entire HR function. In a larger one, generalists usually support a site, a department or a business unit and work with specialists in payroll, recruitment or learning.',
          'Because the role is broad, it is the most common entry point into human resources for freshers and career switchers.',
        ],
      },
      {
        heading: 'Core responsibilities',
        paragraphs: ['The exact mix depends on the organisation, but most HR generalist roles include the following areas.'],
        bullets: [
          'Recruitment support: posting jobs, sourcing on portals, screening CVs, scheduling interviews and following up offers.',
          'Joining and records: collecting documents, issuing letters, opening employee files and keeping records current.',
          'Attendance and payroll inputs: checking attendance and leave, preparing payroll inputs and answering salary questions.',
          'Statutory compliance: supporting Provident Fund, ESI, Professional Tax and related registrations and filings with payroll or consultants.',
          'Employee relations: handling queries and grievances, and supporting disciplinary processes according to policy.',
          'Exit formalities: resignations, exit interviews, clearances and full-and-final settlement inputs.',
        ],
      },
      {
        heading: 'A typical week',
        paragraphs: [
          'A Monday might start with new joiners: verifying documents, completing joining forms and arranging induction. Mid-week often goes to recruitment — screening profiles from a job portal, coordinating interviews with managers, and sending offer letters once approved.',
          'Toward the end of the month the focus shifts to payroll inputs: reconciling attendance, approving leave, recording new joiners and exits and passing the data to payroll. Between these, the generalist answers employee questions, updates policies and keeps files audit-ready.',
        ],
      },
      {
        heading: 'Skills that matter',
        paragraphs: ['Employers look for a mix of process knowledge, tool skills and judgement.'],
        bullets: [
          'Working knowledge of recruitment, core HR, payroll and statutory compliance.',
          'Comfort with Microsoft Excel: lookups, pivot tables and clean registers.',
          'Clear written communication for letters, emails and policies.',
          'Discretion with confidential employee information.',
          'Organisation: many tasks run on monthly deadlines.',
        ],
      },
      {
        heading: 'How to prepare for the role',
        paragraphs: [
          'Most generalist interviews test whether you can actually do the work: explaining a CTC break-up, describing how you would close a requirement, or walking through joining documentation. Practising those tasks on real formats is the fastest way to prepare.',
          'HR Generalist Practical Training covers recruitment, core HR administration, payroll management, statutory compliance and labour law basics, and is published as 100+ hours of learning.',
        ],
      },
    ],
    faqs: [
      { q: 'Is HR generalist a good role for freshers?', a: 'It is the most common entry role in HR because it exposes you to every area of the function before you specialise.' },
      { q: 'Do HR generalists need an MBA?', a: 'Many employers accept graduates with practical HR skills. Some larger organisations prefer an MBA or PG diploma in HR for certain roles.' },
    ],
    seo: {
      title: 'What Does an HR Generalist Do? Roles, Skills & Typical Week',
      description: 'HR generalist responsibilities explained: recruitment support, joining and records, payroll inputs, compliance, employee relations and exits, plus key skills.',
      h1: 'What does an HR generalist do?',
      primaryKeyword: 'hr generalist roles and responsibilities',
      secondaryKeywords: ['hr generalist job description', 'hr generalist skills'],
    },
  },
  {
    slug: 'hr-interview-questions-for-freshers',
    category: 'interview-preparation',
    title: 'HR interview questions for freshers, with how to answer them',
    excerpt: 'The questions HR recruiters and HR managers commonly ask freshers applying for HR executive and recruiter roles, and what a strong answer covers.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['hr/generalist', 'hr/pg-diploma-hrm'],
    body: [
      {
        heading: 'How HR interviews for freshers are structured',
        paragraphs: [
          'Interviews for HR executive, HR generalist and recruiter roles usually combine three kinds of question: questions about you and your motivation, questions that test HR knowledge, and practical questions that ask you to explain how you would do a task.',
          'Practical questions are where freshers most often struggle, because theory alone does not prepare you to explain a process step by step.',
        ],
      },
      {
        heading: 'Questions about you',
        paragraphs: ['Keep answers specific and short. Link your background to HR work.'],
        bullets: [
          'Why do you want to work in HR? — Mention a concrete reason: an internship, a project, or the kind of work you enjoy, such as coordinating people and processes.',
          'What do you know about our company? — Show you have read about its business, size and hiring needs.',
          'Where do you see yourself in a few years? — Name a direction (recruitment, HR operations, analytics) and how this role helps you build toward it.',
        ],
      },
      {
        heading: 'HR knowledge questions',
        paragraphs: ['Interviewers check that you understand the basics accurately.'],
        bullets: [
          'What is the difference between CTC, gross salary and net salary?',
          'What are PF and ESI, and who contributes to them?',
          'What happens in onboarding, and which documents are collected?',
          'What is the employee lifecycle?',
          'What is full-and-final settlement?',
        ],
      },
      {
        heading: 'Practical questions',
        paragraphs: [
          'Practical questions sound like: “How would you close an urgent requirement for five sales executives?” or “An employee says their salary is short this month. What do you check?” A strong answer walks through steps in order, mentions the documents or tools you would use, and shows judgement about when to escalate.',
          'For a salary query, for example, you might check attendance and leave records, loss-of-pay days, any new deductions, and the payslip calculation, then explain the finding to the employee and correct the next payroll if needed.',
        ],
      },
      {
        heading: 'How to prepare',
        paragraphs: [
          'Write short answers to the knowledge questions, then practise the practical ones aloud. If possible, practise on real formats — a sample salary register, a joining checklist, a job description — so you can describe them confidently.',
          'The free Mock Interview Practice tool on this site lets you rehearse HR questions with a timer, and HR Generalist Practical Training includes interview preparation.',
        ],
      },
    ],
    seo: {
      title: 'HR Interview Questions for Freshers – With Answer Tips',
      description: 'Common HR interview questions for freshers applying to HR executive and recruiter roles, with what a strong answer covers and how to practise.',
      h1: 'HR interview questions for freshers',
      primaryKeyword: 'hr interview questions for freshers',
      secondaryKeywords: ['hr interview preparation', 'hr executive interview questions'],
    },
  },
  {
    slug: 'payroll-career-path',
    category: 'hr-careers',
    title: 'Payroll career path: from payroll executive to payroll manager',
    excerpt: 'Payroll sits between HR, finance and compliance. This guide explains the roles along a payroll career path and the skills each step requires.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['hr/payroll', 'hr/global-payroll', 'hr/compensation-benefits'],
    body: [
      {
        heading: 'Why payroll is a distinct career',
        paragraphs: [
          'Payroll professionals make sure every employee is paid correctly and on time, and that statutory deductions and filings are accurate. Errors are visible immediately — to employees and to authorities — so organisations value people who can run payroll reliably.',
          'Payroll roles exist inside HR teams, finance teams and payroll outsourcing providers, which gives the career more than one route forward.',
        ],
      },
      {
        heading: 'Typical steps on the path',
        paragraphs: ['Titles vary between organisations, but the progression usually looks like this.'],
        bullets: [
          'Payroll executive or associate: collects attendance and leave inputs, processes monthly payroll, prepares payslips and registers.',
          'Senior payroll executive: handles statutory working and filings, full-and-final settlements and reconciliations.',
          'Payroll lead or specialist: owns payroll for a business or a group of clients, manages audits and process improvement.',
          'Payroll manager: responsible for payroll policy, controls, vendor management and reporting to finance and HR leadership.',
          'Global payroll roles: coordinate payroll across countries with in-country partners.',
        ],
      },
      {
        heading: 'Skills at each step',
        paragraphs: [
          'Early roles depend on accuracy with Excel and a solid understanding of salary structures and statutory deductions. Later roles add reconciliation, controls, process design and communication with finance and auditors.',
          'Knowledge of payroll software helps, but employers usually expect you to learn their specific system on the job; understanding the underlying calculation matters more.',
        ],
      },
      {
        heading: 'How to start',
        paragraphs: [
          'Commerce, HR and management graduates commonly enter as payroll executives. Practice with a complete monthly payroll — from attendance to payslip and statutory working — is the most convincing preparation for interviews.',
        ],
      },
    ],
    seo: {
      title: 'Payroll Career Path in India – Roles, Skills and Next Steps',
      description: 'The payroll career path explained: payroll executive, senior executive, payroll lead, payroll manager and global payroll roles, with the skills for each step.',
      h1: 'Payroll career path',
      primaryKeyword: 'payroll career path',
      secondaryKeywords: ['payroll executive career', 'how to become a payroll manager'],
    },
  },
  {
    slug: 'pharmacovigilance-career-guide',
    category: 'clinical-research-careers',
    title: 'Pharmacovigilance careers: what drug safety associates do and how to start',
    excerpt: 'Pharmacovigilance teams monitor the safety of medicines. Learn what a drug safety associate does, who the role suits and how graduates prepare.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['clinical-research/pharmacovigilance', 'clinical-research/pg-diploma-clinical-research'],
    body: [
      {
        heading: 'What pharmacovigilance is',
        paragraphs: [
          'Pharmacovigilance is the science and set of activities for detecting, assessing, understanding and preventing adverse effects of medicines. Every marketed medicine continues to be monitored, because some side effects only become visible once many people use it.',
          'Pharmaceutical companies, contract research organisations and specialist service providers all run pharmacovigilance teams.',
        ],
      },
      {
        heading: 'What a drug safety associate does',
        paragraphs: ['Entry roles are usually called drug safety associate, pharmacovigilance associate or case processor.'],
        bullets: [
          'Receives safety reports from patients, healthcare professionals, literature and studies.',
          'Checks whether a report is a valid case and enters it into a safety database.',
          'Codes medical terms using standard dictionaries.',
          'Writes a case narrative summarising what happened.',
          'Works to strict reporting timelines set by regulations.',
        ],
      },
      {
        heading: 'Who the role suits',
        paragraphs: [
          'Pharmacy, life-science, nursing and other health-science graduates commonly join pharmacovigilance. The work rewards attention to detail, medical understanding and clear writing. Employers set their own eligibility criteria, so check each job description.',
        ],
      },
      {
        heading: 'How to prepare',
        paragraphs: [
          'Interviews often test whether you understand the case lifecycle and can recognise the minimum criteria for a valid case. Practising on sample case forms and writing narratives builds the confidence to answer practical questions.',
          'Pharmacovigilance is also one module of the PG Diploma in Clinical Research, which suits learners who want to understand the wider clinical research landscape before specialising.',
        ],
      },
    ],
    seo: {
      title: 'Pharmacovigilance Career Guide – Drug Safety Associate Role',
      description: 'What pharmacovigilance is, what a drug safety associate does day to day, who the role suits and how pharmacy and life-science graduates prepare.',
      h1: 'Pharmacovigilance careers',
      primaryKeyword: 'pharmacovigilance career',
      secondaryKeywords: ['drug safety associate job', 'pharmacovigilance jobs for freshers'],
    },
  },
  {
    slug: 'practical-training-vs-theory',
    category: 'learning',
    title: 'Practical training vs theoretical education: what employers actually test',
    excerpt: 'Degrees teach concepts; first jobs test whether you can do the work. Here is how practical training complements a degree and how to judge a programme.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['hr/generalist', 'digital-marketing/digital-marketing-with-ai', 'data-science/data-analytics'],
    body: [
      {
        heading: 'The gap between a degree and a first job',
        paragraphs: [
          'A degree builds understanding: what HR management is for, how markets work, how drugs are developed. A first job asks a narrower question: can you do this task correctly, on our formats, by Friday?',
          'Practical training exists to close that gap. It does not replace a degree; it complements it with repetition on real tasks.',
        ],
      },
      {
        heading: 'What practical training looks like',
        paragraphs: ['Good practical training has a few recognisable features.'],
        bullets: [
          'Tasks are taught on the formats used at work: registers, portals, dashboards, case forms.',
          'You repeat a task until you can do it without help, then apply it to a new case.',
          'Trainers have done the work themselves and can explain the exceptions.',
          'The programme ends with a project you can talk about in interviews.',
        ],
      },
      {
        heading: 'How to judge a programme',
        paragraphs: ['Before enrolling anywhere, ask these questions and expect specific answers.'],
        bullets: [
          'Which tasks will I do myself, and on what data?',
          'Who are the trainers and what work do they do?',
          'What is the published syllabus and duration?',
          'What exactly does placement assistance include — and what does it not include?',
          'What is the full fee, and what is included?',
        ],
      },
      {
        heading: 'A balanced view',
        paragraphs: [
          'No training programme can guarantee a job: employers make hiring decisions. What practical training can do is make you more confident and more convincing in interviews, because you can describe the work from experience.',
        ],
      },
    ],
    seo: {
      title: 'Practical Training vs Theory – What Employers Actually Test',
      description: 'How practical training complements a degree, what good practical training looks like, and the questions to ask before you enrol in any programme.',
      h1: 'Practical training vs theoretical education',
      primaryKeyword: 'practical training vs theoretical education',
      secondaryKeywords: ['why practical training is important', 'job oriented training'],
    },
  },
  {
    slug: 'seo-interview-questions',
    category: 'digital-marketing-careers',
    title: 'SEO interview questions for freshers and how to prepare',
    excerpt: 'Common SEO interview questions on crawling, keywords, on-page and technical SEO, with what a good answer shows and how to build a small portfolio.',
    author: 'training-desk',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-14',
    status: 'published',
    relatedProgrammes: ['digital-marketing/seo', 'digital-marketing/digital-marketing-with-ai'],
    body: [
      {
        heading: 'What SEO interviews test',
        paragraphs: [
          'Interviews for SEO executive roles check three things: whether you understand how search engines work, whether you can do the core tasks, and whether you can explain results honestly. Many interviewers also ask to see work — an audit, a keyword plan or a site you improved.',
        ],
      },
      {
        heading: 'Fundamentals questions',
        paragraphs: ['Expect to explain these in your own words.'],
        bullets: [
          'How do search engines crawl, index and rank pages?',
          'What is search intent, and how does it affect the page you create?',
          'What is the difference between on-page, off-page and technical SEO?',
          'What does a canonical tag do?',
          'What are Core Web Vitals?',
        ],
      },
      {
        heading: 'Practical questions',
        paragraphs: [
          'A typical practical question is: “Traffic to our blog dropped by 30% last month. What would you check?” A good answer moves from measurement (is tracking intact? which pages dropped?) to causes (indexing issues, technical changes, ranking changes, seasonality) and only then to fixes.',
          'Another common question asks you to pick a primary keyword for a page and justify it by intent, not just by volume.',
        ],
      },
      {
        heading: 'Build a small portfolio',
        paragraphs: [
          'Run a short audit of a real website (with permission, or your own), write a keyword plan for one topic, and track a few changes in Search Console. Being able to walk through real work is often more persuasive than certificates alone.',
        ],
      },
    ],
    seo: {
      title: 'SEO Interview Questions for Freshers – How to Prepare',
      description: 'SEO interview questions on crawling, indexing, intent, canonicals and Core Web Vitals, with practical scenarios and how to build a small SEO portfolio.',
      h1: 'SEO interview questions for freshers',
      primaryKeyword: 'seo interview questions for freshers',
      secondaryKeywords: ['seo interview preparation', 'seo executive interview questions'],
    },
  },
];

export const PUBLISHED_ARTICLES = ARTICLES.filter((a) => a.status === 'published');
export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
