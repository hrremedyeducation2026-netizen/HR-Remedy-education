import { EXPERTISE } from '../../proto/expertise';
import { STAGE_EXAMPLES, STAGES } from '../../proto/methodology';
import { SPECIALISATIONS } from '../../proto/placements';
import {
  BRIDGE_COPY,
  DIRECTOR_COPY,
  EXPERTS_COPY,
  FOUNDER_COPY,
  BRANDING_COPY,
  LOGOS_COPY,
  MILESTONES_COPY,
  QUESTIONS_COPY,
  RECOGNITION_COPY,
  TECH_COPY,
  TOOL_CARDS_COPY,
} from '../../proto/shared-copy';
import { CONTACT_COPY } from '../../proto/contact';
import { FAMILY_IDS, familyDefaults } from '../../proto/family-copy';
import { SEMANTIC_ICON_NAMES, TECH_AREAS, TECH_TOOLS } from '../../proto/technology';
import { CATEGORIES } from '../../proto/site';
import { area, image, items, lines, link, text } from './builders';
import type { FieldSpec, SectionSpec, TemplateSpec } from './spec';

/**
 * Content that appears on more than one public page, edited once (publishers only).
 * Values are stored as `setting` entries. Section ids are unique across these templates because
 * the website reads them by section id (lib/proto/site-content.ts).
 */
const img = (id: string, label: string, v: { src: string; alt: string }, hint?: string) => image(id, label, v.src, v.alt, hint ? { hint } : {});
const shared = (id: string, label: string, preview: string, note: string, sections: SectionSpec[]): TemplateSpec => ({
  id,
  label,
  group: 'shared',
  route: '/',
  binding: 'shared',
  reorderable: false,
  addable: [],
  preview,
  note,
  sections,
});

