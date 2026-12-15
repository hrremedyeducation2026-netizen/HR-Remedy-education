// Placement specialisations (management brief, Dec 2026). Roles are EXAMPLE career opportunities,
// not promised outcomes. "industries" only selects companies from the directory by their industry
// tag; it never claims that a company hired learners from a particular programme.
import type { FamilyId } from './types';

export interface TechChallenge { title: string; brief: string; options: string[]; correct: number; explain: string; }
export interface Specialisation {
  id: FamilyId; slug: string; label: string; roles: string[]; skills: string[]; duties: string[]; interview: string[]; industries: string[];
  /** Skill ids (see skillId) highlighted with the metallic featured treatment. Management-approved only. */
  featured?: string[];
  /** Technology areas only: richer interactive content. */
  tech?: { short: string; pathways: { stage: string; roles: string }[]; skillGroups: { name: string; items: string[] }[]; projects: string[]; challenge: TechChallenge };
}

/** Stable id for a skill label: "Payroll in Excel" → "payroll-in-excel". */
export const skillId = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface SkillItem { id: string; label: string; featured: boolean }
/** A specialisation's skills as content items, with the featured flag from its data. */
export function skillItems(spec: Specialisation | undefined, limit = Infinity): SkillItem[] {
  return (spec?.skills ?? []).slice(0, limit).map((label) => {
    const id = skillId(label);
    return { id, label, featured: !!spec?.featured?.includes(id) };
  });
}

