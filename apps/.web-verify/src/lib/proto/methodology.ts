// Training Methodology. Stages 1–4 follow the four-step journey on the original website
// (concept → real formats → project → role preparation); stages are expanded to eight for
// management review. Examples are illustrative practice activities, not course claims.
import type { FamilyId } from './types';

export const STAGES = [
  { t: 'Understand the Concept', d: 'An industry expert explains the idea using the documents and formats used at work.' },
  { t: 'Observe Industry Applications', d: 'See how the concept is applied in real organisations through examples and case discussions.' },
  { t: 'Practise Using Real Formats', d: 'Work on the same sheets, portals, templates and tools professionals use.' },
  { t: 'Complete Practical Assignments', d: 'Short assignments check that you can do each task on your own.' },
  { t: 'Work on Projects', d: 'Bring several skills together in a project you can discuss in interviews.' },
  { t: 'Receive Expert Feedback', d: 'Industry experts review your work and show how to improve it.' },
  { t: 'Prepare for Interviews', d: 'CV preparation, mock interviews and guidance on presenting your practical work.' },
  { t: 'Develop Workplace Readiness', d: 'Professional communication, time management and workplace etiquette.' },
] as const;

type Ex = [string, string, string, string, string, string, string, string];
export const STAGE_EXAMPLES: Record<FamilyId, Ex> = {
  hr: ['Understanding a salary structure and CTC break-up', 'How an IT company runs campus hiring', 'Screening profiles on a job portal', 'Preparing a payroll sheet for ten employees', 'A complete hiring file from job description to joining', 'Feedback on an offer letter you drafted', 'Practising an HR interview', 'Writing a professional email to a candidate'],
  dm: ['How search engines rank pages', 'Reviewing a real brand’s campaign', 'Selecting relevant keywords for a business', 'Writing ad copy for a campaign objective', 'A full campaign plan for a local business', 'Feedback on your content calendar', 'Explaining campaign results in an interview', 'Presenting a weekly report to a client'],
  cr: ['The phases of a clinical trial', 'How a site prepares for a monitoring visit', 'Completing a sample case report form', 'Processing a sample adverse event', 'A trial documentation set for a mock study', 'Feedback on your data queries', 'Answering common CRC interview questions', 'Following SOPs and confidentiality'],
  pharma: ['Good Manufacturing Practice principles', 'How a medical representative plans a territory', 'Reviewing a batch manufacturing record', 'Writing a CAPA for a deviation', 'A product launch plan for a sample brand', 'Feedback on a doctor-call role-play', 'Practising a pharma sales interview', 'Professional conduct in field and plant roles'],
  ds: ['What makes data reliable', 'How a retailer uses dashboards', 'Cleaning a messy dataset in Python', 'Writing SQL queries for business questions', 'A churn prediction project', 'Code review from an expert', 'A technical project walkthrough', 'Explaining findings to non-technical colleagues'],
  ent: ['What makes a business idea viable', 'How a local start-up found its first customers', 'Completing a lean canvas', 'Calculating break-even for a product', 'A 90-day launch plan', 'Mentor feedback on your plan', 'Pitching to a mock investor panel', 'Negotiating with suppliers and partners'],
  fin: ['Understanding a financial statement', 'How a finance team closes the month', 'Recording transactions in a ledger', 'Creating a budget', 'Reviewing business expenses for a sample company', 'Feedback on your ratio analysis', 'Answering accounts interview questions', 'Presenting numbers to a manager'],
  scm: ['How a supply chain moves goods', 'How a manufacturer plans procurement', 'Updating a stock register', 'Identifying a shortage in a stock report', 'Planning a week of dispatches', 'Feedback on your vendor comparison', 'Practising a procurement interview', 'Coordinating with vendors and transporters'],
  mkt: ['Segmentation and targeting', 'How a brand positioned a new product', 'Designing a customer survey', 'Choosing an audience for a campaign', 'A launch campaign plan on a fixed budget', 'Feedback on your positioning map', 'Practising a sales pitch interview', 'Client communication and follow-up'],
  ops: ['What a process map shows', 'How a service centre handles requests', 'Mapping a sample process', 'Writing an SOP for a recurring task', 'Reducing turnaround time in a sample process', 'Feedback on your SOP', 'Explaining a process improvement in an interview', 'Prioritising competing work deadlines'],
  hcm: ['How patients move through a hospital', 'How a hospital front office works', 'Preparing an appointment schedule with fictional data', 'Checking a discharge document set', 'Redesigning an outpatient queue', 'Feedback on patient communication role-play', 'Practising a hospital administration interview', 'Confidentiality and empathy at work'],
  it: ['How a web request travels from browser to server', 'How a product team ships a feature', 'Writing components and APIs in real project structure', 'Fixing a failing test in a sample codebase', 'A full stack task-management app', 'Code review from an industry expert', 'A mock coding interview and project walkthrough', 'Working in sprints with standups and pull requests'],
  ai: ['How a machine learning model learns from data', 'How a support team uses AI to triage tickets', 'Preparing data and prompts in a notebook', 'Evaluating an AI answer set for accuracy', 'A document assistant that cites its sources', 'Expert review of model quality and risks', 'Explaining an AI project in an interview', 'Using AI responsibly with company data'],
  cloud: ['How applications run on cloud infrastructure', 'How an operations team handles an outage', 'Working in a Linux terminal and cloud console', 'Containerising a sample application', 'A deployed app with a CI/CD pipeline and monitoring', 'Expert review of your architecture', 'A mock troubleshooting interview', 'On-call etiquette and incident communication'],
  ib: ['How export trade works', 'How an exporter ships a container', 'Preparing a commercial invoice and packing list', 'Identifying a missing document in an export checklist', 'A document set for a fictional export order', 'Feedback on your Incoterm choices', 'Practising an export executive interview', 'Writing to an overseas buyer'],
};

/** Bridge component examples (homepage), one per step, across three areas. */
export const BRIDGE_STEPS = [
  { t: 'Understand the Concept', d: 'An industry expert explains the idea using the documents and formats used at work.', ex: [['Practical HR Training', 'Reading an offer letter and a CTC break-up line by line'], ['Practical Digital Marketing Training', 'How search engines decide which page to show'], ['Practical Finance Training', 'What each line of a profit and loss statement means']] },
  { t: 'Practise on Real Formats', d: 'Payroll sheets, job portals, campaign dashboards, ledgers and case files.', ex: [['Practical HR Training', 'Preparing a mock payroll in Excel from an attendance register'], ['Practical Digital Marketing Training', 'Selecting relevant keywords for a local business'], ['Practical Finance Training', 'Creating a monthly budget for a department']] },
  { t: 'Complete a Project', d: 'Bring the pieces together in work you can talk about in an interview.', ex: [['Practical HR Training', 'A complete hiring file from job description to joining'], ['Practical Digital Marketing Training', 'A full campaign plan with objective, audience and budget'], ['Practical Finance Training', 'Reviewing a sample company’s expenses and recommending savings']] },
  { t: 'Prepare for the Role', d: 'CV preparation, mock interviews and guidance on presenting what you practised.', ex: [['Practical HR Training', 'Practising an HR interview with an industry expert'], ['Practical Digital Marketing Training', 'Turning your campaign into a portfolio case study'], ['Practical Finance Training', 'Explaining your budget analysis in a mock interview']] },
] as const;