const sections = shared('shared-sections', 'Reusable sections', 't:home', 'Sections used on several pages. A change here updates every page that shows the section.', [
  {
    id: 'logos',
    label: 'Industry connections (logo rows)',
    kind: 'Logos',
    component: 'components/proto/LogoShowcase.tsx',
    selector: 'section.lshow',
    control: 'editable',
    fields: [
      text('eyebrow', 'Label', LOGOS_COPY.eyebrow, 60),
      text('heading', 'Heading', LOGOS_COPY.heading, 120, { required: true }),
      area('intro', 'Introduction', LOGOS_COPY.intro, 600),
      text('clientsHeading', 'First row heading', LOGOS_COPY.clientsHeading, 90, { required: true }),
      text('learnersHeading', 'Second row heading', LOGOS_COPY.learnersHeading, 90, { required: true }),
      text('cta', 'Button label', LOGOS_COPY.cta, 60, { required: true, hint: '{count} shows the number of listed organisations.' }),
      area('note', 'Note under the logos', LOGOS_COPY.note, 600, { hint: 'Keep the statement that a logo is not an endorsement or a job guarantee.' }),
    ],
  },
  {
    id: 'organisations',
    label: 'Organisation logos: add or hide',
    kind: 'Logos',
    component: 'components/proto/LogoShowcase.tsx',
    selector: 'section.lshow .lrows',
    control: 'partial',
    codeNote: 'The organisations already listed come from the verified company list. Add new ones here, or hide one by typing its name. To replace a logo, hide the old entry and add it again.',
    fields: [
      items('added', 'Added organisations', 'organisation', [
        text('name', 'Name', '', 120, { required: true }),
        image('logo', 'Logo', '', '', { hint: 'Upload the organisation’s own logo. The name is used as the description.' }),
        text('industry', 'Industry', 'Unclassified', 60, { hint: 'For example Manufacturing, Healthcare or Information Technology.' }),
        { id: 'client', label: 'Listed as a client', type: 'bool', default: true },
        { id: 'learners', label: 'Learners have worked here', type: 'bool', default: false },
      ], [], 60, { hint: 'Add an organisation only when the relationship is documented and you may use its logo.' }),
      lines('hidden', 'Hidden organisations', [], 100, { hint: 'One organisation name per line, exactly as shown on the website.' }),
    ],
  },
  {
    id: 'questions',
    label: 'Questions every student has',
    kind: 'Q&A',
    component: 'components/proto/StudentQuestions.tsx',
    selector: 'section.sq',
    control: 'editable',
    fields: [
      text('eyebrow', 'Label', QUESTIONS_COPY.eyebrow, 60),
      text('heading', 'Heading', QUESTIONS_COPY.heading, 90, { required: true }),
      area('lede', 'Text', QUESTIONS_COPY.lede, 240),
      items('items', 'Questions', 'question', [
        text('q', 'Question', '', 160, { required: true }),
        area('a', 'Answer', '', 600, { hint: 'Leave empty to make the whole card a link.' }),
        link('link', 'Link', { label: '', href: '' }),
      ], QUESTIONS_COPY.items, 24, { min: 1 }),
    ],
  },
  {
    id: 'bridge',
    label: 'Training methodology bridge',
    kind: 'Diagram',
    component: 'components/proto/Bridge.tsx',
    selector: 'section.bridge2',
    control: 'partial',
    codeNote: 'The bridge drawing has exactly four checkpoints; its shape and motion are developer-managed.',
    fields: [
      text('eyebrow', 'Label', BRIDGE_COPY.eyebrow, 60),
      text('heading', 'Heading', BRIDGE_COPY.heading, 120, { required: true }),
      area('intro', 'Introduction', BRIDGE_COPY.intro, 400),
      text('from', 'Left end of the bridge', BRIDGE_COPY.from, 24, { required: true }),
      text('to', 'Right end of the bridge', BRIDGE_COPY.to, 24, { required: true }),
      items('steps', 'Checkpoints', 'checkpoint', [
        text('t', 'Title', '', 50, { required: true }),
        area('d', 'Description', '', 200),
        lines('examples', 'Examples', [], 4, { hint: 'One per line: Training area | Example.' }),
      ], BRIDGE_COPY.steps, 4, { min: 4 }),
    ],
  },
  {
    id: 'tool-cards',
    label: 'Free tool cards',
    kind: 'Cards',
    component: 'components/proto/ToolGrid.tsx',
    selector: '.tool-grid',
    control: 'partial',
    codeNote: 'Each card opens one of the built-in tools. A new tool needs development.',
    fields: [items('items', 'Cards', 'card', [
      text('slug', 'Tool address', '', 40, { required: true, hint: 'industry-readiness, resume-checker, mock-interview, skill-gap, career-roadmap, workplace-challenge or career-path-finder.' }),
      text('title', 'Title', '', 70, { required: true }),
      text('text', 'Text', '', 140),
    ], TOOL_CARDS_COPY.items, 7, { min: 1 })],
  },
]);

const contact = shared('shared-contact', 'Contact details', 't:contact', 'Phone, email and address used in the header, footer, Contact page, enquiry forms and search data. Changing the email here does not change where enquiry notifications are delivered: that address is set in the hosting environment.', [
  {
    id: 'contact',
    label: 'Phone, email and address',
    kind: 'Contact',
    component: 'components/proto/PagesClient.tsx',
    selector: '.contact-grid',
    control: 'editable',
    fields: [
      text('phone', 'Phone number', CONTACT_COPY.phone, 30, { required: true, hint: 'With the country code, e.g. +91 9921004643.' }),
      text('email', 'Email address', CONTACT_COPY.email, 120, { required: true }),
      text('street', 'Street address', CONTACT_COPY.street, 160, { required: true }),
      text('city', 'City', CONTACT_COPY.city, 60, { required: true }),
      text('postalCode', 'PIN code', CONTACT_COPY.postalCode, 12, { required: true }),
      text('mapQuery', 'Google Maps search', CONTACT_COPY.mapQuery, 160, { required: true, hint: 'The words searched when a visitor opens the map.' }),
      text('hours', 'Opening days', CONTACT_COPY.hours, 80),
      { id: 'hoursConfirmed', label: 'Opening hours are confirmed', type: 'bool', default: CONTACT_COPY.hoursConfirmed, hint: 'While this is off, the Contact page asks visitors to confirm the hours.' },
      text('whatsappText', 'WhatsApp opening message', CONTACT_COPY.whatsappText, 200),
    ],
  },
]);

