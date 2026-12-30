import type { LandingPage } from '@hrri/shared';
import { HR_COUNT, HR_COUNT_CAPITAL } from './live-count';
import { keywordPath } from './paths';
import { PROGRAMMES } from './programmes';

const UPDATED = '2026-12-23';

/**
 * One keyword = one page (owner's requirement, 2026-12-23). Every keyword in the HR and clinical research keyword
 * sheets that had no page of its own gets one, at the address paths.ts derives from the keyword. The H1 and the SEO title are the keyword and
 * nothing else. Each page answers its phrase from its own angle: do not copy a body
 * between pages. Facts come only from the published programme records: no fees, no placement numbers, no accreditation.
 */

const HR_WHO = 'Graduates and postgraduates can join, with or without an MBA, as can working professionals moving into HR. A counsellor confirms eligibility for each programme.';
const CR_WHO = 'Learners are usually life-science, pharmacy, nursing, medical and allied-health graduates. Employer requirements vary by role, so a counsellor confirms eligibility for your degree.';
const VENUE = 'Classroom batches run from the training centre at 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.';
const ONLINE = 'The same programme can be attended as live online sessions.';
const CERT = 'After the training and assessments you receive a programme completion certificate from HR Remedy India. It is a training certificate, not a university degree or a licence from an external body.';
const FEES = 'Fees and batch dates are not published on this page; a counsellor confirms them when you enquire.';
const SUPPORT = 'Placement assistance covers CV preparation, interview practice and job-portal guidance. It does not promise a job or a salary.';
const PHASE = 'The clinical research diploma has about 2 months of theory followed by about 4 months of practical training. The training desk confirms the format of the practical phase for each batch.';

const modules = (slug: string) => PROGRAMMES.find((p) => p.slug === slug)!.modules.map((m) => m.title);
const s = (heading: string, body: string | string[], bullets?: string[]) => ({ heading, body: [body].flat(), ...(bullets ? { bullets } : {}) });

interface Draft {
  description: string;
  eyebrow: string;
  lead: string;
  programmes: string[];
  sections: LandingPage['sections'];
  faqs: [string, string][];
  related: string[];
}
const make = (categorySlug: string) => (keyword: string, d: Draft): LandingPage => {
  const local = /\b(pune|baner)\b/i.test(keyword);
  return {
    path: keywordPath(keyword),
    type: local ? 'location' : 'guide',
    intent: local ? 'local' : 'commercial',
    ...(local ? { location: 'pune' } : {}),
    categorySlug,
    programmeSlugs: d.programmes,
    status: 'published',
    seo: { title: keyword, description: d.description, h1: keyword, primaryKeyword: keyword.toLowerCase(), secondaryKeywords: [] },
    hero: { eyebrow: d.eyebrow, lead: d.lead },
    sections: d.sections,
    faqs: d.faqs.map(([q, a]) => ({ q, a })),
    related: d.related,
    updatedAt: UPDATED,
  };
};
const hr = make('hr');
const cr = make('clinical-research');

