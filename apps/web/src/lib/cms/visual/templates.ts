import { POLICIES, STUDENT_TOOLS } from '@hrri/content';
import { HISTORY } from '../../proto/legacy-content';
import { AWARD_DOCUMENTS } from '../../proto/award-documents';
import { STAGES } from '../../proto/methodology';
import { PLACEMENT_FAQ } from '../../proto/placement-faq';
import { PHOTOS } from '../../proto/site';
import { SOCIAL_DEFAULTS } from '../../social';
import { HOME_PAGE_DEFAULT } from '../kinds';
import { area, image, items, lines, link, linkItems, num, text } from './builders';
import { SHARED_TEMPLATES } from './shared-templates';
import type { FieldSpec, SectionSpec, TemplateSpec } from './spec';

/**
 * The website manifest: every public template, its sections in rendering order and every field
 * the CMS can edit, with the current approved copy as the default. Renderers read these
 * defaults (through lib/cms/visual/server.ts), so the code holds one copy of each string.
 * The blueprint, the editor, the coverage report and the tests all read this file.
 */

const heroFields = (eyebrow: string, title: string, lede: string, titleMax = 90): FieldSpec[] => [
  text('eyebrow', 'Label above the heading', eyebrow, 60),
  text('title', 'Page heading (H1)', title, titleMax, { required: true }),
  area('lede', 'Introduction', lede, 320),
];
const pageHero = (component: string, eyebrow: string, title: string, lede: string, extra: FieldSpec[] = []): SectionSpec => ({
  id: 'hero',
  label: 'Page heading',
  kind: 'Hero',
  component,
  selector: '.page-hero',
  control: 'editable',
  heading: true,
  fields: [...heroFields(eyebrow, title, lede), ...extra],
});
const code = (id: string, label: string, kind: string, component: string, selector: string, codeNote: string, optional = false): SectionSpec => ({ id, label, kind, component, selector, control: 'code', fields: [], codeNote, optional });

/** A page section whose content is edited once in a shared template: only its place and visibility belong to the page. */
const reused = (id: string, label: string, kind: string, component: string, selector: string, editIn: string, codeNote: string, optional = false): SectionSpec => ({ id, label, kind, component, selector, control: 'editable', fields: [], editIn, codeNote, optional });
export const SEO_TITLE_MAX = 90;
export const SEO_DESCRIPTION_MAX = 170;
/** Title and description shown by search engines. Never rendered on the page itself. */
/** Page titles repeat the page heading (withOneHeading in ./server.ts), so the stored value is only a record. */
const seoSection = (title: string, description: string, titleHint = 'Follows the page heading: the website uses the page heading as its title, so a change here is not shown.'): SectionSpec => ({
  id: 'seo',
  label: 'Search appearance (SEO)',
  kind: 'SEO',
  component: 'lib/seo.ts',
  selector: 'h1',
  control: 'editable',
  fields: [
    text('title', 'Page title', title, SEO_TITLE_MAX, { required: true, hint: titleHint }),
    area('description', 'Description', description, SEO_DESCRIPTION_MAX, { required: true, hint: 'One or two sentences for search results. About 150 characters show in full.' }),
  ],
});

