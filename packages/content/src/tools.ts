/**
 * Data and transparent scoring for the free student tools. Pure functions: unit-tested and run in the browser.
 * These are self-reflection aids, not psychometric or scientific instruments; the UI says so.
 */

export type FamilyCode = 'hr' | 'digital-marketing' | 'clinical-research' | 'pharmaceutical' | 'data-science' | 'entrepreneurship';
export const FAMILY_LABELS: Record<FamilyCode, string> = {
  hr: 'Human Resources',
  'digital-marketing': 'Digital Marketing',
  'clinical-research': 'Clinical Research',
  pharmaceutical: 'Pharmaceutical',
  'data-science': 'Data Science & AI',
  entrepreneurship: 'Entrepreneurship',
};

// ─────────────── Career Path Finder ───────────────
export interface CareerQuestion {
  id: string;
  text: string;
  options: { label: string; points: Partial<Record<FamilyCode, number>> }[];
}
export const CAREER_QUESTIONS: CareerQuestion[] = [
  {
    id: 'degree',
    text: 'What did you study (or are you studying)?',
    options: [
      { label: 'Commerce, management or arts', points: { hr: 2, 'digital-marketing': 1, entrepreneurship: 1 } },
      { label: 'Pharmacy, life sciences, nursing or medicine', points: { 'clinical-research': 3, pharmaceutical: 3 } },
      { label: 'Engineering, computer science, maths or statistics', points: { 'data-science': 3, 'digital-marketing': 1 } },
      { label: 'Something else', points: { hr: 1, 'digital-marketing': 1, entrepreneurship: 1 } },
    ],
  },
  {
    id: 'enjoy',
    text: 'Which kind of work do you enjoy most?',
    options: [
      { label: 'Talking to people and solving their problems', points: { hr: 3, pharmaceutical: 1 } },
      { label: 'Creating content and ideas', points: { 'digital-marketing': 3, entrepreneurship: 1 } },
      { label: 'Working carefully with documents and rules', points: { 'clinical-research': 3, hr: 1, pharmaceutical: 1 } },
      { label: 'Finding patterns in numbers', points: { 'data-science': 3, 'digital-marketing': 1 } },
    ],
  },
  {
    id: 'setting',
    text: 'Where would you like to work?',
    options: [
      { label: 'In a company office, with many departments', points: { hr: 2, 'data-science': 1 } },
      { label: 'In an agency or start-up', points: { 'digital-marketing': 2, entrepreneurship: 1 } },
      { label: 'In healthcare, pharma or research', points: { 'clinical-research': 2, pharmaceutical: 2 } },
      { label: 'In my own business', points: { entrepreneurship: 3 } },
    ],
  },
  {
    id: 'excel',
    text: 'How do you feel about spreadsheets?',
    options: [
      { label: 'I like them', points: { 'data-science': 2, hr: 1 } },
      { label: 'Fine for simple tasks', points: { hr: 1, 'digital-marketing': 1, pharmaceutical: 1 } },
      { label: 'I would rather avoid them', points: { 'digital-marketing': 1, pharmaceutical: 1 } },
    ],
  },
  {
    id: 'detail',
    text: 'Which describes you better?',
    options: [
      { label: 'I double-check details before I finish', points: { 'clinical-research': 2, hr: 1, 'data-science': 1 } },
      { label: 'I like trying things quickly and adjusting', points: { 'digital-marketing': 2, entrepreneurship: 2 } },
    ],
  },
  {
    id: 'people',
    text: 'How much interaction do you want each day?',
    options: [
      { label: 'Lots: meetings, calls and coordination', points: { hr: 2, pharmaceutical: 2, entrepreneurship: 1 } },
      { label: 'Some, with time for focused work', points: { 'digital-marketing': 2, 'clinical-research': 1 } },
      { label: 'Mostly focused, independent work', points: { 'data-science': 2, 'clinical-research': 1 } },
    ],
  },
  {
    id: 'outcome',
    text: 'Which result would make you proudest?',
    options: [
      { label: 'Helping someone get hired or paid correctly', points: { hr: 3 } },
      { label: 'A campaign that brings in customers', points: { 'digital-marketing': 3 } },
      { label: 'Making medicines safer for patients', points: { 'clinical-research': 3, pharmaceutical: 1 } },
      { label: 'A model or dashboard that changes a decision', points: { 'data-science': 3 } },
      { label: 'Building something of my own', points: { entrepreneurship: 3 } },
    ],
  },
  {
    id: 'timeline',
    text: 'When do you want to start working in your new field?',
    options: [
      { label: 'As soon as possible', points: { hr: 1, 'digital-marketing': 1 } },
      { label: 'In 6–12 months', points: { 'clinical-research': 1, 'data-science': 1 } },
      { label: 'I am planning a business', points: { entrepreneurship: 2 } },
    ],
  },
];

