import { yearsOfHeritage } from '@hrri/shared';
import type { FamilyId } from './types';
import { NEW_CATEGORY_INFO } from './families-new';

// Verified company facts (hrremedyindia.com contact page + management confirmation, Dec 2026).
export const COMPANY = {
  name: 'HR Remedy India',
  edu: 'HR Remedy India Education',
  tagline: 'A perfect bridge',
  since: 2007,
  years: `${yearsOfHeritage()}+`,
  phone: '+91 9921004643',
  phoneHref: 'tel:+919921004643',
  email: 'training@hrremedyindia.com',
  address: '3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045',
  mapQuery: 'Unity Commercial Baner Pune',
  site: 'https://www.hrremedyindia.com/',
};

export interface CategoryInfo {
  id: FamilyId; slug: string; name: string; short: string; color: string; tint: string;
  intro: string; mood: string; photo: string; careers: { role: string; work: string }[];
  eligibility: string; methods: string[]; resources: string[];
}

// Career roles below are general industry roles used in HR Remedy India's own webinar material.
// They describe typical entry roles, not promised outcomes.
export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'hr', slug: 'human-resources', name: 'HR Practical Training', short: 'Human Resources', color: 'var(--fam-hr)', tint: 'var(--fam-hr-t)',
    intro: 'Recruitment, payroll, compliance, analytics and the everyday work of an HR team, practised on the formats HR teams use.',
    mood: 'People-focused and practical', photo: 'classroom-batch',
    careers: [
      { role: 'HR Executive / HR Generalist', work: 'Hiring support, onboarding, employee records and day-to-day HR operations.' },
      { role: 'Recruiter / Talent Acquisition Associate', work: 'Sourcing on job portals, screening, scheduling interviews and offers.' },
      { role: 'Payroll Executive', work: 'Attendance, salary structures, payroll processing and statutory deductions.' },
      { role: 'HR Analyst', work: 'HR dashboards, attrition and hiring metrics, reports for managers.' },
    ],
    eligibility: 'Graduates and postgraduates (BBA, MBA HR, B.Com and others) and working professionals moving into HR. Confirm exact eligibility per programme with a counsellor.',
    methods: ['Classroom training', 'Live online sessions', 'Practice on real HR formats', 'Mock payroll in Excel'],
    resources: ['HR Generalist syllabus', 'Payroll practice activity'],
  },
  {
    id: 'dm', slug: 'digital-marketing', name: 'Digital Marketing Practical Training', short: 'Digital Marketing', color: 'var(--fam-dm)', tint: 'var(--fam-dm-t)',
    intro: 'SEO, social media, ads and analytics, with AI tools used along the way. Learn by running real campaign formats.',
    mood: 'Energetic and contemporary', photo: 'learners-office-group',
    careers: [
      { role: 'Digital Marketing Executive', work: 'Plans and runs campaigns across search, social and email.' },
      { role: 'SEO Executive', work: 'Keyword research, on-page fixes, content briefs and ranking reports.' },
      { role: 'Social Media Executive', work: 'Content calendars, posting, community replies and insights.' },
      { role: 'Performance Marketing Associate', work: 'Google and Meta ads, budgets, tracking and reporting.' },
    ],
    eligibility: 'Students, graduates, business owners and professionals. No coding background needed.',
    methods: ['Classroom training', 'Live online sessions', 'Campaign dashboards', 'AI tools in practice'],
    resources: ['AI in Digital Marketing programme page'],
  },
  {
    id: 'cr', slug: 'clinical-research', name: 'Clinical Research Practical Training', short: 'Clinical Research', color: 'var(--fam-cr)', tint: 'var(--fam-cr-t)',
    intro: 'Trials, data management, drug safety, medical coding and regulatory work, explained in the order a medicine reaches patients.',
    mood: 'Clear, structured and trustworthy', photo: 'learners-with-certificates',
    careers: [
      { role: 'Clinical Research Coordinator', work: 'Supports trial sites: participant visits, consent records and study documents.' },
      { role: 'Drug Safety Associate (Pharmacovigilance)', work: 'Collects, assesses and reports adverse events.' },
      { role: 'Clinical Data Associate', work: 'Enters, cleans and validates trial data.' },
      { role: 'Medical Coder', work: 'Converts diagnoses and procedures into standard medical codes.' },
    ],
    eligibility: 'Usually life-science, pharmacy, nursing and medical graduates. Employer requirements vary by role.',
    methods: ['Classroom training', 'Live online sessions', 'Case-based learning', 'ICH-GCP awareness'],
    resources: ['After Pharmacy, What Next? webinar'],
  },
  {
    id: 'pharma', slug: 'pharmaceutical-training', name: 'Pharmaceutical Practical Training', short: 'Pharma', color: 'var(--fam-pharma)', tint: 'var(--fam-pharma-t)',
    intro: 'Sales, brand management, quality and manufacturing in the pharmaceutical industry, from raw materials to finished medicines.',
    mood: 'Professional and academic', photo: 'workshop-venue-group',
    careers: [
      { role: 'Medical Representative', work: 'Explains products to doctors and pharmacies in a territory.' },
      { role: 'QA / QC Officer', work: 'Tests materials and products and maintains quality systems (GMP).' },
      { role: 'Production Trainee', work: 'Works on manufacturing lines following documented procedures.' },
      { role: 'Product / Brand Executive', work: 'Supports brand plans, launches and promotional material.' },
    ],
    eligibility: 'Pharmacy and science graduates, and sales professionals moving into pharma. Confirm per programme.',
    methods: ['Classroom training', 'Live online sessions', 'Role-play and case studies'],
    resources: ['After Pharmacy, What Next? webinar'],
  },
  {
    id: 'ds', slug: 'data-science', name: 'Data Science & AI Practical Training', short: 'Data Science', color: 'var(--fam-ds)', tint: 'var(--fam-ds-t)',
    intro: 'Python, machine learning, AI and turning data into clear charts that help people decide.',
    mood: 'Analytical and hands-on', photo: 'batch-group-office',
    careers: [
      { role: 'Data Analyst', work: 'Cleans data, builds reports and dashboards, answers business questions.' },
      { role: 'Junior Data Scientist', work: 'Builds and tests simple predictive models.' },
      { role: 'Business Intelligence Associate', work: 'Maintains dashboards and KPIs for teams.' },
    ],
    eligibility: 'Graduates comfortable with numbers. Engineering or statistics background helps but is not always required.',
    methods: ['Live online sessions', 'Hands-on notebooks', 'Project work'],
    resources: [],
  },
  {
    id: 'ent', slug: 'entrepreneurship', name: 'Practical Entrepreneurship Training', short: 'Entrepreneurship', color: 'var(--fam-ent)', tint: 'var(--fam-ent-t)',
    intro: 'Planning, starting and running a small business in India, including government start-up schemes.',
    mood: 'Warm and practical', photo: 'celebration-office',
    careers: [
      { role: 'Founder / small business owner', work: 'Plans, funds, sells and runs a new business.' },
      { role: 'Business development roles', work: 'Finds customers and partners for a growing company.' },
    ],
    eligibility: 'Aspiring founders, family-business members and professionals planning their own venture.',
    methods: ['Classroom training', 'Workshops', 'Mentoring sessions'],
    resources: [],
  },
  ...NEW_CATEGORY_INFO.map((c) => ({ ...c, careers: [...c.careers], methods: [...c.methods], color: `var(--fam-${c.id})`, tint: `var(--fam-${c.id}-t)`, resources: [] as string[] })),
];
/** Areas added in Dec 2026 whose outlines are proposed for management review. */
export const PROPOSED_AREAS: FamilyId[] = ['fin', 'scm', 'mkt', 'ops', 'hcm', 'ib', 'it', 'ai', 'cloud'];
export const catById = (id: FamilyId) => CATEGORIES.find((c) => c.id === id)!;
export const catBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