const SHARED_HEADER: SectionSpec = { id: 'site-header', label: 'Header and navigation', kind: 'Shared', component: 'components/layout/SiteChrome.tsx', selector: 'header.hdr', control: 'partial', fields: [], shared: 'header' };
const SHARED_FOOTER: SectionSpec = { id: 'site-footer', label: 'Footer', kind: 'Shared', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr', control: 'partial', fields: [], shared: 'footer' };
const withChrome = (sections: SectionSpec[]) => [SHARED_HEADER, ...sections, SHARED_FOOTER];

const H = 'app/(site)/page.tsx';
const PC = 'components/proto/PagesClient.tsx';

// ── Home ───────────────────────────────────────────────────────────────────
const home: TemplateSpec = {
  id: 'home',
  label: 'Home',
  group: 'home',
  route: '/',
  binding: 'layout',
  reorderable: true,
  addable: ['text', 'callout', 'faq', 'cta'],
  tokens: ['{heritage}', '{foundingYear}', '{siteName}'],
  seo: { title: HOME_PAGE_DEFAULT.seo.title, description: 'Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship. HR Remedy India, active since {foundingYear}.' },
  note: 'The hero, facts, quick-paths and counselling copy are also kept in the page’s legacy “sections” list, which this editor updates together.',
  sections: withChrome([
    {
      id: 'hero',
      label: 'Hero: practical training illustration',
      kind: 'Hero',
      component: H,
      selector: 'section.rh',
      control: 'partial',
      heading: true,
      codeNote: 'The scroll motion of the illustration and the “Since {foundingYear}” brand line are developer-managed.',
      fields: [
        lines('headingLines', 'Line under the heading', ['{heritage} of', 'practical learning,', 'now in one place.'], 4, { min: 1, required: true, hint: 'Shown as one sentence, up to four parts of 80 characters. {heritage} shows the “19+ years” label. The heading above it is set by the developer.' }),
        area('lede', 'Introduction', 'Practical training taught by industry experts: Human Resources, digital marketing, finance, supply chain, healthcare, data, information technology, AI, cloud and more. Learn the work, then practise it.', 600),
        link('primaryCta', 'Main button', { label: 'Explore Practical Training', href: '/training' }, { required: true }),
        link('secondaryCta', 'Second button', { label: 'Talk to a Counsellor', href: '/counselling' }),
        image('image', 'Hero illustration', '/images/home/practical-training-hero.webp', 'Learners practising recruitment, business processes and digital skills with experienced industry trainers.', { hint: 'Use a wide illustration with a transparent or ivory background (approved file is 1402 × 1122). Do not use a 16:9 course thumbnail here.' }),
        items('facts', 'Three facts', 'fact', [text('value', 'Value', '', 40, { required: true }), text('label', 'Label', '', 80, { required: true })], [
          { value: '{foundingYear}', label: 'Practical training since' },
          { value: '10', label: 'Industry experts per programme' },
          { value: 'Classroom & online', label: 'Live sessions across India' },
        ], 3, { min: 3, hint: 'The hero layout shows exactly three facts.' }),
      ],
    },
    { id: 'stats', label: 'Statistics', kind: 'Statistics', component: 'components/proto/Legacy.tsx', selector: 'section.hstats', control: 'partial', optional: true, fields: [text('heading', 'Heading for screen readers', 'HR Remedy India in numbers', 90, { required: true })], codeNote: 'Edit each figure, its wording, order and visibility in Claims & statistics (/admin/content?kind=metric). Computed figures are counted from published programmes and the verified statistics file; a typed figure shows only when marked verified with evidence.' },
    { id: 'paths', label: 'Quick career choices', kind: 'Links', component: H, selector: 'section.paths-band', control: 'editable', optional: true, fields: [text('heading', 'Question', 'What would you like to do next?', 120, { required: true }), items('links', 'Choices', 'choice', [link('link', 'Link', { label: '', href: '' }, { required: true }), text('icon', 'Icon', 'find', 12, { hint: 'One of: start, change, upskill, find, interview, talk.' })], [
      { link: { label: 'Start My Career', href: '/free-student-tools/career-path-finder?goal=start' }, icon: 'start' },
      { link: { label: 'Switch My Career', href: '/free-student-tools/career-path-finder?goal=change' }, icon: 'change' },
      { link: { label: 'Upgrade My Skills', href: '/free-student-tools/career-path-finder?goal=upskill' }, icon: 'upskill' },
      { link: { label: 'Find the Right Practical Training', href: '/training' }, icon: 'find' },
      { link: { label: 'Prepare for Interviews', href: '/free-student-tools/mock-interview' }, icon: 'interview' },
      { link: { label: 'Speak to a Career Counsellor', href: '/counselling' }, icon: 'talk' },
    ], 8, { min: 1 })] },
    reused('logos', 'Industry connections (logo rows)', 'Logos', 'components/proto/LogoShowcase.tsx', 'section.lshow', 't:shared-sections', 'The wording and logos are used on several pages.', true),
    {
      id: 'explorer',
      label: 'Practical training explorer',
      kind: 'Training',
      component: 'components/home/ProgrammeExplorerProto.tsx',
      selector: '#explorer',
      control: 'partial',
      optional: true,
      codeNote: 'Lists published categories and programmes (Training screen).',
      fields: [
        text('eyebrow', 'Label', 'Practical Training explorer', 60),
        text('heading', 'Heading', '{programmeCount} practical training programmes across {categoryCount} training areas', 120, { required: true, hint: '{programmeCount} and {categoryCount} are counted from published records.' }),
        text('searchLabel', 'Search label', 'Search Practical Training', 60, { required: true }),
        text('placeholder', 'Search example', 'e.g. payroll, SEO, medical coding', 60),
        text('featured', 'First tab', 'Featured', 30, { required: true }),
        text('all', 'Main button', 'Explore All Practical Training', 50, { required: true }),
        link('compare', 'Second button', { label: 'Compare Practical Training', href: '/compare' }),
      ],
    },
    {
      id: 'career-path',
      label: 'Find your career path',
      kind: 'Tool teaser',
      component: H,
      selector: 'section.cp-home',
      control: 'partial',
      optional: true,
      codeNote: 'The seven-question finder is application logic.',
      fields: [text('eyebrow', 'Label', 'Find Your Career Path', 60), text('heading', 'Heading', 'Not sure where to start?', 90, { required: true }), area('lede', 'Text', 'Seven questions about your background and interests. You see the reasons behind every suggestion.', 240)],
    },
    {
      id: 'readiness',
      label: 'Industry readiness',
      kind: 'Call to action',
      component: H,
      selector: 'section.rd-band',
      control: 'editable',
      optional: true,
      fields: [text('heading', 'Heading', 'Are you industry-ready?', 90, { required: true }), area('lede', 'Text', 'Twelve quick questions, including real workplace scenarios. Get a readiness score across eight areas and know what to work on next.', 260), link('cta', 'Button', { label: 'Check My Industry Readiness', href: '/free-student-tools/industry-readiness' }, { required: true })],
    },
    reused('questions', 'Questions every student has', 'Q&A', 'components/proto/StudentQuestions.tsx', 'section.sq', 't:shared-sections', 'Questions, answers and links.', true),
    {
      id: 'placements',
      label: 'Placements',
      kind: 'Feature',
      component: H,
      selector: 'section.pl-band',
      control: 'partial',
      optional: true,
      codeNote: 'The 3D scene is developer-managed. Specialisation names are edited in Expert trainers and training areas.',
      fields: [text('eyebrow', 'Label', 'Placements', 60), text('heading', 'Heading', 'Placement support for every specialisation', 90, { required: true }), area('lede', 'Text', 'CV preparation, interview practice and job references through HR Remedy India’s recruitment network. Placement support is not a job guarantee.', 300, { hint: 'Keep “not a job guarantee”: placement guarantees may not be published.' }), link('cta', 'Button', { label: 'Explore Placements', href: '/placements' })],
    },
    reused('method', 'Training methodology bridge', 'Diagram', 'components/proto/Bridge.tsx', 'section.bridge2', 't:shared-sections', 'Headings, checkpoints and examples.', true),
    reused('experts', 'Industry expert trainers and tools', 'People', 'components/proto/People.tsx', 'section.experts', 't:shared-expertise', 'Profiles, modules and skills for every training area. Tools and logos are in the Technology library.', true),
    {
      id: 'stories',
      label: 'Student success stories',
      kind: 'Videos',
      component: H,
      selector: 'section.st-band',
      control: 'partial',
      optional: true,
      codeNote: 'Videos come from Student videos & stories; the playlist link from Site settings.',
      fields: [text('eyebrow', 'Label', 'Student Success Stories', 60), text('heading', 'Heading', 'Where learning has taken our students', 90, { required: true }), area('lede', 'Text', 'Video stories published on HR Remedy India’s website and YouTube channel. Videos load from YouTube only when you press play.', 300), text('subheading', 'Second heading', 'Students featured on our testimonials page', 90), link('cta', 'Button', { label: 'All Student Success Stories', href: '/student-success-stories' })],
    },
    {
      id: 'tools',
      label: 'Free student tools',
      kind: 'Cards',
      component: H,
      selector: 'section[aria-labelledby="ft-h"]',
      control: 'partial',
      optional: true,
      editIn: 't:shared-sections', codeNote: 'The tool cards are used on several pages.',
      fields: [text('eyebrow', 'Label', 'Plan your next step', 60), text('heading', 'Heading', 'Free Tools for Today', 90, { required: true }), area('lede', 'Text', 'Plan your next step with six free tools. No sign-up; everything runs in your browser and nothing is sent.', 260)],
    },
    {
      id: 'recognition',
      label: 'Certifications and awards',
      kind: 'Gallery',
      component: H,
      selector: 'section[aria-labelledby="rec-h"]',
      control: 'partial',
      optional: true,
      editIn: 't:shared-people', codeNote: 'Awards are edited in the awards list; the note and award panels are shared.',
      fields: [text('eyebrow', 'Label', 'Certifications & awards', 60), text('heading', 'Heading', 'Recognised for recruitment, training and HR work', 90, { required: true }), area('lede', 'Text', 'Awards listed on HR Remedy India’s website from 2009 to 2024, most recent first.', 240), link('cta', 'Button', { label: 'View the certifications gallery', href: '/certifications-and-awards' })],
    },
    {
      id: 'heritage',
      label: 'Heritage and leadership',
      kind: 'Timeline',
      component: H,
      selector: 'section.her-band',
      control: 'partial',
      optional: true,
      editIn: 't:shared-people', codeNote: 'The founder profile and milestones are used on several pages.',
      fields: [text('eyebrow', 'Label', 'Our heritage', 60), text('heading', 'Heading', 'Since {foundingYear}: our journey through the years', 90, { required: true }), area('lede', 'Text', 'From a Pune job consultancy to a practical training institute. Milestones come from the “Our History” graphic and About page on the company website.', 300), link('cta', 'Link', { label: 'The full timeline', href: '/leadership' })],
    },
    {
      id: 'faq',
      label: 'Frequently asked questions',
      kind: 'FAQ',
      component: H,
      selector: 'section[aria-labelledby="faq-h"]',
      control: 'partial',
      optional: true,
      codeNote: 'The first six questions of the “general” group in the FAQs list.',
      fields: [text('eyebrow', 'Label', 'Questions', 60), text('heading', 'Heading', 'Frequently asked', 90, { required: true }), text('helpText', 'Help text', 'Can’t find your answer?', 90), link('helpLink', 'Help link', { label: 'Contact the training desk', href: '/contact' }), link('cta', 'Button', { label: 'All FAQs', href: '/faq' })],
    },
    {
      id: 'enquiry',
      label: 'Counselling enquiry',
      kind: 'Form',
      component: H,
      selector: 'section.cta-band',
      control: 'partial',
      optional: true,
      codeNote: 'Form fields, consent wording, validation and delivery are application-controlled.',
      fields: [text('heading', 'Heading', 'Not sure which training fits?', 160, { required: true }), text('emphasis', 'Emphasised ending', 'Ask a counsellor.', 80), area('lede', 'Text', 'Tell us what you studied and what you want to do next. A counsellor will explain eligibility, the syllabus and the next batch.', 600), text('callLabel', 'Text before the phone number', 'Or call', 40)],
    },
    seoSection(HOME_PAGE_DEFAULT.seo.title, HOME_PAGE_DEFAULT.seo.description, `Set by the developer. The heading and the title are always “${HOME_PAGE_DEFAULT.seo.title}”; a change here is not shown.`),
  ]),
};

// ── About ──────────────────────────────────────────────────────────────────
const AB = 'app/(site)/about/page.tsx';
const about: TemplateSpec = {
  id: 'about',
  label: 'About us',
  group: 'information',
  route: '/about',
  binding: 'layout',
  reorderable: true,
  addable: ['text', 'callout', 'cta'],
  tokens: ['{foundingYear}'],
  seo: { title: 'About Us', description: 'HR Remedy India Pvt Ltd: HR consulting, recruitment, payroll outsourcing and practical training since {foundingYear}.' },
  sections: withChrome([
    {
      id: 'hero',
      label: 'Page heading',
      kind: 'Hero',
      component: AB,
      selector: 'header.about-hero',
      control: 'editable',
      heading: true,
      fields: [
        ...heroFields('An HR company that teaches the work it does.', 'About Us', 'Founded in {foundingYear} in Pune, HR Remedy India Pvt Ltd works across HR consulting, payroll outsourcing, talent management, corporate training and professional practical training. Its training arm, HR Remedy India Education, brings that everyday HR practice into the classroom.', 90).map((f) => (f.id === 'lede' ? { ...f, max: 500 } : f)),
        link('primary', 'Main button', { label: 'Our story', href: '/leadership' }),
        link('secondary', 'Second button', { label: 'Training Methodology', href: '/training-methodology' }),
        image('photo', 'Photo', 'learners-office-group', '', { hint: 'Leave the alternative text empty to use the photo library’s description.' }),
      ],
    },
    {
      id: 'why',
      label: 'Why HR Remedy India',
      kind: 'Cards',
      component: AB,
      selector: '#why-hr-remedy-india',
      control: 'editable',
      optional: true,
      fields: [
        text('heading', 'Heading', 'Why HR Remedy India', 90, { required: true }),
        items('cards', 'Cards', 'card', [text('label', 'Label', '', 40, { required: true }), area('text', 'Text', '', 300, { required: true })], [
          { label: 'Mission', text: 'To forge enduring partnerships with clients by delivering high-quality, tailored HR solutions, with personalised support from dedicated teams.' },
          { label: 'Vision', text: 'To emerge as a global leader in HR consulting, training and outsourcing, renowned for innovation and excellence.' },
          { label: 'Belief', text: '“Corporate world runs on practical & not just on theory.” The idea behind HR Remedy India’s practical training.' },
        ], 6, { min: 1 }),
        text('note', 'Source note', 'Mission, vision and belief quoted and condensed from the original About page.', 200),
      ],
    },
    {
      id: 'two-sides',
      label: 'Two sides, one company',
      kind: 'Split',
      component: AB,
      selector: 'section.band-paper:has(.about-split)',
      control: 'editable',
      optional: true,
      fields: [
        text('eyebrow', 'Label', 'Two sides, one company', 60),
        text('heading', 'Heading', 'Services for employers, training for people', 90, { required: true }),
        area('body', 'Text', 'Recruitment, payroll outsourcing, HR consulting, statutory compliance, salary benchmarking and Employer of Record services for companies. Practical training for students and professionals across HR, marketing, finance, healthcare, data and more.', 500),
        link('primary', 'First button', { label: 'Training programmes', href: '/training' }),
        link('secondary', 'Second button', { label: 'Industry connections', href: '/industry-connections' }),
        items('facts', 'Facts', 'fact', [text('value', 'Value', '', 20, { required: true }), text('label', 'Label', '', 120, { required: true })], [
          { value: '2007', label: 'HR Remedy India Pvt Ltd founded in Pune' },
          { value: 'Today', label: 'Classroom training and live online practical training across India' },
        ], 4),
      ],
    },
    {
      id: 'numbers',
      label: 'In numbers',
      kind: 'Statistics',
      component: AB,
      selector: 'section[aria-labelledby="ab-ach"]',
      control: 'partial',
      optional: true,
      codeNote: 'The statistic cards are counted from published records.',
      fields: [text('heading', 'Heading', '{heritage} in numbers', 90, { required: true }), link('primary', 'First button', { label: 'Explore our industry connections', href: '/industry-connections' }), link('secondary', 'Second button', { label: 'Awards & recognition', href: '/certifications-and-awards' })],
    },
    reused('leadership', 'Founder profile', 'People', 'components/proto/People.tsx', 'section.lead1', 't:shared-people', 'Name, role, photo and text.', true),
    reused('director', 'Training director', 'People', 'components/proto/People.tsx', 'section.lead2', 't:shared-people', 'Name, role, photo and focus areas.', true),
    seoSection('About Us', 'HR Remedy India Pvt Ltd: HR consulting, recruitment, payroll outsourcing and practical training since {foundingYear}.'),
  ]),
};

// ── Pages with the shared page heading ──────────────────────────────────────
const simple = (id: string, label: string, route: string, component: string, hero: [string, string, string], rest: SectionSpec[], seo: { title: string; description: string }, extraHero: FieldSpec[] = [], tokens?: string[]): TemplateSpec => ({
  id,
  label,
  group: 'information',
  route,
  binding: 'layout',
  reorderable: false,
  addable: ['text', 'callout', 'cta'],
  seo,
  tokens,
  sections: withChrome([pageHero(component, ...hero, extraHero), ...rest, { id: 'extra', label: 'Added sections', kind: 'Slot', component: 'components/cms/CmsBlocks.tsx', selector: '[data-cms-slot="extra"]', control: 'editable', fields: [], codeNote: 'Sections added in the CMS appear here, after the page content.' }, seoSection(seo.title, seo.description)]),
  note: 'The order of the built-in sections is fixed. Sections you add appear after them.',
});

const information: TemplateSpec[] = [
  about,
  simple('leadership', 'Leadership and our journey', '/leadership', 'app/(site)/leadership/page.tsx', ['Our journey through the years', 'Leadership and Company History', 'How an HR consulting firm in Pune grew a practical training institute alongside its recruitment, payroll and HR services.'], [
    {
      id: 'timeline',
      label: 'History graphic and notes',
      kind: 'Timeline',
      component: 'app/(site)/leadership/page.tsx',
      selector: '#our-journey',
      control: 'editable',
      editIn: 't:shared-people',
      codeNote: 'The milestones are used on several pages.',
      fields: [
        image('graphic', 'History graphic', HISTORY.graphic, 'HR Remedy India’s original “Our History” graphic: milestones from 2008 to 2025, matching the timeline on this page.', { default: { src: HISTORY.graphic, alt: 'HR Remedy India’s original “Our History” graphic: milestones from 2008 to 2025, matching the timeline on this page.', decorative: false, caption: 'The original “Our History” graphic from hrremedyindia.com.', focalX: 50, focalY: 50 } }),
        text('confirmHeading', 'Notes heading', 'Points for management to confirm', 90, { required: true }),
        lines('confirm', 'Notes', HISTORY.conflicts, 12, { hint: 'One note per line. Remove all lines to hide this box from the page.' }),
      ],
    },
    reused('profiles', 'Founder and training director', 'People', 'components/proto/People.tsx', 'section.lead1', 't:shared-people', 'Names, roles, photos and text.'),
  ], { title: 'Leadership and Company History', description: 'HR Remedy India\'s milestones from {foundingYear} to 2025 and leadership behind {siteName}.' }),
  simple('methodology', 'Training methodology', '/training-methodology', PC, ['How practical training works', 'Training Methodology', 'Eight stages take you from understanding a concept to doing the work confidently. Choose a stage and a training area to see an example.'], [
    { id: 'stages', label: 'Eight stages', kind: 'Interactive', component: PC, selector: '.ex-grid', control: 'partial', editIn: 't:shared-expertise', codeNote: 'The explorer always has eight stages. The example for each training area is edited in Expert trainers and training areas.', fields: [
      text('heading', 'Heading for screen readers', 'The eight stages', 90, { required: true }),
      text('filterLabel', 'Filter label', 'Show examples from', 60, { required: true }),
      items('items', 'Stages', 'stage', [text('t', 'Title', '', 60, { required: true }), area('d', 'Description', '', 240)], STAGES.map((s) => ({ ...s })), 8, { min: 8, hint: 'Also listed on programme pages.' }),
    ] },
    reused('bridge', 'Training methodology bridge', 'Diagram', 'components/proto/Bridge.tsx', 'section.bridge2', 't:shared-sections', 'Headings, checkpoints and examples.'),
    { id: 'experts', label: 'Learn from industry experts', kind: 'Split', component: PC, selector: 'section.band-paper:has(.grid.g2)', control: 'editable', fields: [
      text('heading', 'Heading', 'Learn from industry experts', 90, { required: true }),
      area('text', 'Text', '', 600, { hint: 'Leave empty to use the introduction from Expert trainers and training areas.' }),
      link('cta', 'Button', { label: 'Our Industry Expert Trainers', href: '/industry-expert-trainers' }),
      image('photo', 'Photo', 'classroom-batch', '', { hint: 'Leave the alternative text empty to use the photo library’s description.' }),
    ] },
  ], { title: 'Training Methodology', description: 'How HR Remedy India’s practical training works: eight stages from understanding the concept to workplace readiness.' }),
  simple('industry-connections', 'Industry connections', '/industry-connections', PC, ['A legacy built across industries', 'Industry Connections', '{orgCount} organisations from HR Remedy India’s own website: {clientCount} listed as clients, and {alumniCount} named as places where learners have worked. Some organisations are on both lists.'], [
    { id: 'directory', label: 'Organisation directory', kind: 'Directory', component: PC, selector: '.cd-filters', control: 'partial', editIn: 't:shared-sections', codeNote: 'Add or hide organisations in Reusable sections. Search and filters are application logic.', fields: [
      text('searchLabel', 'Search label', 'Search by company name', 60, { required: true }),
      text('placeholder', 'Search example', 'e.g. Infosys, bank, pharma', 60),
      area('detailNote', 'Note in the organisation details', 'The type of service and whether the relationship is current are not stated on the original site. Management confirmation is pending.', 300),
    ] },
    { id: 'notes', label: 'How relationships are described', kind: 'Text', component: PC, selector: '.cd-note', control: 'editable', fields: [
      text('heading', 'Heading', 'How these relationships are described', 90, { required: true }),
      items('items', 'Notes', 'note', [text('term', 'Term', '', 60), area('text', 'Text', '', 400, { required: true })], [
        { term: 'Listed client', text: 'shown under “We are serving our clients from 19+ years” on HR Remedy India’s website. The site does not say which service each client used, or whether the relationship is current.' },
        { term: 'Learners worked here', text: 'shown under “Our Students are working with” on the original Home page. It does not mean the company recruits from any particular practical training programme.' },
        { term: '', text: 'Company names and logos belong to their owners. Showing them does not imply endorsement, partnership or guaranteed employment.' },
        { term: '', text: 'Some logos are from older brand identities and are kept as they appeared on the original site.' },
      ], 10),
      link('cta', 'Button', { label: 'How placement assistance works', href: '/placements' }),
    ] },
  ], { title: 'Industry Connections', description: 'Searchable directory of organisations listed as clients on HR Remedy India’s website and organisations where its learners have worked.' }, [], ['{orgCount}', '{clientCount}', '{alumniCount}']),
  simple('experts', 'Industry expert trainers', '/industry-expert-trainers', 'app/(site)/industry-expert-trainers/page.tsx', ['Experts for every practical skill', 'Industry Expert Trainers', 'Each practical training programme is supported by 10 industry experts, each specialising in the skills they teach.'], [
    reused('specialisations', 'Expert profiles and modules', 'People', 'components/proto/People.tsx', 'section.experts', 't:shared-expertise', 'Profiles, modules and skills for every training area. Tools and logos are in the Technology library.'),
    { id: 'why', label: 'Why learn from experts', kind: 'Cards', component: 'app/(site)/industry-expert-trainers/page.tsx', selector: 'section.section-tight.band-paper', control: 'editable', fields: [items('cards', 'Cards', 'card', [text('title', 'Title', '', 70, { required: true }), area('text', 'Text', '', 240)], [
      { title: 'Practitioners, not only teachers', text: 'Experts work in the areas they teach, so examples come from current workplace practice.' },
      { title: 'Ten areas, one programme', text: 'Each programme covers ten areas of expertise, so you see how the whole function works.' },
      { title: 'Feedback on your work', text: 'Experts review your assignments and projects and show you how to improve them.' },
    ], 6)] },
  ], { title: 'Industry Expert Trainers', description: 'Every HR Remedy India practical training programme brings together industry professionals across ten areas of expertise.' }),
  simple('placements', 'Placements', '/placements', PC, ['From practical training to your first role', 'Placements & Career Support', 'HR Remedy India also runs a recruitment business, so learners get practical help preparing for work. Placement support is not a job guarantee.'], [
    { id: 'figures', label: 'Statistics', kind: 'Statistics', component: 'components/proto/Legacy.tsx', selector: '[aria-label="HR Remedy India in figures"]', control: 'partial', optional: true, codeNote: 'Edit the figures in Claims & statistics.', fields: [] },
    reused('logos', 'Industry connections (logo rows)', 'Logos', 'components/proto/LogoShowcase.tsx', 'section.lshow', 't:shared-sections', 'The wording and logos are used on several pages.', true),
    { id: 'where', label: 'Where learners have worked', kind: 'Logos', component: PC, selector: 'section[aria-labelledby="pl-where"]', control: 'editable', optional: true, fields: [text('heading', 'Heading', 'Where our learners have worked', 90, { required: true }), area('text', 'Text', 'Organisations shown under “Our Students are working with” on HR Remedy India’s website.', 240)] },
    { id: 'clients', label: 'Corporate relationships', kind: 'Logos', component: PC, selector: 'section[aria-labelledby="pl-corp"]', control: 'partial', optional: true, codeNote: 'The quotes are the first three client testimonials in the Testimonials list.', fields: [text('heading', 'Heading', 'Corporate relationships', 90, { required: true }), area('text', 'Text', 'Organisations listed as clients of HR Remedy India’s recruitment and HR services, and what some of them said.', 240)] },
    { id: 'support', label: 'Placement support by specialisation', kind: 'Interactive', component: PC, selector: '#specialisations', control: 'partial', editIn: 't:shared-expertise', codeNote: 'Roles, skills, duties and interview topics are edited per training area. The scored workplace challenge is application logic.', fields: [
      text('heading', 'Heading', 'Placement support by specialisation', 90, { required: true }),
      text('intro', 'Text under the specialisation', 'Career opportunities, skills and preparation for {area} roles.', 160, { hint: '{area} shows the chosen specialisation.' }),
      text('rolesHeading', 'Roles heading', 'Example roles', 60, { required: true }),
      text('skillsHeading', 'Skills heading', 'Skills employers look for', 60, { required: true }),
      text('dutiesHeading', 'Duties heading', 'Typical responsibilities', 60, { required: true }),
      text('interviewHeading', 'Interview heading', 'Common interview topics', 60, { required: true }),
      text('programmesHeading', 'Programmes heading', 'Recommended practical training', 60, { required: true }),
      text('supportHeading', 'Support heading', 'Support you receive', 60, { required: true }),
      area('supportText', 'Support text', 'CV preparation focused on {area} roles, mock interviews on the topics above, guidance on presenting your practical projects, and references to suitable openings where they exist.', 400),
      lines('techSupport', 'Support for IT, AI and cloud', ['CV preparation focused on {area} roles, with your projects presented clearly', 'Mock interviews on the topics employers ask about', 'Guidance on GitHub, portfolio and project presentation', 'References to suitable openings where they exist. Placement support is not a job guarantee.'], 8),
      text('orgsHeading', 'Organisations heading', 'Organisations in related industries from our network', 90, { required: true }),
      area('orgsNote', 'Organisations note', 'Selected by industry ({industries}) from HR Remedy India’s listed clients and alumni employers. This does not mean these organisations hire for {area} or recruit from HR Remedy India.', 400),
      text('allHeading', 'Overview heading', 'Career opportunities across all areas', 90, { required: true }),
    ] },
    { id: 'prepare', label: 'How we prepare you', kind: 'Steps', component: PC, selector: 'section[aria-labelledby="pl-prep"]', control: 'editable', optional: true, fields: [text('heading', 'Heading', 'How we prepare you', 90, { required: true }), items('steps', 'Steps', 'step', [text('title', 'Title', '', 60, { required: true }), area('text', 'Text', '', 200)], [
      { title: 'Practical skills', text: 'Complete projects with the formats used at work.' },
      { title: 'CV preparation', text: 'Present what you practised in a clear, role-focused CV.' },
      { title: 'Interview preparation', text: 'Mock interviews on the topics employers ask about.' },
      { title: 'Job references', text: 'Where suitable openings exist in the recruitment network.' },
      { title: 'Follow-up', text: 'Guidance as you apply.' },
    ], 8, { min: 1 })] },
    { id: 'stories', label: 'Student success stories', kind: 'Videos', component: PC, selector: 'section[aria-labelledby="pl-stories"]', control: 'partial', optional: true, codeNote: 'Videos and student photos come from Student videos & stories.', fields: [text('heading', 'Heading', 'Student success stories', 90, { required: true }), text('subheading', 'Second heading', 'Students featured on our testimonials page', 90), link('cta', 'Button', { label: 'All Student Success Stories', href: '/student-success-stories' })] },
    { id: 'interview', label: 'Interview preparation', kind: 'Text', component: PC, selector: 'section[aria-labelledby="pl-int"]', control: 'editable', optional: true, fields: [text('heading', 'Heading', 'Interview preparation, a preview', 90, { required: true }), area('text', 'Text', 'A sample question from each area. Practise full sets in the free Mock Interview tool.', 240), text('prompt', 'Text after each topic', 'how would you explain this?', 60), link('cta', 'Button', { label: 'Start a mock interview', href: '/free-student-tools/mock-interview' })] },
    { id: 'tools', label: 'Free student tools', kind: 'Cards', component: PC, selector: 'section[aria-labelledby="pl-tools"]', control: 'editable', optional: true, editIn: 't:shared-sections', codeNote: 'The tool cards are used on several pages.', fields: [text('heading', 'Heading', 'Free Tools for Today', 90, { required: true })] },
    { id: 'faq', label: 'Placement questions', kind: 'FAQ', component: PC, selector: 'section[aria-labelledby="pl-faq"]', control: 'editable', optional: true, fields: [text('heading', 'Heading', 'Placement FAQs', 90, { required: true }), items('items', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], PLACEMENT_FAQ, 20, { min: 1, hint: 'Do not promise jobs, percentages or salaries.' })] },
    { id: 'form', label: 'Placement counselling form', kind: 'Form', component: PC, selector: '#pl-form', control: 'partial', codeNote: 'Form fields, consent wording, validation and delivery are application-controlled.', fields: [text('heading', 'Heading', 'Placement counselling', 90, { required: true }), area('lede', 'Text', 'Tell us your background and the role you want. A counsellor will explain how placement support works for you.', 300)] },
  ], { title: 'Placements & Career Support', description: 'Placement assistance built on {heritage} of recruitment work at {siteName}: CV preparation, mock interviews, and job openings shared with learners.' }, [link('primary', 'Main button', { label: 'Check My Readiness', href: '/free-student-tools/industry-readiness' }), link('secondary', 'Second button', { label: 'Explore Practical Training', href: '/training' }), link('tertiary', 'Third button', { label: 'Talk to a Placement Counsellor', href: '#pl-form' })]),
  simple('gallery', 'Gallery', '/gallery', 'app/(site)/gallery/page.tsx', ['Life at HR Remedy India', 'Photo Gallery', 'Batches, classrooms, certificates and celebrations. Use arrow keys or swipe in the viewer.'], [{ id: 'photos', label: 'Photos', kind: 'Gallery', component: 'components/proto/Gallery.tsx', selector: 'ul.gallery', control: 'editable', fields: [items('photos', 'Photos', 'photo', [image('image', 'Photo', '')], Object.entries(PHOTOS).map(([src, p]) => ({ image: { src, alt: p.alt, decorative: false, caption: p.caption, focalX: 50, focalY: 50 } })), 60, { min: 1, hint: 'Publish photos of learners only with their permission.' })] }], { title: 'Photo Gallery', description: 'Batches, classrooms, certificates and celebrations at HR Remedy India Education.' }),
  simple('contact', 'Contact and location', '/contact', PC, ['Talk to the training desk', 'Contact Us', 'Call, email, visit our office or send an enquiry.'], [
    { id: 'details', label: 'Contact cards and enquiry form', kind: 'Form', component: PC, selector: '.contact-grid', control: 'partial', editIn: 't:shared-contact', codeNote: 'The phone, email, address and hours are used on every page. Form fields, consent and delivery are application-controlled.', fields: [
      text('phoneHeading', 'Phone heading', 'Phone', 40, { required: true }),
      text('emailHeading', 'Email heading', 'Email', 40, { required: true }),
      text('addressHeading', 'Address heading', 'Location', 40, { required: true }),
      text('hoursHeading', 'Hours heading', 'Hours', 40, { required: true }),
      text('whatsappLabel', 'WhatsApp button', 'Message us on WhatsApp', 50, { required: true }),
      text('socialHeading', 'Social heading', 'Follow us', 40, { required: true }),
      text('formHeading', 'Form heading', 'Send an enquiry', 60, { required: true }),
    ] },
    { id: 'office', label: 'Our office', kind: 'Text', component: PC, selector: 'section.band-paper:has(.map-card)', control: 'editable', editIn: 't:shared-contact', fields: [text('heading', 'Heading', 'Our office', 60, { required: true }), area('note', 'Note', 'An interactive map is not embedded in the preview to avoid loading third-party trackers. The link above opens Google Maps.', 300)] },
  ], { title: 'Contact Us', description: 'Contact HR Remedy India Education: call {phone}, email {email} or visit the training centre in Baner, Pune.' }),
  simple('counselling', 'Counselling', '/counselling', 'app/(site)/counselling/page.tsx', ['Talk to a counsellor', 'Free Career Counselling', 'A free, no-obligation call to help you choose. Counsellors explain programmes honestly — including when one is not the right fit.'], [
    { id: 'form', label: 'What the call covers and the form', kind: 'Form', component: 'app/(site)/counselling/page.tsx', selector: '.enquire-grid', control: 'partial', codeNote: 'Form fields, consent wording, validation and delivery are application-controlled.', fields: [
      text('coverHeading', 'Heading', 'On the call we will cover', 90, { required: true }),
      lines('cover', 'Points', ['Your background, current role and goal', 'Which programme and mode fit, and why', 'Next batch dates, fees and payment options', 'What placement assistance includes (and what it does not)'], 10),
      text('callLabel', 'Text before the phone number', 'Prefer to call now?', 60),
      text('formHeading', 'Form heading', 'Request a call back', 60, { required: true }),
    ] },
  ], { title: 'Free Career Counselling', description: 'Book a free call with a counsellor to choose the right practical training programme for your background and goal — HR, digital marketing, clinical research and more.' }),
  simple('certifications', 'Certifications and awards', '/certifications-and-awards', PC, ['Certifications & awards', 'Certifications, Awards and Recognition', 'Original award documents and registration marks from HR Remedy India’s website, and the certificate learners receive. Select any item to view and zoom.'], [
    { id: 'gallery', label: 'Documents gallery', kind: 'Gallery', component: PC, selector: 'section[aria-labelledby="cg-h"]', control: 'partial', codeNote: 'Registration marks come from the Certifications list. The sample learner certificate is a fixed illustration.', fields: [
      text('heading', 'Heading', 'Gallery', 60, { required: true }),
      items('documents', 'Award documents', 'document', [text('title', 'Title', '', 100, { required: true }), image('image', 'Document', ''), image('preview', 'Small preview', '', '', { hint: 'Optional. Without it, the document itself is shown small.' }), text('status', 'Status', '', 160)], AWARD_DOCUMENTS, 24),
      text('awardLabel', 'Label on award documents', 'Historical award document', 60),
      text('markLabel', 'Label on registration marks', 'Mark only, pending verification', 60),
      area('note', 'Note', 'Award documents are reproduced exactly as published; none have been recreated or edited. Awards are historical and are shown with their year. Registration marks are shown as they appear on the website; certificate numbers and validity must be supplied before they are presented as current.', 600),
    ] },
    { id: 'awards', label: 'Awards by year', kind: 'List', component: 'components/proto/Legacy.tsx', selector: 'section[aria-labelledby="aw-h"]', control: 'partial', editIn: 't:shared-people', codeNote: 'Awards are edited in the Awards list. The note and original panels are shared.', fields: [text('heading', 'Heading', 'All {awardCount} awards, by year', 90, { required: true, hint: '{awardCount} shows the number of published awards.' })] },
  ], { title: 'Certifications, Awards and Recognition', description: 'Original award documents and registration marks from HR Remedy India’s website, and the completion certificate learners receive.' }),
  simple('stories', 'Student success stories', '/student-success-stories', PC, ['Student Success Stories', 'Student Success Stories', '{videoCount} video stories published by HR Remedy India, and students featured on its testimonials page.'], [
    { id: 'videos', label: 'Featured story', kind: 'Videos', component: PC, selector: 'section[aria-labelledby="st-feat"]', control: 'partial', codeNote: 'Shows the first video of Student videos & stories. Change the order there to feature another one.', fields: [text('eyebrow', 'Label', 'Featured story', 60), text('heading', 'Heading', 'Hear it from a learner', 90, { required: true }), area('text', 'Text', 'Learners talk about their practical training and what came next, in their own words.', 240)] },
    { id: 'list', label: 'All stories', kind: 'Videos', component: PC, selector: 'section[aria-labelledby="st-all"]', control: 'partial', codeNote: 'Videos and student photos come from Student videos & stories.', fields: [text('heading', 'Heading', 'All stories', 90, { required: true }), text('videosHeading', 'Videos heading', 'Video stories', 90, { required: true }), text('studentsHeading', 'Photos heading', 'Students featured on our testimonials page', 90, { required: true })] },
    { id: 'written', label: 'Written stories note', kind: 'Text', component: PC, selector: 'section[aria-labelledby="st-all"] .paper', control: 'editable', fields: [text('heading', 'Heading', 'Written stories', 90, { required: true }), area('text', 'Text', 'Written stories will be added once learners approve their wording. None have been written on their behalf. Are you a past learner?', 400), link('link', 'Link', { label: 'Share your story with us', href: '/contact' })] },
  ], { title: 'Student Success Stories', description: 'Video stories from HR Remedy India learners and students featured on its testimonials page.' }, [], ['{videoCount}']),
  simple('blog', 'Blog index', '/blog', 'app/(site)/blog/page.tsx', ['', 'Career Guides and Practical Advice', 'What the work actually involves, how to prepare for interviews, and how to choose the right training.'], [{ id: 'articles', label: 'Articles', kind: 'List', component: 'app/(site)/blog/page.tsx', selector: 'main ul.grid', control: 'partial', codeNote: 'Lists published articles (Articles screen).', fields: [] }], { title: 'Career Guides and Practical Advice', description: 'Practical career guides for HR, payroll, digital marketing, clinical research, pharmacovigilance and data roles — written by the HR Remedy India training desk.' }),
  simple('faq', 'FAQs', '/faq', 'app/(site)/faq/page.tsx', ['', 'Frequently Asked Questions', ''], [{ id: 'list', label: 'Questions', kind: 'FAQ', component: 'app/(site)/faq/page.tsx', selector: 'main h2', control: 'partial', codeNote: 'General questions come from the “home” group in the FAQs list, the others from each training category.', fields: [text('generalHeading', 'First heading', 'General', 60, { required: true }), text('helpText', 'Help text', 'Did not find your answer?', 90), link('helpLink', 'Help button', { label: 'Ask a counsellor', href: '/counselling' }, { required: true })] }], { title: 'Frequently Asked Questions', description: 'Answers about practical training at HR Remedy India Education: who teaches, modes, fees, placement assistance, certificates and eligibility.' }),
];