export interface CareerResult {
  family: FamilyCode;
  score: number;
  percent: number;
  reasons: string[];
}
export function scoreCareerPath(answers: Record<string, number>): CareerResult[] {
  const totals = new Map<FamilyCode, { score: number; reasons: string[] }>();
  for (const q of CAREER_QUESTIONS) {
    const idx = answers[q.id];
    if (idx === undefined) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    for (const [fam, pts] of Object.entries(opt.points) as [FamilyCode, number][]) {
      const t = totals.get(fam) ?? { score: 0, reasons: [] };
      t.score += pts;
      if (pts >= 2) t.reasons.push(opt.label);
      totals.set(fam, t);
    }
  }
  const max = Math.max(1, ...[...totals.values()].map((t) => t.score));
  return [...totals.entries()]
    .map(([family, t]) => ({ family, score: t.score, percent: Math.round((t.score / max) * 100), reasons: t.reasons }))
    .sort((a, b) => b.score - a.score);
}

// ─────────────── Industry Readiness ───────────────
export const READINESS_SKILLS = [
  { id: 'email', group: 'Communication', label: 'I can write a clear, professional email' },
  { id: 'speak', group: 'Communication', label: 'I can explain an idea to a manager in two minutes' },
  { id: 'listen', group: 'Communication', label: 'I take notes and confirm what was agreed' },
  { id: 'excel', group: 'Digital tools', label: 'I can use Excel formulas, filters and pivot tables' },
  { id: 'docs', group: 'Digital tools', label: 'I can format a document and a presentation' },
  { id: 'ai', group: 'Digital tools', label: 'I use AI tools carefully and check their output' },
  { id: 'time', group: 'Workplace habits', label: 'I plan my day and meet deadlines' },
  { id: 'feedback', group: 'Workplace habits', label: 'I act on feedback without taking it personally' },
  { id: 'ownership', group: 'Workplace habits', label: 'I follow up until a task is finished' },
  { id: 'domain', group: 'Field knowledge', label: 'I understand the basic processes of my chosen field' },
  { id: 'task', group: 'Field knowledge', label: 'I have done at least one real task from my field' },
  { id: 'interview', group: 'Field knowledge', label: 'I can describe that task confidently in an interview' },
] as const;

export function scoreReadiness(ratings: Record<string, number>) {
  const groups = new Map<string, number[]>();
  for (const s of READINESS_SKILLS) {
    const r = Math.min(5, Math.max(1, ratings[s.id] ?? 1));
    groups.set(s.group, [...(groups.get(s.group) ?? []), r]);
  }
  const byGroup = [...groups.entries()].map(([group, rs]) => ({ group, percent: Math.round(((rs.reduce((a, b) => a + b, 0) / rs.length - 1) / 4) * 100) }));
  const overall = Math.round(byGroup.reduce((a, g) => a + g.percent, 0) / byGroup.length);
  const band = overall >= 75 ? 'Interview-ready' : overall >= 50 ? 'Nearly ready' : overall >= 25 ? 'Building foundations' : 'Getting started';
  const focus = [...byGroup].sort((a, b) => a.percent - b.percent).slice(0, 2).map((g) => g.group);
  return { overall, band, byGroup, focus };
}

