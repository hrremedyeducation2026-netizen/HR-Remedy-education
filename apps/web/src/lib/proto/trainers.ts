// Our Industry Expert Trainers: collective expertise per training area. No individual trainer is
// named or pictured. Experience figures are configurable: management indicated that trainers have
// roughly 12–13 years of relevant experience, but a figure is shown only where `confirmed` is true.
// Until then the site says "Experienced Industry Professionals".
import type { FamilyId } from './types';

export const EXPERT_INTRO = {
  heading: 'Learn from professionals who work in the industry.',
  body: 'Our practical training programmes bring together industry professionals with specialised expertise and real workplace experience. Each training module is supported by specialists who understand the skills, tools and responsibilities required in their respective domains.',
  modulesHeading: 'The right expert for every skill.',
  modulesBody: 'Our specialised training modules are supported by professionals with relevant domain expertise. Students learn different practical skills through industry examples, professional tools and real workplace applications.',
};

export interface ExperienceConfig { range: string; confirmed: boolean; }
/** Flip `confirmed` to true per area once management confirms the range in writing. */
export const EXPERIENCE: Record<FamilyId, ExperienceConfig> = Object.fromEntries(
  (['hr', 'dm', 'cr', 'pharma', 'ds', 'ent', 'fin', 'scm', 'mkt', 'ops', 'hcm', 'ib', 'it', 'ai', 'cloud'] as FamilyId[]).map((f) => [f, { range: '12–13', confirmed: false }]),
) as Record<FamilyId, ExperienceConfig>;

export const experienceLabel = (f: FamilyId) => (EXPERIENCE[f].confirmed ? { big: `${EXPERIENCE[f].range} Years`, small: 'Relevant industry experience' } : { big: 'Experienced', small: 'Industry professionals' });

export const TRAINER_PROFILE: Record<FamilyId, { heading: string; body: string }> = {
  hr: { heading: 'Learn from Experienced Human Resources Professionals', body: 'Our Human Resources practical training brings together professionals with experience across recruitment, payroll, employee management, compliance and business operations. Their expertise helps students understand the responsibilities, documentation and workplace situations involved in Human Resources roles.' },
  dm: { heading: 'Learn from Working Digital Marketers', body: 'Digital marketing modules are supported by professionals who plan campaigns, optimise websites, run paid advertising and report results for real businesses. Students see how strategy, content and data come together in day-to-day marketing work.' },
  cr: { heading: 'Learn from Clinical Research Professionals', body: 'Clinical research modules are supported by professionals with experience in trial coordination, clinical data management, pharmacovigilance and regulatory documentation. They show students how trials are run, documented and reviewed.' },
  pharma: { heading: 'Learn from Pharmaceutical Industry Professionals', body: 'Pharmaceutical modules draw on professionals from sales, quality assurance, quality control and regulatory roles, who explain how medicines are made, checked, approved and promoted.' },
  ds: { heading: 'Learn from Data Professionals', body: 'Data science modules are supported by analysts and data scientists who clean data, build dashboards and models, and explain the results to business teams.' },
  ent: { heading: 'Learn from Founders and Business Advisors', body: 'Entrepreneurship modules draw on people who have planned, launched and run businesses, and on advisors who support founders with finance, sales and compliance.' },
  fin: { heading: 'Learn from Finance and Accounts Professionals', body: 'Finance modules are supported by professionals with experience in accounting, taxation, budgeting, financial analysis and banking operations, who show how finance teams work every month.' },
  scm: { heading: 'Learn from Supply Chain Professionals', body: 'Supply chain modules are supported by professionals from procurement, inventory, warehousing and logistics, who explain how goods are planned, bought, stored and delivered.' },
  mkt: { heading: 'Learn from Marketing and Sales Professionals', body: 'Marketing modules draw on professionals from brand management, market research, sales and business development, who show how products are positioned and sold.' },
  ops: { heading: 'Learn from Operations Professionals', body: 'Operations modules are supported by professionals who run processes, write SOPs, track performance and coordinate projects in service and manufacturing organisations.' },
  hcm: { heading: 'Learn from Healthcare Management Professionals', body: 'Healthcare management modules are supported by professionals from hospital administration, patient services, billing and quality, who explain how healthcare organisations run.' },
  ib: { heading: 'Learn from International Trade Professionals', body: 'International business modules draw on professionals in export-import documentation, logistics, trade finance and international sales, who show how goods and payments move across borders.' },
  it: { heading: 'Learn from Technology Professionals', body: 'Information technology modules are supported by developers, testers and engineers who build, test and deploy software in professional teams. Students learn how real applications are planned, written, reviewed and released.' },
  ai: { heading: 'Learn from AI and Machine Learning Practitioners', body: 'Artificial intelligence modules are supported by practitioners who prepare data, build AI applications, evaluate model quality and apply responsible AI practices in business settings.' },
  cloud: { heading: 'Learn from Cloud and DevOps Engineers', body: 'Cloud technology modules are supported by engineers who run servers and cloud platforms, automate deployments and keep systems reliable and secure.' },
};
