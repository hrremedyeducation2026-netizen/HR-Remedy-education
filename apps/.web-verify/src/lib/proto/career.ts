// "Find Your Career Path": a transparent weighted recommendation engine (no randomness).
// Every option adds points to one or more practical training areas; the highest totals win.
// This is guidance for exploration, not a validated psychometric assessment.
import type { FamilyId } from './types';

type W = Partial<Record<FamilyId, number>>;
export interface CpOption { id: string; label: string; w: W; why?: string; strength?: string; }
export interface CpQuestion { id: string; q: string; help?: string; options: (a: Record<string, string>) => CpOption[]; }

const opt = (id: string, label: string, w: W, why?: string, strength?: string): CpOption => ({ id, label, w, why, strength });

export const CP_QUESTIONS: CpQuestion[] = [
  { id: 'stage', q: 'Where are you in your career journey?', options: () => [
    opt('studying', 'I am currently studying.', {}, undefined, 'You are starting early, which gives you time to build practical skills'),
    opt('graduated', 'I have recently graduated.', {}, undefined, 'Your recent studies give you a fresh foundation'),
    opt('first-job', 'I am looking for my first job.', {}, undefined, 'You are motivated to get industry-ready quickly'),
    opt('working', 'I am already working.', {}, undefined, 'Your work experience helps you apply new skills faster'),
    opt('switch', 'I want to switch careers.', {}, undefined, 'Your previous experience brings a useful outside perspective'),
  ] },
  { id: 'edu', q: 'What is your educational background?', options: () => [
    opt('arts', 'Arts and Humanities', { hr: 3, mkt: 2, dm: 2 }, 'arts graduates often do well in people- and communication-focused roles', 'Communication and understanding of people'),
    opt('commerce', 'Commerce', { fin: 4, hr: 2, scm: 2, ib: 2, mkt: 1 }, 'a commerce background fits finance, trade and business roles', 'Comfort with business and accounting basics'),
    opt('science', 'Science', { cr: 3, ds: 2, pharma: 2, hcm: 1, ai: 1 }, 'science graduates are a natural fit for research and analytical roles', 'Scientific thinking'),
    opt('engineering', 'Engineering', { it: 3, cloud: 3, ds: 3, ops: 2, scm: 2 }, 'engineers often move into technology, operations, supply chain and data roles', 'Structured problem solving'),
    opt('pharmacy', 'Pharmacy', { pharma: 4, cr: 4, hcm: 1 }, 'pharmacy graduates commonly build careers in pharma and clinical research', 'Knowledge of medicines'),
    opt('healthcare', 'Healthcare', { hcm: 4, cr: 3, pharma: 1 }, 'a healthcare background suits healthcare management and clinical research', 'Understanding of patient care'),
    opt('management', 'Management', { hr: 3, mkt: 3, ops: 2, fin: 2, ib: 1 }, 'management graduates fit HR, marketing and operations roles', 'Management fundamentals'),
    opt('computers', 'Computer Applications', { it: 4, ai: 3, cloud: 3, ds: 3, dm: 2 }, 'a computer background is a strong start for technology, AI and data roles', 'Comfort with technology'),
    opt('other', 'Other', {}),
  ] },
  { id: 'enjoy', q: 'Which activities do you enjoy most?', options: () => [
    opt('people', 'Working with people', { hr: 5, hcm: 2, mkt: 1 }, 'you enjoy working with people', 'People skills'),
    opt('numbers', 'Analysing numbers', { fin: 5, ds: 4 }, 'you enjoy analysing numbers', 'Numerical ability'),
    opt('campaigns', 'Creating marketing campaigns', { dm: 5, mkt: 4 }, 'you enjoy creating campaigns', 'Creativity'),
    opt('tech', 'Working with technology', { it: 4, ai: 4, cloud: 4, ds: 3 }, 'you enjoy working with technology', 'Technical curiosity'),
    opt('build', 'Building apps and websites', { it: 6, ai: 1 }, 'you enjoy building apps and websites', 'Making things that work'),
    opt('organise', 'Organising business operations', { ops: 5, hr: 1, scm: 1 }, 'you enjoy organising operations', 'Organisation'),
    opt('deliveries', 'Managing products and deliveries', { scm: 5, ib: 2, ops: 1 }, 'you enjoy managing products and deliveries', 'Planning and coordination'),
    opt('healthcare', 'Exploring healthcare careers', { hcm: 4, cr: 4, pharma: 2 }, 'you are interested in healthcare', 'Interest in healthcare'),
    opt('global', 'Understanding international business', { ib: 5, scm: 1, mkt: 1 }, 'you are interested in international business', 'Global outlook'),
  ] },
  { id: 'skill', q: 'Which practical skill would you like to develop?', options: () => [
    opt('recruit', 'Recruitment and people management', { hr: 6 }, 'you want to build recruitment and people skills'),
    opt('finance', 'Financial analysis', { fin: 6 }, 'you want to build financial analysis skills'),
    opt('ads', 'Digital advertising', { dm: 6 }, 'you want to learn digital advertising'),
    opt('brand', 'Marketing and branding', { mkt: 6, dm: 1 }, 'you want to learn marketing and branding'),
    opt('data', 'Data analytics', { ds: 6 }, 'you want to learn data analytics'),
    opt('supply', 'Supply chain planning', { scm: 6 }, 'you want to learn supply chain planning'),
    opt('ops', 'Business operations', { ops: 6 }, 'you want to learn business operations'),
    opt('clinical', 'Clinical research', { cr: 6 }, 'you want to learn clinical research'),
    opt('pharma', 'Pharmaceutical sales and quality', { pharma: 6 }, 'you want to learn pharmaceutical work'),
    opt('hospital', 'Healthcare administration', { hcm: 6 }, 'you want to learn healthcare administration'),
    opt('exim', 'Import and export management', { ib: 6 }, 'you want to learn import and export management'),
    opt('code', 'Software and web development', { it: 6 }, 'you want to build software and websites'),
    opt('ai', 'Building AI applications', { ai: 6, ds: 1 }, 'you want to build AI applications'),
    opt('cloud', 'Cloud and DevOps', { cloud: 6, it: 1 }, 'you want to work with cloud infrastructure'),
  ] },
  { id: 'challenge', q: 'What is your biggest career challenge?', options: () => [
    opt('practical', 'I lack practical knowledge.', {}),
    opt('unsure', 'I am unsure which career to choose.', {}),
    opt('interviews', 'I have difficulty clearing interviews.', {}),
    opt('skills', 'I need relevant industry skills.', {}),
    opt('better', 'I want a better job opportunity.', {}),
    opt('confidence', 'I want to become more confident.', {}),
    opt('guidance', 'I need guidance from professionals.', {}),
  ] },
  { id: 'comfort', q: 'How comfortable are you with practical workplace tasks?', options: (a) => [
    opt('theory', 'I have only theoretical knowledge.', {}),
    opt('academic', 'I have completed academic projects.', {}),
    opt('intern', 'I have internship experience.', {}),
    ...(a.stage === 'studying' ? [] : [opt('pro', 'I have professional experience.', {}), opt('independent', 'I regularly complete workplace tasks independently.', {})]),
  ] },
  { id: 'learn', q: 'Which learning experience suits you?', options: () => [
    opt('classroom', 'Classroom training', {}), opt('online', 'Online training', {}), opt('assignments', 'Practical assignments', {}),
    opt('projects', 'Project-based learning', {}), opt('mix', 'A combination of these', {}), opt('guide', 'I need guidance', {}),
  ] },
];