// ─────────────── Resume Readiness ───────────────
export interface ResumeCheck {
  id: string;
  label: string;
  weight: number;
  passed: boolean;
  tip: string;
}
const ACTION_VERBS = ['managed', 'coordinated', 'prepared', 'analysed', 'analyzed', 'created', 'led', 'built', 'organised', 'organized', 'improved', 'reduced', 'increased', 'handled', 'processed', 'designed', 'developed', 'conducted', 'completed', 'resolved'];
export function checkResume(text: string, roleKeywords: string[] = []): { score: number; checks: ResumeCheck[] } {
  const t = text.toLowerCase();
  const words = (t.match(/[a-z0-9]+/g) ?? []).length;
  const checks: ResumeCheck[] = [
    { id: 'email', label: 'Email address included', weight: 10, passed: /[\w.+-]+@[\w-]+\.[\w.]+/.test(text), tip: 'Add a professional email address near the top.' },
    { id: 'phone', label: 'Mobile number included', weight: 10, passed: /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/.test(text), tip: 'Add a 10-digit mobile number.' },
    { id: 'length', label: 'Length suits a fresher or early-career resume (250–900 words)', weight: 10, passed: words >= 250 && words <= 900, tip: words < 250 ? 'Add more detail about projects, internships and skills.' : 'Shorten to the most relevant points; one to two pages is enough.' },
    { id: 'education', label: 'Education section', weight: 10, passed: /education|qualification|academic/.test(t), tip: 'Add an Education section with degree, institution and year.' },
    { id: 'experience', label: 'Experience, internship or project section', weight: 15, passed: /experience|internship|project/.test(t), tip: 'Add internships, projects or practical training with what you did.' },
    { id: 'skills', label: 'Skills section', weight: 10, passed: /skills|tools|technical/.test(t), tip: 'List the tools and skills relevant to the role.' },
    { id: 'verbs', label: 'Uses action verbs (at least 4)', weight: 10, passed: ACTION_VERBS.filter((v) => t.includes(v)).length >= 4, tip: 'Start bullet points with verbs such as prepared, coordinated, analysed.' },
    { id: 'numbers', label: 'Shows results with numbers (at least 2)', weight: 10, passed: (text.match(/\b\d+(\.\d+)?\s?(%|percent|\+|candidates|profiles|employees|campaigns|leads|hours)/gi) ?? []).length >= 2, tip: 'Quantify results: “screened 120 profiles”, “cut errors by 30%”.' },
    { id: 'keywords', label: 'Matches role keywords', weight: 15, passed: roleKeywords.length === 0 || roleKeywords.filter((k) => t.includes(k.toLowerCase())).length >= Math.ceil(roleKeywords.length / 2), tip: `Include relevant terms such as ${roleKeywords.slice(0, 5).join(', ')} where they honestly apply.` },
  ];
  const score = checks.reduce((a, c) => a + (c.passed ? c.weight : 0), 0);
  return { score, checks };
}
export const RESUME_ROLE_KEYWORDS: Record<string, string[]> = {
  'HR executive': ['recruitment', 'onboarding', 'payroll', 'excel', 'pf', 'esi', 'employee', 'documentation'],
  'Digital marketing executive': ['seo', 'social media', 'google ads', 'analytics', 'content', 'campaign', 'meta'],
  'Clinical research associate': ['clinical', 'gcp', 'protocol', 'trial', 'pharmacovigilance', 'documentation'],
  'Data analyst': ['excel', 'sql', 'python', 'power bi', 'dashboard', 'analysis', 'data'],
};

// ─────────────── Mock Interview ───────────────
export const INTERVIEW_BANKS: Record<string, { q: string; tip: string }[]> = {
  'HR executive': [
    { q: 'Tell me about yourself.', tip: 'Two minutes: education, practical HR work you have done, and why this role.' },
    { q: 'Explain the difference between CTC, gross and net salary.', tip: 'Define each, then walk through a simple example.' },
    { q: 'How would you close an urgent requirement for five sales executives?', tip: 'Clarify the JD, choose sources, screen, coordinate interviews, follow up offers.' },
    { q: 'An employee says their salary is short. What do you check?', tip: 'Attendance, leave, LOP days, new deductions, payslip calculation — then explain and fix.' },
    { q: 'What documents do you collect at joining?', tip: 'Identity, address, education, previous employment, bank and statutory details.' },
    { q: 'How do you keep employee information confidential?', tip: 'Access control, need-to-know sharing, secure storage, clean desk.' },
  ],
  'Digital marketing executive': [
    { q: 'How would you plan a campaign for a new coaching institute?', tip: 'Audience, goal, channels, budget, creative, measurement.' },
    { q: 'What is search intent?', tip: 'Why someone searches; match page type to intent.' },
    { q: 'A campaign has high clicks but no leads. What do you check?', tip: 'Tracking, landing page, offer, audience, form friction.' },
    { q: 'Which metrics matter for a lead-generation campaign?', tip: 'Cost per lead, lead quality, conversion rate, not only CTR.' },
    { q: 'How do you use AI tools responsibly in marketing?', tip: 'Draft and research faster; check facts, avoid copying, protect data.' },
  ],
  'Clinical research associate': [
    { q: 'What are the phases of clinical trials?', tip: 'Phase I–IV: purpose and typical participants.' },
    { q: 'What is informed consent?', tip: 'Voluntary, informed agreement before participation; documented.' },
    { q: 'What is ICH-GCP?', tip: 'International ethical and scientific quality standard for trials.' },
    { q: 'What are the minimum criteria for a valid safety case?', tip: 'Identifiable patient, reporter, suspect product, adverse event.' },
    { q: 'How do you handle a protocol deviation?', tip: 'Document, report per process, assess impact, prevent recurrence.' },
  ],
  'Data analyst': [
    { q: 'Walk me through how you clean a messy dataset.', tip: 'Profile, fix types, duplicates, missing values, outliers, document.' },
    { q: 'What is the difference between a JOIN and a UNION?', tip: 'Columns vs rows; give a simple example.' },
    { q: 'How would you explain a dashboard to a non-technical manager?', tip: 'Start with the question, the answer, then the evidence.' },
    { q: 'What is overfitting?', tip: 'Model memorises training data; fails on new data; use validation.' },
    { q: 'Tell me about a project you are proud of.', tip: 'Problem, data, method, result, what you would do differently.' },
  ],
};

