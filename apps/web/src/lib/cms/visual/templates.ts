import { POLICIES, STUDENT_TOOLS } from '@hrri/content';
import { SOCIAL_DEFAULTS } from '../../social';
import type { FieldSpec, LinkValue, SectionSpec, TemplateSpec } from './spec';

/**
 * The website manifest: every public template, its sections in rendering order and every field
 * the CMS can edit, with the current approved copy as the default. Renderers read these
 * defaults (through lib/cms/visual/server.ts), so the code holds one copy of each string.
 * The blueprint, the editor, the coverage report and the tests all read this file.
 */

// ── Field builders ─────────────────────────────────────────────────────────
const text = (id: string, label: string, def: string, max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'text', default: def, max, ...extra });
const area = (id: string, label: string, def: string, max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'textarea', default: def, max, ...extra });
const lines = (id: string, label: string, def: string[], max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'lines', default: def, max, ...extra });
const link = (id: string, label: string, def: LinkValue, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'link', default: def, ...extra });
const image = (id: string, label: string, src: string, alt = '', extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'image', default: { src, alt, decorative: false, caption: '', focalX: 50, focalY: 50 }, ...extra });
const items = (id: string, label: string, itemLabel: string, itemFields: FieldSpec[], def: Record<string, unknown>[], max: number, extra: Partial<FieldSpec> = {}): FieldSpec => ({ id, label, type: 'items', itemLabel, itemFields, default: def, max, ...extra });
const linkItems = (id: string, label: string, def: [string, string][], max = 20) =>
  items(id, label, 'link', [text('label', 'Label', '', 60, { required: true }), text('href', 'Destination', '', 300, { required: true, hint: 'A site path like /about or a full https:// link.' })], def.map(([l, h]) => ({ label: l, href: h })), max);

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
  seo: { title: '{siteName} – {heritage} of practical learning', description: 'Practical training in HR, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship. HR Remedy India, active since {foundingYear}.' },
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
        lines('headingLines', 'Heading lines', ['{heritage} of', 'practical learning,', 'now in one place.'], 4, { min: 1, required: true, hint: 'Up to four short lines (80 characters each). {heritage} shows the gold “19+ years” label.' }),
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
    { id: 'stats', label: 'Statistics', kind: 'Statistics', component: 'components/proto/Legacy.tsx', selector: 'section.hstats', control: 'partial', optional: true, fields: [], codeNote: 'Edit each figure, its wording, order and visibility in Claims & statistics (/admin/content?kind=metric). Computed figures are counted from published programmes and the verified statistics file; a typed figure shows only when marked verified with evidence.' },
    { id: 'paths', label: 'Quick career choices', kind: 'Links', component: H, selector: 'section.paths-band', control: 'partial', optional: true, codeNote: 'The six choices and their icons link to the career tools.', fields: [text('heading', 'Question', 'What would you like to do next?', 120)] },
    code('logos', 'Industry connections (logo rows)', 'Logos', 'components/proto/LogoShowcase.tsx', '[data-surface="pearl"]:has(.logo-show), .logo-show', 'Logos come from the organisations list (Organisations screen).', true),
    code('explorer', 'Practical training explorer', 'Training', 'components/home/ProgrammeExplorerProto.tsx', '[data-surface="mist"]:has(.pex), .pex', 'Lists published categories and programmes (Training screen).', true),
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
    code('questions', 'Questions every student has', 'Q&A', 'components/proto/StudentQuestions.tsx', '[data-surface="pearl"]:has(.sq), .sq', 'Answers are written in the component; move them to FAQs to edit.', true),
    {
      id: 'placements',
      label: 'Placements',
      kind: 'Feature',
      component: H,
      selector: 'section.pl-band',
      control: 'partial',
      optional: true,
      codeNote: 'Specialisation chips and the 3D scene are developer-managed.',
      fields: [text('eyebrow', 'Label', 'Placements', 60), text('heading', 'Heading', 'Placement support for every specialisation', 90, { required: true }), area('lede', 'Text', 'CV preparation, interview practice and job references through HR Remedy India’s recruitment network. Placement support is not a job guarantee.', 300, { hint: 'Keep “not a job guarantee”: placement guarantees may not be published.' }), link('cta', 'Button', { label: 'Explore Placements', href: '/placements' })],
    },
    code('method', 'Training methodology bridge', 'Diagram', 'components/proto/Bridge.tsx', '[data-surface="dark-royal"]:has(.bridge), .bridge', 'Stage diagram and its animation.', true),
    code('experts', 'Industry expert trainers and tools', 'People', 'components/proto/People.tsx', '[data-surface="pearl"]:has(.xm), .xm', 'Trainer profiles come from the Trainers list.', true),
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
      codeNote: 'Tool cards are listed from the tools catalogue.',
      fields: [text('eyebrow', 'Label', 'Plan your next step', 60), text('heading', 'Heading', 'Free Student Tools', 90, { required: true }), area('lede', 'Text', 'Plan your next step with six free tools. No sign-up; everything runs in your browser and nothing is sent.', 260)],
    },
    {
      id: 'recognition',
      label: 'Certifications and awards',
      kind: 'Gallery',
      component: H,
      selector: 'section[aria-labelledby="rec-h"]',
      control: 'partial',
      optional: true,
      codeNote: 'Award images come from the awards list.',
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
      codeNote: 'Director profiles and timeline milestones are in code (lib/proto/legacy.ts).',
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
      codeNote: 'The six questions come from the general FAQ list.',
      fields: [text('eyebrow', 'Label', 'Questions', 60), text('heading', 'Heading', 'Frequently asked', 90, { required: true }), link('cta', 'Button', { label: 'All FAQs', href: '/faq' })],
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
      fields: [text('heading', 'Heading', 'Not sure which training fits?', 160, { required: true }), text('emphasis', 'Emphasised ending', 'Ask a counsellor.', 80), area('lede', 'Text', 'Tell us what you studied and what you want to do next. A counsellor will explain eligibility, the syllabus and the next batch.', 600)],
    },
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
  seo: { title: 'About HR Remedy India', description: 'HR Remedy India Pvt Ltd: HR consulting, recruitment, payroll outsourcing and practical training since {foundingYear}.' },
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
        ...heroFields('About us', 'An HR company that teaches the work it does.', 'Founded in {foundingYear} in Pune, HR Remedy India Pvt Ltd works across HR consulting, payroll outsourcing, talent management, corporate training and professional practical training. Its training arm, HR Remedy India Education, brings that everyday HR practice into the classroom.', 90).map((f) => (f.id === 'lede' ? { ...f, max: 500 } : f)),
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
      fields: [text('heading', 'Heading', '19+ years in numbers', 90, { required: true }), link('primary', 'First button', { label: 'Explore our industry connections', href: '/industry-connections' }), link('secondary', 'Second button', { label: 'Awards & recognition', href: '/certifications-and-awards' })],
    },
    code('leadership', 'Leadership', 'People', 'components/proto/People.tsx', '.leaders, section:has(.leaders)', 'Director profiles are in code (components/proto/People.tsx).', true),
    code('director', 'Training director', 'People', 'components/proto/People.tsx', '.band-paper:has(.director), .director', 'Profile text is in code (components/proto/People.tsx).', true),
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
  sections: withChrome([pageHero(component, ...hero, extraHero), ...rest, { id: 'extra', label: 'Added sections', kind: 'Slot', component: 'components/cms/CmsBlocks.tsx', selector: '[data-cms-slot="extra"]', control: 'editable', fields: [], codeNote: 'Sections added in the CMS appear here, after the page content.' }]),
  note: 'The page heading copy is editable. Interactive content below it is application-controlled, so its order is fixed.',
});