// ── Training ───────────────────────────────────────────────────────────────
const trainingIndex = simple('training', 'All practical training', '/training', 'app/(site)/training/page.tsx', ['Explore Practical Training', 'Practical Training Programmes', '{programmeCount} practical training programmes across {categoryCount} training areas. Browse by area, compare programmes, or ask a counsellor to help you choose.'], [{ id: 'categories', label: 'Categories and programmes', kind: 'Training', component: 'app/(site)/training/page.tsx', selector: 'section[aria-labelledby$="-title"]', control: 'partial', codeNote: 'Listed from published categories and programmes (Training screen).', fields: [text('overviewLink', 'Category link', '{category} overview', 60, { required: true, hint: '{category} shows the category name.' }), text('heading', 'Second heading', 'Practical Training Categories', 90, { required: true })] }], { title: 'Practical Training Programmes', description: 'Browse every {siteName} practical training programme across human resources, digital marketing, clinical research, pharmaceutical, data science and entrepreneurship.' }, [], ['{programmeCount}', '{categoryCount}']);
trainingIndex.group = 'training';

/** Search values kept inside a structured record. */
const entitySeo: SectionSpec = { id: 'seo', label: 'Search appearance (SEO)', kind: 'SEO', component: 'lib/seo.ts', selector: 'h1', control: 'editable', fields: [text('seo.title', 'Page title', '', SEO_TITLE_MAX, { required: true, hint: 'Shown in search results and browser tabs.' }), area('seo.description', 'Description', '', SEO_DESCRIPTION_MAX, { required: true, hint: 'One or two sentences for search results.' })] };