// ─────────────── Skill Gap & Roadmap ───────────────
export interface RoleSkill {
  id: string;
  label: string;
  weight: 1 | 2 | 3;
  weeks: number;
  programme?: string;
}
export const ROLE_SKILLS: Record<string, { family: FamilyCode; skills: RoleSkill[] }> = {
  'HR executive': {
    family: 'hr',
    skills: [
      { id: 'recruit', label: 'Recruitment and sourcing on job portals', weight: 3, weeks: 2, programme: 'hr/generalist' },
      { id: 'corehr', label: 'Joining, records and employee lifecycle', weight: 3, weeks: 2, programme: 'hr/generalist' },
      { id: 'payroll', label: 'Salary structure and payroll inputs', weight: 3, weeks: 2, programme: 'hr/payroll' },
      { id: 'statutory', label: 'PF, ESI, PT and gratuity basics', weight: 2, weeks: 1, programme: 'hr/generalist' },
      { id: 'labour', label: 'Key labour laws', weight: 2, weeks: 1, programme: 'hr/generalist' },
      { id: 'excel', label: 'Excel for HR registers', weight: 2, weeks: 1 },
      { id: 'comm', label: 'Professional emails and letters', weight: 1, weeks: 1 },
    ],
  },
  'HR analyst': {
    family: 'hr',
    skills: [
      { id: 'metrics', label: 'HR metrics and definitions', weight: 3, weeks: 1, programme: 'hr/analytics' },
      { id: 'excel', label: 'Excel analysis and dashboards', weight: 3, weeks: 2, programme: 'hr/analytics' },
      { id: 'powerbi', label: 'Power BI reports', weight: 3, weeks: 2, programme: 'hr/analytics' },
      { id: 'story', label: 'Presenting insights to managers', weight: 2, weeks: 1 },
      { id: 'corehr', label: 'Core HR processes', weight: 2, weeks: 2, programme: 'hr/generalist' },
    ],
  },
  'Digital marketing executive': {
    family: 'digital-marketing',
    skills: [
      { id: 'seo', label: 'SEO fundamentals', weight: 3, weeks: 2, programme: 'digital-marketing/seo' },
      { id: 'ads', label: 'Google Ads campaigns', weight: 3, weeks: 2, programme: 'digital-marketing/google-ads' },
      { id: 'social', label: 'Social media planning', weight: 2, weeks: 1, programme: 'digital-marketing/social-media-marketing' },
      { id: 'meta', label: 'Meta Ads', weight: 2, weeks: 1, programme: 'digital-marketing/meta-ads' },
      { id: 'analytics', label: 'Google Analytics reporting', weight: 3, weeks: 1, programme: 'digital-marketing/google-analytics' },
      { id: 'ai', label: 'AI tools for content and research', weight: 2, weeks: 1, programme: 'digital-marketing/digital-marketing-with-ai' },
    ],
  },
  'Drug safety associate': {
    family: 'clinical-research',
    skills: [
      { id: 'cr', label: 'Clinical research fundamentals and GCP', weight: 3, weeks: 2, programme: 'clinical-research/pg-diploma-clinical-research' },
      { id: 'pv', label: 'Case processing', weight: 3, weeks: 2, programme: 'clinical-research/pharmacovigilance' },
      { id: 'coding', label: 'Medical coding dictionaries', weight: 2, weeks: 1, programme: 'clinical-research/pharmacovigilance' },
      { id: 'narr', label: 'Narrative writing', weight: 2, weeks: 1, programme: 'clinical-research/medical-writing' },
      { id: 'reg', label: 'Reporting timelines and regulations', weight: 2, weeks: 1, programme: 'clinical-research/regulatory-affairs' },
    ],
  },
  'Data analyst': {
    family: 'data-science',
    skills: [
      { id: 'excel', label: 'Excel and statistics basics', weight: 3, weeks: 2, programme: 'data-science/data-analytics' },
      { id: 'sql', label: 'SQL queries', weight: 3, weeks: 2, programme: 'data-science/data-analytics' },
      { id: 'python', label: 'Python with Pandas', weight: 2, weeks: 3, programme: 'data-science/python' },
      { id: 'viz', label: 'Power BI or Tableau dashboards', weight: 3, weeks: 2, programme: 'data-science/data-analytics' },
      { id: 'story', label: 'Communicating findings', weight: 2, weeks: 1 },
    ],
  },
};