const information: TemplateSpec[] = [
  about,
  simple('leadership', 'Leadership and our journey', '/leadership', 'app/(site)/leadership/page.tsx', ['Company history & leadership', 'Our journey through the years', 'How an HR consulting firm in Pune grew a practical training institute alongside its recruitment, payroll and HR services.'], [code('timeline', 'Timeline and directors', 'Timeline', 'components/proto/Legacy.tsx', '#our-journey', 'Milestones and profiles are in code.')], { title: 'Leadership & Our Story', description: 'code-controlled' }),
  simple('methodology', 'Training methodology', '/training-methodology', PC, ['Training Methodology', 'How practical training works', 'Eight stages take you from understanding a concept to doing the work confidently. Choose a stage and a training area to see an example.'], [code('stages', 'Eight stages explorer', 'Interactive', PC, '.chip-radios', 'Interactive stage explorer (lib/proto/methodology.ts).')], { title: 'Training Methodology', description: 'How HR Remedy India’s practical training works: eight stages from understanding the concept to workplace readiness.' }),
  simple('industry-connections', 'Industry connections', '/industry-connections', PC, ['Our industry connections', 'A legacy built across industries', '{orgCount} organisations from HR Remedy India’s own website: {clientCount} listed as clients, and {alumniCount} named as places where learners have worked. Some organisations are on both lists.'], [code('directory', 'Organisation directory', 'Directory', PC, '.cd-filters', 'Searchable list from the organisations data.')], { title: 'Industry Connections', description: 'code-controlled' }, [], ['{orgCount}', '{clientCount}', '{alumniCount}']),
  simple('experts', 'Industry expert trainers', '/industry-expert-trainers', 'app/(site)/industry-expert-trainers/page.tsx', ['Our Industry Expert Trainers', 'Experts for every practical skill', 'Each practical training programme is supported by 10 industry experts, each specialising in the skills they teach.'], [code('specialisations', 'Trainer specialisations', 'People', 'components/proto/People.tsx', 'section.band-paper', 'From the expertise data (lib/proto/expertise.ts).')], { title: 'Industry Expert Trainers', description: 'code-controlled' }),
  simple('placements', 'Placements', '/placements', PC, ['Placements', 'From practical training to your first role', 'HR Remedy India also runs a recruitment business, so learners get practical help preparing for work. Placement support is not a job guarantee.'], [code('support', 'Placement support by specialisation', 'Interactive', PC, '[aria-label="HR Remedy India in figures"]', 'Specialisation explorer, figures and the placement form are application-controlled.')], { title: 'Placements & Career Support', description: 'code-controlled' }, [link('primary', 'Main button', { label: 'Check My Readiness', href: '/free-student-tools/industry-readiness' }), link('secondary', 'Second button', { label: 'Explore Practical Training', href: '/training' }), link('tertiary', 'Third button', { label: 'Talk to a Placement Counsellor', href: '#pl-form' })]),
  simple('gallery', 'Gallery', '/gallery', 'app/(site)/gallery/page.tsx', ['Gallery', 'Life at HR Remedy India', 'Batches, classrooms, certificates and celebrations. Use arrow keys or swipe in the viewer.'], [code('photos', 'Photo viewer', 'Gallery', 'components/proto/Gallery.tsx', '.section-tight:has(.gal), .gal', 'Photos from the site photo set (lib/proto/site.ts).')], { title: 'Gallery — Life at HR Remedy India', description: 'Batches, classrooms, certificates and celebrations at HR Remedy India Education.' }),
  simple('contact', 'Contact and location', '/contact', PC, ['Contact us', 'Talk to the training desk', 'Call, email, visit our office or send an enquiry.'], [code('details', 'Contact details, map and enquiry form', 'Form', PC, '.contact-grid', 'Phone, email and address come from the company record; the form is application-controlled.')], { title: 'Contact & Location', description: 'code-controlled' }),
  simple('counselling', 'Counselling', '/counselling', 'app/(site)/counselling/page.tsx', ['Free counselling', 'Talk to a counsellor', 'A free, no-obligation call to help you choose. Counsellors explain programmes honestly — including when one is not the right fit.'], [code('form', 'Counselling form', 'Form', 'components/proto/EnquiryForm.tsx', 'section.section-tight', 'Fields, consent and delivery are application-controlled.')], { title: 'Free Career Counselling', description: 'code-controlled' }),
  simple('certifications', 'Certifications and awards', '/certifications-and-awards', PC, ['Certifications & awards', 'Certifications, awards and recognition', 'Original award documents and registration marks from HR Remedy India’s website, and the certificate learners receive. Select any item to view and zoom.'], [code('gallery', 'Documents gallery', 'Gallery', PC, 'section[aria-labelledby="cg-h"]', 'Documents from the certifications data.')], { title: 'Certifications & Awards', description: 'code-controlled' }),
  simple('stories', 'Student success stories', '/student-success-stories', PC, ['Student Success Stories', 'Student Success Stories', '{videoCount} video stories published by HR Remedy India, and students featured on its testimonials page.'], [code('videos', 'Featured story and video list', 'Videos', PC, 'section[aria-labelledby="st-feat"]', 'Videos from Student videos & stories.')], { title: 'Student Success Stories', description: 'code-controlled' }, [], ['{videoCount}']),
];