export const SPECIALISATIONS: Specialisation[] = [
  { id: 'hr', slug: 'hr', label: 'Human Resources', roles: ['Human Resources Executive', 'Human Resources Generalist', 'Human Resources Recruiter', 'Talent Acquisition Executive', 'Payroll Executive', 'Human Resources Operations Executive', 'Human Resources Analyst', 'Human Resources Business Partner'],
    skills: ['Sourcing and screening', 'Payroll in Excel', 'Labour law basics', 'Human Resources documentation', 'Communication', 'Human Resources metrics'],
    featured: ['payroll-in-excel'],
    duties: ['Source and screen candidates', 'Coordinate interviews and offers', 'Process monthly payroll inputs', 'Maintain employee records', 'Support engagement activities'],
    interview: ['Recruitment life cycle', 'CTC break-up and payroll steps', 'PF, ESI and gratuity basics', 'Handling a difficult employee situation', 'Human Resources metrics such as attrition'],
    industries: ['Professional Services', 'Information Technology', 'Manufacturing'] },
  { id: 'it', slug: 'information-technology', label: 'Information Technology', roles: ['Full Stack Developer', 'Frontend Developer', 'Backend Developer', 'Software Engineer', 'React Developer', 'Python Developer', 'Java Developer', 'Web Developer', 'Database Developer', 'Software Testing Engineer', 'QA Engineer', 'Business Analyst', 'Data Analyst', 'Application Support Engineer'],
    skills: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React.js', 'Node.js', 'Python', 'Java', 'SQL', 'PostgreSQL', 'REST API development', 'Git and GitHub', 'Software testing', 'Application deployment'],
    duties: ['Build and maintain application features', 'Write and review code in a team', 'Test features and fix defects', 'Support releases and users'],
    interview: ['Explain a project you built', 'Difference between let, const and var', 'How a REST API works', 'SQL joins with an example', 'How you would debug a failing feature'],
    industries: ['Information Technology', 'Banking and Financial Services', 'Professional Services'],
    tech: { short: 'IT',
      pathways: [{ stage: 'Start', roles: 'Web Developer · Software Testing Engineer · Application Support Engineer' }, { stage: 'Build', roles: 'Frontend Developer · Backend Developer · Database Developer' }, { stage: 'Grow', roles: 'Full Stack Developer · Software Engineer · Business Analyst' }],
      skillGroups: [{ name: 'Frontend', items: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React.js'] }, { name: 'Backend', items: ['Node.js', 'Python', 'Java', 'REST API development'] }, { name: 'Data', items: ['SQL', 'PostgreSQL', 'Database management'] }, { name: 'Delivery', items: ['Git and GitHub', 'Software testing', 'Application deployment'] }],
      projects: ['A task-management web app with login, built end to end', 'A REST API for a fictional library with search and borrowing', 'A test plan and bug reports for a sample e-commerce checkout', 'A responsive company website deployed online'],
      challenge: { title: 'Find the bug', brief: 'A login form accepts any password. The API returns 200 OK even when the password is wrong. Where should you look first?', options: ['The CSS for the login button', 'The server code that checks the password and sets the response status', 'The website footer', 'The browser’s font settings'], correct: 1, explain: 'The server decides whether a login succeeds. If it returns 200 for a wrong password, the password check or the status code in the backend is wrong.' } } },
  { id: 'ai', slug: 'artificial-intelligence', label: 'Artificial Intelligence', roles: ['AI Engineer', 'Generative AI Developer', 'Machine Learning Engineer', 'AI Agent Developer', 'AI Application Developer', 'AI Automation Developer', 'Workflow Automation Developer', 'Data Scientist', 'NLP Engineer', 'AI Integration Engineer', 'AI Solutions Associate'],
    skills: ['Python', 'Machine learning', 'Generative AI', 'Large language models', 'AI agents', 'Agentic AI workflows', 'Retrieval-augmented generation', 'Vector databases', 'AI API integration', 'Prompt engineering', 'Workflow automation', 'Natural language processing', 'Model evaluation', 'Responsible AI practices'],
    duties: ['Prepare data and prompts for AI features', 'Build and integrate AI applications', 'Evaluate AI quality and reliability', 'Document risks and limitations'],
    interview: ['Explain overfitting simply', 'How retrieval-augmented generation works', 'How you would evaluate an AI assistant', 'What an AI agent is', 'Handling sensitive data with AI'],
    industries: ['Information Technology', 'Banking and Financial Services', 'Professional Services'],
    tech: { short: 'AI',
      pathways: [{ stage: 'Start', roles: 'AI Solutions Associate · Workflow Automation Developer' }, { stage: 'Build', roles: 'AI Application Developer · AI Automation Developer · NLP Engineer' }, { stage: 'Grow', roles: 'AI Engineer · Machine Learning Engineer · AI Agent Developer' }],
      skillGroups: [{ name: 'Foundations', items: ['Python', 'Machine learning', 'Natural language processing'] }, { name: 'Generative AI', items: ['Large language models', 'Prompt engineering', 'AI API integration'] }, { name: 'Applied systems', items: ['Retrieval-augmented generation', 'Vector databases', 'AI agents', 'Workflow automation'] }, { name: 'Quality and trust', items: ['Model evaluation', 'Responsible AI practices'] }],
      projects: ['A support-ticket classifier trained on a sample dataset', 'A policy-document assistant that cites its sources', 'An automated lead-qualification workflow with human approval', 'An evaluation report comparing two prompt designs'],
      challenge: { title: 'Ground the answer', brief: 'An internal HR assistant sometimes invents leave rules that are not in the company policy. What is the most reliable fix?', options: ['Ask the model to “be more careful”', 'Retrieve the relevant policy sections and require the answer to cite them', 'Use a longer prompt with more adjectives', 'Turn off the assistant’s ability to answer'], correct: 1, explain: 'Retrieval-augmented generation grounds answers in trusted documents, and citations let users check them. Vague instructions do not stop invented answers.' } } },
  { id: 'cloud', slug: 'cloud-technology', label: 'Cloud Technology', roles: ['Cloud Engineer', 'Cloud Administrator', 'Cloud Support Engineer', 'DevOps Engineer', 'Infrastructure Engineer', 'Site Reliability Engineer', 'Linux Administrator', 'Cloud Operations Associate', 'Cloud Solutions Associate', 'Platform Engineer'],
    skills: ['Cloud infrastructure', 'Amazon Web Services', 'Microsoft Azure', 'Google Cloud', 'Linux administration', 'Docker', 'Kubernetes', 'CI/CD', 'Infrastructure as code', 'Cloud networking', 'Cloud monitoring', 'Application deployment', 'Cloud security fundamentals', 'Server management'],
    duties: ['Provision and maintain cloud resources', 'Deploy and monitor applications', 'Automate builds and infrastructure', 'Respond to incidents and user issues'],
    interview: ['What happens when you type a URL', 'Containers versus virtual machines', 'Explain a CI/CD pipeline', 'How you would troubleshoot a slow server', 'Least-privilege access'],
    industries: ['Information Technology', 'Banking and Financial Services', 'Professional Services'],
    tech: { short: 'Cloud',
      pathways: [{ stage: 'Start', roles: 'Cloud Support Engineer · Linux Administrator · Cloud Operations Associate' }, { stage: 'Build', roles: 'Cloud Administrator · DevOps Engineer · Cloud Solutions Associate' }, { stage: 'Grow', roles: 'Cloud Engineer · Site Reliability Engineer · Platform Engineer' }],
      skillGroups: [{ name: 'Platforms', items: ['Amazon Web Services', 'Microsoft Azure', 'Google Cloud', 'Cloud infrastructure'] }, { name: 'Systems', items: ['Linux administration', 'Server management', 'Cloud networking'] }, { name: 'Delivery', items: ['Docker', 'Kubernetes', 'CI/CD', 'Infrastructure as code', 'Application deployment'] }, { name: 'Operations', items: ['Cloud monitoring', 'Cloud security fundamentals'] }],
      projects: ['Deploy a containerised web app with a CI/CD pipeline', 'Write infrastructure as code for a three-tier environment', 'Build a monitoring dashboard and respond to a simulated incident', 'Harden a Linux server against a security checklist'],
      challenge: { title: 'Restore the service', brief: 'After a deployment, the website returns errors for every user. Monitoring shows the new version started failing at 10:02. What should you do first?', options: ['Wait to see if it fixes itself', 'Roll back to the last working version, then investigate the logs', 'Delete the server', 'Email every customer before doing anything'], correct: 1, explain: 'Restoring service comes first. A rollback limits the impact; the logs then show why the new version failed.' } } },
  { id: 'dm', slug: 'digital-marketing', label: 'Digital Marketing', roles: ['SEO Executive', 'Digital Marketing Executive', 'Social Media Executive', 'Performance Marketing Executive', 'PPC Executive', 'Content Marketing Executive', 'Digital Marketing Analyst'],
    skills: ['Keyword research', 'Content planning', 'Google and Meta ads', 'Analytics reading', 'Copywriting', 'AI tools'],
    duties: ['Plan and publish content', 'Run and optimise ad campaigns', 'Track rankings and traffic', 'Report results to clients or managers'],
    interview: ['How SEO works', 'Choosing a campaign objective', 'Reading a GA4 report', 'CTR, CPC and conversion rate', 'A campaign you have run'],
    industries: ['Information Technology', 'Retail', 'Media and Entertainment'] },
  { id: 'cr', slug: 'clinical-research', label: 'Clinical Research', roles: ['Clinical Research Coordinator', 'Clinical Data Management Associate', 'Pharmacovigilance Associate', 'Medical Coding Executive', 'Clinical Trial Assistant', 'Regulatory Affairs Associate'],
    skills: ['ICH-GCP', 'Trial documentation', 'Data cleaning', 'Adverse event processing', 'Medical terminology', 'Attention to detail'],
    duties: ['Coordinate site visits and documents', 'Enter and validate trial data', 'Process safety cases', 'Assign medical codes'],
    interview: ['Phases of clinical trials', 'Informed consent', 'What is an adverse event?', 'CRF and data queries', 'ICD-10 coding basics'],
    industries: ['Pharmaceuticals', 'Healthcare'] },
  { id: 'pharma', slug: 'pharmaceutical', label: 'Pharmaceutical', roles: ['Pharmaceutical Sales Executive', 'Quality Assurance Executive', 'Quality Control Executive', 'Pharmaceutical Marketing Executive', 'Production Executive', 'Regulatory Affairs Executive'],
    skills: ['Product knowledge', 'GMP', 'Documentation', 'Communication with doctors', 'Quality systems', 'Regulatory basics'],
    duties: ['Detail products to doctors', 'Review batch records', 'Test samples against specifications', 'Support brand plans'],
    interview: ['GMP principles', 'Deviation and CAPA', 'Detailing a product', 'QA vs QC', 'Regulatory approval steps'],
    industries: ['Pharmaceuticals', 'Healthcare'] },
  { id: 'fin', slug: 'finance', label: 'Finance', roles: ['Finance Executive', 'Accounts Executive', 'Financial Analyst', 'Banking Operations Executive', 'Taxation Assistant', 'Audit Assistant'],
    skills: ['Bookkeeping', 'Advanced Excel', 'GST basics', 'Financial analysis', 'Budgeting', 'Accuracy'],
    duties: ['Record and reconcile transactions', 'Prepare GST entries', 'Build budgets and reports', 'Support audits'],
    interview: ['Debit and credit rules', 'Reading a balance sheet', 'GST input credit', 'Budget variance', 'Excel functions you use'],
    industries: ['Banking and Financial Services', 'Professional Services', 'Information Technology'] },
  { id: 'scm', slug: 'supply-chain', label: 'Supply Chain', roles: ['Procurement Executive', 'Logistics Coordinator', 'Inventory Executive', 'Warehouse Executive', 'Supply Chain Analyst'],
    skills: ['Purchase orders', 'Inventory control', 'Vendor management', 'Logistics planning', 'Excel', 'ERP basics'],
    duties: ['Raise purchase orders', 'Monitor stock and reorder levels', 'Coordinate transporters', 'Report supply KPIs'],
    interview: ['Reorder level and safety stock', 'Choosing a vendor', 'FIFO and FEFO', 'OTIF and fill rate', 'ERP workflow'],
    industries: ['Logistics', 'Manufacturing', 'Automotive', 'Retail'] },
  { id: 'mkt', slug: 'marketing', label: 'Marketing', roles: ['Marketing Executive', 'Brand Executive', 'Business Development Executive', 'Market Research Associate', 'Sales Executive'],
    skills: ['Market research', 'Positioning', 'Sales pitching', 'Campaign planning', 'CRM', 'Presentation'],
    duties: ['Plan campaigns and events', 'Research customers and competitors', 'Generate and convert leads', 'Report marketing results'],
    interview: ['The marketing mix', 'Positioning a product', 'Handling objections', 'Measuring a campaign', 'A brand you admire and why'],
    industries: ['FMCG', 'Retail', 'Automotive', 'Banking and Financial Services'] },
  { id: 'ops', slug: 'operations', label: 'Operations', roles: ['Operations Executive', 'Process Coordinator', 'Operations Analyst', 'Quality Executive', 'Project Coordinator'],
    skills: ['Process mapping', 'SOP writing', 'KPI tracking', 'Prioritisation', 'Excel', 'Coordination'],
    duties: ['Coordinate daily operations', 'Document processes', 'Track KPIs and report', 'Run quality checks'],
    interview: ['Prioritising competing tasks', 'Writing an SOP', 'Root-cause analysis', 'KPIs you would track', 'A process you improved'],
    industries: ['Manufacturing', 'Information Technology', 'Logistics', 'Engineering'] },
  { id: 'hcm', slug: 'healthcare-management', label: 'Healthcare Management', roles: ['Hospital Administration Executive', 'Healthcare Operations Executive', 'Patient Relations Executive', 'Healthcare Coordinator'],
    skills: ['Patient communication', 'Scheduling', 'Medical records', 'Billing basics', 'Quality awareness', 'Empathy'],
    duties: ['Coordinate appointments and admissions', 'Maintain records', 'Support billing and claims', 'Handle patient feedback'],
    interview: ['Patient flow in OPD', 'Handling an upset patient', 'Confidentiality of records', 'Insurance claim steps', 'Quality indicators'],
    industries: ['Healthcare', 'Pharmaceuticals'] },
  { id: 'ib', slug: 'international-business', label: 'International Business', roles: ['Export Executive', 'Import Documentation Executive', 'International Sales Executive', 'Trade Operations Executive'],
    skills: ['Export documentation', 'Incoterms', 'Customs basics', 'Negotiation', 'Communication', 'Excel'],
    duties: ['Prepare export and import documents', 'Coordinate freight forwarders', 'Follow up with overseas buyers', 'Track payments and LCs'],
    interview: ['Common Incoterms', 'Documents for an export shipment', 'Letter of credit', 'Customs clearance steps', 'Approaching a new buyer'],
    industries: ['Logistics', 'Manufacturing', 'Diversified Group'] },
  { id: 'ds', slug: 'data-science', label: 'Data Science', roles: ['Data Analyst', 'Business Intelligence Analyst', 'Reporting Analyst', 'Junior Data Scientist'],
    skills: ['Python', 'SQL', 'Excel', 'Statistics', 'Dashboards', 'Data storytelling'],
    duties: ['Clean and analyse data', 'Build dashboards', 'Answer business questions with data', 'Build simple models'],
    interview: ['SQL joins', 'Mean vs median', 'Choosing a chart', 'Overfitting', 'A project walkthrough'],
    industries: ['Information Technology', 'Banking and Financial Services'] },
  { id: 'ent', slug: 'entrepreneurship', label: 'Entrepreneurship', roles: ['Founder / small business owner', 'Business Development Executive', 'Start-up Operations Associate'],
    skills: ['Idea validation', 'Business planning', 'Finance basics', 'Sales', 'Compliance basics', 'Pitching'],
    duties: ['Validate and launch a business', 'Plan finances and pricing', 'Find first customers', 'Hire and set up processes'],
    interview: ['Your business idea in one minute', 'Pricing and break-even', 'Your first ten customers', 'Funding options', 'Key risks'],
    industries: ['Retail', 'Professional Services'] },
];
export const specBySlug = (s: string) => SPECIALISATIONS.find((x) => x.slug === s);