const people = shared('shared-people', 'Leadership, history and recognition notes', 't:leadership', 'Shown on the Leadership, About, Home and Certifications pages.', [
  {
    id: 'founder',
    label: 'Founder profile',
    kind: 'People',
    component: 'components/proto/People.tsx',
    selector: 'section.lead1',
    control: 'editable',
    fields: [
      text('eyebrow', 'Label', FOUNDER_COPY.eyebrow, 60),
      text('heading', 'Heading', FOUNDER_COPY.heading, 90, { required: true }),
      text('knownAs', 'Known as', FOUNDER_COPY.knownAs, 60),
      text('name', 'Full name', FOUNDER_COPY.name, 80, { required: true }),
      text('role', 'Role', FOUNDER_COPY.role, 80, { required: true }),
      img('photo', 'Photo', FOUNDER_COPY.photo, 'Portrait, 4:5. Without a description, the name and role are read out.'),
      area('summary', 'Summary', FOUNDER_COPY.summary, 800),
      area('growth', 'Second paragraph', FOUNDER_COPY.growth, 800),
      text('visionLabel', 'Vision label', FOUNDER_COPY.visionLabel, 120),
      area('vision', 'Vision', FOUNDER_COPY.vision, 400),
      area('note', 'Source note', FOUNDER_COPY.note, 400),
      text('shortButton', 'Button on the home page', FOUNDER_COPY.shortButton, 40, { required: true }),
      text('button', 'Button on other pages', FOUNDER_COPY.button, 40, { required: true }),
    ],
  },
  {
    id: 'director',
    label: 'Training director profile',
    kind: 'People',
    component: 'components/proto/People.tsx',
    selector: 'section.lead2',
    control: 'editable',
    fields: [
      text('eyebrow', 'Label', DIRECTOR_COPY.eyebrow, 60),
      text('heading', 'Heading', DIRECTOR_COPY.heading, 90, { required: true }),
      text('name', 'Name', DIRECTOR_COPY.name, 80, { required: true }),
      text('role', 'Role', DIRECTOR_COPY.role, 80),
      area('intro', 'Introduction', DIRECTOR_COPY.intro, 400),
      lines('areas', 'Focus areas', DIRECTOR_COPY.areas, 14),
      area('note', 'Note', DIRECTOR_COPY.note, 300),
      img('photo', 'Photo', DIRECTOR_COPY.photo, 'Portrait, 4:5. Until a photo is chosen, the initial below is shown.'),
      text('initial', 'Initial shown without a photo', DIRECTOR_COPY.initial, 3),
      text('photoNote', 'Text shown without a photo', DIRECTOR_COPY.photoNote, 60),
    ],
  },
  {
    id: 'milestones',
    label: 'Company milestones',
    kind: 'Timeline',
    component: 'components/proto/Legacy.tsx',
    selector: '.htl-full, .htl',
    control: 'editable',
    fields: [
      items('items', 'Milestones', 'milestone', [
        text('year', 'Year', '', 12, { required: true }),
        text('title', 'Title', '', 100, { required: true }),
        area('text', 'Text', '', 500),
        area('source', 'Source', '', 300, { hint: 'Where this fact comes from. Shown on the Leadership page.' }),
        { id: 'confirm', label: 'Still to be confirmed', type: 'bool', default: false },
      ], MILESTONES_COPY.items, 40, { min: 1, hint: 'Shown in this order.' }),
    ],
  },
  {
    id: 'recognition',
    label: 'Award panels and recognition notes',
    kind: 'Gallery',
    component: 'components/proto/Legacy.tsx',
    selector: '.recog',
    control: 'partial',
    codeNote: 'Awards, certifications and student photos are edited in their own lists in the Content library.',
    fields: [
      area('awardsNote', 'Note under the awards', RECOGNITION_COPY.awardsNote, 300),
      items('panels', 'Original award panels', 'panel', [image('image', 'Image', '')], RECOGNITION_COPY.panels, 8),
      area('certNote', 'Note under the certification marks', RECOGNITION_COPY.certNote, 400),
      area('studentsNote', 'Note under the student photos', RECOGNITION_COPY.studentsNote, 400),
    ],
  },
]);

const famLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.short ?? id;
const familySection = (id: (typeof FAMILY_IDS)[number]): SectionSpec => {
  const d = familyDefaults(id, { EXPERTISE, STAGE_EXAMPLES, SPECIALISATIONS });
  const fields: FieldSpec[] = [
    text('heading', 'Profile heading', d.heading, 120, { required: true }),
    area('body', 'Profile text', d.body, 800, { required: true }),
    text('experience', 'Confirmed experience', d.experience, 20, { hint: 'For example 12–13. Fill this in only after management has confirmed the range in writing. Empty shows “Experienced”.' }),
    text('label', 'Specialisation name', d.label, 60, { required: true }),
    lines('duties', 'Professional responsibilities', d.duties, 12),
    lines('skills', 'Practical skills', d.skills, 24),
    lines('stages', 'Example for each of the eight stages', d.stages, 8, { min: 8, hint: `Eight lines, in this order: ${STAGES.map((s) => s.t).join('; ')}.` }),
    items('modules', 'Specialised training modules', 'module', [
      text('t', 'Module', '', 90, { required: true }),
      area('apply', 'Professional expertise', '', 400),
      area('learn', 'What students practise', '', 400),
      lines('skills', 'Practical skills', [], 12),
      lines('activities', 'Practical activities', [], 12),
      text('tools', 'Tools used', '', 200),
      text('career', 'Career relevance', '', 200),
    ], d.modules, 14, { min: 1 }),
    lines('roles', 'Example roles (Placements)', d.roles, 24),
    lines('interview', 'Interview topics (Placements)', d.interview, 16),
    lines('industries', 'Industries shown (Placements)', d.industries, 10, { hint: 'Industry names as used on the Industry connections page.' }),
  ];
  if (d.pathways.length)
    fields.push(
      items('pathways', 'Career pathway (Placements)', 'step', [text('stage', 'Stage', '', 40, { required: true }), text('roles', 'Roles', '', 240)], d.pathways, 6),
      items('skillGroups', 'Skill groups (Placements)', 'group', [text('name', 'Group', '', 60, { required: true }), lines('items', 'Skills', [], 12)], d.skillGroups, 8),
      lines('projects', 'Example projects (Placements)', d.projects, 10),
    );
  return { id: `fam-${id}`, label: famLabel(id), kind: 'Training area', component: 'components/proto/People.tsx', selector: 'section.experts', control: d.pathways.length ? 'partial' : 'editable', ...(d.pathways.length ? { codeNote: 'The scored workplace challenge on the Placements page is application logic.' } : {}), fields };
};
const expertise = shared('shared-expertise', 'Expert trainers and training areas', 't:experts', 'Expert profiles, module lists, stage examples and placement information for each training area. Used on Home, Industry Expert Trainers, Training Methodology, Placements and programme pages.', [
  {
    id: 'experts',
    label: 'Expert trainers: heading and notes',
    kind: 'People',
    component: 'components/proto/People.tsx',
    selector: 'section.experts .experts-head',
    control: 'editable',
    fields: [
      text('eyebrow', 'Label', EXPERTS_COPY.eyebrow, 60),
      text('heading', 'Heading', EXPERTS_COPY.heading, 120, { required: true }),
      area('body', 'Introduction', EXPERTS_COPY.body, 600),
      text('countTitle', 'First highlight', EXPERTS_COPY.countTitle, 50, { required: true }),
      text('countText', 'First highlight text', EXPERTS_COPY.countText, 80),
      text('modulesTitle', 'Third highlight', EXPERTS_COPY.modulesTitle, 50, { required: true }),
      text('modulesText', 'Third highlight text', EXPERTS_COPY.modulesText, 80),
      text('modulesHeading', 'Module list heading', EXPERTS_COPY.modulesHeading, 90, { required: true }),
      area('modulesBody', 'Module list text', EXPERTS_COPY.modulesBody, 500),
      area('note', 'Note', EXPERTS_COPY.note, 500),
    ],
  },
  ...FAMILY_IDS.map(familySection),
]);