const HR_PAGES: LandingPage[] = [
  // ───────────────────────── General HR ─────────────────────────
  hr('HR Training', {
    description: 'HR training explained: the five working areas of an HR team, the tasks you practise in each, who can join and how to move from basics to a specialism.',
    eyebrow: 'Recruitment · Core HR · Payroll · Compliance',
    lead: 'HR training prepares you for the work an HR team does each day: hiring people, keeping their records, paying them correctly and following labour law. This page explains what that work involves and how the training covers it.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll', 'analytics'],
    sections: [
      s('The five areas HR training covers', 'The HR Generalist programme is the usual starting point. These are the hours for each area.', ['Recruitment and selection: 20 hours', 'HR operations, administration and core HR: 22 hours', 'Payroll and statutory compliance: 24 hours', 'Labour laws: 2 hours', 'Prevention of Sexual Harassment (POSH): 2 hours']),
      s('What you do in the training', 'You work on the formats an HR desk uses, and a trainer reviews the result.', ['Source candidates on job portals with Boolean search', 'Prepare joining documents and employee files', 'Turn attendance and leave into a mock payroll in Excel', 'Work out EPF and ESIC on sample data']),
      s('From basics to a specialism', ['Once the core work is familiar, you can go deeper into one area. Payroll suits people who like accuracy and rules. Analytics suits people who like data. HR audit and HR business partnering suit those with some experience.', 'A graduate who wants the full range in one programme can take the PG diploma instead.']),
      s('Who HR training is for', [HR_WHO, FEES]),
    ],
    faqs: [
      ['What is HR training?', 'It is structured teaching in the work of a human resources team: recruitment, employee records, payroll, statutory compliance and labour law.'],
      ['Do I need HR experience first?', 'No. HR Generalist training starts from the basics and suits freshers as well as people changing career.'],
      ['How long does it take?', 'It depends on the programme. HR Generalist training is the shorter route, with five modules, and the PG Diploma in Human Resource Management has ten. The training desk gives you the schedule of the current batch.'],
    ],
    related: ['/hr-training-courses', '/hr-training-pune', '/hr-training-online-classes', '/hr-practical-training', '/hr-courses'],
  }),
  hr('HR Training Courses', {
    description: 'HR training courses matched to your career stage: a first course for freshers, a diploma for graduates and master certifications for working HR staff.',
    eyebrow: 'Choose by career stage',
    lead: 'HR training courses differ mostly in how much experience they expect. Use this page to match a course to your stage: starting out, qualifying fully, specialising or preparing to lead.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll', 'audit', 'hr-business-partner', 'advanced-hr-practices'],
    sections: [
      s('Starting out', 'HR Generalist training covers recruitment, core HR, payroll, compliance and labour law. It gives you enough range to apply for HR executive and recruiter roles.'),
      s('Qualifying fully', 'The PG Diploma in Human Resource Management contains the generalist modules and adds strategic HR, HR business partnering, analytics, performance management and AI in HR.'),
      s('Specialising while you work', 'Master certifications each take one HR function further.', ['Advanced Payroll Management', 'HR Analytics', 'HR Audit', 'Compensation and Benefits', 'Performance Management System', 'HR Business Partner']),
      s('Preparing to lead', 'The Executive Master Certification in Advanced HR Practices has 8 to 10 months of practical learning. It suits HR professionals with about 3 to 8 years of experience.'),
      s('Before you choose', ['Write down the job title you want next and compare its duties with the module list on each course page. If two courses fit, ask a counsellor which one repeats less of what you already know.', FEES]),
    ],
    faqs: [
      ['Which HR training course should a fresher take?', 'HR Generalist training, because it covers the daily work of an entry-level HR executive.'],
      ['Can I take a specialist course without the generalist course?', 'Yes, if you already handle HR work. A counsellor checks that the level is right for you.'],
      ['Can I study while working?', 'Weekend batches for working professionals are listed, and live online sessions are available. A counsellor confirms what is open now.'],
    ],
    related: ['/hr-training', '/hr-training-courses-pune', '/hr-courses', '/hr-certification-courses', '/pg-diploma-in-human-resource-management'],
  }),
  hr('HR Classes', {
    description: 'HR classes explained: how a session runs, what you practise between sessions, classroom or live online attendance and what to bring to your first class.',
    eyebrow: 'What a session is like',
    lead: 'If you are looking at HR classes, you probably want to know what actually happens in one. Here is how sessions are structured, how you practise and what differs between the classroom and live online.',
    programmes: ['generalist', 'payroll', 'digital-hr', 'ai-in-hr'],
    sections: [
      s('How an HR class runs', 'A class introduces one HR task, shows how it is done on a real format and then has you do it. In a payroll class, for example, you go from an attendance sheet to a payslip.'),
      s('What you practise', 'Typical exercises across the HR classes include:', ['Writing a job description and shortlisting against it', 'Preparing an offer and joining checklist', 'Breaking a CTC into salary components', 'Drafting HR letters and policies']),
      s('Classroom or live online', [VENUE, 'Live online classes follow the same modules, with recorded session support and doubt-resolution sessions.']),
      s('Getting ready for your first class', 'Bring a laptop with a spreadsheet program if you can, because much of the practice is in Excel. No HR background is needed for the generalist classes.'),
      s('Certificate and support', [CERT, SUPPORT]),
    ],
    faqs: [
      ['Are HR classes theory or practice?', 'Both. A concept is explained first and then applied to a sample case, format or spreadsheet.'],
      ['Are there weekend HR classes?', 'Weekend batches for working professionals are listed. A counsellor confirms which are open.'],
      ['Can I join HR classes from outside Pune?', 'Yes, through the live online sessions.'],
    ],
    related: ['/hr-classes-pune', '/hr-training-online-classes', '/human-resource-classes', '/hr-certification-classes', '/hr-courses'],
  }),
  hr('Human Resource Courses', {
    description: 'Human resource courses mapped to the functions of an HR department, from talent acquisition and payroll to rewards, performance, audit and analytics.',
    eyebrow: 'Courses by HR function',
    lead: 'A human resource department is made up of several functions, and each one can be studied. This page maps human resource courses to those functions so you can see where a course would place you.',
    programmes: ['generalist', 'payroll', 'compensation-benefits', 'performance-management', 'audit', 'analytics'],
    sections: [
      s('Operations functions', 'These keep the employee lifecycle moving.', ['Talent acquisition and HR operations: HR Generalist training', 'Payroll and statutory compliance: Advanced Payroll Management', 'HR systems and digital records: Digital HR training']),
      s('Design functions', 'These decide how people are paid, reviewed and developed.', ['Pay structures and benefits: Compensation and Benefits', 'Goals, reviews and development plans: Performance Management System']),
      s('Insight and advisory functions', 'These help leaders make better decisions about people.', ['HR metrics and dashboards: HR Analytics', 'Checks on policy and compliance: HR Audit', 'Advice to a business unit: HR Business Partner']),
      s('How to read a course page', 'Look at the module list, the practice tasks and who the course suits. Where a duration is published, it is shown on the course page; where it is not, ask the training desk.'),
      s('Who can join', [HR_WHO, FEES]),
    ],
    faqs: [
      ['What is the difference between human resource courses and an MBA in HR?', 'An MBA is a university degree covering general management. These are shorter training programmes focused on HR tasks, and they end with a training certificate.'],
      ['Which human resource course leads to a payroll job?', 'Advanced Payroll Management. It covers salary structures, statutory deductions, monthly processing and settlements.'],
      ['Can I combine courses?', 'Yes. Many learners begin with generalist training and add one specialist certification later.'],
    ],
    related: ['/human-resource-classes', '/human-resource-certification', '/human-resource-management-courses-pune', '/hr-courses', '/human-resource-analytics-course'],
  }),
  hr('Human Resource Classes', {
    description: 'Human resource classes topic by topic: what is taught on hiring, onboarding, payroll, labour law, workplace safety policy and employee exits.',
    eyebrow: 'Topics taught in class',
    lead: 'Human resource classes follow an employee from the first job advert to the final settlement. This page goes through the topics in that order, so you know what each class prepares you to do.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll'],
    sections: [
      s('Before someone joins', 'Classes on hiring cover manpower planning, job descriptions, sourcing, resume screening, interview coordination, offers and reference checks.'),
      s('While they work', 'Core HR classes cover induction, employee data, letters, attendance, leave, grievance recording, probation and confirmation.'),
      s('When they are paid', 'Payroll classes cover CTC and salary structure, gross-to-net calculation, payslips, EPF, ESI, professional tax and TDS on salary.'),
      s('Law and conduct', 'Shorter classes introduce labour laws and the Prevention of Sexual Harassment (POSH) Act, including employer duties and the Internal Committee.'),
      s('When they leave', 'Exit classes cover resignation, handover, leave encashment, gratuity and the full and final settlement.'),
      s('How to attend', [`${VENUE} ${ONLINE}`, FEES]),
    ],
    faqs: [
      ['Do the classes cover Indian labour law?', 'Yes, at the level an HR executive needs. For legal advice on a case, employers use a qualified professional.'],
      ['Will I use HR software?', 'The generalist programme lists tools such as Keka, Darwinbox and job portals, along with payroll work in Excel.'],
      ['Who teaches the classes?', 'Working practitioners. The industry expert trainers page introduces them.'],
    ],
    related: ['/hr-classes', '/human-resource-courses', '/hr-classes-pune', '/payroll-training-pune', '/hr-generalist-training-pune'],
  }),
  // ───────────────────────── Pune ─────────────────────────
  hr('HR Classes in Pune', {
    description: 'HR classes in Pune at the Baner training centre: where they are held, weekday and weekend batches, what happens in class and how to arrange a visit.',
    eyebrow: 'Baner classroom',
    lead: 'HR classes in Pune are held at the Baner training centre. This page covers the practical side: the location, the batch pattern and what to expect in the room.',
    programmes: ['generalist', 'payroll', 'pg-diploma-hrm'],
    sections: [
      s('Where the classes are held', [VENUE, 'Call before your first visit so that a counsellor is free to show you the classroom and answer questions.']),
      s('Weekday and weekend batches', 'Weekday batches suit students and freshers. Weekend batches are listed for working professionals. The current timetable changes by programme, so confirm it before you plan your travel.'),
      s('In the classroom', 'Pune classroom batches centre on hands-on work.', ['Mock payroll and statutory working in Excel', 'Sourcing practice on job portals', 'HR letters and joining documents', 'CV preparation and interview practice']),
      s('If you miss a class', 'Ask the training desk about recorded session support and doubt-resolution sessions for your batch.'),
    ],
    faqs: [
      ['Where in Pune are the HR classes?', 'In Baner, at Unity Commercial on Main Road.'],
      ['Can I visit before joining?', 'Yes. Contact the training desk to arrange a time.'],
      ['Can I move from classroom to online classes?', 'Ask the training desk. It depends on the programme and the batches running at the time.'],
    ],
    related: ['/practical-hr-classes-in-baner', '/hr-classes', '/hr-course-pune', '/hr-courses-in-pune', '/hr-training-institute-pune', '/hr-training-pune'],
  }),
  hr('Practical HR Classes in Baner', {
    description: 'Practical HR classes in Baner, Pune: the address, how to arrange a visit, what you do in each class, weekday and weekend batches, and how to enrol.',
    eyebrow: 'Unity Commercial, Main Road, Baner',
    lead: 'Practical HR classes in Baner are for people who want to learn HR face to face and work on real formats in the room. This page is for classroom visitors: where to come, what a class looks like, when batches run and how to join one.',
    programmes: ['generalist', 'payroll', 'pg-diploma-hrm', 'analytics'],
    sections: [
      s('Address and directions', ['The classroom is on the 3rd Floor of Unity Commercial, Main Road, Baner, Pune 411045. Use the directions link at the top of this page to open the address in Google Maps.', 'Baner is in west Pune, close to the Hinjewadi and Balewadi business areas. Phone the training desk before you set out, so that somebody is free to meet you.']),
      s('What you can do on a visit', 'A visit is a chance to check the training for yourself before you decide.', ['See the classroom', 'Go through the module list of the course you have in mind', 'Ask which batch is open and on which days it runs', 'Ask for the fee, the certificate wording and the refund terms in writing']),
      s('How a practical class runs', 'The trainer explains one HR task, then you do that task on sample data and have it checked. The batches are small, so questions are answered while you work.'),
      s('Exercises you do in class', 'The exercises follow an employee from hiring to exit.', ['Hiring: turn a job description into a search on a job portal, and shortlist candidates', 'Joining: prepare HR letters and a set of joining documents', 'Salary: run a mock payroll in Excel, from attendance to payslip', 'Statutory work: calculate EPF and ESIC on sample data', 'Exit: work out a full and final settlement', 'Your own job search: a CV review and a practice interview']),
      s('Batch days and timings', 'Weekday batches suit students and freshers, and weekend batches are listed for working professionals. Dates and timings change with each batch, so they are not printed here. Send an enquiry and a counsellor gives you the open ones.'),
      s('How to enrol', 'Joining a Baner batch takes a few short steps.', ['Send the enquiry form below, or call the training desk', 'Talk to a counsellor about your background, your goal and the course that fits', 'Visit the centre if you want to see it first', 'Get the batch, the fee and the terms confirmed', 'Complete the enrolment with the training desk']),
    ],
    faqs: [
      ['Which building are the Baner classes in?', 'Unity Commercial on Main Road, Baner. The classroom is on the 3rd floor.'],
      ['Do I need an appointment to visit?', 'Please call first. The training desk then keeps a counsellor free for you.'],
      ['Can I join if I live outside Baner?', 'Yes. Anyone who can reach the centre can join a classroom batch. If the journey is too long, the HR programmes also run as live online sessions.'],
      ['Do I need HR experience for the classes?', 'No. HR generalist training starts from the basics. A counsellor confirms eligibility for the diploma and the certifications.'],
    ],
    related: ['/hr-training-pune', '/hr-classes-pune', '/hr-generalist-training-pune', '/payroll-training-pune', '/classroom-training-pune'],
  }),
  hr('HR Course in Pune', {
    description: 'Looking for one HR course in Pune to begin with? See what the HR generalist route covers, how it is taught in Baner and when another course fits better.',
    eyebrow: 'Picking your first course',
    lead: 'Most people searching for an HR course in Pune want a single course that gets them started. For most freshers that is HR Generalist training. Here is why, and when to choose something else.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll'],
    sections: [
      s('Why the generalist course is the usual first choice', 'Smaller employers expect one HR person to do a little of everything. The generalist course reflects that: hiring, records, payroll, compliance and labour law.'),
      s('What you can show at the end', 'You leave with work to talk about in an interview.', ['A hiring requirement taken from job description to offer', 'One month of payroll for a sample company', 'EPF and ESIC workings on sample data']),
      s('When a different course fits better', ['Choose the PG diploma if you want a full HR qualification after graduation. Choose payroll if you come from commerce or accounts and already know that is the work you want.']),
      s('Studying in Pune', [VENUE, ONLINE, FEES]),
    ],
    faqs: [
      ['Is one HR course enough to apply for jobs?', 'The generalist course covers the tasks in many entry-level HR roles. Employers set their own criteria, and no course can promise a job.'],
      ['Do I need a commerce background?', 'No. Graduates from any stream can ask about joining. Payroll is taught from the basics.'],
      ['Is the course available on weekends?', 'Weekend batches are listed for working professionals. A counsellor confirms the next one.'],
    ],
    related: ['/hr-generalist-training-pune', '/hr-courses-in-pune', '/hr-courses-pune', '/hr-classes-pune', '/payroll-training-pune'],
  }),
  hr('HR Courses Pune', {
    description: `HR courses Pune: a side-by-side list of ${HR_COUNT} HR programmes with level, main skill and how to choose, taught in Baner and live online.`,
    eyebrow: `${HR_COUNT_CAPITAL} HR programmes at a glance`,
    lead: 'This is the quick list of HR courses Pune learners can choose from, with the main skill each one builds and its duration where one is published.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll', 'analytics', 'audit', 'compensation-benefits', 'performance-management', 'hr-business-partner', 'advanced-hr-practices', 'digital-hr', 'ai-in-hr', 'global-payroll'],
    sections: [
      s('Entry level', 'For freshers and career changers.', ['HR Generalist Practical Training: all-round HR operations in five modules', 'PG Diploma in Human Resource Management: complete HR qualification in ten modules', 'Digital HR: using HR portals, digital onboarding and self-service tools']),
      s('Specialist level', 'For people already working in HR, payroll or accounts.', ['Advanced Payroll Management: monthly payroll and statutory deductions', 'HR Analytics: Excel and Power BI dashboards', 'HR Audit: audit steps, sampling and reports', 'Compensation and Benefits: salary bands and total rewards', 'Performance Management System: scorecards and review cycles', 'AI in HR: prompts and responsible use of AI', 'Global Payroll: multi-country payroll checks']),
      s('Senior level', 'For experienced HR staff.', ['HR Business Partner: budgets, metrics and consulting skills', 'Advanced HR Practices: five specialisms and salary benchmarking, 8 to 10 months']),
      s('How to shortlist', ['Cross out anything that repeats your current job, then compare the practice tasks of the two or three that remain.', `${VENUE} ${FEES}`]),
    ],
    faqs: [
      ['How many HR courses are there?', `${HR_COUNT_CAPITAL} published HR programmes, from entry level to an executive master certification.`],
      ['Why do some courses show no duration?', 'The schedule of those courses depends on the batch. The training desk confirms it before you enrol.'],
      ['Can I attend these courses online?', 'Yes. The HR programmes are offered in the Pune classroom and as live online sessions.'],
    ],
    related: ['/hr-courses-in-pune', '/hr-course-pune', '/hr-training-courses-pune', '/hr-courses', '/hr-certification-courses'],
  }),
  hr('HR Training Courses in Pune', {
    description: 'HR training courses in Pune built around practice: the assignments you complete in payroll, hiring, analytics and audit, and the tools you work with.',
    eyebrow: 'Learning by assignment',
    lead: 'The useful question about HR training courses in Pune is what you will have done by the end. This page lists the assignments and tools in each course rather than repeating the course names.',
    programmes: ['generalist', 'payroll', 'analytics', 'audit', 'performance-management'],
    sections: [
      s('Assignments in the core courses', 'Generalist and payroll learners complete work such as:', ['A requirement closed from job description to offer', 'A monthly payroll run for a sample company', 'PF and ESIC challan working', 'A full and final settlement']),
      s('Assignments in the specialist courses', 'Each specialism has its own output.', ['Analytics: an attrition analysis and a Power BI report', 'Audit: a findings log with risk ratings', 'Performance management: a role scorecard and a development plan', 'Compensation: salary bands for a sample job family']),
      s('Tools you work with', 'Excel runs through nearly every course. Others add job portals such as Naukri and Foundit, HR systems such as Keka and Darwinbox, or Power BI.'),
      s('Training in Pune', [VENUE, 'HR Remedy India has worked with employers in Pune on recruitment, payroll and HR services since 2007, and the class formats come from that work.']),
      s('Certificate and fees', [CERT, FEES]),
    ],
    faqs: [
      ['Do I keep the assignments?', 'Assignments use sample data, so you can discuss them in interviews. Ask your trainer how best to present them.'],
      ['Do I need to know Excel already?', 'Basic familiarity helps. The formulas needed for payroll and reports are taught as part of the work.'],
      ['Which course has the most payroll practice?', 'Advanced Payroll Management. The generalist course also has a 24-hour payroll and compliance module.'],
    ],
    related: ['/hr-training-pune', '/hr-courses-pune', '/hr-training-courses', '/hr-audit-course-pune', '/payroll-training-pune'],
  }),
  hr('Human Resource Management Courses in Pune', {
    description: 'Human resource management courses in Pune for people who want to manage, not only administer: strategy, workforce planning, rewards and performance.',
    eyebrow: 'The management side of HR',
    lead: 'Human resource management courses in Pune go beyond paperwork. They look at how HR plans a workforce, sets rewards, reviews performance and supports business goals.',
    programmes: ['pg-diploma-hrm', 'hr-business-partner', 'performance-management', 'compensation-benefits', 'advanced-hr-practices'],
    sections: [
      s('Administration and management are different jobs', 'Administration keeps records and payroll correct. Management decides how many people are needed, how they are rewarded and how performance is judged. You need the first to do the second well.'),
      s('The diploma route', 'The PG Diploma in Human Resource Management teaches both. Its management modules include Strategic HRM (8 hours), HR Business Partner (16 hours), HR Analytics (18 hours) and Performance Management System (12 hours).'),
      s('Shorter management courses', 'If you already work in HR, one certification may be enough.', ['HR Business Partner, for advising a business unit', 'Performance Management System, for running reviews', 'Compensation and Benefits, for pay and rewards', 'Advanced HR Practices, for a combined executive programme']),
      s('Attending in Pune', [VENUE, ONLINE, FEES]),
    ],
    faqs: [
      ['Are these university courses?', 'No. They are professional training programmes that end with a training certificate.'],
      ['Can a fresher join a human resource management course?', 'Yes. The PG diploma starts with the operational basics before the management modules.'],
      ['Which course suits an HR manager?', 'Advanced HR Practices or HR Business Partner, depending on whether you want breadth or an advisory role.'],
    ],
    related: ['/pg-diploma-in-human-resource-management', '/human-resource-courses', '/hr-business-partner-certification', '/hr-courses-in-pune', '/advanced-hr-certification'],
  }),
  hr('HR Generalist Training in Pune', {
    description: 'HR generalist training in Pune: recruitment, core HR, payroll, compliance and labour law in five modules, with a mock payroll and project work.',
    eyebrow: 'Five modules · Baner',
    lead: 'HR generalist training in Pune teaches the full range of everyday HR work, so that you can handle a new hire, a salary question or an employee exit without passing it to someone else.',
    programmes: ['generalist', 'pg-diploma-hrm', 'payroll'],
    sections: [
      s('What an HR generalist does', 'A generalist is the first person managers and employees approach on almost any people matter. The role mixes hiring, onboarding, records, payroll inputs, compliance and employee questions.'),
      s('HR generalist modules', 'The programme is organised into these modules.', modules('generalist')),
      s('Hours by module', 'The course has 20 hours for recruitment, 22 for HR operations and core HR, 24 for payroll and statutory compliance, and 2 each for labour laws and POSH.'),
      s('Practice and project work', 'You complete tasks that mirror a real HR desk.', ['Boolean search and sourcing on job portals', 'A mock payroll in Excel, from attendance to payslip', 'EPF and ESIC working on sample data', 'A practical HR project and CV preparation']),
      s('Who should join', ['It suits fresh graduates, MBA HR students who want hands-on practice, and professionals moving into HR from another role.', HR_WHO]),
      s('Location, certificate and fees', [VENUE, ONLINE, CERT, FEES]),
    ],
    faqs: [
      ['How long is HR generalist training?', 'It has five modules, with the hours for each one listed on this page. The schedule depends on whether you join a weekday or weekend batch.'],
      ['Do I need an MBA for HR generalist training?', 'No. Graduates with or without an MBA can join.'],
      ['Which jobs does it prepare me for?', 'Roles such as HR executive, HR generalist, recruiter and payroll executive. Placement assistance is given, but a job is not promised.'],
      ['What can I study afterwards?', 'Payroll, HR analytics or the PG diploma are the usual next steps.'],
    ],
    related: ['/hr-training-pune', '/hr-course-pune', '/payroll-training-pune', '/hr-training', '/hr-practical-training'],
  }),
  hr('Payroll Training in Pune', {
    description: 'Payroll training in Pune covering salary structures, PF, ESIC, professional tax, TDS, monthly processing and final settlements, practised in Excel.',
    eyebrow: 'Monthly payroll · Statutory deductions',
    lead: 'Payroll training in Pune takes you through a complete month: collecting inputs, building salaries, applying statutory deductions, checking the result and settling people who leave.',
    programmes: ['payroll', 'generalist', 'global-payroll'],
    sections: [
      s('Payroll modules', 'The Advanced Payroll Management programme has four parts.', modules('payroll')),
      s('A payroll month, step by step', 'The practice follows the order used in a real payroll team.', ['Collect attendance, leave and new-joiner inputs', 'Calculate gross pay from the salary structure', 'Apply PF, ESIC, professional tax and TDS', 'Reconcile against last month and investigate differences', 'Prepare payslips, registers and challan workings']),
      s('Settlements and bonus', 'You also process a full and final settlement, which brings together notice pay, leave encashment, gratuity where it applies and recoveries.'),
      s('Who takes payroll training', 'It suits HR and accounts executives who handle payroll, fresh commerce and HR graduates, and small-business owners who run their own payroll.'),
      s('Location, certificate and fees', [VENUE, ONLINE, CERT, FEES]),
    ],
    faqs: [
      ['Do I need an accounting background?', 'No, but you should be comfortable with numbers. The calculations are taught step by step in Excel.'],
      ['Is payroll software included?', 'Payroll software is shown as a demonstration. The practice itself is in Excel, so that you understand each calculation.'],
      ['Does it cover payroll for other countries?', 'No. This is Indian payroll. Global Payroll Certification covers multi-country payroll.'],
    ],
    related: ['/global-payroll-certification', '/hr-generalist-training-pune', '/compensation-and-benefits-course', '/hr-training-courses-pune', '/hr-courses-in-pune'],
  }),
  // ───────────────────────── Certification ─────────────────────────
  hr('HR Certification', {
    description: 'HR certification in plain terms: what a training certificate shows an employer, what it does not, and how to check any HR certificate before you enrol.',
    eyebrow: 'What a certificate means',
    lead: 'An HR certification can mean several things, from a course completion certificate to a membership exam. Knowing which one you are paying for matters more than the name printed on it.',
    programmes: ['generalist', 'payroll', 'analytics', 'audit', 'hr-business-partner'],
    sections: [
      s('Three things people call HR certification', 'They are not interchangeable.', ['Training certificates, given by the organisation that taught you', 'University degrees and diplomas, awarded under a university', 'Professional credentials, awarded by a professional body after its own exam']),
      s('What is offered here', ['The certificates here are of the first kind.', CERT]),
      s('What it shows an employer', 'It shows that you completed a defined set of modules and assessments. In an interview, the assignments behind it usually matter more, so be ready to explain how you did them.'),
      s('Questions to ask any provider', 'Ask these before you enrol anywhere.', ['Who issues the certificate, and whose name is on it?', 'What must I complete to receive it?', 'Is any outside body involved, and can you show that in writing?', 'What practical work will I have to show?']),
    ],
    faqs: [
      ['Is an HR certification compulsory for HR jobs?', 'No. There is no licence to work in HR. Employers look at qualifications, skills and experience together.'],
      ['Is this certificate from a professional HR body?', 'No. It is a programme completion certificate from HR Remedy India.'],
      ['Which HR certification helps experienced staff?', 'One that adds a skill your current role lacks, such as analytics, audit or business partnering.'],
    ],
    related: ['/hr-certification-courses', '/hr-certification-classes', '/human-resource-certification', '/advanced-hr-certification', '/hr-analytics-certification'],
  }),
  hr('HR Certification Classes', {
    description: 'HR certification classes from first session to certificate: attendance, assignments, assessments and the support available when you fall behind.',
    eyebrow: 'From first class to certificate',
    lead: 'HR certification classes lead to a certificate only when the work is done. This page walks through that path: attending, practising, being assessed and receiving the certificate.',
    programmes: ['payroll', 'analytics', 'audit', 'performance-management', 'compensation-benefits'],
    sections: [
      s('Step 1: Choose the class', 'Pick the certification by the skill you need. A short conversation with a counsellor helps to confirm that the level is right.'),
      s('Step 2: Attend and practise', 'Classes run in the Baner classroom or live online. Every certification has its own assignments, such as a payroll run, an HR dashboard or an audit checklist.'),
      s('Step 3: Complete the assessments', 'Your trainer tells you what has to be submitted. Raise doubts early, because later modules often build on earlier ones.'),
      s('Step 4: Receive the certificate', CERT),
      s('If you fall behind', 'Ask about recorded session support and doubt-resolution sessions before you miss more than one class.'),
    ],
    faqs: [
      ['Do I get a certificate just for attending?', 'No. The certificate follows completion of the training and its assessments.'],
      ['Can I take two certifications together?', 'It is possible, but one at a time usually leaves more room for practice if you are working.'],
      ['Are the certification classes online?', 'They are offered as live online sessions and in the Pune classroom.'],
    ],
    related: ['/hr-certification-courses', '/hr-certification', '/hr-classes', '/hr-training-online-classes', '/performance-management-system-training'],
  }),
  hr('Human Resource Certification', {
    description: 'Choose a human resource certification by the role you want next: payroll specialist, HR analyst, auditor, rewards specialist or HR business partner.',
    eyebrow: 'Certifications by target role',
    lead: 'The right human resource certification depends on the job you want next. Start from the role, then look at the certification that teaches its main task.',
    programmes: ['payroll', 'analytics', 'audit', 'compensation-benefits', 'performance-management', 'hr-business-partner'],
    sections: [
      s('Role to certification', 'Match your next role with the certification that covers it.', ['Payroll specialist: Advanced Payroll Management', 'HR analyst: HR Analytics', 'Compliance or audit role: HR Audit', 'Rewards specialist: Compensation and Benefits', 'Performance or talent role: Performance Management System', 'Partner to a business unit: HR Business Partner']),
      s('How much experience you need', 'Payroll and analytics are open to recent graduates. HR Audit helps most if you already handle compliance. HR Business Partner is meant for people with a few years in HR.'),
      s('If you are not sure of the role yet', 'Start with generalist training. It shows you each function before you commit to one.'),
      s('The certificate itself', [CERT, FEES]),
    ],
    faqs: [
      ['Can a non-HR graduate take a human resource certification?', 'Yes, for programmes such as generalist training and payroll. A counsellor confirms eligibility.'],
      ['Which certification is the most advanced?', 'The Executive Master Certification in Advanced HR Practices, which combines several specialisms.'],
      ['Does certification guarantee a promotion?', 'No. It adds skills and evidence of practice. Employers make their own decisions.'],
    ],
    related: ['/hr-certification', '/hr-certification-courses', '/hr-business-partner-certification', '/human-resource-courses', '/certified-hr-auditor-course'],
  }),
  // ───────────────────────── PG diploma ─────────────────────────
  hr('Post Graduate Diploma in HR', {
    description: 'Post graduate diploma in HR for recent graduates: when it makes sense, what the programme covers and how to decide between it and a shorter course.',
    eyebrow: 'After graduation · Ten modules',
    lead: 'A post graduate diploma in HR is for people who have finished a degree and want a focused HR qualification before, or instead of, a longer management course.',
    programmes: ['pg-diploma-hrm', 'generalist'],
    sections: [
      s('When a diploma makes sense', 'It fits if you are sure about HR, want more depth than a first course gives and can commit to a longer programme.', ['Your degree is in another subject and you need HR knowledge', 'You want analytics and business partnering as well as operations', 'You prefer one programme to several short ones']),
      s('When a shorter course is better', 'If you mainly need to start applying soon, generalist training covers the operational core. You can specialise later.'),
      s('What the diploma covers', 'The programme moves from operations to strategy: recruitment, core HR, payroll, compliance, labour laws and POSH, then strategic HR, business partnering, analytics, performance management and AI in HR.'),
      s('Eligibility and certificate', [HR_WHO, CERT, FEES]),
    ],
    faqs: [
      ['Can I join in my final year?', 'Speak to a counsellor. Eligibility is confirmed case by case.'],
      ['Is the post graduate diploma awarded by a university?', 'No. It is a professional training programme with a completion certificate from HR Remedy India.'],
      ['Can I attend it live online?', 'Yes, as well as in the Baner classroom.'],
    ],
    related: ['/pg-diploma-in-hr', '/post-graduate-diploma-in-human-resource-management', '/pg-diploma-in-human-resource', '/hr-training-courses', '/hr-generalist-training-pune'],
  }),
  hr('PG Diploma in Human Resource', {
    description: 'PG diploma in human resource: a closer look at the operational modules, from recruitment and core HR to payroll, labour law and POSH, with published hours.',
    eyebrow: 'The operational modules',
    lead: 'The first half of a PG diploma in human resource is about running HR correctly. This page looks closely at those operational modules, because everything else in the diploma rests on them.',
    programmes: ['pg-diploma-hrm', 'payroll'],
    sections: [
      s('Recruitment and selection: 20 hours', 'Manpower planning, job descriptions, sourcing with Boolean search, screening, campus and bulk hiring, offers, reference checks and recruitment reports.'),
      s('HR operations and core HR: 22 hours', 'Onboarding, employee master data, HR letters, attendance and leave, grievance recording, probation, policies, training needs and exits.'),
      s('Payroll and statutory compliance: 24 hours', 'Salary structure, gross-to-net calculation, EPF, ESI, professional tax, TDS on salary, bonus, gratuity and full and final settlement.'),
      s('Labour laws and POSH: 2 hours each', 'An introduction to employment conditions, statutory registers and contract labour, and to the POSH Act and the Internal Committee.'),
      s('What follows', 'The later modules build on this base with strategy, analytics, performance management, business partnering and AI in HR.'),
      s('Joining', [HR_WHO, FEES]),
    ],
    faqs: [
      ['Is the operational part the same as generalist training?', 'It covers the same working areas. The diploma then adds five advanced modules.'],
      ['Do I need Excel?', 'Yes, for payroll and later for analytics. It is practised during the modules.'],
      ['How long is the whole diploma?', 'Ask the training desk for the month-by-month schedule of the current batch. The diploma has ten modules, followed by practical learning.'],
    ],
    related: ['/pg-diploma-in-hr', '/pg-diploma-in-hrm', '/pg-diploma-in-human-resource-management', '/payroll-training-pune', '/human-resource-courses'],
  }),
  hr('PG Diploma in HRM', {
    description: 'PG diploma in HRM: what the five advanced modules teach, from strategic HRM and HRBP to HR analytics, performance management and AI in HR.',
    eyebrow: 'The advanced modules',
    lead: 'What separates a PG diploma in HRM from a first HR course is its advanced half. These five modules move you from processing HR work to explaining and improving it.',
    programmes: ['pg-diploma-hrm', 'analytics', 'hr-business-partner', 'performance-management'],
    sections: [
      s('Strategic HRM: 8 hours', 'How HR supports business goals, with workforce planning and HR metrics.'),
      s('HR Business Partner: 16 hours', 'The HRBP operating model, manpower budgeting, succession planning, retention and organisational development.'),
      s('HR Analytics: 18 hours', 'Cleaning HR data, Excel formulas and PivotTables, attrition and headcount reports, and an introduction to Power BI.'),
      s('Performance Management System: 12 hours', 'KRAs, KPIs and SMART goals, rating scales, 360-degree feedback, calibration and improvement plans.'),
      s('AI in HR: 6 hours', 'Using assistants such as ChatGPT for job descriptions, screening support, HR documents and reports, with care for employee data.'),
      s('Practice, certificate and fees', ['Practical work includes a mock payroll, an HR audit checklist on sample records and an HR metrics dashboard.', CERT, FEES]),
    ],
    faqs: [
      ['Can I take only the advanced modules?', 'The matching master certifications in analytics, performance management and HR business partnering can be taken separately.'],
      ['Is Power BI taught in depth?', 'The diploma gives an introduction. The HR Analytics certification goes further.'],
      ['Is PG diploma in HRM the same as an MBA in HR?', 'No. It is a shorter professional programme that concentrates on HR tasks.'],
    ],
    related: ['/pg-diploma-in-hr', '/pg-diploma-in-human-resource', '/hr-analytics-course', '/hr-business-partner-certification', '/performance-management-system-training'],
  }),
  hr('PG Diploma in Human Resource Management', {
    description: 'PG diploma in human resource management: all ten modules, the schedule, practical work, tools, eligibility and certificate.',
    eyebrow: 'Ten modules · Pune or online',
    lead: 'The PG diploma in human resource management is the most complete HR programme for graduates on this site. This page sets out the whole programme: modules, practice, tools and eligibility.',
    programmes: ['pg-diploma-hrm'],
    sections: [
      s('The ten modules', 'The modules are:', modules('pg-diploma-hrm')),
      s('Practical work', 'You complete three larger pieces of work during the programme.', ['Mock payroll and statutory working', 'An HR audit checklist on sample records', 'An HR metrics dashboard']),
      s('Tools used', 'The tools listed for the programme include Naukri, Foundit, an applicant tracking system, Keka, Darwinbox, Excel, an introduction to Power BI, ChatGPT and Microsoft Copilot.'),
      s('Who it suits', ['Graduates who want a complete HR qualification, MBA students adding practical depth and professionals switching to HR.', HR_WHO]),
      s('Duration, mode and certificate', ['The training desk gives you the month-by-month schedule of the current batch. Classroom batches run in Baner, Pune, and live online sessions are available.', CERT, FEES]),
      s('Career direction', ['The programme describes a path from HR Executive to HR Officer, HR Manager, HR Business Partner and CHRO. Progress depends on your experience and the employer.', SUPPORT]),
    ],
    faqs: [
      ['How many modules are in the diploma?', 'Ten, from recruitment and payroll to strategic HRM, analytics and AI in HR.'],
      ['What is the duration?', 'The schedule depends on the batch. Ask the training desk for the month-by-month plan, including the practical phase, before you enrol.'],
      ['Can working professionals join?', 'Yes. Ask about weekend and live online batches.'],
      ['What does it cost?', 'Fees are not published online. A counsellor shares the current fee.'],
    ],
    related: ['/pg-diploma-in-hr', '/pg-diploma-in-hrm', '/post-graduate-diploma-in-human-resource-management', '/human-resource-management-courses-pune', '/advanced-hr-certification'],
  }),
  hr('Post Graduate Diploma in Human Resource Management', {
    description: 'Post graduate diploma in human resource management compared with an MBA in HR, HR generalist training and the executive master certification.',
    eyebrow: 'Compare your options',
    lead: 'If you are weighing a post graduate diploma in human resource management against other routes, compare them on purpose, length and what you will be able to do afterwards.',
    programmes: ['pg-diploma-hrm', 'generalist', 'advanced-hr-practices'],
    sections: [
      s('Compared with an MBA in HR', 'An MBA is a university degree with finance, marketing and other management subjects. The diploma is professional training in HR only. Choose the MBA if a job you want requires the degree.'),
      s('Compared with HR generalist training', 'Generalist training is shorter and stays with operations. The diploma has ten modules and adds strategy, analytics, performance management and business partnering.'),
      s('Compared with the executive certification', 'Advanced HR Practices is for people with roughly 3 to 8 years in HR. The diploma assumes no HR experience.'),
      s('Questions to settle first', 'Your answers usually make the choice clear.', ['Does your target job ask for a specific degree?', 'How many months can you commit?', 'Do you already do HR work?', 'Do you want breadth or a single skill?']),
      s('Eligibility, certificate and fees', [HR_WHO, CERT, FEES]),
    ],
    faqs: [
      ['Is the diploma equal to an MBA?', 'No. It is a professional training programme, not a university degree.'],
      ['Can MBA students take the diploma?', 'Yes. Some use it to add practical HR work to their degree.'],
      ['Can I go from generalist training to the diploma?', 'Yes. Tell the counsellor what you have completed so that they can advise you on the overlap.'],
    ],
    related: ['/pg-diploma-in-human-resource-management', '/post-graduate-diploma-in-hr', '/pg-diploma-in-hr', '/hr-generalist-training-pune', '/advanced-hr-certification'],
  }),
  // ───────────────────────── Analytics and audit ─────────────────────────
  hr('Human Resource Analytics Course', {
    description: 'Human resource analytics course focused on questions leaders ask: why people leave, how long hiring takes and what the workforce costs, using HR data.',
    eyebrow: 'Questions, data, decisions',
    lead: 'A human resource analytics course teaches you to answer people questions with data. It starts with the question, not the software, and this page follows the same order.',
    programmes: ['analytics', 'pg-diploma-hrm'],
    sections: [
      s('Questions HR data can answer', 'Good analysis begins with something a manager wants to know.', ['Which teams lose people, and after how long?', 'How long does it take to fill a role?', 'Where is absence rising?', 'How is headcount cost changing?']),
      s('Course modules', 'The modules are:', modules('analytics')),
      s('Working with imperfect data', 'HR records often have missing dates, duplicate entries and job titles written in several ways. You practise cleaning and checking data before drawing any conclusion.'),
      s('Practice project', 'You analyse attrition on a sample HR dataset, build an Excel dashboard and publish a Power BI report for managers.'),
      s('Who can join, certificate and fees', ['It suits HR executives, MBA HR students and managers who present to leadership.', CERT, FEES]),
    ],
    faqs: [
      ['Do I need statistics?', 'No advanced statistics are listed. You should be comfortable with percentages, averages and charts.'],
      ['Do I need coding?', 'No. The listed tools are Excel, Power BI and dashboard templates.'],
      ['Is this different from the HR analytics course page?', 'It is the same programme. This page looks at the questions it helps you answer, while the other lists the course details.'],
    ],
    related: ['/hr-analytics-course', '/hr-analytics-certification', '/hr-analytics-certification-course-online', '/human-resource-courses', '/hr-business-partner-certification'],
  }),
  hr('HR Analytics Certification', {
    description: 'HR analytics certification: the work behind the certificate, how to turn it into a small portfolio and how to talk about it with an employer.',
    eyebrow: 'Certificate and portfolio',
    lead: 'An HR analytics certification is worth most when you can open a dashboard and explain it. This page covers the certificate, the work behind it and how to present that work.',
    programmes: ['analytics', 'advanced-hr-practices'],
    sections: [
      s('What you complete', 'Three pieces of work sit behind the certificate.', ['An attrition analysis on a sample HR dataset', 'An HR dashboard in Excel', 'A Power BI report published for managers']),
      s('Turning it into a portfolio', 'Keep a short note with each piece: the question, the data, what you found and what you would check next. Use sample data only, never an employer’s records.'),
      s('Talking about it in an interview', 'Be ready to explain one metric in full: how it is calculated, what distorts it and what decision it supports. That shows more than a list of tools.'),
      s('About the certificate', [CERT, FEES]),
    ],
    faqs: [
      ['Is the certificate from Microsoft?', 'No. Power BI is a tool used in the course. The certificate comes from HR Remedy India.'],
      ['Is it useful for a fresher?', 'It can support an application for an HR analyst or HR operations role, especially with a portfolio. It does not promise a job.'],
      ['Can I get certified online?', 'Yes. The programme is available as live online sessions.'],
    ],
    related: ['/hr-analytics-certification-course-online', '/hr-analytics-course', '/human-resource-analytics-course', '/hr-certification', '/hr-certification-courses'],
  }),
  hr('HR Audit Training', {
    description: 'HR audit training in practice: how to plan an audit, sample employee files, interview staff, rate findings and write a report managers will act on.',
    eyebrow: 'Plan · Sample · Rate · Report',
    lead: 'HR audit training teaches you to check whether HR work is being done as policy and law require, and to report gaps in a way that gets them fixed.',
    programmes: ['audit', 'generalist'],
    sections: [
      s('Plan the audit', 'You decide the purpose, the period and the records in scope. A narrow, clear scope is easier to finish than a check of everything.'),
      s('Gather evidence', 'You practise with checklists, sampling and interviews on sample employee files and statutory registers.'),
      s('Rate the findings', 'Not every gap is equal. A missing signature and an unpaid statutory contribution need different urgency, so each finding is given a risk rating.'),
      s('Write the report', 'A useful report states the finding, the evidence, the risk and the action needed, with the most serious items first.'),
      s('Modules', 'The programme is organised as:', modules('audit')),
      s('Certificate and fees', [CERT, FEES]),
    ],
    faqs: [
      ['Do I need HR experience?', 'It helps. The training suits HR executives handling compliance, consultants and people preparing for HR manager roles.'],
      ['Does it cover statutory registers?', 'Yes. The practice audit uses sample employee files and statutory registers.'],
      ['Is HR audit the same as a financial audit?', 'No. An HR audit reviews people policies, records and compliance, not company accounts.'],
    ],
    related: ['/hr-audit-course', '/certified-hr-auditor-course', '/hr-audit-course-pune', '/hr-training-courses', '/advanced-hr-certification'],
  }),
  hr('Certified HR Auditor Course', {
    description: 'Certified HR auditor course: what the certificate is and is not, the skills an HR auditor needs and how the HR audit programme helps you build them.',
    eyebrow: 'What the certificate covers',
    lead: 'People search for a certified HR auditor course expecting a licence. It is worth being clear: this is training in HR audit that ends with a completion certificate, not an external auditor’s licence.',
    programmes: ['audit', 'advanced-hr-practices'],
    sections: [
      s('What the certificate is', ['You complete the Master Certification in HR Audit.', CERT, 'If an employer or client asks for a credential from a named professional body, check that body’s own requirements.']),
      s('Skills an HR auditor needs', 'The programme works on these skills.', ['Choosing the right type of audit for the question', 'Sampling records without bias', 'Interviewing people without leading them', 'Separating a fact from an opinion', 'Writing findings in order of priority']),
      s('Where HR auditors work', 'Audit work is found in internal HR and compliance teams, HR consultancies and service providers. In many companies it is part of an HR manager’s role rather than a separate job.'),
      s('Who should take it', 'It suits HR executives handling compliance, HR consultants and those preparing for HR manager roles. Freshers usually do generalist training first.'),
      s('Fees and batches', FEES),
    ],
    faqs: [
      ['Will I become a licensed auditor?', 'No. This is a training certificate in HR audit, not a statutory or external auditor licence.'],
      ['What practical work is included?', 'An audit of sample employee files and statutory registers, and a findings log with risk ratings.'],
      ['Can I take the course online?', 'Yes. It is offered live online and in the Pune classroom.'],
    ],
    related: ['/hr-audit-course', '/hr-audit-training', '/hr-audit-course-pune', '/hr-certification', '/human-resource-certification'],
  }),
  // ───────────────────────── Specialist HR ─────────────────────────
  hr('Global Payroll Certification', {
    description: 'Global payroll certification: payroll models across countries, working with in-country partners, and the checks needed before a multi-country pay run.',
    eyebrow: 'Payroll across countries',
    lead: 'Global payroll certification is for payroll staff who support employees in more than one country. The task shifts from calculating every salary to coordinating partners and controlling the result.',
    programmes: ['global-payroll', 'payroll'],
    sections: [
      s('Modules', 'The programme has three modules.', modules('global-payroll')),
      s('How global payroll differs', 'Each country has its own tax, social security, pay calendar and reporting rules. No one person knows them all, so companies rely on in-country partners and a central team that checks their work.'),
      s('Checks before a pay run', 'Typical controls include:', ['Inputs received from every country by the cut-off', 'Headcount matched with the HR system', 'Large changes from last month explained', 'Currency and payment dates confirmed', 'Approvals recorded']),
      s('Who it suits', 'Payroll professionals and HR operations teams in multinational companies. If you have not yet run a payroll, begin with Indian payroll training.'),
      s('Mode, certificate and fees', ['It is offered in the Pune classroom and live online.', CERT, FEES]),
    ],
    faqs: [
      ['Does it teach the tax law of each country?', 'No. It teaches how payroll differs and how to work with in-country specialists.'],
      ['Do I need Indian payroll experience?', 'It is recommended, because the checks make more sense once you have run a payroll.'],
      ['Which tool is used?', 'Microsoft Excel, mainly for reconciliation and control sheets.'],
    ],
    related: ['/payroll-training-pune', '/compensation-and-benefits-course', '/hr-certification-courses', '/hr-certification', '/hr-courses'],
  }),
  hr('Compensation and Benefits Course', {
    description: 'Compensation and benefits course: the total rewards model, salary bands, benefits cost comparison, recognition and work-life plans, practised in Excel.',
    eyebrow: 'Total rewards',
    lead: 'A compensation and benefits course explains how a company decides what to pay, what else to offer and how to keep both fair and affordable.',
    programmes: ['compensation-benefits', 'payroll'],
    sections: [
      s('Modules', 'The programme is organised around total rewards.', modules('compensation-benefits')),
      s('Building a salary band', 'You take a sample job family, group its roles by level and set a minimum, midpoint and maximum for each. You then test whether current salaries fit.'),
      s('Comparing benefits', 'Insurance, leave, allowances and recognition all cost money, but employees do not value them equally. You practise comparing cost with usefulness.'),
      s('Payroll and compensation are not the same', 'Payroll pays people correctly each month. Compensation decides what the pay should be. Knowing payroll first is a good base for this course.'),
      s('Who it suits, certificate and fees', ['HR executives moving into compensation work, payroll professionals and HR managers.', CERT, FEES]),
    ],
    faqs: [
      ['Is it only about salaries?', 'No. It also covers benefits, recognition and work-life effectiveness.'],
      ['Do I need advanced Excel?', 'Basic formulas are enough to begin. Excel and salary band templates are used for practice.'],
      ['Is salary benchmarking covered?', 'A dedicated salary benchmarking module is part of the Advanced HR Practices programme.'],
    ],
    related: ['/payroll-training-pune', '/performance-management-system-training', '/advanced-hr-certification', '/hr-certification-courses', '/human-resource-courses'],
  }),
  hr('Performance Management System Training', {
    description: 'Performance management system training: setting KRAs and KPIs, role scorecards, competencies, review cycles, calibration and development plans.',
    eyebrow: 'Goals · Reviews · Development',
    lead: 'Performance management system training shows you how to run reviews that people find fair: clear goals at the start, regular conversations and a decision that can be explained.',
    programmes: ['performance-management', 'hr-business-partner'],
    sections: [
      s('Modules', 'The programme covers five topics.', modules('performance-management')),
      s('The review cycle', 'You learn the cycle in order.', ['Agree KRAs and KPIs at the start of the period', 'Record progress and feedback during it', 'Rate against the agreed measures', 'Calibrate ratings across teams', 'Turn the result into a development plan']),
      s('Common problems you learn to spot', 'Vague goals, ratings bunched in the middle, recent events outweighing the whole year and reviews that never lead to action.'),
      s('Practice', 'You write a role scorecard for a sales role and an HR role, and one performance development plan.'),
      s('Who it suits, certificate and fees', ['HR executives, HR managers and team leaders who review performance.', CERT, FEES]),
    ],
    faqs: [
      ['Is this training about a software product?', 'No. It teaches the system of goals, reviews and development. The practice uses Excel and scorecard templates.'],
      ['Can team leaders without an HR role join?', 'Yes. It is listed for team leaders who review performance.'],
      ['Does it cover KRAs and KPIs?', 'Yes. Setting goals, KRAs and KPIs is the starting point.'],
    ],
    related: ['/hr-business-partner-certification', '/compensation-and-benefits-course', '/hr-certification-courses', '/human-resource-management-courses-pune', '/pg-diploma-in-hrm'],
  }),
  hr('HR Business Partner Certification', {
    description: 'HR business partner certification: the HRBP role, strategic HR metrics, budgets, basic finance and consulting skills for experienced HR professionals.',
    eyebrow: 'For experienced HR staff',
    lead: 'HR business partner certification is for HR people who want a seat in business discussions. It builds the finance, data and consulting skills that an operations role rarely teaches.',
    programmes: ['hr-business-partner', 'analytics', 'advanced-hr-practices'],
    sections: [
      s('What an HR business partner does', 'A business partner works with the head of a unit on headcount, skills, retention and team structure. The work is advisory: listening, bringing evidence and agreeing a plan.'),
      s('Modules', 'The programme has seven modules.', modules('hr-business-partner')),
      s('Practice', 'You prepare a people plan for a sample business unit and present an attrition case to a mock leadership team.'),
      s('Are you ready for it?', 'It suits HR executives with a few years of experience and HR managers moving into partner roles. If you have not yet handled day-to-day HR, start with generalist training.'),
      s('Mode, certificate and fees', ['It is offered in the Pune classroom and live online.', CERT, FEES]),
    ],
    faqs: [
      ['What is an HRBP?', 'HRBP stands for HR business partner: an HR professional who advises a particular part of the business.'],
      ['Do I need a finance background?', 'No. Reading budgets and basic financial statements is taught in the programme.'],
      ['Can a fresher take this certification?', 'It is designed for people with HR experience, so generalist training is the better start.'],
    ],
    related: ['/advanced-hr-certification', '/performance-management-system-training', '/hr-analytics-course', '/hr-certification-courses', '/human-resource-management-courses-pune'],
  }),
  hr('Advanced HR Certification', {
    description: 'Advanced HR certification for experienced professionals: analytics and AI, HRBP, total rewards, HR audit, digital PMS and salary benchmarking.',
    eyebrow: '8 to 10 months of practical learning',
    lead: 'This advanced HR certification brings several specialisms into one executive programme, for HR professionals who are preparing to manage a function rather than a single task.',
    programmes: ['advanced-hr-practices', 'hr-business-partner', 'audit', 'analytics'],
    sections: [
      s('Six modules', 'The Executive Master Certification in Advanced HR Practices covers:', ['HR analytics and AI for HR professionals', 'Strategic HR business partnering', 'Benefits, compensation and total rewards', 'HR audit with analytics and HRMS automation', 'Digital performance management', 'Salary benchmarking']),
      s('How you learn', 'Work is based on live cases across each specialism, and you build a portfolio of HR analysis and policy work.'),
      s('Tools', 'The programme lists Excel, Power BI, HRMS and HRIS systems, OKRs, Balanced Scorecards and 9-box grids.'),
      s('One programme or single certifications?', 'Choose this programme if your next role needs breadth. Choose a single master certification if you have one gap to close.'),
      s('Who it suits, certificate and fees', ['HR professionals with about 3 to 8 years of experience and those preparing for manager roles.', CERT, FEES]),
    ],
    faqs: [
      ['How long is the programme?', 'It has 8 to 10 months of practical learning.'],
      ['How much experience do I need?', 'It is aimed at HR professionals with about 3 to 8 years of experience. A counsellor confirms the fit.'],
      ['Is it the same as the PG diploma?', 'No. The diploma starts from the basics. This programme assumes you already do HR work.'],
    ],
    related: ['/hr-business-partner-certification', '/hr-certification-courses', '/hr-audit-training', '/compensation-and-benefits-course', '/hr-analytics-certification'],
  }),
];