const NEXT_STEP: Record<string, string> = {
  practical: 'Start with the practical assignments in the recommended training: they are designed for learners who know the theory but have not yet used real formats.',
  unsure: 'Compare your top three recommendations side by side, then talk to a counsellor before you decide.',
  interviews: 'Try the free Mock Interview tool, then focus on the interview preparation stage of the training.',
  skills: 'Use the Skill Gap Analyser to see which industry skills to build first.',
  better: 'Check your Industry Readiness score and build the skills most often asked for in your target role.',
  confidence: 'Begin with small practical tasks and expert feedback: confidence grows with practice.',
  guidance: 'Book a free counselling session to discuss your options with a professional.',
};

export interface CpResult { scores: { id: FamilyId; score: number; why: string[] }[]; strengths: string[]; nextStep: string; summary: string; }

export function scoreCareer(a: Record<string, string>): CpResult {
  const tot = new Map<FamilyId, { score: number; why: string[] }>();
  const strengths: string[] = [];
  for (const q of CP_QUESTIONS) {
    const o = q.options(a).find((x) => x.id === a[q.id]); if (!o) continue;
    if (o.strength) strengths.push(o.strength);
    for (const [f, w] of Object.entries(o.w) as [FamilyId, number][]) {
      const t = tot.get(f) ?? { score: 0, why: [] }; t.score += w; if (o.why) t.why.push(o.why); tot.set(f, t);
    }
  }
  // gentle tie-breakers so different backgrounds still get a useful answer
  if (tot.size === 0) { tot.set('hr', { score: 1, why: ['it is a versatile starting point for many backgrounds'] }); tot.set('mkt', { score: 1, why: ['communication skills apply across industries'] }); tot.set('ops', { score: 1, why: ['every organisation needs organised operations'] }); }
  const scores = [...tot.entries()].map(([id, v]) => ({ id, score: v.score, why: [...new Set(v.why)] })).sort((x, y) => y.score - x.score).slice(0, 3);
  return { scores, strengths: [...new Set(strengths)].slice(0, 4), nextStep: NEXT_STEP[a.challenge] ?? NEXT_STEP.guidance, summary: '' };
}