// ── Training ───────────────────────────────────────────────────────────────
const trainingIndex = simple('training', 'All practical training', '/training', 'app/(site)/training/page.tsx', ['Explore Practical Training', 'All Practical Training', '{programmeCount} practical training programmes across {categoryCount} training areas. Browse by area, compare programmes, or ask a counsellor to help you choose.'], [code('categories', 'Categories and programmes', 'Training', 'app/(site)/training/page.tsx', 'section[aria-labelledby$="-title"]', 'Listed from published categories and programmes.')], { title: 'All Practical Training', description: 'code-controlled' }, [], ['{programmeCount}', '{categoryCount}']);
trainingIndex.group = 'training';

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
    { id: 'hero', label: 'Programme heading', kind: 'Hero', component: P, selector: 'header.course-hero', control: 'editable', heading: true, fields: [text('title', 'Programme name', '', 160, { required: true, hint: 'Used in menus, cards and breadcrumbs, and as the page heading unless a separate heading is set.' }), text('seo.h1', 'Page heading (H1)', '', 140, { hint: 'Optional. Leave empty to use the programme name.' }), area('summary', 'Summary', '', 600), { ...image('image', 'Photo', ''), hint: 'Stored as the programme photo. Alternative text comes from the photo library.' }] },
    { id: 'video', label: 'Programme video', kind: 'Video', component: 'components/cms/CmsVideo.tsx', selector: '#programme-video', control: 'editable', optional: true, fields: [{ id: 'video', label: 'YouTube video', type: 'video', default: { youtubeId: '', title: '', transcriptUrl: '' }, hint: 'Shown under the overview when set. The video loads only when a visitor presses play.' }] },
    { id: 'overview', label: 'Overview', kind: 'Text', component: P, selector: '#overview', control: 'editable', fields: [lines('intro', 'Introduction paragraphs', [], 10), lines('learn', 'You will learn to', [], 40), lines('suits', 'Who should enrol', [], 30), text('duration', 'Training duration', '', 120, { hint: 'Leave empty if not confirmed.' }), area('eligibility', 'Eligibility', '', 1500), area('certificate', 'Certificate', '', 400)] },
    { id: 'curriculum', label: 'Curriculum', kind: 'Modules', component: P, selector: '#curriculum', control: 'editable', fields: [items('modules', 'Modules', 'module', [text('title', 'Module title', '', 200, { required: true }), lines('items', 'Topics', [], 60)], [], 60)] },
    { id: 'skills', label: 'Skills and practical work', kind: 'Lists', component: P, selector: '#skills', control: 'editable', fields: [lines('practise', 'Practical skills', [], 40), lines('tools', 'Tools', [], 60), lines('projects', 'Projects', [], 40)] },
    code('method', 'Training methodology', 'Diagram', P, '#method', 'Shared methodology diagram.'),
    code('experts', 'Expert trainers', 'People', P, '#experts', 'From the expertise data.'),
    { id: 'careers', label: 'Career information', kind: 'Cards', component: P, selector: '#careers', control: 'editable', fields: [items('careers', 'Roles', 'role', [text('role', 'Role', '', 120, { required: true }), area('work', 'What the work involves', '', 600)], [], 30)] },
    code('batches', 'Batches and fees', 'Pricing', P, '#batches', 'Verified fees are edited in the Training editor; batch and payment logic is application-controlled.'),
    { id: 'faq', label: 'Questions', kind: 'FAQ', component: P, selector: '#faq', control: 'editable', fields: [items('faqs', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], [], 30)] },
    code('enquire', 'Enquiry form', 'Form', 'components/proto/EnquiryForm.tsx', '#enquire', 'Application-controlled.'),
    { id: 'related', label: 'You may also consider', kind: 'Cards', component: P, selector: 'section.band-paper:last-of-type', control: 'editable', optional: true, fields: [lines('relatedSlugs', 'Related programme slugs', [], 12, { hint: 'Programme slugs, one per line.' })] },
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
    { id: 'hero', label: 'Category heading', kind: 'Hero', component: 'app/(site)/training/[category]/page.tsx', selector: '.page-hero, header', control: 'editable', heading: true, fields: [text('name', 'Name (H1)', '', 120, { required: true }), area('intro', 'Introduction', '', 1200)] },
    { id: 'about', label: 'About this area', kind: 'Text', component: 'app/(site)/training/[category]/page.tsx', selector: 'main section:nth-of-type(2)', control: 'editable', fields: [area('description', 'Description', '', 4000), area('eligibility', 'Eligibility', '', 1500)] },
    code('programmes', 'Programmes in this category', 'Cards', 'app/(site)/training/[category]/page.tsx', '.grid', 'Listed from published programmes.'),
    { id: 'faq', label: 'Questions', kind: 'FAQ', component: 'app/(site)/training/[category]/page.tsx', selector: '#faq, section:has(details)', control: 'editable', fields: [items('faqs', 'Questions', 'question', [text('q', 'Question', '', 300, { required: true }), area('a', 'Answer', '', 2000, { required: true })], [], 30)] },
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
  ]),
};