const CR_ALL = ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance', 'regulatory-affairs', 'medical-writing', 'medical-coding'];

const CR_PAGES: LandingPage[] = [
  cr('Clinical Research Training', {
    description: 'Clinical research training explained: the seven areas of work in a clinical trial, which graduates join and how theory leads into a practical phase.',
    eyebrow: 'Seven areas of work',
    lead: 'Clinical research training prepares life-science and healthcare graduates to work on the studies that test medicines and medical products. This page shows what the work is and how the training is arranged.',
    programmes: CR_ALL,
    sections: [
      s('What clinical research involves', 'A new treatment is tested in people under a written protocol, with ethical approval and informed consent. Many teams are involved: some run the study, others handle its data, safety reports, documents and submissions.'),
      s('Areas you can train in', 'The programmes cover seven areas.', ['Clinical research fundamentals', 'Clinical trials', 'Clinical data management', 'Pharmacovigilance', 'Regulatory affairs', 'Medical writing', 'Medical coding']),
      s('Full diploma or one area', [PHASE, 'If you already know which job you want, a single-area programme is the more direct route.']),
      s('Who joins', CR_WHO),
      s('Mode, certificate and fees', ['Theory runs in the classroom in Baner, Pune, or as live online sessions.', CERT, FEES]),
    ],
    faqs: [
      ['What is clinical research training?', 'It is training in how medicines and medical products are studied in people, including trial conduct, data, safety, writing, coding and regulation.'],
      ['Which graduates can join?', 'Usually life-science, pharmacy, nursing, medical and allied-health graduates. A counsellor confirms eligibility.'],
      ['Is there practical training?', 'Yes. The diploma has a theory phase followed by a practical phase. The arrangement is confirmed for each batch.'],
    ],
    related: ['/clinical-research-training-pune', '/clinical-research-course', '/clinical-research-practical-training', '/clinical-research-courses', '/clinical-research-certification'],
  }),
  cr('Clinical Research Practical Training', {
    description: 'Clinical research practical training: the documents and tasks you practise, from consent forms and data queries to safety case narratives.',
    eyebrow: 'Documents and tasks',
    lead: 'Clinical research practical training is about handling the documents a study depends on. This page describes the exercises, so you can judge how hands-on the training is.',
    programmes: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance'],
    sections: [
      s('Reviewing an informed consent form', 'You check whether a sample form explains the study, the risks and the right to withdraw in language a participant can follow.'),
      s('Raising data queries', 'You compare entries on a sample case report form, find values that are missing or do not agree, and write a clear query to the site.'),
      s('Writing a safety narrative', 'You turn the facts of a sample adverse event into a short, ordered account: patient, product, event, action and outcome.'),
      s('How the practical phase is arranged', [PHASE, 'Ask for the arrangement in writing before you enrol, including where it takes place.']),
      s('Who can join and fees', [CR_WHO, FEES]),
    ],
    faqs: [
      ['Will I work with real patients?', 'The exercises described here use sample documents and data. The practical-phase arrangement is confirmed for each batch.'],
      ['Is the practical training an internship?', 'Do not assume so. Any internship or partner certificate is confirmed in writing before you enrol.'],
      ['What materials are used?', 'Sample study protocols, case report form templates and safety case forms.'],
    ],
    related: ['/practical-clinical-research-training', '/clinical-research-training', '/clinical-trials-course', '/pg-diploma-in-clinical-research', '/medical-coding-practical-training'],
  }),
  cr('Practical Clinical Research Training', {
    description: 'Practical clinical research training linked to entry roles: what coordinators, data associates, safety associates and coders do, and how you prepare.',
    eyebrow: 'Practice linked to entry roles',
    lead: 'Practical clinical research training should connect to a job. Here are four common entry roles, what each one does in a working day and the practice that prepares you for it.',
    programmes: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance', 'medical-coding'],
    sections: [
      s('Clinical research coordinator', 'Coordinators schedule visits, keep essential documents and support the investigator. You practise reading a protocol and working through trial file checklists.'),
      s('Clinical data associate', 'Data associates check trial data and resolve queries. You practise reviewing case report forms and running validation checks.'),
      s('Drug safety associate', 'Safety associates process adverse event reports against deadlines. You practise case processing and narrative writing.'),
      s('Medical coder', 'In trials, coders match reported terms with standard dictionaries. You practise with MedDRA and WHODD.'),
      s('Choosing between them', ['If you like contact with people, look at coordination. If you prefer patterns and rules, look at data or coding. If you like careful clinical reading, look at drug safety.', SUPPORT]),
    ],
    faqs: [
      ['Which role is best for a pharmacy graduate?', 'Pharmacy graduates join all four. Drug safety is a common choice because it uses knowledge of medicines.'],
      ['Do I have to choose a role before I start?', 'No. The PG diploma covers all the areas, so you can decide later.'],
      ['Can the theory be attended online?', 'Yes, as live online sessions.'],
    ],
    related: ['/clinical-research-practical-training', '/clinical-research-training', '/pharmacovigilance-courses', '/clinical-data-management-course', '/medical-coding-course'],
  }),
  cr('Clinical Research Courses Pune', {
    description: 'Clinical research courses Pune: the seven programmes compared by daily work, useful background and main practice task, with classes held in Baner.',
    eyebrow: 'Seven programmes compared',
    lead: 'This page compares the clinical research courses Pune graduates can take, using three things that matter when choosing: the work, the background that helps and the main practice.',
    programmes: CR_ALL,
    sections: [
      s('Courses about running and recording studies', 'These stay close to the trial itself.', ['PG Diploma in Clinical Research: all areas, for those still deciding', 'Clinical Trials: site documents and visits, for organised people who like contact with others', 'Clinical Data Management: checks and queries, for careful people who like data']),
      s('Courses about safety and terms', 'These deal with medical information.', ['Pharmacovigilance: safety cases and timelines, a good match for pharmacy and nursing', 'Medical Coding: MedDRA and WHODD, for those strong in medical terminology']),
      s('Courses about documents and approval', 'These suit people who read and write well.', ['Regulatory Affairs: dossiers, labelling and product changes', 'Medical Writing: regulatory and scientific documents']),
      s('Location, eligibility and fees', [VENUE, CR_WHO, FEES]),
    ],
    faqs: [
      ['How many clinical research courses are there?', 'Seven published programmes: one diploma and six single-area courses.'],
      ['Are all of them taught in Pune?', 'They are offered in the Baner classroom, with live online theory sessions as an alternative.'],
      ['Which is the longest?', 'The PG diploma, with about 2 months of theory and about 4 months of practical training.'],
    ],
    related: ['/clinical-research-course-pune', '/clinical-research-courses', '/clinical-research-training-pune', '/pg-diploma-in-clinical-research-pune', '/clinical-research-institute'],
  }),
  cr('Post Graduate Diploma in Clinical Research', {
    description: 'Post graduate diploma in clinical research: how the theory months build module by module, what to prepare beforehand and how the practical phase follows.',
    eyebrow: 'How the programme unfolds',
    lead: 'A post graduate diploma in clinical research covers a lot in a short time. This page follows the order of the programme, so you know what to expect in the early weeks and later on.',
    programmes: ['pg-diploma-clinical-research'],
    sections: [
      s('First: the language of clinical research', 'You begin with what clinical research is, the phases of a trial, the people involved and the ethical rules that protect participants. Later modules assume these terms.'),
      s('Next: the trial and its data', 'The clinical trials and data management modules follow a study from protocol to database lock.'),
      s('Then: safety, regulation and documents', 'Pharmacovigilance, regulatory affairs, medical writing and medical coding show how trial results become safety reports and submissions.'),
      s('Finally: the practical phase', PHASE),
      s('What to prepare before you start', 'A little preparation helps.', ['Refresh basic anatomy and medical terms', 'Practise reading long documents carefully', 'Get comfortable with Excel', 'Keep your degree documents ready for the eligibility check']),
      s('Eligibility, certificate and fees', [CR_WHO, CERT, FEES]),
    ],
    faqs: [
      ['How long is the post graduate diploma?', 'It has about 2 months of theory followed by about 4 months of practical training.'],
      ['Is it a university diploma?', 'No. HR Remedy India runs it as professional training and issues the completion certificate itself.'],
      ['Can I specialise afterwards?', 'Yes. Because the diploma covers seven areas, many learners use it to decide which one to pursue.'],
    ],
    related: ['/pg-diploma-in-clinical-research', '/pg-diploma-in-clinical-research-pune', '/diploma-in-clinical-research', '/clinical-research-training', '/clinical-research-certification'],
  }),
  cr('PG Diploma in Clinical Research in Pune', {
    description: 'PG diploma in clinical research in Pune: Baner classroom theory, how the practical phase is confirmed, and what to ask before you enrol locally.',
    eyebrow: 'Baner, Pune',
    lead: 'If you plan to take a PG diploma in clinical research in Pune, the local details matter: where the theory is taught, how the practical phase is arranged and what to confirm first.',
    programmes: ['pg-diploma-clinical-research'],
    sections: [
      s('Where the theory is taught', [VENUE, 'If travel is difficult, theory can also be attended as live online sessions.']),
      s('Clinical research in and around Pune', 'Pune and the wider Maharashtra region have contract research organisations, hospitals that run trials, pharmacovigilance teams and data management centres. That gives graduates several kinds of employer to approach.'),
      s('What to confirm before you enrol', 'Ask the training desk to confirm these points in writing.', ['The start date and weekly timetable', 'Where and how the practical phase runs', 'The fee and what it includes', 'The certificate you will receive']),
      s('What you study', 'Seven modules: introduction to clinical research, clinical trials, clinical data management, pharmacovigilance, regulatory affairs, medical writing and medical coding.'),
      s('Eligibility and support', [CR_WHO, SUPPORT]),
    ],
    faqs: [
      ['Is the practical phase also in Pune?', 'The training desk confirms the arrangement for each batch before enrolment.'],
      ['Can a B.Pharm graduate join in Pune?', 'Yes. Pharmacy graduates are one of the main groups who join.'],
      ['Can I visit the Baner centre first?', 'Yes. Contact the training desk to arrange a visit.'],
    ],
    related: ['/pg-diploma-in-clinical-research', '/post-graduate-diploma-in-clinical-research', '/clinical-research-course-pune', '/clinical-research-training-pune', '/clinical-research-institute'],
  }),
  cr('Clinical Trials Course', {
    description: 'Clinical trials course: reading a protocol, setting up a site, managing participant visits, keeping essential documents and supporting close-out.',
    eyebrow: 'Protocol to close-out',
    lead: 'A clinical trials course teaches you how a study runs at the site where participants are seen, from reading the protocol to closing the file.',
    programmes: ['clinical-trials', 'pg-diploma-clinical-research'],
    sections: [
      s('Modules', 'The programme has four modules.', modules('clinical-trials')),
      s('Before the first participant', 'You learn to read a protocol for its purpose, entry criteria and visit schedule, and to see what a site must have in place before it opens.'),
      s('While the study runs', 'You cover participant visits, consent, essential documents and how to prepare for a monitoring visit.'),
      s('Closing the study', 'At close-out, outstanding queries are resolved, documents are completed and the file is prepared for storage.'),
      s('Who it suits, certificate and fees', [CR_WHO, CERT, FEES]),
    ],
    faqs: [
      ['Which jobs does a clinical trials course relate to?', 'Site roles such as clinical research coordinator or trial assistant. Employers set their own requirements.'],
      ['Is monitoring covered?', 'Yes. Monitoring and close-out is one of the four modules.'],
      ['What documents will I use?', 'Sample protocols and trial master file checklists.'],
    ],
    related: ['/clinical-research-course', '/practical-clinical-research-training', '/pg-diploma-in-clinical-research', '/clinical-data-management-course', '/regulatory-affairs-course'],
  }),
  cr('Courses in Clinical Data Management', {
    description: 'Courses in clinical data management: decide between the focused CDM programme and the wider diploma by comparing depth, breadth and target roles.',
    eyebrow: 'Focused or broad',
    lead: 'There are two ways to take courses in clinical data management here: a focused programme, or the diploma that includes it as one of seven modules. The better choice depends on how certain you are.',
    programmes: ['clinical-data-management', 'pg-diploma-clinical-research'],
    sections: [
      s('The focused programme', 'It stays with data from start to finish.', modules('clinical-data-management')),
      s('The diploma', 'The PG diploma gives data management one module and sets it beside trials, safety, regulation, writing and coding. You see how data is used, but with less time on each task.'),
      s('How to decide', 'Choose by the question you are asking.', ['“How do I become a data associate?” points to the focused programme', '“Which clinical research job suits me?” points to the diploma', '“I already work in trials and need data skills” points to the focused programme']),
      s('Eligibility, certificate and fees', ['The data management programme lists life-science, pharmacy and statistics graduates.', CERT, FEES]),
    ],
    faqs: [
      ['Can statistics graduates join?', 'Yes. The focused programme lists statistics graduates along with life-science and pharmacy graduates.'],
      ['Do I need programming?', 'Programming is not listed. The practice uses sample electronic case report forms and Excel.'],
      ['Can I take the diploma first and specialise later?', 'Yes, that is a sensible route if you are undecided.'],
    ],
    related: ['/clinical-data-management-courses', '/clinical-data-management-course', '/clinical-data-management', '/clinical-data-management-course-pune', '/clinical-research-courses'],
  }),
  cr('Clinical Data Management Course in Pune', {
    description: 'Clinical data management course in Pune: CRF design, validation checks, data queries and database lock, taught in Baner for science graduates.',
    eyebrow: 'CDM classroom in Baner',
    lead: 'This clinical data management course in Pune teaches you to keep trial data complete, consistent and ready for analysis, with classroom sessions in Baner.',
    programmes: ['clinical-data-management', 'pg-diploma-clinical-research'],
    sections: [
      s('What you learn to do', 'The programme builds four skills.', ['Design and review case report forms', 'Write and run validation checks', 'Raise and resolve data queries', 'Prepare for database lock']),
      s('An example from class', 'A sample record shows a visit date earlier than the consent date. You decide which check would catch it, write the query and record the answer.'),
      s('Studying in Pune', [VENUE, 'Classroom sessions help with query writing, because you can compare your wording with others and with the trainer’s version.']),
      s('Who can join', ['The programme lists life-science, pharmacy and statistics graduates. A counsellor confirms eligibility for your degree.', SUPPORT]),
      s('Certificate and fees', [CERT, FEES]),
    ],
    faqs: [
      ['Where is the course held?', 'At the training centre in Baner, Pune. Live online theory sessions are also available.'],
      ['What software is used?', 'Practice uses sample electronic case report forms and Microsoft Excel.'],
      ['How long is the course?', 'It depends on the batch. The training desk gives you the duration together with the batch dates.'],
    ],
    related: ['/clinical-data-management-course', '/courses-in-clinical-data-management', '/clinical-data-management', '/clinical-research-course-pune', '/clinical-research-courses-pune'],
  }),
  cr('Pharmacovigilance Course in Pune', {
    description: 'Pharmacovigilance course in Pune: adverse event reporting, case processing, narratives and reporting timelines, taught in Baner for science graduates.',
    eyebrow: 'Drug safety · Baner',
    lead: 'This pharmacovigilance course in Pune follows a single safety report from the moment it arrives to the moment it is submitted, which is the daily work of a drug safety associate.',
    programmes: ['pharmacovigilance', 'pg-diploma-clinical-research'],
    sections: [
      s('Following one case', 'The course is easiest to understand through a case.', ['Receive the report and check the minimum information', 'Record the patient, product, event and reporter', 'Assess whether the event is serious', 'Code the terms and write the narrative', 'Submit within the required timeline']),
      s('Modules', 'The programme has four modules.', modules('pharmacovigilance')),
      s('Studying in Pune', [VENUE, 'Live online theory sessions are available if you cannot travel.']),
      s('Who can join', ['Pharmacy, life-science and nursing graduates are listed for this programme. Careful reading and clear written English help.', SUPPORT]),
      s('Certificate and fees', [CERT, FEES]),
    ],
    faqs: [
      ['Is pharmacovigilance a laboratory job?', 'No. Most of the work is reviewing, recording and reporting safety information.'],
      ['Does the course include narrative writing?', 'Yes. Coding and narratives is one of the four modules.'],
      ['What should I compare between courses in Pune?', 'Compare the case practice, the trainer’s background, the certificate and what is confirmed in writing.'],
    ],
    related: ['/pharmacovigilance-courses-pune', '/pharmacovigilance-courses', '/pharmacovigilance-certificate-course', '/pharmacovigilance-course-with-placement', '/clinical-research-training-pune'],
  }),
  cr('Medical Coding Classes', {
    description: 'Medical coding classes: how MedDRA and WHODD are taught session by session, the medical terms you need first and how mock tests check your accuracy.',
    eyebrow: 'MedDRA · WHODD · Mock tests',
    lead: 'Medical coding classes here teach clinical trial coding: matching reported medical terms and medicines with standard dictionaries. This page shows how the sessions build.',
    programmes: ['medical-coding'],
    sections: [
      s('Early classes: terms and the body', 'You start with an introduction to clinical trials, then anatomy, terminology and basic disease processes. Coding is guesswork without them.'),
      s('Middle classes: MedDRA', 'MedDRA is the dictionary used for medical events. You learn its hierarchy and practise finding the term that matches what was reported.'),
      s('Later classes: WHODD and tests', 'WHODD is used for medicines. Mock tests then mix both, so you practise accuracy at a steady pace.'),
      s('Clinical trial coding or billing codes?', 'Hospital billing uses different code sets, such as ICD and CPT. These classes focus on MedDRA and WHODD. Decide which field you want before you join any class.'),
      s('Eligibility, certificate and fees', ['Life-science, pharmacy, nursing and allied-health graduates are listed for the programme.', CERT, FEES]),
    ],
    faqs: [
      ['Do the classes teach ICD-10 and CPT?', 'The syllabus centres on MedDRA and WHODD. Ask the training desk if you need billing code sets.'],
      ['Do I need to know anatomy first?', 'A science background helps. Anatomy and terminology are covered in the early classes.'],
      ['Are there tests?', 'Yes. Mock tests are part of the syllabus.'],
    ],
    related: ['/medical-coding-course', '/medical-coding-classes-online', '/medical-coding-classes-pune', '/medical-coding-practical-training', '/medical-coding-institute-pune'],
  }),
  cr('Medical Coding Classes in Pune', {
    description: 'Medical coding classes in Pune: the Baner classroom, what each session involves, how to prepare and when live online classes are the better choice.',
    eyebrow: 'Baner classroom',
    lead: 'Medical coding classes in Pune suit learners who want to check their coding decisions with a trainer in the room. Here is what attending in Baner is like.',
    programmes: ['medical-coding'],
    sections: [
      s('Where and when', [VENUE, 'Batch days and timings are confirmed by the training desk. The syllabus includes a week-wise session plan, so ask to see it.']),
      s('What you work through', 'The syllabus lists these parts.', ['Anatomy, terminology and pathophysiology', 'The MedDRA hierarchy, with examples and case studies', 'A demonstration on the MedDRA website', 'WHODD, for coding medicines', 'Mock tests']),
      s('Why the reasons matter', 'Two people can choose different terms for the same report. Classroom discussion shows you which choice follows the coding rules and why.'),
      s('When online is better', 'If you live far from Baner or work shifts, live online classes follow the same subject without the travel.'),
      s('Certificate and fees', [CERT, FEES]),
    ],
    faqs: [
      ['Where are the medical coding classes held?', 'At the training centre in Unity Commercial, Main Road, Baner, Pune.'],
      ['Should I bring a laptop?', 'It is useful for dictionary practice. Ask the training desk what is provided.'],
      ['Can freshers join?', 'Yes. Life-science, pharmacy, nursing and allied-health graduates can ask about joining without coding experience.'],
    ],
    related: ['/medical-coding-course-pune', '/medical-coding-institute-pune', '/medical-coding-classes', '/medical-coding-classes-online', '/clinical-research-training-pune'],
  }),
  cr('Medical Coding Practical Training', {
    description: 'Medical coding practical training: worked examples with MedDRA and WHODD, how to handle unclear terms and how to check your own coding accuracy.',
    eyebrow: 'Worked coding practice',
    lead: 'Medical coding practical training is repetition with feedback. You code a term, check it against the rules and learn why another option was wrong.',
    programmes: ['medical-coding', 'pharmacovigilance'],
    sections: [
      s('Coding a clear term', 'A report says “headache”. You find the matching MedDRA term and note where it sits in the hierarchy. Simple cases teach you how the dictionary is organised.'),
      s('Coding an unclear term', 'A report says “felt bad after tablet”. You learn when a term is too vague to code and how to ask for clarification instead of guessing.'),
      s('Coding a medicine', 'With WHODD you match reported medicine names, including brand names and spelling mistakes, with the right record.'),
      s('Checking your own accuracy', 'Useful habits are taught along the way.', ['Read the full report before you search', 'Never add a diagnosis that was not reported', 'Code separate events separately', 'Record the reason for any difficult choice']),
      s('Eligibility, certificate and fees', ['Life-science, pharmacy, nursing and allied-health graduates are listed for the programme.', CERT, FEES]),
    ],
    faqs: [
      ['How much of the training is practice?', 'Examples, case studies, a demonstration on the MedDRA website and mock tests are all part of the syllabus.'],
      ['Is coding useful for drug safety work?', 'Yes. Safety cases use coded terms, so the two skills support each other.'],
      ['Is a dictionary licence included?', 'Ask the training desk what access is provided during the programme.'],
    ],
    related: ['/medical-coding-classes', '/medical-coding-course', '/clinical-research-practical-training', '/pharmacovigilance-course-pune', '/medical-coding-classes-online'],
  }),
  cr('Regulatory Affairs Course', {
    description: 'Regulatory affairs course: approval pathways, dossier structure, labelling and lifecycle changes for pharmacy and life-science graduates.',
    eyebrow: 'Approval · Labelling · Lifecycle',
    lead: 'A regulatory affairs course explains how a medicine gets permission to be sold and how that permission is kept. The work sits between science, documents and law.',
    programmes: ['regulatory-affairs', 'pg-diploma-clinical-research'],
    sections: [
      s('Modules', 'The programme has four modules.', modules('regulatory-affairs')),
      s('What a regulatory team does', 'It plans which approval route applies, collects documents from other teams, checks that they agree with each other and answers questions from the authority.'),
      s('After approval', 'Work continues once a product is on the market. Changes to manufacturing, labelling or use may need a variation, and records must stay current.'),
      s('What you practise with', 'Sample dossiers and regulatory guidance documents. You learn to find the relevant rule, not to memorise every one.'),
      s('Who it suits, certificate and fees', ['Pharmacy and life-science graduates who are patient with detail and long documents.', CERT, FEES]),
    ],
    faqs: [
      ['Is regulatory affairs a legal job?', 'It involves rules, but it is not legal practice. Most people come from pharmacy or life sciences.'],
      ['What is a dossier?', 'It is the organised set of documents submitted to an authority to support approval of a product.'],
      ['Is this course available online?', 'Theory can be attended as live online sessions as well as in the Pune classroom.'],
    ],
    related: ['/medical-writing-course', '/clinical-trials-course', '/clinical-research-courses', '/pharmacovigilance-courses', '/pg-diploma-in-clinical-research'],
  }),
  cr('Medical Writing Course', {
    description: 'Medical writing course: the main document types, writing for regulators and clinicians, referencing, review and editing for clear scientific English.',
    eyebrow: 'Regulatory and scientific documents',
    lead: 'A medical writing course is for science graduates who like to write. It teaches you to turn complex medical information into documents that a particular reader can use.',
    programmes: ['medical-writing', 'pg-diploma-clinical-research'],
    sections: [
      s('Modules', 'The programme has four modules.', modules('medical-writing')),
      s('Two kinds of writing', 'Regulatory writing follows fixed structures and serves an authority. Scientific writing presents research to clinicians and other readers. You learn how the purpose changes the document.'),
      s('Accuracy before style', 'Every claim needs a source, and numbers must match the data they came from. You practise referencing and checking before polishing sentences.'),
      s('Is it right for you?', 'You may enjoy this work if you:', ['Notice when two parts of a document disagree', 'Prefer a clear sentence to an impressive one', 'Can accept several rounds of review', 'Are comfortable reading research papers']),
      s('Eligibility, certificate and fees', ['Life-science, pharmacy and medical graduates with strong writing are listed for the programme.', CERT, FEES]),
    ],
    faqs: [
      ['Do I need to be a doctor?', 'No. Life-science and pharmacy graduates also join.'],
      ['Is medical writing the same as medical transcription?', 'No. Transcription converts speech into text. Medical writing plans and produces original documents from data and sources.'],
      ['What tools are used?', 'Sample documents and reference managers.'],
    ],
    related: ['/regulatory-affairs-course', '/clinical-research-courses', '/clinical-research-training', '/pg-diploma-in-clinical-research', '/pharmacovigilance-course-pune'],
  }),
];

export const EXACT_KEYWORD_PAGES: LandingPage[] = [...HR_PAGES, ...CR_PAGES];
