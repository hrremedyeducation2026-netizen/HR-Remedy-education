// Approved copy of sections that appear on more than one page. These objects are both the fallback the
// components render and the defaults the CMS editor shows (lib/cms/visual/shared-templates.ts), so each
// string is written once. Keep this file free of server or icon imports: client components load it.
import { HISTORY, ACHIEVEMENTS } from './legacy-content';
import { BRIDGE_STEPS } from './methodology';
import { EXPERT_INTRO } from './trainers';

const img = (src: string, alt = '') => ({ src, alt, decorative: false, caption: '', focalX: 50, focalY: 50 });

/** Site logos (header and footer). Each is replaced on its own in the CMS (Logos & Branding). */
const SITE_LOGO = { src: '/assets/logos/hr-remedy-logo-transparent.png', alt: 'HR Remedy India – A perfect bridge', decorative: false, caption: '', focalX: 50, focalY: 50 };
export const BRANDING_COPY = { headerLogo: SITE_LOGO, footerLogo: SITE_LOGO };
export const DEFAULT_LOGO_SRC = SITE_LOGO.src;

export const LOGOS_COPY = {
  eyebrow: 'Our industry connections',
  heading: 'Since 2007, a legacy built across industries.',
  intro:
    'Over the years, HR Remedy India has worked with organisations across industries through recruitment and HR services, and our learners have gone on to work at many of them. Every logo below comes from HR Remedy India’s own website.',
  clientsHeading: 'Organisations listed as clients on our website',
  learnersHeading: 'Where our learners have worked',
  cta: 'Explore All {count} Companies',
  note: 'Logos are shown as they appear on hrremedyindia.com. A logo shows that HR Remedy India listed the organisation as a client or as an employer of its learners. It does not mean the organisation endorses HR Remedy India, is a hiring partner today, or guarantees jobs.',
};

const q = (question: string, answer = '', href = '', label = '') => ({ q: question, a: answer, link: { label, href } });
export const QUESTIONS_COPY = {
  eyebrow: 'Questions every student has',
  heading: 'Questions Every Student Has',
  lede: 'Pick a question. Some open a free tool, others answer right here.',
  items: [
    q('Which practical training is right for me?', '', '/free-student-tools/career-path-finder', 'Find your career path'),
    q('Am I ready for industry work?', '', '/free-student-tools/industry-readiness', 'Check your industry readiness'),
    q('How do I prepare for interviews?', '', '/free-student-tools/mock-interview', 'Practise a mock interview'),
    q('Is my resume ready for recruiters?', '', '/free-student-tools/resume-checker', 'Check your resume'),
    q('Which skills do employers expect?', '', '/free-student-tools/skill-gap', 'Analyse your skill gap'),
    q('Can I handle a real workplace task?', '', '/free-student-tools/workplace-challenge', 'Try a workplace challenge'),
    q('What could my career path look like?', '', '/free-student-tools/career-roadmap', 'Build a career roadmap'),
    q(
      'How is practical training different from theory classes?',
      'You practise with the same formats used at work, such as payroll sheets, campaign dashboards, ledgers and trial documents, and complete projects you can discuss in interviews.',
      '/training-methodology',
      'See the training methodology',
    ),
    q(
      'Who teaches the practical training?',
      'Each programme brings together industry professionals across ten areas of expertise, so every subject is taught by someone who practises it at work.',
      '/industry-expert-trainers',
      'Meet the expert model',
    ),
    q(
      'Will I get placement support?',
      'Yes. HR Remedy India supports learners with CV preparation, interview guidance and job references through its recruitment network. Placement is not guaranteed.',
      '/placements',
      'How placement support works',
    ),
    q('Do I need work experience to join?', 'Most practical training is designed for students, fresh graduates and career changers. A counsellor can confirm the eligibility for the programme you choose.'),
    q('Can I learn online?', 'Many programmes run as classroom training and as live online sessions. Confirm the current mode with a counsellor.'),
    q('How long does the training take?', 'Duration depends on the programme and format. The training desk shares the current duration and schedule when you enquire.'),
    q('What are the training fees?', 'Fees depend on the programme, batch and format. Contact the training desk for current training fees.', '/contact', 'Contact the training desk'),
    q('Which companies have your learners worked with?', '', '/industry-connections', 'See our industry connections'),
    q('Can I talk to someone before I decide?', 'Yes. Book a free counselling session and talk through your options.', '/counselling', 'Talk to a Counsellor'),
  ],
};