const technology = shared('shared-technology', 'Technology library', 't:experts', 'Software shown under “Tools & Technologies You’ll Explore”. Tools without an uploaded logo use the official open-licence mark when one exists, otherwise a plain icon. The full name is always shown.', [
  {
    id: 'tech',
    label: 'Heading and notes',
    kind: 'Text',
    component: 'components/proto/ToolLogos.tsx',
    selector: '.tl',
    control: 'editable',
    fields: [
      text('title', 'Heading', TECH_COPY.title, 90, { required: true }),
      text('help', 'Help text', TECH_COPY.help, 140),
      text('namedLabel', 'First group label', TECH_COPY.namedLabel, 90, { required: true }),
      text('commonLabel', 'Second group label', TECH_COPY.commonLabel, 90, { required: true }),
      area('note', 'Trademark note', TECH_COPY.note, 600, { hint: 'Keep the statement that logos do not imply endorsement or certification.' }),
    ],
  },
  {
    id: 'technology',
    label: 'Tools',
    kind: 'Library',
    component: 'components/proto/ToolLogos.tsx',
    selector: '.tl-grid',
    control: 'editable',
    fields: [
      items('tools', 'Tools', 'tool', [
        text('id', 'Short id', '', 40, { required: true, hint: 'Lower-case letters and numbers, e.g. powerbi. Training areas use this id, so keep it unchanged.' }),
        text('name', 'Name', '', 60, { required: true }),
        image('logo', 'Logo', '', '', { hint: 'Optional. Upload only artwork you may use. Empty shows the built-in official mark or the icon below.' }),
        text('icon', 'Icon when there is no logo', 'database', 20, { hint: `One of: ${SEMANTIC_ICON_NAMES.join(', ')}.` }),
        text('purpose', 'Purpose', '', 160, { required: true }),
        area('application', 'Industry application', '', 400),
        area('activity', 'Example practical activity', '', 400),
        lines('skills', 'Skills', [], 12),
        { id: 'visible', label: 'Show on the website', type: 'bool', default: true },
      ], TECH_TOOLS, 160, { hint: 'Turn off “Show on the website” to archive a tool without losing its details.' }),
    ],
  },
  {
    id: 'tech-areas',
    label: 'Tools for each training area or programme',
    kind: 'Library',
    component: 'components/proto/ToolLogos.tsx',
    selector: '.tl',
    control: 'editable',
    fields: [
      items('areas', 'Assignments', 'assignment', [
        text('area', 'Training area or programme', '', 80, { required: true, hint: `A training area id (${FAMILY_IDS.map((f) => `${f} = ${famLabel(f)}`).join(', ')}) or the last part of a programme’s address, e.g. payroll-management.` }),
        lines('named', 'Named on our programme pages', [], 40, { hint: 'One tool id per line, in display order. Only tools named on an HR Remedy India programme page.' }),
        lines('common', 'Common industry tools', [], 40, { hint: 'One tool id per line, in display order.' }),
      ], TECH_AREAS, 80, { hint: 'A programme without its own line uses its training area.' }),
    ],
  },
]);