const P = 'app/(site)/training/[category]/[slug]/page.tsx';
const programme: TemplateSpec = {
  id: 'programme',
  label: 'Programme page',
  group: 'training',
  route: '/training/[category]/[slug]',
  binding: 'entity',
  entityKind: 'programme',
  reorderable: false,
  addable: [],
  note: 'Each programme is a structured record. Fees, batch logic and the enquiry form stay outside page text.',
  sections: withChrome([
    { id: 'hero', label: 'Programme heading', kind: 'Hero', component: P, selector: 'header.course-hero', control: 'editable', heading: true, fields: [text('title', 'Programme name', '', 160, { required: true, hint: 'Used in menus and cards, and as the page heading unless a separate heading is set.' }), text('seo.h1', 'Page heading (H1)', '', 140, { hint: 'Optional. Leave empty to use the programme name.' }), area('summary', 'Summary', '', 600), { ...image('image', 'Photo', ''), hint: 'Stored as the programme photo. Alternative text comes from the photo library.' }] },
    { id: 'video', label: 'Programme video', kind: 'Video', component: 'components/cms/CmsVideo.tsx', selector: '#programme-video', control: 'editable', optional: true, fields: [{ id: 'video', label: 'YouTube video', type: 'video', default: { youtubeId: '', title: '', transcriptUrl: '' }, hint: 'Shown under the overview when set. The video loads only when a visitor presses play.' }] },
    { id: 'overview', label: 'Overview', kind: 'Text', component: P, selector: '#overview', control: 'editable', fields: [lines('intro', 'Introduction paragraphs', [], 10), lines('learn', 'You will learn to', [], 40), lines('suits', 'Who should enrol', [], 30), text('duration', 'Training duration', '', 120, { hint: 'Leave empty if not confirmed.' }), area('eligibility', 'Eligibility', '', 1500), area('certificate', 'Certificate', '', 400)] },
    { id: 'curriculum', label: 'Curriculum', kind: 'Modules', component: P, selector: '#curriculum', control: 'editable', fields: [items('modules', 'Modules', 'module', [
      text('title', 'Module title', '', 240, { required: true }),
      { ...num('hours', 'Hours (optional)', null, 1000), optional: true },
      { ...area('objective', 'Objective (optional)', '', 600), optional: true },
      lines('items', 'Topics', [], 80),
      { ...items('groups', 'Sub-sections (sub-modules or sessions)', 'sub-section', [text('title', 'Sub-section title', '', 240, { required: true }), lines('items', 'Topics', [], 80)], [], 40), optional: true },
      { ...lines('keyTopics', 'Key topics', [], 40), optional: true },
      { ...lines('tools', 'Tools for this module', [], 40), optional: true },
    ], [], 60)] },
    { id: 'skills', label: 'Skills and practical work', kind: 'Lists', component: P, selector: '#skills', control: 'editable', fields: [lines('practise', 'Practical skills', [], 40), lines('tools', 'Tools', [], 60), lines('projects', 'Projects', [], 40), lines('highlights', 'Training highlights', [], 12, { hint: 'Three to six short lines.' }), area('assessment', 'Assessment and projects note', '', 800), area('careerNote', 'Careers note', '', 800)] },
    reused('method', 'Training methodology', 'List', P, '#method', 't:shared-expertise', 'Examples come from the training area, stage names from the Training methodology page and the heading from Programme and category page wording.'),
    reused('experts', 'Expert trainers', 'People', P, '#experts', 't:shared-expertise', 'Module names come from the training area, the heading from Programme and category page wording.'),
    { id: 'careers', label: 'Career information', kind: 'Cards', component: P, selector: '#careers', control: 'editable', fields: [items('careers', 'Roles', 'role', [text('role', 'Role', '', 120, { required: true }), area('work', 'What the work involves', '', 600)], [], 30)] },
    { ...reused('batches', 'Batches and fees', 'Pricing', P, '#batches', 't:shared-training', 'The wording is shared by all programmes. Verified fees are edited in the Training editor; payment logic is application-controlled.'), control: 'partial' },
    { id: 'faq', label: 'Questions', kind: 'FAQ', component: P, selector: '#faq', control: 'editable', fields: [items('faqs', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], [], 30)] },
    { ...reused('enquire', 'Enquiry form', 'Form', 'components/proto/EnquiryForm.tsx', '#enquire', 't:shared-training', 'The heading and text are shared by all programmes. Form fields, consent and delivery are application-controlled.'), control: 'partial' },
    { id: 'related', label: 'You may also consider', kind: 'Cards', component: P, selector: 'section.band-paper:last-of-type', control: 'editable', optional: true, fields: [lines('relatedSlugs', 'Related programme slugs', [], 12, { hint: 'Programme slugs, one per line.' })] },
    entitySeo,
  ]),
};
const category: TemplateSpec = {
  id: 'category',
  label: 'Training category page',
  group: 'training',
  route: '/training/[category]',
  binding: 'entity',
  entityKind: 'category',
  reorderable: false,
  addable: [],
  sections: withChrome([
    { id: 'hero', label: 'Category heading', kind: 'Hero', component: 'app/(site)/training/[category]/page.tsx', selector: '.page-hero, header', control: 'editable', heading: true, fields: [text('name', 'Name', '', 120, { required: true, hint: 'Used in menus, and as the page heading unless a separate heading is set.' }), text('seo.h1', 'Page heading (H1)', '', 140, { hint: 'Optional. Leave empty to use the name.' }), area('intro', 'Introduction', '', 1200)] },
    { id: 'about', label: 'About this area', kind: 'Text', component: 'app/(site)/training/[category]/page.tsx', selector: '#eligibility', control: 'editable', fields: [area('description', 'Description', '', 4000), area('eligibility', 'Eligibility', '', 1500)] },
    { ...reused('programmes', 'Programmes in this category', 'Cards', 'app/(site)/training/[category]/page.tsx', '#programmes', 't:shared-training', 'Lists published programmes (Training screen). The headings are shared by all categories.'), control: 'partial' },
    { id: 'careers', label: 'Where this can lead', kind: 'Cards', component: 'app/(site)/training/[category]/page.tsx', selector: '#careers', control: 'editable', fields: [items('careers', 'Roles', 'role', [text('role', 'Role', '', 120, { required: true }), area('work', 'What the work involves', '', 600)], [], 30)] },
    { id: 'methods', label: 'Training methods', kind: 'List', component: 'app/(site)/training/[category]/page.tsx', selector: '#methods', control: 'editable', fields: [lines('methods', 'Methods', [], 20)] },
    { id: 'faq', label: 'Questions', kind: 'FAQ', component: 'app/(site)/training/[category]/page.tsx', selector: '#faq, section:has(details)', control: 'editable', fields: [items('faqs', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], [], 30)] },
    entitySeo,
  ]),
};
const article: TemplateSpec = {
  id: 'article',
  label: 'Blog article',
  group: 'articles',
  route: '/blog/[slug]',
  binding: 'entity',
  entityKind: 'article',
  reorderable: false,
  addable: [],
  sections: withChrome([
    { id: 'hero', label: 'Article heading', kind: 'Hero', component: 'app/(site)/blog/[slug]/page.tsx', selector: 'article header, h1', control: 'editable', heading: true, fields: [text('title', 'Title (H1)', '', 160, { required: true }), area('excerpt', 'Excerpt', '', 400), text('author', 'Author', '', 120)] },
    { id: 'body', label: 'Article body', kind: 'Text', component: 'app/(site)/blog/[slug]/page.tsx', selector: 'article', control: 'editable', fields: [items('body', 'Sections', 'section', [text('heading', 'Heading', '', 160), lines('paragraphs', 'Paragraphs', [], 20), lines('bullets', 'Bullet points', [], 30)], [], 40)] },
    { id: 'faq', label: 'Questions', kind: 'FAQ', component: 'app/(site)/blog/[slug]/page.tsx', selector: 'section:has(details)', control: 'editable', optional: true, fields: [items('faqs', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], [], 20)] },
    entitySeo,
  ]),
};