/** "Area | text": one example line of a bridge checkpoint. */
export const splitPair = (line: string): [string, string] => {
  const at = line.indexOf('|');
  return at < 0 ? ['', line.trim()] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
};
export const BRIDGE_COPY = {
  eyebrow: 'Training methodology',
  heading: 'A perfect bridge from what you studied to the work you want.',
  intro: 'Every practical training programme follows the same four checkpoints, in the classroom or online. Choose a checkpoint to see what it looks like in three different training areas.',
  from: 'What you studied',
  to: 'The work you want',
  steps: BRIDGE_STEPS.map((s) => ({ t: s.t as string, d: s.d as string, examples: s.ex.map(([a, t]) => `${a} | ${t}`) })),
};

export const EXPERTS_COPY = {
  eyebrow: 'Our Industry Expert Trainers',
  heading: EXPERT_INTRO.heading,
  body: EXPERT_INTRO.body,
  countTitle: '10 Industry Experts',
  countText: 'Per practical training programme',
  modulesTitle: 'Specialised Module Experts',
  modulesText: 'Dedicated expertise across practical skills',
  modulesHeading: EXPERT_INTRO.modulesHeading,
  modulesBody: EXPERT_INTRO.modulesBody,
  note: 'Expertise areas describe the kind of professionals who support each programme. Individual trainer names, photographs and personal credentials are not published. Experience ranges are shown only where management has confirmed them.',
};

export const TECH_COPY = {
  title: 'Tools & Technologies You’ll Explore',
  help: 'Select a tool to see how it is used at work.',
  namedLabel: 'Named on HR Remedy India programme pages',
  commonLabel: 'Common industry tools',
  note: 'Logos are trademarks of their owners, shown only to identify software. They do not imply endorsement, partnership or official certification. Tools listed as common industry tools are examples from the field; a counsellor confirms which tools each programme uses.',
};

const F = HISTORY.founder;
export const FOUNDER_COPY = {
  eyebrow: 'Leadership',
  heading: 'Leadership behind HR Remedy India',
  knownAs: 'Sachin Sir',
  name: F.name,
  role: F.role,
  photo: img(F.photo, `${F.name}, ${F.role}, HR Remedy India`),
  summary: F.summary,
  growth:
    'Under his leadership, HR Remedy India has grown since 2007 from an HR consulting and recruitment firm in Pune into a company that also trains students and professionals in the practical work it does every day.',
  visionLabel: 'Company vision, as condensed from the original About page',
  vision: 'To emerge as a global leader in HR consulting, training and outsourcing, renowned for innovation and excellence.',
  note: `${F.note} An approved personal leadership message has not been supplied, so none is shown.`,
  shortButton: 'About our leadership',
  button: 'Read our story',
};
export const DIRECTOR_COPY = {
  eyebrow: 'Director of Training Business',
  heading: 'Leading practical training at HR Remedy India Education',
  name: 'Shalini Ma’am',
  role: 'Director of Training Business',
  intro: 'Responsible for the training business of HR Remedy India Education, with a focus on:',
  areas: ['Training strategy', 'Practical training development', 'Training quality', 'Industry expert coordination', 'Student development', 'Career readiness', 'Learning methodology'],
  note: 'Full name, approved photograph and the exact scope of responsibilities are awaiting management confirmation.',
  photo: img(''),
  initial: 'S',
  photoNote: 'Photograph to be supplied',
};
export const MILESTONES_COPY = {
  items: HISTORY.milestones.map((m) => ({ year: String(m.year), title: m.title, text: m.text, source: m.source, confirm: m.status === 'confirm' })),
};

export const RECOGNITION_COPY = {
  awardsNote: ACHIEVEMENTS.status,
  panels: ACHIEVEMENTS.panels.map((src, i) => ({
    image: img(src, `Awards panel ${i + 1} from HR Remedy India’s website, listing ${i === 0 ? 'awards 1 to 12' : 'awards 13 to 24'} shown in the list on this page.`),
  })),
  certNote:
    'These marks appear on the current website. A mark alone does not prove certification, so certificate numbers, issuers and validity dates must be supplied before these are shown as confirmed.',
  studentsNote:
    'Students named and pictured on HR Remedy India’s testimonials page. Their training area, role and employer were not stated in text, so none are shown here.',
};

export const TOOL_CARDS_COPY = {
  items: [
    { slug: 'industry-readiness', title: 'Industry Readiness Assessment', text: 'Scenario questions and a readiness score.' },
    { slug: 'resume-checker', title: 'Resume Readiness Checker', text: 'Check structure and content, privately in your browser.' },
    { slug: 'mock-interview', title: 'Mock Interview', text: 'Practise questions for 14 career areas, including IT, AI and cloud.' },
    { slug: 'skill-gap', title: 'Skill Gap Analyser', text: 'See which skills to build for a role.' },
    { slug: 'career-roadmap', title: 'Career Roadmap Generator', text: 'An illustrative step-by-step plan.' },
    { slug: 'workplace-challenge', title: 'Can You Handle a Real Workplace Task?', text: 'Short challenges from real jobs.' },
  ],
};
