// Verified content migrated from hrremedyindia.com (see docs/content-migration-report.md).
import { heritageLabel } from '@hrri/shared';
import testimonials from './data/testimonials.json';

export interface Video { id: string; area: 'hr' | 'cr' | 'dm'; n: number; thumb: string; }
// YouTube testimonial videos embedded on /hr-remedy-india-review/, grouped by the thumbnail
// filenames used on that page (HR-Review1…, CR-Review1…, DM-Review1…).
const V: [string, Video['area'], number][] = [
  ['JGflvEWEcFM', 'hr', 1], ['eEPwUSYffUM', 'hr', 2], ['xLUaC4HyNz8', 'hr', 3], ['O0PZ6bmlLJM', 'hr', 4],
  ['cVALzRwf9PY', 'cr', 1], ['u4RO8SyZzsI', 'cr', 2], ['HyhpQyXuREM', 'cr', 3], ['nUp3sjjKbm8', 'cr', 4], ['amXz674jTfA', 'cr', 5],
  ['zgzmm1vIzIk', 'dm', 1], ['V-zTDPt9_gs', 'dm', 2], ['fQJTpjs0KSg', 'dm', 3], ['GizwOtGJQwY', 'dm', 4],
];
export const STUDENT_VIDEOS: Video[] = V.map(([id, area, n]) => ({ id, area, n, thumb: `/assets/images/testimonials/${area}-review-${n}.webp` }));
export const AREA_LABEL = { hr: 'Human Resources', cr: 'Clinical Research', dm: 'Digital Marketing' } as const;

// Named students shown on the original testimonials page (photos only; quotes were in videos).
export const STUDENT_NAMES = ['Luvtej Sandhu', 'Vanaja Goswami', 'Ramesh Walekar', 'Pankaj Khera', 'Sharad Patil', 'Suman Kumar', 'Anjali Johnson', 'Afreen Mujawar'];

export const CLIENT_QUOTES: { name: string; text: string; source: string }[] = (testimonials as any).clients;

export const GENERAL_FAQS = [
  { q: 'How long has HR Remedy India been training learners?', a: `HR Remedy India was founded in 2007 in Pune and has offered practical training alongside its HR services for ${heritageLabel()}.` },
  { q: 'Are classes held in a classroom or online?', a: 'Most programmes are offered as classroom training and as live online sessions. Ask a counsellor which formats are open for the programme you want.' },
  { q: 'What are the fees?', a: 'Fees depend on the programme, batch and format. Contact the training desk for current training fees. This prototype does not publish fees.' },
  { q: 'Do I get a certificate?', a: 'Programmes include a certificate from HR Remedy India on completion. The exact certificate wording for each programme is confirmed by the training desk.' },
  { q: 'Is placement guaranteed?', a: 'No. HR Remedy India offers placement assistance such as CV preparation, interview guidance and job references. Outcomes depend on the learner, the employer and the market.' },
  { q: 'Who can join the HR programmes?', a: 'Students and graduates (BBA, B.Com, MBA HR and others) and working professionals moving into HR. A counsellor will confirm eligibility for each programme.' },
  { q: 'Can my company arrange training for a team?', a: 'Yes. HR Remedy India provides corporate training programmes for teams. See the corporate training page or contact the training desk.' },
  { q: 'Where is HR Remedy India’s office?', a: 'The registered office is at 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045. Ask a counsellor which learning modes are available for your programme.' },
];

// Statements on the current website that could not be verified and are NOT shown as facts.
export const CLAIMS_REGISTER = [
  { claim: '“India’s No. 1 HR Practical Training Institute”', where: 'Homepage, About us', status: 'Unverified superlative – excluded' },
  { claim: '1,00,000+ students trained', where: 'Homepage', status: 'Needs evidence – excluded' },
  { claim: '3,00,000+ candidates placed in recruitment services', where: 'Homepage', status: 'Needs evidence – excluded' },
  { claim: '1200+ clients', where: 'Homepage', status: 'Needs evidence – excluded' },
  { claim: '90% placement rate', where: 'About us', status: 'Placement claim – excluded' },
  { claim: '500+ professionals, 2,000+ consultants, 1,000+ trainers', where: 'About us', status: 'Needs evidence – excluded' },
  { claim: '“18+ years” vs “19+ years”', where: 'Homepage, About us', status: 'Conflict – 19+ used (management confirmed founding in 2007)' },
  { claim: '“Job Consultancy in 2008” vs “Founded in 2007”', where: 'About us', status: 'Conflict – flagged for management' },
  { claim: 'India’s First HR Practical Training Hand Book in 2013', where: 'About us', status: 'Shown with “Confirm” tag' },
  { claim: 'Lorem ipsum placeholder text and theme demo events', where: 'About us, Homepage events, programme sidebar', status: 'Template leftovers – excluded' },
];