// ── Tools ──────────────────────────────────────────────────────────────────
const TOOL_PAGE = 'app/(site)/free-student-tools/[tool]/page.tsx';
const TOOL_DISCLAIMER = 'This tool is a self-reflection aid, not a psychometric or scientific assessment. Your answers stay in your browser.';
const toolsIndex = simple('tools', 'Free student tools', '/free-student-tools', 'app/(site)/free-student-tools/page.tsx', ['Plan your next step privately', 'Free Career Tools for Students', 'Practical self-assessment tools. Everything runs in your browser, needs no sign-up, and stores nothing on a server.'], [{ id: 'grid', label: 'Tool cards and links', kind: 'Cards', component: 'components/proto/ToolGrid.tsx', selector: '.tool-grid', control: 'editable', editIn: 't:shared-sections', codeNote: 'The tool cards are used on several pages.', fields: [linkItems('links', 'Links under the cards', [['Career Path Finder', '/free-student-tools/career-path-finder'], ['Compare Practical Training', '/compare'], ['Saved Programmes', '/saved']], 6)] }], { title: 'Free Career Tools for Students', description: 'Free tools to plan your career: career path finder, industry readiness test, resume checker, mock interview practice, skill gap analyser and career roadmap.' });
toolsIndex.group = 'tools';
const IN_APP_TOOLS = new Set(['career-path-finder', 'industry-readiness', 'resume-checker', 'mock-interview', 'skill-gap', 'career-roadmap', 'workplace-challenge']);
const tools: TemplateSpec[] = STUDENT_TOOLS.filter((t) => IN_APP_TOOLS.has(t.slug)).map((t) => ({
  id: `tool-${t.slug}`,
  label: t.title,
  group: 'tools',
  route: `/free-student-tools/${t.slug}`,
  binding: 'layout',
  reorderable: false,
  addable: [],
  note: 'The tool itself (questions, scoring, results) is application logic. Its introduction and notice are editable.',
  seo: { title: t.title, description: t.blurb },
  sections: withChrome([
    { id: 'intro', label: 'Tool introduction', kind: 'Hero', component: TOOL_PAGE, selector: 'h1', control: 'editable', heading: true, fields: [text('title', 'Heading (H1)', t.title, 90, { required: true }), area('blurb', 'Introduction', t.blurb, 300)] },
    code('tool', 'Interactive tool', 'Tool', `components/tools/*`, 'h1 ~ div', 'Questions, scoring and results are application logic.'),
    { id: 'notice', label: 'Notice', kind: 'Text', component: TOOL_PAGE, selector: 'p.text-ink-muted', control: 'editable', fields: [area('text', 'Notice', TOOL_DISCLAIMER, 300, { required: true, hint: 'Keep the statement that this is not a scientific assessment and that answers stay in the browser.' })] },
    seoSection(t.title, t.blurb),
  ]),
}));