/** [field, label, default, max]: headings and labels that repeat on every page of one type. */
type Label = [string, string, string, number];
const labels = (rows: Label[]) => rows.map(([id, label, def, max]) => (max > 160 ? area(id, label, def, max) : text(id, label, def, max, { required: true })));
const training = shared('shared-training', 'Programme and category page wording', 't:training', 'Headings, labels and notes that repeat on every programme page and every training category page. The text of one programme or category is edited in its own record.', [
  {
    id: 'programme-page',
    label: 'Programme pages',
    kind: 'Labels',
    component: 'app/(site)/training/[category]/[slug]/page.tsx',
    selector: '.course-layout',
    control: 'editable',
    codeNote: '{category}, {programme} and {count} are filled in for each programme.',
    fields: labels([
      ['counsellor', 'Main button', 'Talk to a Counsellor', 40],
      ['syllabus', 'Second button', 'Request syllabus & fees', 40],
      ['outlineNote', 'Note on programmes with an unconfirmed syllabus', 'The current website lists this programme by title. The outline below is a summary; a counsellor will confirm the latest syllabus and batch schedule.', 400],
      ['navOverview', 'Page menu: overview', 'Overview', 30],
      ['navCurriculum', 'Page menu: curriculum', 'Curriculum', 30],
      ['navSkills', 'Page menu: skills', 'Skills & practice', 30],
      ['navMethod', 'Page menu: methodology', 'Methodology', 30],
      ['navExperts', 'Page menu: trainers', 'Expert trainers', 30],
      ['navCareers', 'Page menu: careers', 'Careers', 30],
      ['navBatches', 'Page menu: batches', 'Batches & fees', 30],
      ['navFaq', 'Page menu: questions', 'FAQ', 30],
      ['navEnquire', 'Page menu: enquiry', 'Enquire', 30],
      ['overviewHeading', 'Overview heading', 'Overview', 90],
      ['durationLabel', 'Duration label', 'Training Duration', 40],
      ['durationEmpty', 'Duration when not set', 'Ask a counsellor', 60],
      ['modeLabel', 'Mode label', 'Learning mode', 40],
      ['modeEmpty', 'Mode when not set', 'Confirm with counsellor', 60],
      ['modeClassroom', 'Classroom mode', 'Classroom (Pune)', 40],
      ['modeOnline', 'Online mode', 'Live online', 40],
      ['modeHybrid', 'Hybrid mode', 'Hybrid', 40],
      ['eligibilityLabel', 'Eligibility label', 'Eligibility', 40],
      ['eligibilityEmpty', 'Eligibility when not set', 'See below', 60],
      ['certificateLabel', 'Certificate label', 'Certificate', 40],
      ['certificateDefault', 'Certificate when not set', 'HR Remedy India certificate', 80],
      ['learnHeading', 'Learning list heading', 'You will learn to', 90],
      ['suitsHeading', 'Audience heading', 'Who should enrol', 90],
      ['curriculumHeading', 'Curriculum heading', 'Practical Training Curriculum', 90],
      ['modulesCount', 'Module count', '{count} modules', 40],
      ['outlineLabel', 'Unconfirmed syllabus label', 'outline', 30],
      ['expandAll', 'Curriculum: expand all button', 'Expand all', 30],
      ['collapseAll', 'Curriculum: collapse all button', 'Collapse all', 30],
      ['hoursUnit', 'Curriculum: hours unit', 'hours', 20],
      ['highlightsHeading', 'Highlights heading', 'What students will practise', 90],
      ['assessmentHeading', 'Assessment heading', 'Assessment and projects', 90],
      ['modulesEmpty', 'Text without modules', 'The detailed module list is shared by the training desk.', 160],
      ['skillsHeading', 'Skills heading', 'Skills & practical work', 90],
      ['practiseEmpty', 'Text without activities', 'Practical activities for this programme will be confirmed by the training desk.', 160],
      ['toolsHeading', 'Tools heading', 'Tools and formats you practise with', 90],
      ['projectsHeading', 'Projects heading', 'Practical projects', 90],
      ['methodHeading', 'Methodology heading', 'Training methodology', 90],
      ['methodText', 'Methodology text', 'Every stage is practised with an example from this training area.', 160],
      ['methodLink', 'Methodology link', 'How practical learning works at HR Remedy India', 90],
      ['expertsHeading', 'Trainers heading', 'Our industry expert trainers', 90],
      ['expertsText', 'Trainers text', 'This programme brings together industry professionals across ten areas of expertise. Each expert focuses on the area they practise at work.', 400],
      ['expertsLink', 'Trainers link', 'See what each expert teaches', 90],
      ['careersHeading', 'Careers heading', 'Career information', 90],
      ['placementHeading', 'Placement heading', 'Placement information', 90],
      ['placementText', 'Placement text (keep “not guaranteed”)', 'HR Remedy India supports learners with CV preparation, interview guidance and job references through its recruitment network. Placement is not guaranteed.', 400],
      ['placementLink', 'Placement link', 'How placement assistance works', 90],
      ['storiesText', 'Text before the stories link', 'Hear from past learners in', 90],
      ['storiesLink', 'Stories link', 'Student Success Stories', 60],
      ['batchesHeading', 'Batches heading', 'Batches & Training Fees', 90],
      ['batchesTitle', 'Batches title', 'New batches start regularly', 90],
      ['batchesText', 'Batches text', 'Fees depend on the batch and training mode. Ask a counsellor for current batch dates, fees and EMI options.', 300],
      ['batchesButton', 'Batches button', 'Ask about the next batch', 50],
      ['faqHeading', 'Questions heading', 'Frequently asked questions', 90],
      ['formHeading', 'Form heading', 'Talk to a Counsellor', 60],
      ['formText', 'Form text', 'Fees, next batch and whether this programme fits your background.', 160],
      ['relatedHeading', 'Related programmes heading', 'You may also consider', 90],
      ['puneLink', 'Pune link', '{category} training in Pune', 90],
    ]),
  },
  {
    id: 'category-page',
    label: 'Training category pages',
    kind: 'Labels',
    component: 'app/(site)/training/[category]/page.tsx',
    selector: 'main',
    control: 'editable',
    codeNote: '{category}, {categoryShort}, {categoryLower} and {count} are filled in for each category.',
    fields: labels([
      ['seeProgrammes', 'Main button', 'See {count} programmes', 40],
      ['counsellor', 'Second button', 'Talk to a Counsellor', 40],
      ['navProgrammes', 'Page menu: programmes', 'Programmes', 30],
      ['navCareers', 'Page menu: careers', 'Careers', 30],
      ['navEligibility', 'Page menu: eligibility', 'Eligibility', 30],
      ['navMethods', 'Page menu: methods', 'How you learn', 30],
      ['navFaq', 'Page menu: questions', 'FAQ', 30],
      ['navEnquire', 'Page menu: enquiry', 'Enquire', 30],
      ['programmesHeading', 'Programmes heading', 'Programmes in {categoryShort}', 90],
      ['programmesText', 'Programmes text', 'Practical training programmes in {categoryLower}. Also available:', 160],
      ['puneLink', 'Pune link', '{category} in Pune', 90],
      ['careersHeading', 'Careers heading', 'Where this can lead', 90],
      ['careersText', 'Careers text (keep “does not guarantee employment”)', 'Typical entry roles in this field. Roles depend on your qualification, the employer and your experience. Training does not guarantee employment.', 400],
      ['eligibilityHeading', 'Eligibility heading', 'Who it suits', 90],
      ['methodsHeading', 'Methods heading', 'Training methods', 90],
      ['toolsEyebrow', 'Tools label', 'Hands-on', 60],
      ['toolsHeading', 'Tools heading', 'Tools you will practise on', 90],
      ['toolsText', 'Tools text', 'As named on the {categoryShort} programme pages.', 160],
      ['faqHeading', 'Questions heading', '{categoryShort} FAQs', 90],
      ['compareText', 'Text before the compare link', 'Compare programmes side by side on the', 120],
      ['compareLink', 'Compare link', 'Compare Practical Training', 90],
      ['compareAfter', 'Text after the compare link', 'page.', 60],
      ['relatedEyebrow', 'Related training label', 'Related training', 60],
      ['relatedHeading', 'Related training heading', 'Explore other practical training', 90],
      ['enquireHeading', 'Enquiry heading', 'Ask about {categoryShort}', 90],
      ['enquireText', 'Enquiry text', 'A counsellor will call you back about eligibility, syllabus and the next batch.', 160],
    ]),
  },
]);

const branding = shared('shared-branding', 'Logos & branding', 't:home', 'The HR Remedy India logo in the site header and footer. Replace each one on its own; the other stays as it is. Use a PNG or SVG with a transparent background, about 3:1 or wider.', [
  {
    id: 'branding',
    label: 'Site logos',
    kind: 'Logos',
    component: 'components/proto/ui.tsx',
    selector: '.hdr .brand',
    control: 'editable',
    fields: [
      img('headerLogo', 'Header logo', BRANDING_COPY.headerLogo, 'Shown at the top of every page (about 46 px high).'),
      img('footerLogo', 'Footer logo', BRANDING_COPY.footerLogo, 'Shown in the footer of every page (about 44 px high).'),
    ],
  },
]);

export const SHARED_TEMPLATES: TemplateSpec[] = [sections, technology, expertise, people, contact, training, branding];