// ── Tools ──────────────────────────────────────────────────────────────────
const TOOL_PAGE = 'app/(site)/free-student-tools/[tool]/page.tsx';
const TOOL_DISCLAIMER = 'This tool is a self-reflection aid, not a psychometric or scientific assessment. Your answers stay in your browser.';
const toolsIndex = simple('tools', 'Free student tools', '/free-student-tools', 'app/(site)/free-student-tools/page.tsx', ['Free Student Tools', 'Plan your next step privately', 'Practical self-assessment tools. Everything runs in your browser, needs no sign-up, and stores nothing on a server.'], [code('grid', 'Tool cards', 'Cards', 'components/proto/ToolGrid.tsx', '.section-tight', 'Listed from the tools catalogue.')], { title: 'Free Career Tools for Students', description: 'code-controlled' });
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
  seo: { title: `${t.title} — Free Student Tool`, description: t.blurb },
  sections: withChrome([
    { id: 'intro', label: 'Tool introduction', kind: 'Hero', component: TOOL_PAGE, selector: 'h1', control: 'editable', heading: true, fields: [text('title', 'Heading (H1)', t.title, 90, { required: true }), area('blurb', 'Introduction', t.blurb, 300)] },
    code('tool', 'Interactive tool', 'Tool', `components/tools/*`, 'h1 ~ div', 'Questions, scoring and results are application logic.'),
    { id: 'notice', label: 'Notice', kind: 'Text', component: TOOL_PAGE, selector: 'p.text-ink-muted', control: 'editable', fields: [area('text', 'Notice', TOOL_DISCLAIMER, 300, { required: true, hint: 'Keep the statement that this is not a scientific assessment and that answers stay in the browser.' })] },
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
        text('tools', 'Tools label', 'Free Student Tools', 30, { required: true }),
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
          ['About HR Remedy India', '/about'],
          ['Leadership', '/leadership'],
          ['Our Journey', '/leadership#our-journey'],
          ['Training Methodology', '/training-methodology'],
          ['Industry Experts', '/industry-expert-trainers'],
          ['Certifications and Awards', '/certifications-and-awards'],
          ['Why HR Remedy India', '/about#why-hr-remedy-india'],
          ['Industry Connections', '/industry-connections'],
          ['Gallery', '/gallery'],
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
          ['Free Student Tools', '/free-student-tools'],
          ['Placements', '/placements'],
          ['Student Success Stories', '/student-success-stories'],
          ['Compare Practical Training', '/compare'],
          ['Online training', '/online-training'],
          ['Classroom training', '/classroom-training'],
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
          ['About HR Remedy India', '/about'],
          ['Leadership & our story', '/leadership'],
          ['Training Methodology', '/training-methodology'],
          ['Our Industry Expert Trainers', '/industry-expert-trainers'],
          ['Industry connections', '/industry-connections'],
          ['Certifications & awards', '/certifications-and-awards'],
          ['Verify a certificate', '/verify-certificate'],
        ]),
      ],
    },
    { id: 'desk', label: 'Training desk column', kind: 'Links', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-grid > div:nth-child(5)', control: 'partial', codeNote: 'Phone and email come from the company record.', fields: [text('heading', 'Heading', 'Training desk', 40, { required: true }), linkItems('links', 'Links', [['Contact & location', '/contact'], ['Book counselling', '/counselling']], 6)] },
    { id: 'legal', label: 'Legal links', kind: 'Links', component: 'components/layout/SiteChrome.tsx', selector: 'footer.ftr .ftr-bottom', control: 'partial', codeNote: 'The copyright line and the motion preference control stay in code.', fields: [linkItems('links', 'Links', [['Privacy', '/privacy-policy'], ['Terms', '/terms'], ['Refunds', '/refund-policy'], ['Cancellation', '/cancellation-policy'], ['Grievance', '/grievance']], 8)] },
  ],
};

