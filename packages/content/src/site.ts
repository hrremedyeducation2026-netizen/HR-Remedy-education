import type { Faq, OrgRelationship } from '@hrri/shared';
import testimonialsRaw from '../data/testimonials.json' with { type: 'json' };
import storiesRaw from '../data/success-stories.json' with { type: 'json' };
import orgsRaw from '../data/organizations.json' with { type: 'json' };

export interface Testimonial {
  slug: string;
  name: string;
  quote: string;
  programme?: string;
  source: string;
  consent: 'published_on_official_site' | 'confirmed' | 'pending';
}

/** Student testimonials published on hrremedyindia.com (home page), captured 2026-12-14. Text is unedited. */
export const TESTIMONIALS: Testimonial[] = (testimonialsRaw as { name: string; text: string }[]).map((t) => ({
  slug: t.name.toLowerCase().replace(/[^a-z]+/g, '-'),
  name: t.name,
  quote: t.text.replace(/\s{2,}/g, ' '),
  programme: /digital marketing/i.test(t.text) ? 'Digital marketing' : /HR/i.test(t.text) ? 'Practical HR training' : undefined,
  source: 'https://www.hrremedyindia.com/',
  consent: 'published_on_official_site',
}));

export interface SuccessStory {
  slug: string;
  name: string;
  photo: string;
  source: string;
  note: string;
}
/** Learners named and pictured on the official review page. Course, role and employer were not stated. */
export const SUCCESS_STORIES: SuccessStory[] = storiesRaw as SuccessStory[];

export interface Organization {
  slug: string;
  name: string;
  logo: string;
  width: number;
  height: number;
  relationship: OrgRelationship;
  source: string;
}
export const ORGANIZATIONS: Organization[] = orgsRaw as Organization[];

/** Only milestones evidenced on first-party sources. Further prototype milestones are in CONTENT-REVIEW-QUEUE. */
export const MILESTONES = [
  { year: 2007, title: 'HR Remedy India founded', body: 'Started in Pune, working in recruitment, HR services and practical training.' },
  { year: 2009, title: 'India’s first HR Practical Training Handbook', body: 'HR Remedy India launched what it describes as India’s first HR practical training handbook, used in its HR training.' },
  { year: 2026, title: 'Practical training across six industries', body: 'Practical training now spans human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship.' },
];

export const METHODOLOGY = [
  { step: '01', title: 'Understand the concept', body: 'Each topic starts with why it matters at work and how an organisation uses it, so the practice that follows makes sense.' },
  { step: '02', title: 'See it done', body: 'Trainers demonstrate the task on the formats used at work: a job portal search, a salary register, a campaign dashboard, a case report form.' },
  { step: '03', title: 'Practise it yourself', body: 'You repeat the task on sample data with the trainer on hand, then on a fresh case without help.' },
  { step: '04', title: 'Apply it to a project', body: 'A practical project brings the modules together, giving you work to discuss in interviews.' },
  { step: '05', title: 'Prepare for the job', body: 'CV preparation and interview practice focus on the role you are aiming for.' },
];

export const HOME_FAQS: Faq[] = [
  { q: 'How is practical training different from theory classes?', a: 'Practical training is organised around the tasks you will do at work. Instead of only learning what payroll or SEO is, you run a mock payroll or optimise a sample page, using the same formats and tools teams use.' },
  { q: 'Who teaches the practical training?', a: 'Trainers are professionals who work in the field they teach. HR Remedy India has worked in recruitment, HR services and training since 2007, and trainers bring that work into the classroom.' },
  { q: 'Will I get placement support?', a: 'Placement assistance includes CV preparation, interview practice and sharing suitable openings. It is support, not a job guarantee: hiring decisions are made by employers.' },
  { q: 'Do I need work experience to join?', a: 'No. Most foundation programmes are designed for freshers and graduates. Some advanced certifications, such as HR business partner, suit people with experience.' },
  { q: 'Can I learn online?', a: 'Yes. Programmes run as classroom training in Pune and as live online sessions. A counsellor confirms which batches are open in each mode.' },
  { q: 'What are the training fees?', a: 'Fees depend on the programme, batch and mode. Request fee details and the training desk will share the current fee and EMI options.' },
];

export const STUDENT_TOOLS = [
  { slug: 'career-path-finder', title: 'Career Path Finder', blurb: 'Answer eight questions about what you enjoy and get practical training areas that fit.', minutes: 3 },
  { slug: 'industry-readiness', title: 'Industry Readiness Assessment', blurb: 'Score yourself on twelve workplace skills and see where to focus first.', minutes: 4 },
  { slug: 'resume-checker', title: 'Resume Readiness Checker', blurb: 'Check your resume against a transparent checklist. Your file never leaves your browser.', minutes: 2 },
  { slug: 'mock-interview', title: 'Mock Interview Practice', blurb: 'Practise common interview questions for HR, marketing, clinical research and data roles with a timer.', minutes: 10 },
  { slug: 'skill-gap', title: 'Skill Gap Analyser', blurb: 'Compare your current skills with a target role and get a prioritised list.', minutes: 3 },
  { slug: 'career-roadmap', title: 'Career Roadmap Generator', blurb: 'Turn a target role and your starting point into a week-by-week roadmap.', minutes: 3 },
  { slug: 'workplace-challenge', title: 'Workplace Challenge', blurb: 'Solve a realistic task — a payroll error, a campaign brief, an adverse event — and see a model answer.', minutes: 5 },
  { slug: 'compare', title: 'Compare Practical Training', blurb: 'Compare up to three programmes side by side: duration, modes, modules and certificate.', minutes: 2 },
  { slug: 'saved', title: 'Saved Practical Training', blurb: 'Programmes you save are kept on this device so you can return to them.', minutes: 1 },
] as const;

export const CAREER_GOALS = [
  { label: 'Start a career in HR', href: '/hr-generalist-practical-training' },
  { label: 'Move into HR analytics', href: '/master-certification-in-hr-analytics' },
  { label: 'Become a payroll executive', href: '/master-certification-in-advanced-payroll-management' },
  { label: 'Get into digital marketing', href: '/digital-marketing-course-with-ai' },
  { label: 'Work in clinical research', href: '/training/clinical-research/pg-diploma-clinical-research' },
  { label: 'Learn data analytics', href: '/data-analytics-course-pune' },
  { label: 'Start a business', href: '/entrepreneurship-training-program' },
];