// ── Policies ───────────────────────────────────────────────────────────────
const policies: TemplateSpec[] = POLICIES.map((p) => ({
  id: `policy-${p.slug}`,
  label: p.title,
  group: 'policies',
  route: `/${p.slug}`,
  binding: 'layout',
  reorderable: false,
  addable: [],
  note: 'Approved wording stays exactly as it is until an authorised editor publishes a revision. The review notice and indexing follow the policy’s review status in code.',
  seo: { title: p.title, description: p.description },
  sections: withChrome([
    { id: 'heading', label: 'Policy title', kind: 'Hero', component: 'components/landing/PolicyView.tsx', selector: 'h1', control: 'editable', heading: true, fields: [text('title', 'Title (H1)', p.title, 90, { required: true })] },
    {
      id: 'body',
      label: 'Policy text',
      kind: 'Legal text',
      component: 'components/landing/PolicyView.tsx',
      selector: '.prose-hrri',
      control: 'editable',
      fields: [items('sections', 'Clauses', 'clause', [text('heading', 'Heading', '', 160, { required: true }), lines('paragraphs', 'Paragraphs', [], 20)], p.sections.map((s) => ({ heading: s.heading, paragraphs: [...s.paragraphs] })), 40, { min: 1, hint: 'Publishing replaces the legal wording on the live page. Check it with management first.' })],
    },
    seoSection(p.title, p.description),
  ]),
}));