export const TEMPLATES: TemplateSpec[] = [home, header, footer, trainingIndex, category, programme, ...information, toolsIndex, ...tools, article, ...policies];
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
  { route: '/blog', label: 'Blog index', status: 'utility', reason: 'Lists published articles; heading copy is in code.' },
  { route: '/faq', label: 'FAQs', status: 'utility', reason: 'Lists published FAQs (FAQs screen).' },
  { route: '/classroom-training', label: 'Classroom training', status: 'utility', reason: 'Landing-style page rendered from the landing pages data.' },
  { route: '/online-training', label: 'Online training', status: 'utility', reason: 'Landing-style page rendered from the landing pages data.' },
  { route: '/practical-training/[slug]', label: 'Practical training landing pages', status: 'utility', reason: 'Edited as SEO landing pages (Pages screen).' },
  { route: '/search', label: 'Search results', status: 'utility', reason: 'Application page; noindex.' },
  { route: '/compare', label: 'Compare programmes', status: 'utility', reason: 'Application page using saved selections in the browser.' },
  { route: '/saved', label: 'Saved programmes', status: 'utility', reason: 'Application page using the browser’s storage.' },
  { route: '/verify-certificate', label: 'Verify a certificate', status: 'utility', reason: 'Transactional page; messages are application-controlled.' },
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