export function analyseSkillGap(role: string, have: string[]) {
  const def = ROLE_SKILLS[role];
  if (!def) return { coverage: 0, gaps: [] as RoleSkill[] };
  const total = def.skills.reduce((a, s) => a + s.weight, 0);
  const covered = def.skills.filter((s) => have.includes(s.id)).reduce((a, s) => a + s.weight, 0);
  const gaps = def.skills.filter((s) => !have.includes(s.id)).sort((a, b) => b.weight - a.weight);
  return { coverage: Math.round((covered / total) * 100), gaps };
}

export function buildRoadmap(role: string, have: string[], hoursPerWeek: number) {
  const { gaps } = analyseSkillGap(role, have);
  const pace = hoursPerWeek >= 15 ? 1 : hoursPerWeek >= 8 ? 1.5 : 2;
  let week = 1;
  const steps = gaps.map((g) => {
    const len = Math.max(1, Math.round(g.weeks * pace));
    const step = { from: week, to: week + len - 1, skill: g.label, programme: g.programme };
    week += len;
    return step;
  });
  steps.push({ from: week, to: week + 1, skill: 'Portfolio project, CV update and interview practice', programme: undefined });
  return { steps, totalWeeks: week + 1 };
}

// ─────────────── Workplace Challenge ───────────────
export const WORKPLACE_CHALLENGES = [
  {
    id: 'payroll-error',
    family: 'hr' as FamilyCode,
    title: 'The short salary',
    scenario: 'An employee joined on the 10th of last month. This month their salary is ₹4,000 less than their offer letter suggests, and they are upset. What do you do first?',
    options: [
      { label: 'Apologise and promise the difference next month', correct: false, why: 'You have not checked whether there is an error. Promising money before checking can create a bigger problem.' },
      { label: 'Check attendance, joining date, LOP days and the payslip calculation', correct: true, why: 'Joining mid-month, unpaid leave or a new deduction often explains the difference. Check, explain clearly, then correct if needed.' },
      { label: 'Tell them payroll is finance’s responsibility', correct: false, why: 'HR owns the employee query even when finance processes pay. Passing it on without checking damages trust.' },
    ],
  },
  {
    id: 'campaign-brief',
    family: 'digital-marketing' as FamilyCode,
    title: 'Clicks but no leads',
    scenario: 'A Google Ads campaign for a coaching institute has a good click-through rate but almost no enquiries after two weeks. What do you check first?',
    options: [
      { label: 'Increase the budget to get more clicks', correct: false, why: 'More clicks into a broken funnel wastes more money.' },
      { label: 'Check conversion tracking and the landing page form', correct: true, why: 'Confirm leads are being recorded, then check whether the landing page matches the ad and the form works on mobile.' },
      { label: 'Pause the campaign and start a new one', correct: false, why: 'You lose the learning without understanding the cause.' },
    ],
  },
  {
    id: 'adverse-event',
    family: 'clinical-research' as FamilyCode,
    title: 'The phone call',
    scenario: 'A patient calls a pharma company and says they developed a rash after starting a medicine, but gives only a first name and city. Is this a valid safety case?',
    options: [
      { label: 'No, there is not enough information', correct: false, why: 'A first name and city can make the patient identifiable for safety purposes.' },
      { label: 'Yes: there is an identifiable patient, a reporter, a suspect product and an event', correct: true, why: 'These four minimum criteria make it a valid case. Record it and follow up for more details.' },
      { label: 'Only if a doctor confirms it', correct: false, why: 'Consumer reports are valid; medical confirmation is sought in follow-up, not required for validity.' },
    ],
  },
  {
    id: 'messy-data',
    family: 'data-science' as FamilyCode,
    title: 'The surprising average',
    scenario: 'Your dashboard shows the average order value doubled overnight. Nothing changed in the business. What is the most likely first step?',
    options: [
      { label: 'Report it to leadership as good news', correct: false, why: 'Unexplained jumps are usually data issues. Check before you report.' },
      { label: 'Check the source data for duplicates, unit changes or outliers', correct: true, why: 'A duplicated load, a currency/unit change or one extreme order often explains it.' },
      { label: 'Switch to the median and move on', correct: false, why: 'The median may hide the issue rather than explain it.' },
    ],
  },
];