// ── Shared areas (edited once; publishers only) ─────────────────────────────
const header: TemplateSpec = {
  id: 'shared-header',
  label: 'Header and navigation',
  group: 'shared',
  route: '/',
  binding: 'shared',
  reorderable: false,
  addable: [],
  note: 'Used on every public page. Training menus are built from published categories and programmes. Search, saved items and the mobile menu keep their behaviour.',
  sections: [
    {
      id: 'nav',
      label: 'Main navigation',
      kind: 'Navigation',
      component: 'components/layout/SiteChrome.tsx',
      selector: 'header.hdr nav',
      control: 'partial',
      codeNote: 'The item order and the training mega menu are fixed so hover, keyboard and touch behaviour stay intact.',
      fields: [
        text('home', 'Home label', 'Home', 30, { required: true }),
        text('about', 'About label', 'About Us', 30, { required: true }),
        text('training', 'Practical training label', 'Practical Training', 30, { required: true }),
        text('placements', 'Placements label', 'Placements', 30, { required: true }),
        text('stories', 'Success stories label', 'Student Success Stories', 30, { required: true }),
        text('tools', 'Tools label', 'Free Tools for Today', 30, { required: true }),
        text('contact', 'Contact label', 'Contact Us', 30, { required: true }),
        text('cta', 'Header button', 'Talk to a Counsellor', 30, { required: true }),
      ],
    },
    {
      id: 'about-menu',
      label: 'About Us menu',
      kind: 'Menu',
      component: 'components/layout/SiteChrome.tsx',
      selector: 'header.hdr .nav-dd',
      control: 'editable',
      fields: [
        linkItems('links', 'Links', [
          ['About Us', '/about'],
          ['Leadership', '/leadership'],
          ['Our Journey', '/leadership#our-journey'],
          ['Training Methodology', '/training-methodology'],
          ['Industry Experts', '/industry-expert-trainers'],
          ['Certifications and Awards', '/certifications-and-awards'],
          ['Why HR Remedy India', '/about#why-hr-remedy-india'],
          ['Industry Connections', '/industry-connections'],
          ['Photo Gallery', '/gallery'],
        ], 12),
      ],
    },
    {
      id: 'mega-feature',
      label: 'Training menu: “Not sure yet?” panel',
      kind: 'Menu',
      component: 'components/layout/SiteChrome.tsx',
      selector: '.mega-feat',
      control: 'editable',
      fields: [text('label', 'Label', 'Not sure yet?', 40), text('heading', 'Heading', 'Answer seven quick questions and discover the practical training that fits you.', 120, { required: true }), text('text', 'Text', 'No contact details needed. You see the reasons behind every suggestion.', 160), link('primary', 'First link', { label: 'Find my practical training →', href: '/free-student-tools/career-path-finder' }), link('secondary', 'Second link', { label: 'Free student tools →', href: '/free-student-tools' })],
    },
  ],
};
const footer: TemplateSpec = {
  id: 'shared-footer',
  label: 'Footer',
  group: 'shared',
  route: '/',
  binding: 'shared',
  reorderable: false,
  addable: [],
  note: 'Used on every public page. Phone, email and address come from the company record; the training column lists published categories.',
  sections: [
    { id: 'about', label: 'About text', kind: 'Text', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-grid > div:first-child', control: 'editable', fields: [area('text', 'Text', 'HR Remedy India Education is the training arm of HR Remedy India, active since 2007. Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship, in the classroom in Pune and live online.', 400, { required: true })] },
    {
      id: 'social',
      label: 'Social media accounts',
      kind: 'Links',
      component: 'components/layout/SocialLinks.tsx',
      selector: 'footer.ftr .social-links',
      control: 'editable',
      codeNote: 'Also shown on the Contact page. Only https links to the named network are displayed.',
      fields: [
        items('accounts', 'Accounts', 'account', [
          text('id', 'Stable id', '', 60, { required: true, hint: 'Lower-case words with dashes, e.g. facebook-hr-remedy-pune. Keep it unchanged after publishing.' }),
          text('platform', 'Platform', '', 20, { required: true, hint: 'youtube, facebook, instagram, linkedin, x or whatsapp.' }),
          text('label', 'Account name', '', 80, { required: true, hint: 'Read aloud by screen readers, e.g. “Facebook — HR Remedy Pune”.' }),
          text('href', 'Profile URL', '', 300, { required: true, hint: 'The full https:// profile address.' }),
          { id: 'visible', label: 'Show on the website', type: 'bool', default: true },
        ], SOCIAL_DEFAULTS.map((a) => ({ ...a, visible: true })), 12, { hint: 'Order here is the display order. Two accounts on the same network are kept separately.' }),
      ],
    },
    { id: 'training', label: 'Practical training column', kind: 'Links', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-grid > div:nth-child(2)', control: 'partial', codeNote: 'Category links are listed from published categories.', fields: [text('heading', 'Heading', 'Practical Training', 40, { required: true }), text('all', '“All” link label', 'All Practical Training', 40, { required: true })] },
    {
      id: 'discover',
      label: 'Discover column',
      kind: 'Links',
      component: 'components/layout/SiteChrome.tsx',
      selector: 'footer.ftr .ftr-grid > div:nth-child(3)',
      control: 'editable',
      fields: [
        text('heading', 'Heading', 'Discover', 40, { required: true }),
        linkItems('links', 'Links', [
          ['Find your career path', '/free-student-tools/career-path-finder'],
          ['Free Tools for Today', '/free-student-tools'],
          ['Placements', '/placements'],
          ['Student Success Stories', '/student-success-stories'],
          ['Compare Practical Training', '/compare'],
          ['Online training', '/online-training'],
          ['Classroom Training in Pune', '/classroom-training-pune'],
          ['Practical HR Classes in Baner', '/practical-hr-classes-in-baner'],
          ['Blog', '/blog'],
          ['FAQs', '/faq'],
        ]),
      ],
    },
    {
      id: 'company',
      label: 'Company column',
      kind: 'Links',
      component: 'components/layout/SiteChrome.tsx',
      selector: 'footer.ftr .ftr-grid > div:nth-child(4)',
      control: 'editable',
      fields: [
        text('heading', 'Heading', 'Company', 40, { required: true }),
        linkItems('links', 'Links', [
          ['About Us', '/about'],
          ['Leadership & our story', '/leadership'],
          ['Training Methodology', '/training-methodology'],
          ['Our Industry Expert Trainers', '/industry-expert-trainers'],
          ['Industry connections', '/industry-connections'],
          ['Certifications & awards', '/certifications-and-awards'],
          ['Photo Gallery', '/gallery'],
          ['Verify a Certificate', '/verify-certificate'],
        ]),
      ],
    },
    { id: 'desk', label: 'Training desk column', kind: 'Links', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-grid > div:nth-child(5)', control: 'partial', codeNote: 'Phone and email come from the company record.', fields: [text('heading', 'Heading', 'Training desk', 40, { required: true }), linkItems('links', 'Links', [['Contact & location', '/contact'], ['Book counselling', '/counselling']], 6)] },
    { id: 'legal', label: 'Legal links', kind: 'Links', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-bottom', control: 'partial', codeNote: 'The copyright line and the motion preference control stay in code.', fields: [linkItems('links', 'Links', [['Privacy', '/privacy-policy'], ['Terms', '/terms'], ['Refunds', '/refund-policy'], ['Cancellation', '/cancellation-policy'], ['Grievance', '/grievance']], 8)] },
  ],
};

export const TEMPLATES: TemplateSpec[] = [home, header, footer, ...SHARED_TEMPLATES, trainingIndex, category, programme, ...information, toolsIndex, ...tools, article, ...policies];
export const TEMPLATE_BY_ID: Record<string, TemplateSpec> = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));
export const templateForRoute = (route: string) => TEMPLATES.find((t) => t.binding === 'layout' && t.route === route) ?? null;
export const entityTemplate = (kind: string) => TEMPLATES.find((t) => t.binding === 'entity' && t.entityKind === kind) ?? null;
/** Setting slug holding a shared template's values. */
export const sharedSlug = (t: TemplateSpec) => t.id; // 'shared-header' | 'shared-footer'

/**
 * Routes outside the visual CMS, recorded so the blueprint and audit show every route.
 * reason: utility (code-controlled page), private (staff or account area), legacy (dormant, kept out of navigation).
 */
export const OTHER_ROUTES: { route: string; label: string; status: 'utility' | 'private' | 'legacy'; reason: string }[] = [
  { route: '/classroom-training-pune', label: 'Classroom training', status: 'utility', reason: 'Edited as an SEO landing page (SEO landing pages in this list), in the form editor.' },
  { route: '/online-training', label: 'Online training', status: 'utility', reason: 'Edited as an SEO landing page (SEO landing pages in this list), in the form editor.' },
  { route: '/practical-training/[slug]', label: 'Practical training landing pages', status: 'utility', reason: 'Old address: redirects to the programme page.' },
  { route: '/search', label: 'Search results', status: 'utility', reason: 'Application page; noindex.' },
  { route: '/compare', label: 'Compare Practical Training', status: 'utility', reason: 'Application page using saved selections in the browser.' },
  { route: '/saved', label: 'Saved Practical Training', status: 'utility', reason: 'Application page using the browser’s storage.' },
  { route: '/verify-certificate', label: 'Verify a Certificate', status: 'utility', reason: 'Transactional page; messages are application-controlled.' },
  { route: '/upcoming-batches', label: 'Upcoming batches', status: 'legacy', reason: 'Batch listings are intentionally not revived; keep out of navigation.' },
  { route: '/checkout', label: 'Checkout', status: 'legacy', reason: 'Mock payment flow; not revived.' },
  { route: '/checkout/success', label: 'Checkout success', status: 'legacy', reason: 'Mock payment flow; not revived.' },
  { route: '/login', label: 'Student sign-in', status: 'legacy', reason: 'Student accounts are not revived.' },
  { route: '/register', label: 'Student registration', status: 'legacy', reason: 'Student accounts are not revived.' },
  { route: '/forgot-password', label: 'Student password reset', status: 'legacy', reason: 'Student accounts are not revived.' },
  { route: '/reset-password', label: 'Student password reset', status: 'legacy', reason: 'Student accounts are not revived.' },
  { route: '/verify-email', label: 'Student email check', status: 'legacy', reason: 'Student accounts are not revived.' },
  { route: '/dashboard/*', label: 'Student dashboard', status: 'legacy', reason: 'Demo portal; private pattern, not revived.' },
  { route: '/counsellor/*', label: 'Counsellor portal (demo)', status: 'legacy', reason: 'Replaced by /admin/enquiries.' },
  { route: '/trainer/*', label: 'Trainer portal (demo)', status: 'legacy', reason: 'Demo portal; not revived.' },
  { route: '/admin/*', label: 'Staff admin', status: 'private', reason: 'Signed-in staff only; noindex, no-store.' },
];