// Original photographs from hrremedyindia.com/wp-content/uploads (see docs/asset-usage-report.md).
export const PHOTOS: Record<string, { alt: string; w: number; h: number; caption: string }> = {
  'learners-office-group': { alt: 'Learners gathered at the HR Remedy India office', w: 1600, h: 1200, caption: 'Learners at the HR Remedy India office' },
  'batch-group-selfie': { alt: 'A training batch taking a group selfie', w: 1600, h: 1200, caption: 'A batch group selfie' },
  'classroom-batch': { alt: 'A batch in a classroom facing a presentation screen', w: 1600, h: 1200, caption: 'Classroom session' },
  'celebration-office': { alt: 'Learners and staff celebrating together at the institute', w: 1600, h: 1200, caption: 'Celebration at the institute' },
  'festive-day-team': { alt: 'The team and learners on a festive day', w: 1600, h: 1200, caption: 'A festive day at the institute' },
  'learners-with-certificates': { alt: 'Learners holding certificates with their trainers', w: 1600, h: 1200, caption: 'Learners with their certificates' },
  'batch-group-office': { alt: 'A batch standing together at the institute', w: 1600, h: 1200, caption: 'A batch at the institute' },
  'workshop-venue-group': { alt: 'A large group at a training venue', w: 1600, h: 1200, caption: 'A workshop at a training venue' },
  'batch-group-hall': { alt: 'A batch standing in a hall after a session', w: 1600, h: 1200, caption: 'A batch after a session' },
};

/** Directory CTA. Management asked for “Explore All 5,000 Companies”. Only 134 verified records exist in this
 *  prototype (the original About page separately claims “6000+ Companies benefited”). Until management approves
 *  the figure and supplies the records, the CTA shows the real count. Set approved: true to show 5,000. */
export const DIRECTORY_CTA = { proposedCount: 5000, approved: false };
