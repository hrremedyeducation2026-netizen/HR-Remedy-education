import type { SupportContent } from './support-sections';
import { s } from './landing-course-guides';

const q = (question: string, a: string) => ({ q: question, a });

/** Day this text was written: the sitemap date of the pages below. */
const updated = '2026-12-30';
/** Text added after the first Search Console data (15 to 31 December 2026): it answers searches that the pages already appear for. */
const later = '2027-01-02';

const AICTE = { label: 'AICTE Approval Process Handbook 2024-27 (PDF)', url: 'https://aicte.gov.in/sites/default/files/APH%20Final.pdf' };
const LABOUR = { label: 'Government of India: the four Labour Codes, press release of 21 November 2025', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192463' };
const LABOUR_MH = { label: 'Labour Department of Maharashtra: Labour Codes', url: 'https://labour.maharashtra.gov.in/en/publication/new-labour-code' };

/**
 * Text added on 2026-12-30, merged into SUPPORT_CONTENT. It names topics that are part of a syllabus but that no page
 * mentioned, answers questions about awards that we do not offer, and gives short course pages an example of their own.
 * The rules in support-sections.ts apply. Facts about outside bodies were read at the listed source on that day.
 */
export const TOPIC_SUPPORT: Record<string, SupportContent> = {
  // ───────────────────────── Topic guides: where their facts come from ─────────────────────────
  '/digital-marketing-certification': {
    sources: [
      { label: 'Google Ads certifications', url: 'https://support.google.com/google-ads/answer/9702955' },
      { label: 'Google Skillshop', url: 'https://skillshop.withgoogle.com/' },
      { label: 'Google Analytics courses and certification', url: 'https://support.google.com/analytics/answer/15068052' },
      { label: 'Google Digital Marketing & E-commerce Certificate', url: 'https://grow.google/certificates/digital-marketing-ecommerce/' },
      { label: 'Meta certification', url: 'https://www.facebook.com/business/learn/certification' },
      { label: 'HubSpot Academy', url: 'https://academy.hubspot.com/' },
    ],
  },
  '/medical-coding-certification': {
    sources: [
      { label: 'AAPC: Certified Professional Coder', url: 'https://www.aapc.com/certifications/cpc' },
      { label: 'AAPC: Taking the CPC exam', url: 'https://www.aapc.com/certifications/cpc/taking-the-cpc-exam' },
      { label: 'AHIMA: Certified Coding Specialist', url: 'https://www.ahima.org/certification-careers/certifications-overview/ccs/' },
    ],
  },
  '/shrm-certification-india': {
    sources: [
      { label: 'SHRM: exam options and fees', url: 'https://www.shrm.org/credentials/certification/exam-options-fees' },
      { label: 'SHRM: eligibility criteria', url: 'https://www.shrm.org/credentials/certification/eligibility-criteria' },
      { label: 'SHRM: recertification', url: 'https://www.shrm.org/credentials/certification/recertification' },
      { label: 'HRCI: aPHRi', url: 'https://www.hrci.org/certifications/individual-certifications/aphri' },
      { label: 'HRCI: PHRi', url: 'https://www.hrci.org/certifications/individual-certifications/phri' },
      { label: 'HRCI: SPHRi', url: 'https://www.hrci.org/certifications/individual-certifications/sphri' },
    ],
  },
  '/hr-analytics-course': {
    updated: later,
    faqs: [
      q('What is HR analytics?', 'HR analytics uses staff data to answer a question from the business, for example why people leave one department more often than another. You collect the data, clean it, calculate a few figures and explain what they mean. The result is a recommendation that a manager can act on, and not only a chart.'),
    ],
  },
  '/clinical-research-course': {
    updated: later,
    faqs: [
      q('What is the eligibility for a clinical research course?', 'Our clinical research programmes usually suit graduates in life sciences, pharmacy, nursing, medicine and allied health. Employers set their own conditions for each role, so a counsellor looks at your degree, subjects and year of passing before you enrol. Work experience is not a general condition. If your degree is in another subject, ask first and pay later.'),
    ],
  },
  '/hplc-training-course-guide': {
    sources: [
      { label: 'LibreTexts Chemistry: high performance liquid chromatography', url: 'https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Supplemental_Modules_(Analytical_Chemistry)/Instrumentation_and_Analysis/Chromatography/High_Performance_Liquid_Chromatography' },
      { label: 'European Medicines Agency: ICH Q2(R2) Validation of analytical procedures', url: 'https://www.ema.europa.eu/en/ich-q2r2-validation-analytical-procedures-scientific-guideline' },
      { label: 'FDA: Q14 Analytical Procedure Development', url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q14-analytical-procedure-development' },
      { label: 'FDA: Data Integrity and Compliance With Drug CGMP', url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/data-integrity-and-compliance-drug-cgmp-questions-and-answers' },
    ],
  },
  '/computer-system-validation-training-guide': {
    sources: [
      { label: 'FDA: Part 11, Electronic Records; Electronic Signatures', url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/part-11-electronic-records-electronic-signatures-scope-and-application' },
      { label: 'European Commission: EudraLex Volume 4, with Annex 11', url: 'https://health.ec.europa.eu/medicinal-products/eudralex/eudralex-volume-4_en' },
      { label: 'European Commission: consultation on Chapter 4, Annex 11 and Annex 22', url: 'https://health.ec.europa.eu/consultations/stakeholders-consultation-eudralex-volume-4-good-manufacturing-practice-guidelines-chapter-4-annex_en' },
      { label: 'ISPE: GAMP 5 Guide, second edition', url: 'https://ispe.org/publications/guidance-documents/gamp-5-guide-2nd-edition' },
      { label: 'FDA: Computer Software Assurance', url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/computer-software-assurance-production-and-quality-management-system-software' },
    ],
  },
  '/courses-after-b-pharmacy': {
    sources: [
      { label: 'Pharmacy Council of India: M.Pharm Course Regulations, 2014 (PDF)', url: 'https://www.pci.nic.in/pdf/M.Pharm%20Regulations.pdf' },
      { label: 'Pharmacy Council of India: Pharm.D Regulations, 2008 (PDF)', url: 'https://www.pci.nic.in/pdf/PharmD_regu_2008.pdf' },
    ],
  },
  '/clinical-research-vs-pharmacovigilance': {
    sources: [
      { label: 'World Health Organization: pharmacovigilance', url: 'https://www.who.int/teams/regulation-prequalification/regulation-and-safety/pharmacovigilance' },
      { label: 'Indian Pharmacopoeia Commission: about PvPI', url: 'https://www.ipc.gov.in/PvPI/about.html' },
      { label: 'European Medicines Agency: ICH E6 Good clinical practice', url: 'https://www.ema.europa.eu/en/ich-e6-good-clinical-practice-scientific-guideline' },
      { label: 'CDSCO: serious adverse events in clinical trials', url: 'https://cdsco.gov.in/opencms/opencms/en/Clinical-Trial/SAE/' },
    ],
  },
  '/clinical-sas-course-guide': {
    sources: [
      { label: 'SAS: Clinical Trials Programming exam', url: 'https://www.sas.com/en_us/certification/credentials/foundation-tools/clinical-trials-programming.html' },
      { label: 'SAS India: Academy for Clinical Programming', url: 'https://www.sas.com/en_in/training/programs/academy-clinical-programming.html' },
      { label: 'SAS OnDemand for Academics', url: 'https://www.sas.com/en_us/software/on-demand-for-academics.html' },
      { label: 'CDISC: SDTM', url: 'https://www.cdisc.org/standards/foundational/sdtm' },
      { label: 'CDISC: ADaM', url: 'https://www.cdisc.org/standards/foundational/adam' },
    ],
  },
  '/hrms-training-guide': {
    sources: [
      { label: 'SAP Learning: human capital management', url: 'https://learning.sap.com/products/human-capital-management' },
      { label: 'SAP Learning: certification', url: 'https://learning.sap.com/certifications' },
      { label: 'Workday: training and certifications', url: 'https://www.workday.com/en-us/services/training-certifications.html' },
    ],
  },
  '/corporate-hr-training-programs': {
    sources: [{ label: 'Government of India, SHe-Box: questions and answers on the Act of 2013', url: 'https://shebox.wcd.gov.in/faq' }],
  },

  // ───────────────────────── HR ─────────────────────────
  '/practical-hr-training': { related: ['/corporate-hr-training-programs', '/shrm-certification-india'] },
  '/hr-certification-courses': { related: ['/shrm-certification-india'] },
  '/hr-courses': {
    updated: later,
    related: ['/corporate-hr-training-programs', '/hrms-training-guide'],
    faqs: [
      q('What is an HR course?', 'An HR course teaches the work of a human resources department: hiring people, keeping their records, running payroll, following labour law and supporting employees until they leave. A degree explains the theory. A practical HR course adds the tasks, such as screening a CV, checking a payslip or preparing a joining file.'),
      q('What should an HR course syllabus include?', 'Look for five parts: recruitment, HR operations and records, payroll with statutory compliance, labour law, and policies with employee relations. Each part should name a task that you complete yourself. Excel belongs in every syllabus, and some add an HR system or Power BI. Ask for the hours per module, because a long list of topics can hide very little practice.'),
    ],
  },
  '/digital-hr-training': { related: ['/hrms-training-guide'] },
  '/payroll-training-pune': { related: ['/global-payroll-certification', '/blog/payroll-career-path'] },
  '/payroll-course': { related: ['/blog/payroll-career-path'] },
  '/hr-courses-for-freshers': { related: ['/blog/hr-interview-questions-for-freshers', '/blog/what-does-an-hr-generalist-do', '/blog/practical-training-vs-theory'] },
  '/hr-generalist-training-pune': {
    updated: later,
    related: ['/blog/what-does-an-hr-generalist-do'],
    sections: [
      s('HR generalist or PG Diploma in HRM: how they differ', [
        'Both begin with the same everyday work: recruitment, HR operations, payroll with statutory compliance, labour laws and POSH. The generalist programme stops there. The PG Diploma in Human Resource Management continues with HR analytics, performance management, HR business partnering and AI in HR.',
        'Choose the generalist programme if you need working skills for a first HR role or already have a management degree. Choose the diploma if you want one longer programme that also prepares you for reporting and strategy work.',
      ]),
      s('Recruitment practice for IT and non-IT roles', 'The steps are the same for every vacancy: requisition, job description, sourcing, screening, interviews, offer. What changes is how you read the requirement.', [
        'IT role: learn which skills belong together. A CV that lists Java, Spring Boot and MySQL describes one kind of developer. A CV with thirty unrelated tools needs a question.',
        'Non-IT role: location, shift, language and salary often decide more than keywords',
        'Boolean search: (Java OR Kotlin) AND “Spring Boot” NOT trainer finds developers and leaves out teachers',
        'Screening call: ask about one recent task in detail, then the notice period and the expected salary',
      ]),
    ],
    faqs: [
      q('What skills does an HR generalist need?', 'Four groups of skills matter. Knowledge: recruitment steps, payroll basics and labour law. Tools: Excel, email and an HR system. People skills: listening, explaining a rule calmly and keeping things confidential. Order: dates, files and follow-ups. Freshers can show the last two from college or an earlier job, and learn the first two in training.'),
      q('Can I take HR generalist training online?', 'Yes. The programme runs as live online sessions as well as in the Baner classroom. You practise with the same Excel files and hand in the same assignments.'),
      q('Is there a separate IT recruitment course?', 'No. Recruitment is the first module of the programme, and hiring for technical roles is practised within it. The certificate names the full programme.'),
    ],
  },
  '/pgdhrm-syllabus': {
    updated,
    related: ['/hr-generalist-training-pune', '/mba-vs-pgdm-in-hr', '/shrm-certification-india'],
    sections: [
      s('Labour laws and the four Labour Codes', [
        'The labour law module is an overview for HR staff, not a law course. It covers wages, working hours, leave, social security, contract labour and the records that a company must keep.',
        'The subject has changed. Four Labour Codes took effect on 21 November 2025 and bring together 29 central laws. Each state also makes its own rules, so an HR executive has to check which rules apply in the state where people work. Older books and notes still describe the earlier Acts. When you study, always ask for the date of the material.',
      ]),
      s('POSH: what HR staff need to know', 'POSH stands for the prevention of sexual harassment at work. The diploma teaches the basics that every HR executive needs.', [
        'What the law calls sexual harassment, with examples of conduct at work',
        'The duties of the employer and the rights of employees',
        'The Internal Committee and the path of a complaint',
        'Confidentiality, and the interim measures that a committee can recommend',
        'What you may say, and to whom, when someone comes to you with a complaint',
      ]),
      s('Learning and development, engagement and organisational development', 'These three are not separate courses. You meet them in different parts of the diploma.', [
        'Learning and development: finding training needs, planning a training calendar and keeping training records, as part of HR administration',
        'Employee engagement: activities, the HR calendar and communication, also in HR administration. Reading survey results belongs to HR analytics.',
        'Organisational development: change management, culture and leadership, in the HR business partner module',
      ]),
    ],
    faqs: [
      q('Will I receive a separate POSH or labour law certificate?', 'No. Both are taught within the PG Diploma in Human Resource Management, and the completion certificate names the diploma programme.'),
    ],
    sources: [LABOUR, LABOUR_MH],
  },
  '/mba-vs-pgdm-in-hr': {
    updated: later,
    sections: [
      s('Online, executive and corporate PGDM: what the names mean', 'The word in front of PGDM tells you how it is taught or for whom. It does not tell you whether the programme is approved.', [
        'PGDM: a full-time programme of at least 21 months after a bachelor’s degree. The institute needs approval from AICTE.',
        'Executive PGDM: shorter, 15 or 18 months, for people with at least five years of managerial or supervisory experience',
        'Online PGDM: a separate permission is needed for online or distance teaching. Approval for the classroom programme is not enough.',
        'Corporate PGDM: not a category of its own in the AICTE handbook. Ask what the company partner does, and check the approval as for any other PGDM.',
      ]),
      s('How to shortlist PGDM colleges in Pune', 'Pune has many management institutes, so remove the unsuitable ones first. We do not offer a PGDM ourselves and do not rank colleges.', [
        'Look up the institute on the AICTE website and note the programme name, the intake and the year of approval',
        'Ask for the HR subjects in the second year, not only the brochure title “PGDM in HR”',
        'Ask which companies came for HR roles last year and how many HR students were placed',
        'Speak to two students from the HR group, without staff in the room',
        'Compare the total cost, including hostel, exams and refund rules',
      ]),
    ],
    faqs: [q('Which HR course makes sense after an MBA in HR?', 'One that adds practice in a subject your degree only described. Payroll, HR analytics and HR audit are common choices, because you work with files and numbers. If you already have HR experience, compare business partnering or the executive programme in advanced HR practices.')],
    sources: [AICTE],
  },
  '/hr-audit-certification': {
    updated,
    sections: [
      s('An audit question from start to finish', [
        'Take an invented company with 120 employees. The auditor asks a simple question: does every employee have a signed appointment letter? The HR manager says yes. The auditor picks 12 files at random. Ten have a signed letter, one has an unsigned copy and one has none.',
        'The finding is not “HR is careless”. A useful finding states what was tested, what was found and what it could cause: 2 of 12 files had no signed letter, so terms such as notice period could be disputed. The action has an owner and a date. In the next audit, the same test shows whether the action worked.',
      ]),
    ],
  },
  '/master-certification-in-performance-management-system': {
    updated: later,
    faqs: [q('What is PMS in HR?', 'PMS stands for performance management system. It is the yearly cycle in which a company sets goals, follows progress, gives feedback, reviews results and links them to development and pay. The form and the software are only tools. The system works when managers and employees agree early on what good work looks like.')],
    sections: [
      s('A weak goal and a better one', [
        'An invented recruiter has the goal “improve hiring”. At the end of the year the manager says it was not achieved, and the recruiter says it was. Both are right, because nobody defined the goal.',
        'A better version: fill eight sales positions by 30 September, each within 35 days, with at least seven people still employed after three months. Now there is a number, a date and a check on quality. The last part matters, because a recruiter who is measured only on speed will hire quickly and badly.',
      ]),
      s('Three signs that a review system is in trouble', 'You learn to look for these before you redesign a form.', [
        'Almost everybody receives the same rating',
        'Employees hear about a problem for the first time in the annual review',
        'Managers complete all their forms on the last evening',
      ]),
    ],
  },
  '/executive-master-certification-in-advanced-hr-practices': {
    updated,
    sections: [
      s('Salary benchmarking with a small sample', [
        'Salary benchmarking belongs to the work on pay and total rewards. Here is the idea with invented figures. A company pays its payroll executives 26,000 rupees a month. Five comparable jobs in the same city pay 24,000, 27,000, 29,000, 30,000 and 45,000.',
        'The average is 31,000, but one job pulls it up. The middle value is 29,000 and describes the market better. Before you recommend a rise, you check the job with 45,000: it may include a team or a night shift. Matching the job comes before comparing the pay.',
      ]),
      s('Who gets most from this programme', [
        'The parts on HR analytics, business partnering, total rewards, audit and performance management assume that you know how an HR department works. People with some HR experience will find examples from their own work in every part. If you are new to HR, begin with a generalist or diploma programme.',
      ]),
    ],
  },

  // ───────────────────────── Clinical research ─────────────────────────
  '/clinical-trials-course': {
    updated,
    sections: [
      s('ICH-GCP: the standard behind every trial', [
        'Good Clinical Practice (GCP) is the international standard for designing, running, recording and reporting trials with people. It protects the participants and makes the results reliable. The guideline comes from the International Council for Harmonisation (ICH) and has the number E6.',
        'The current revision is E6(R3). The European Union has applied its principles and Annex 1 since 23 July 2025. Annex 2, on newer trial designs, follows there on 15 January 2027. Older study notes describe R2, so check which revision your material uses.',
      ]),
      s('Is this an ICH-GCP certification?', [
        'No. GCP is taught as part of the clinical research theory, and our completion certificate names the programme. An employer or trial sponsor may ask for a separate GCP certificate. Ask which ones they accept before you pay for one.',
      ]),
    ],
    sources: [
      { label: 'ICH: guidelines, including E6(R3)', url: 'https://ich.org/guidelines-products/' },
      { label: 'European Medicines Agency: ICH E6 Good clinical practice', url: 'https://www.ema.europa.eu/en/scientific-guidelines/ich-e6-good-clinical-practice' },
    ],
  },
  '/pg-diploma-in-clinical-research': {
    updated,
    related: ['/pharmacovigilance-courses', '/medical-writing-course', '/clinical-research-courses-pune'],
    faqs: [
      q('Does the PG diploma in clinical research include pharmacovigilance?', 'Yes. Pharmacovigilance is module 4 of 7, after clinical data management and before regulatory affairs. The certificate names the PG Diploma in Clinical Research and does not add pharmacovigilance to the title.'),
      q('Is there an advanced diploma in clinical research?', 'We do not offer an award with that name. After the PG diploma you can go deeper with a practical programme in one area, such as pharmacovigilance, data management or medical writing.'),
    ],
  },
  '/pharmacovigilance-courses': {
    updated: later,
    related: ['/pharmacovigilance-course-pune', '/clinical-research-vs-pharmacovigilance', '/blog/pharmacovigilance-career-guide'],
    faqs: [
      q('Do you teach Argus Safety or another safety database?', 'No. You practise with sample safety case forms and get an overview of the medical dictionaries. Safety databases are licensed to companies, and new staff are usually trained on their employer’s system. Learn the case process first: it is the same in every database.'),
      q('Do you offer a PG diploma in pharmacovigilance?', 'No. There are two ways to study it with us: the practical programme in pharmacovigilance, or the PG Diploma in Clinical Research, where it is one of seven modules. If an advert asks for a PG diploma in this exact subject, ask the employer whether other training is accepted.'),
    ],
  },
  '/regulatory-affairs-course': {
    updated: later,
    sections: [
      s('Regulatory affairs courses in Pune', [
        'The Pune classroom is in Baner, and the same programme also runs as live online sessions. It suits pharmacy and life-science graduates who want to work on dossiers, labels and approvals and not at the laboratory bench.',
      ], [
        'Want one subject: take the regulatory affairs programme with its four modules',
        'Want to see the whole field first: take the PG Diploma in Clinical Research, where regulatory affairs is module 5 of 7',
        'Work in production or quality already: you know the documents of Module 3, so ask for the parts on submissions and lifecycle changes',
        'Bring to the first visit: your degree, your subjects, your year of passing and two job adverts you find interesting',
      ]),
    ],
    faqs: [q('Do you offer a PG diploma in regulatory affairs?', 'No. Regulatory affairs is a practical programme of its own and also module 5 of the PG Diploma in Clinical Research. Both lead to a completion certificate from HR Remedy India. For a university award in this subject, look at pharmacy colleges and universities.')],
  },
  '/medical-coding-course': { related: ['/medical-coding-certification'] },
  '/medical-coding-training': { related: ['/medical-coding-certification'] },
  '/medical-coding-course-pune': {
    updated: later,
    related: ['/medical-coding-certification'],
    faqs: [
      q('Is this a medical billing course?', 'No. Medical coding turns diagnoses, procedures or side effects into standard codes. Medical billing uses codes to claim payment from an insurer or a patient. We teach coding with a focus on the clinical research dictionaries, and billing is not a module.'),
      q('Can I take a CPC certification course with you in Pune?', 'No. CPC is a credential of AAPC, an outside body, and you take its exam with AAPC. Our course teaches medical coding and ends with our own completion certificate. Our guide to medical coding certification compares CPC with other credentials.'),
    ],
  },
  '/clinical-research-course-pune': {
    updated: later,
    faqs: [q('Is there a clinical research course in Pune with 100 per cent placement?', 'Be careful with that promise, because no institute decides whom an employer hires. We offer placement assistance: CV preparation, interview practice and job-portal guidance. If an institute advertises full placement, ask how many learners joined, how many were hired and for which roles, and ask to speak to two of them.')],
  },
  '/clinical-research-courses-for-life-science-graduates': {
    updated: later,
    related: ['/clinical-research-vs-pharmacovigilance', '/courses-after-b-pharmacy'],
    faqs: [
      q('Which clinical research course suits a biotechnology graduate?', 'Clinical trials and clinical data management are good starting points, because you already know study design and careful records. Choose pharmacovigilance if you liked pharmacology or immunology. The PG diploma lets you see all areas before you decide.'),
      q('Can a microbiology graduate work in clinical research?', 'Yes. Microbiology helps with infection studies, laboratory reports and medical terms. You will work with documents and data more than at a bench. If you want to stay in a laboratory, compare the quality control side of pharma as well.'),
    ],
  },
  '/clinical-data-management-course': {
    updated: later,
    related: ['/clinical-sas-course-guide', '/clinical-data-management-course-pune'],
    faqs: [q('Which software is used in clinical data management?', 'Companies collect trial data in electronic data capture (EDC) systems such as Medidata Rave or the clinical products of Oracle and Veeva. In this programme you work with sample electronic case report forms and Excel. It does not include access to those systems or a certificate from their makers.')],
  },
  '/clinical-data-management-courses': { related: ['/clinical-sas-course-guide', '/clinical-data-management-course-pune'] },
  '/pharmacovigilance-practical-training': {
    updated: later,
    related: ['/pharmacovigilance-course-pune', '/clinical-research-vs-pharmacovigilance'],
    sections: [
      s('The path of one safety case', 'The four modules follow a case from its arrival to the report.', [
        'Arrival: a doctor, a patient, a study site or a journal article reports a side effect',
        'Triage: is the information sufficient, how serious is the event and how soon must it be reported?',
        'Duplicate check: the same event is often reported by two people',
        'Data entry and coding: facts go into fixed fields, and medical terms get a dictionary code',
        'Narrative: a short text tells what happened, in the order of time',
        'Medical review and reporting: a physician assesses the case, and it goes to the authority within the deadline',
        'Follow-up: open questions go back to the person who reported',
      ]),
      s('Accuracy and speed: how the work is judged', [
        'Teams in drug safety measure two things: whether a case was sent on time and whether it was right the first time. That is why training should include correcting a case that contains mistakes, and not only filling in empty forms.',
        'Good preparation costs nothing. Learn common medical abbreviations, read the side-effect section of a pack leaflet and write three sentences about it without copying.',
      ]),
    ],
  },
  '/clinical-trials-practical-training': {
    updated: later,
    related: ['/clinical-trials-course', '/clinical-research-vs-pharmacovigilance', '/clinical-sas-course-guide'],
    sections: [
      s('What you look for in a trial file', 'The programme uses sample protocols and checklists for the trial master file. A trial file proves that the study was run as planned. These papers come up again and again.', [
        'Ethics committee approval: does its date lie before the first participant joined?',
        'Signed consent forms: the right version, signed and dated by the participant',
        'Delegation log: which member of the team may do which task, and from what date',
        'Source records: the hospital notes or laboratory reports behind each entry in the case report form',
        'Product accountability: how many packs arrived, were handed out and came back',
        'Monitoring reports: what the monitor found and whether the site put it right',
      ]),
      s('Site, sponsor or contract research organisation?', [
        'Trial work is spread over three kinds of employer. A site is the hospital or clinic that sees the participants. The sponsor is the company or institute that is responsible for the study. A contract research organisation (CRO) takes over tasks for sponsors, such as monitoring or data management.',
        'The site is the place to learn how a study feels in practice. A CRO shows you several studies and stricter routines. Adverts seldom explain the difference, so check the employer’s website before you apply.',
      ]),
    ],
  },
  '/regulatory-affairs-practical-training': {
    updated: later,
    related: ['/regulatory-affairs-course'],
    sections: [
      s('What a regulatory team does after approval', 'Many learners think of the first application only. For a product on the market, most of the work comes later.', [
        'A new supplier or a changed step in production: check whether the authority must approve it first',
        'A new side effect: update the product information and the pack leaflet',
        'The end of the approval period: prepare the renewal on time',
        'A question from the authority: collect answers from production, quality and medical teams, and reply by the date given',
        'A sale in another country: compare what that country asks for with the dossier you already have',
      ]),
      s('Skills that matter in this job', [
        'The work is reading, comparing and planning. You need patience with long documents, a good sense of dates and the confidence to ask a production manager for a missing certificate. Clear English matters, because the answer to an authority has to be short and complete.',
        'The programme works with sample dossiers and published guidance documents. Practise finding one requirement in a guideline and writing it in a sentence that a colleague can follow.',
      ]),
    ],
  },
  '/medical-writing-practical-training': {
    updated: later,
    sections: [
      s('Medical writing for clinical trials', 'One study needs several documents, and each has its own reader. These are the ones a medical writer meets most often.', [
        'Protocol: the plan of the study, for investigators and ethics committees',
        'Investigator’s brochure: what is known about the product so far',
        'Informed consent form: for participants, in plain language',
        'Patient narratives: a short history of each serious event',
        'Clinical study report: the methods and results, for the authorities',
        'Plain-language summary: the result for people without medical training',
      ]),
      s('How one document gets written', [
        'The writer first collects the sources: the protocol, the statistical tables and earlier reports. Then comes an outline, which the team agrees on before anybody writes sentences. Draft, review and correction follow, usually more than once. Before release, a second person checks every number against its source.',
        'That is why the programme has a module on review and editing. Much of a writer’s week goes into comments, versions and checks.',
      ]),
    ],
    related: ['/medical-writing-course'],
  },
  '/medical-writing-course': {
    updated: later,
    sections: [
      s('Medical writing for medical devices', [
        'Devices need documents too, from a thermometer to a heart valve. Writers work on clinical evaluation reports, which collect the evidence that a device is safe and does its job, on clinical investigation plans and on instructions for use. The reader of the last one may be a nurse in a hurry, so every step has to be short and clear.',
        'The four modules of our programme do not list device documents separately. The skills carry over: finding sources, building an argument from evidence and checking numbers. Ask the training desk if device writing is your goal.',
      ]),
    ],
  },
  '/clinical-research-courses': { related: ['/clinical-research-courses-pune', '/medical-writing-course'] },

  // ───────────────────────── Digital marketing ─────────────────────────
  '/practical-digital-marketing-training': { related: ['/digital-marketing-certification', '/content-writing-course', '/corporate-hr-training-programs'] },
  '/digital-marketing-course': {
    updated: later,
    related: ['/digital-marketing-certification', '/content-writing-course'],
    faqs: [q('What is digital marketing?', 'Digital marketing is everything a business does online to find customers and keep them: its website, search engines, paid ads, social media, email and messages. Each channel has its own job. Search reaches people who already look for something, and social media reaches people who do not know you yet. The results can be measured, and that is why numbers are part of the job.'), q('How do I choose a digital marketing course?', 'Start with the job or the business goal, and compare syllabuses against it. Check that you will work in real tools, build at least one campaign plan and get comments on it. Ask who teaches, which version of each tool is used and what the certificate says. Ask for the total fee and the refund rules in writing.'), q('Is this a diploma or PG diploma in digital marketing?', 'No. It is a three-month practical programme, and you receive a completion certificate. If a job or a visa needs a diploma, ask which awarding bodies are accepted before you choose any course. If you need skills and work samples, compare the syllabus instead.')],
  },
  '/digital-marketing-course-online': {
    updated,
    faqs: [q('Is there a self-paced digital marketing course?', 'No. Our online programme has live classes at fixed times and a trainer who checks your work. A self-paced course suits people whose hours change every week. A live class suits people who learn better with a date to work towards.')],
  },
  '/digital-marketing-course-pune': {
    updated,
    sections: [
      s('Coming from Wakad, Kothrud or Hadapsar', [
        'We have one classroom in Pune, in Baner, and no branches in other parts of the city. Wakad is the closest of the three. From Kothrud, travel once at the hour of your class before you decide. Hadapsar lies on the other side of the city, so most people there will be better off with the live online batch.',
        'The syllabus, the assignments and the certificate are the same in both modes. If you want to see the centre first, come for a counselling visit and then study from home.',
      ]),
    ],
  },
  '/digital-marketing-course-syllabus': {
    updated,
    related: ['/content-writing-course', '/digital-marketing-certification'],
    sections: [
      s('Building a website in WordPress', 'Module 2 is about the website, because every campaign sends people to a page. You learn to build and improve a simple site. You do not become a web developer.', [
        'A domain, hosting, an SSL certificate and a content delivery network, and what each one does',
        'Pages in WordPress with the Elementor editor: home, services and contact',
        'A landing page for one campaign, with one clear action',
        'Mobile first: check the page on a phone before you check it on a laptop',
        'Heatmaps and A/B tests: see where visitors stop, change one thing, compare',
      ]),
      s('E-commerce and marketplace marketing', 'Module 10 looks at selling products online. Your own shop and a marketplace need different work.', [
        'Your own shop: a store in Shopify or WooCommerce with products, payment and shipping',
        'Amazon: listings, and the choice between shipping yourself and using Amazon’s warehouses',
        'Product pages: titles, photos and descriptions that answer a buyer’s questions',
        'Advertising: shopping ads and a shop on Facebook and Instagram',
        'Abandoned carts: a polite reminder at the right time',
      ]),
      s('Preparing for freelance work', [
        'The last module covers freelancing: a profile on platforms such as Upwork and Fiverr, a proposal, a portfolio and the first talk with a client. It ends with mock interviews for people who prefer a job.',
        'A proposal gets better when it names the client’s problem. “I can do SEO at low cost” says nothing. “Your three service pages have the same title, so Google has to guess which one to show. I would start there” shows that you have looked.',
      ]),
    ],
  },
  '/digital-marketing-course-with-ai': {
    updated,
    related: ['/content-writing-course', '/digital-marketing-certification'],
    sections: [
      s('Marketing automation and CRM', 'Automation means that a customer’s action starts the next message. The course treats it together with email and lead generation.', [
        'Groups: divide contacts by interest and behaviour',
        'Series: write a welcome or reminder sequence in a tool such as Mailchimp or Zoho',
        'Lead scoring: decide which contact the sales team should call first',
        'CRM: keep every contact, note and next step in one place',
        'Connections: pass a form entry from one tool to another without copying it by hand',
      ]),
      s('WhatsApp marketing', [
        'WhatsApp belongs to the mobile marketing and automation topics. You set up a business profile, plan quick replies and broadcast lists, and see how chatbots and the business platform work for larger companies.',
        'The first rule is permission. A coaching class that messages 2,000 strangers annoys them and risks being blocked. The same class can write to 60 parents who asked for the exam timetable.',
      ]),
      s('Marketing to other companies (B2B)', [
        'There is no separate B2B module, but several topics apply directly: LinkedIn pages, lead forms, webinars, lead scoring and CRM. The difference is time and people. A buyer of office software compares for months and has to convince a manager, so useful documents and patient follow-up work better than discounts.',
      ]),
    ],
  },
  '/social-media-marketing-course-pune': {
    updated: later,
    sections: [
      s('A content week you could plan in class', 'The example is invented: a bakery in Aundh wants more orders for birthday cakes. Five posts, each with a job to do.', [
        'Monday: a short video of a cake being finished, to stop the thumb',
        'Tuesday: a price list with sizes, to answer the question that every customer sends',
        'Thursday: a customer’s photo, used with permission, to build trust',
        'Friday: a story with a poll on two flavours, to start a conversation',
        'Saturday: an order reminder with a phone number and the last time to call',
      ]),
      s('What to measure, and what to ignore', [
        'Followers look good in a report but say little about orders. In the measurement module you follow reach, engagement and conversions. For the bakery that means messages, calls and orders that began on social media.',
        'Compare posts with the same job. A video for new people and a price list for buyers should not be judged by the same number.',
      ]),
    ],
  },
  '/seo-course-pune': {
    updated: later,
    sections: [
      s('What you practise in the SEO course in Pune', 'The six modules lead to one project: an SEO audit and a 90-day plan for a sample website.', [
        'Keyword work: group search terms by what the searcher wants, and give each group one page',
        'Page work: rewrite a title, a heading and a description, and add useful internal links',
        'Technical checks: find pages that Google cannot reach, slow pages and errors in the sitemap',
        'Local SEO: see what a business in Pune needs for searches with “near me” or a part of the city',
        'Reporting: read clicks, impressions and positions in Search Console and explain them to a client',
      ]),
      s('Classroom in Baner or live online', [
        'The classroom is at our Baner centre. The live online batch has the same modules and the same project. In both, you work in your own browser with Search Console, Analytics, keyword tools and WordPress, so bring a laptop.',
        'The advanced track is part of the programme. If you already do SEO at work, tell the training desk what you have done, and ask which sessions will be new to you.',
      ]),
    ],
    faqs: [
      q('Do I need coding for the SEO course?', 'No. You learn to read the parts of a page that matter for search, such as titles, headings and links. Changes to code are usually made by a developer, and you learn how to describe them.'),
      q('Can I learn only SEO, without the full digital marketing course?', 'Yes. SEO is a programme of its own. If you also want paid ads, social media and email, compare it with Digital Marketing with AI, where SEO is one of the subjects.'),
      q('How long does it take to rank a website?', 'Nobody can promise a date. New pages often need months, and results depend on competition, content and links from other websites. In the course you learn to show progress with Search Console data and not with promises.'),
    ],
  },
  '/seo-course': {
    updated,
    related: ['/content-writing-course', '/digital-marketing-certification', '/blog/seo-interview-questions'],
    sections: [
      s('GEO and AEO: optimising for AI answers', [
        'GEO means generative engine optimisation and AEO means answer engine optimisation. Both describe the wish to appear in AI answers. We teach the topic within SEO and not as a separate course, for a simple reason: Google says that optimising for its AI features is still SEO.',
        'Google’s guide also names things you do not need for its search: a special file for AI systems, text cut into tiny pieces or pages rewritten for machines. It asks for pages that can be crawled and indexed, and for original content that a reader cannot find everywhere. Other AI services have their own rules, so test your pages there too.',
      ]),
    ],
    sources: [{ label: 'Google Search Central: guide to AI features', url: 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide' }],
  },
  '/affiliate-marketing-course': {
    updated,
    sections: [
      s('Follow one affiliate sale', [
        'An invented blogger reviews three water purifiers. A reader clicks the link to the second one and buys it for 12,000 rupees. The shop recognises the link and pays the agreed commission, say 4 per cent, which is 480 rupees. If the reader returns the purifier, the commission is usually cancelled.',
        'Now do the sums. If 200 people read the review, 20 click and one buys, the page earns 480 rupees for 200 readers. To earn more, the blogger can find more readers, write a more helpful comparison or choose a better product. In the course you learn to see which of the three is the real problem.',
      ]),
      s('What an honest review contains', 'Readers come back to people they can trust.', [
        'A clear note, near the top, that the links earn a commission',
        'What you tested yourself and what you only read',
        'One reason not to buy each product',
        'The date of the last price check',
      ]),
    ],
  },

  // ───────────────────────── Data science ─────────────────────────
  '/python-course-pune': {
    updated,
    sections: [
      s('A first useful script', [
        'Imagine a folder with 12 attendance files, one for each month. Each file has the columns name, date and hours. By hand you would open every file and copy the totals. In Python you write a loop that reads the files, joins them with Pandas and adds up the hours for each person. It takes about ten lines.',
        'Then the real work begins. One file spells a name differently, and one has “8 hrs” where a number should be. You learn to look at the data first, repair it with a rule and check the total against a figure you know. That habit is worth more than any single command.',
      ]),
      s('Python for analysis or for software development?', [
        'This programme is about working with data: files, tables, small tools and automation. It does not cover web frameworks or mobile apps. If you want to become a software developer, choose a course that says so. If you work with spreadsheets and want to do the same work faster and with fewer mistakes, this is the right direction.',
      ]),
    ],
  },
  '/data-analytics-course-pune': {
    updated,
    sections: [
      s('One question, four tools', [
        'An invented bakery with three shops asks why its profit fell in June. In SQL you pull the sales of each shop. In Excel you check the numbers and find that one shop has no entries for four days. In Python you join sales with ingredient prices. In Power BI you show the result: sales were stable, but the price of butter rose and only one shop changed its own prices.',
        'The answer is one sentence for the owner, not twenty charts. The course uses each tool where it is strongest and asks you to finish with that sentence.',
      ]),
      s('Do you need mathematics?', [
        'You need averages, percentages and the patience to ask what a number means. The course teaches the statistics you need, such as samples and spread, with small tables that you can check by hand. A commerce or arts graduate who enjoys spreadsheets can follow it.',
      ]),
    ],
  },
  '/machine-learning-course-pune': {
    updated,
    sections: [
      s('Why a model with a high score can be useless', [
        'Take 1,000 invented card payments, of which 10 are fraud. A model that always answers “no fraud” is right 990 times. It sounds excellent and catches nobody.',
        'So you ask better questions. Of the 10 fraud cases, how many did the model find? Of the payments it stopped, how many were really fraud? A bank that blocks honest customers loses them. A bank that misses fraud loses money. Choosing the right measure is part of building the model, and it is a common interview question.',
      ]),
      s('What to know before you start', 'A short preparation makes the first weeks much easier.', [
        'Basic Python: lists, loops, functions and reading a file',
        'Tables in Pandas: filter, group and join',
        'School statistics: average, spread and a simple graph',
        'If this is new to you, begin with the Python programme and come back',
      ]),
    ],
  },
  '/artificial-intelligence-course-pune': {
    updated,
    sections: [
      s('Sorting customer messages: a small AI project', [
        'An invented travel company receives 300 messages a day. Some are complaints, some are booking questions and some are thanks. The project is to sort them so that complaints are answered first.',
        'You begin without AI: a list of words such as “refund” and “late”. It works for half of the messages. Then a customer writes “Great, another delay”, and the word list files it under thanks. This is where language models help, and also where you must check them. At the end you compare both methods on the same 100 messages and decide whether the extra cost is worth it.',
      ]),
      s('AI, machine learning, deep learning or generative AI?', 'We have a separate programme for each. Choose by what you want to do.', [
        'Artificial intelligence: an overview with language, chatbots and learning agents',
        'Machine learning: predictions from tables of data',
        'Deep learning: neural networks for images, text and recommendations',
        'Generative AI: using text and image models well at work',
      ]),
    ],
  },
  '/deep-learning-course': {
    updated,
    sections: [
      s('Reading a training curve', [
        'You train an invented model to tell ripe mangoes from unripe ones. After five rounds it is right on 82 of 100 training photos and 80 of 100 new photos. After thirty rounds it is right on 99 training photos, but only on 74 new ones.',
        'The model has begun to remember the photos and has stopped learning about mangoes. You could stop earlier, add photos taken in different light or use a smaller network. In the course you draw this curve for your own models and learn to act on it.',
      ]),
      s('When a simpler method is the better choice', 'Deep learning needs many examples and computing time. Ask these questions first.', [
        'Is the data a table with a few thousand rows? Classical machine learning is often as good and easier to explain.',
        'Are there images, sound or long texts? Here neural networks have a clear advantage.',
        'Does somebody have to understand every single decision? Then a simple model may be required.',
      ]),
    ],
  },
  '/generative-ai-course-pune': {
    updated,
    sections: [
      s('The same request, asked twice', [
        'First try: “Write an email about the delay.” The tool writes four polite paragraphs that fit any company and explain nothing.',
        'Second try: “Write to a customer whose order of 40 chairs will arrive on 18 March instead of 11 March. The reason is a transport strike. Offer part delivery of 20 chairs. Eighty words, no excuses.” Now the draft is nearly ready. The model did not become cleverer. It received the facts. Most of the skill in prompting is knowing your own work well enough to describe it.',
      ]),
      s('What should never go into a prompt', 'Agree on these rules before a team starts to use AI tools.', [
        'Names, phone numbers, salaries or medical details of real people',
        'Passwords, contracts and unpublished figures',
        'A question whose answer nobody will check, when a mistake would harm someone',
      ]),
    ],
  },

  // ───────────────────────── Entrepreneurship ─────────────────────────
  '/business-startup-course-pune': {
    updated,
    sections: [
      s('Break-even on the back of an envelope', [
        'An invented tiffin service sells a meal for 120 rupees. Food, packing and delivery cost 75 rupees, so 45 rupees remain from each meal. Rent, gas and a helper cost 36,000 rupees a month. Divide 36,000 by 45: the service needs 800 meals a month before it earns the first rupee. That is about 31 meals on each of 26 working days.',
        'Can one kitchen cook that many? Are there that many customers within three kilometres? These two questions decide more than the logo. You do this sum for your own idea early in the programme.',
      ]),
      s('Proprietorship, partnership, LLP or private limited?', 'The programme compares the four forms. These questions help you to choose one with your adviser.', [
        'Am I alone, or are there partners who share decisions?',
        'What happens to my own savings if the business owes money?',
        'Will I look for investors later?',
        'How much paperwork can I handle each year?',
      ]),
    ],
  },
  '/small-business-training': {
    updated,
    sections: [
      s('Profit on paper, no money in the bank', [
        'An invented printing shop makes a profit of 40,000 rupees in May. On 1 June the owner cannot pay the paper supplier. How is that possible? Two large customers will pay after 60 days, and the shop bought paper for three months because it was cheap.',
        'The shop is not failing. It has a cash problem. It can ask for part payment in advance, buy smaller amounts and send invoices on the day of delivery. The programme teaches owners to look at cash every week and at profit every month.',
      ]),
      s('Numbers a small business should know by heart', 'You need a notebook or a simple sheet, not special software.', [
        'What remains from each sale after direct costs',
        'The fixed costs of a month',
        'How much customers owe you, and since when',
        'The number of customers who came back',
      ]),
    ],
  },
  '/entrepreneurship-training-program': {
    updated,
    sections: [
      s('A plan for the first 90 days', 'A business plan becomes useful when it says what you do next week. For an invented home-cleaning service it might look like this.', [
        'Days 1 to 15: talk to 20 households and write down what they pay today',
        'Days 16 to 30: clean five homes at a trial price and measure the time',
        'Days 31 to 60: set the final price, choose the legal form with an adviser and find two helpers',
        'Days 61 to 90: aim for 15 regular customers and compare the real costs with the plan',
      ]),
      s('Job, freelancing, shop or start-up?', [
        'Early in the programme you compare these paths, because they need different amounts of money and patience. A freelancer sells hours and can begin next week. A shop needs stock and a place. A start-up looks for a model that can grow fast and may earn nothing for a long time. None of them is better. Trouble begins when somebody plans a shop and spends money like a start-up.',
      ]),
    ],
  },
  '/startup-india-scheme-course': {
    updated,
    sections: [
      s('Recognition, registration and funding are three different things', 'People often mix these up when they talk about Startup India.', [
        'Registration: you create the business, for example as a private limited company or an LLP',
        'Recognition: you apply to the government to be recognised as a start-up. Conditions apply, for example on the age and the turnover of the business.',
        'Funding: neither step brings money by itself. Loans and seed support have their own applications.',
      ]),
      s('Before you apply', 'Rules change, so read the current conditions on the official Startup India portal and prepare these points.', [
        'One paragraph that explains what is new about your product or service',
        'The registration certificate and the details of the founders',
        'Evidence that you have begun: a prototype, a pilot customer or a website',
        'The benefits you really need, because each one has its own process',
      ]),
    ],
    sources: [{ label: 'Government of India: revised startup recognition framework, 5 February 2026', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2224069' }],
  },
  '/training/entrepreneurship/start-up-india-learning-programme': {
    updated,
    sections: [
      s('Ten conversations before you build anything', [
        'An invented founder wants to make an app that reminds people to take medicine. Friends say it is a great idea. Friends always do. So the founder asks ten older people a different question: “Tell me about the last time you forgot a tablet.”',
        'Seven use the alarm on their phone and are content. Three say that their real problem is running out of tablets. Now the founder has a better idea than an app for reminders, and has spent nothing but one week.',
      ]),
      s('Your first team member', 'Early hires shape a start-up. The programme looks at these decisions.', [
        'Which work do you do badly or too slowly yourself?',
        'Do you need a partner who shares the risk, an employee or a freelancer for one task?',
        'What do you write down on the first day about money, ownership and leaving?',
      ]),
    ],
  },

  // ───────────────────────── Pharmaceutical ─────────────────────────
  '/pharmaceutical-management-course': {
    updated,
    sections: [
      s('MBA, PGDM, PG diploma or certificate in pharmaceutical management', 'The names sound alike, but different bodies stand behind them. Decide which award you need before you compare fees.', [
        'MBA: a two-year university degree. Choose it if an employer or a later course asks for a master’s degree.',
        'PGDM: at least 21 months, at an institute with AICTE approval. Look for a pharmaceutical or healthcare specialisation in the approved programme.',
        'PG diploma: the length and the value depend on who awards it. Ask for the name of the awarding body in writing.',
        'Certificate programme: a few months, built around one job. Our four pharma programmes are of this kind.',
      ]),
      s('Looking for an MBA or PGDM in Pune?', [
        'We do not award degrees or a PGDM, in Pune or online, so check colleges directly. Ask whether pharma is a full specialisation or two optional subjects, which companies offer internships and whether the approval covers the campus you would attend.',
        'Some students add a short practical programme before or during a degree, for example to understand territory planning or batch records before an internship.',
      ]),
    ],
    sources: [AICTE],
  },
  '/pharma-sales-and-marketing-course': {
    updated,
    faqs: [
      q('Is this a PG diploma in pharmaceutical marketing?', 'No. It is a three-month programme with a completion certificate from HR Remedy India. For a diploma or degree in pharmaceutical marketing, look for a university or an approved institute.'),
      q('Does the course cover digital marketing for pharma?', 'Digital promotion is one topic among the promotional strategies, next to detailing, sampling and work with key opinion leaders. For search, social media and analytics in depth, compare the Digital Marketing with AI programme.'),
      q('Does it cover the pharmaceutical supply chain?', 'It covers the distribution side: wholesalers, stockists, chemists and hospital supply. Procurement, warehousing and cold-chain logistics are not separate subjects here.'),
    ],
  },
  '/qa-qc-course-in-pune': {
    updated: later,
    related: ['/hplc-training-course-guide', '/computer-system-validation-training-guide'],
    faqs: [
      q('What is the difference between QA and QC?', 'Quality control (QC) tests the product: raw materials, samples from production and the finished batch. Quality assurance (QA) looks after the system: procedures, training, records, audits and the decision to release a batch. QC finds a fault in a sample. QA makes sure that the fault is investigated and does not come back.'),
    ],
  },
  '/pharma-courses-pune': { updated: later, related: ['/courses-after-b-pharmacy'] },
  '/qc-qa-training-for-pharma': {
    updated: later,
    related: ['/hplc-training-course-guide', '/computer-system-validation-training-guide', '/courses-after-b-pharmacy'],
    sections: [
      s('GMP, GLP and GCP: which one applies where?', 'The three names look alike, but they belong to different stages of a medicine. This programme teaches GMP.', [
        'GLP, good laboratory practice: for safety studies in the laboratory, before a medicine is tested in people',
        'GCP, good clinical practice: for clinical trials with people. It belongs to our clinical research programmes.',
        'GMP, good manufacturing practice: for making and testing the product. The World Health Organization describes it as the part of quality assurance that keeps production and control consistent.',
      ]),
    ],
    sources: [{ label: 'World Health Organization: good manufacturing practices', url: 'https://www.who.int/teams/health-product-policy-and-standards/standards-and-specifications/norms-and-standards/gmp' }],
    faqs: [
      q('Will I get a GMP certificate?', 'Good manufacturing practice is part of the syllabus, and the completion certificate names the quality programme. It is not a GMP certificate for a factory. Authorities issue such certificates for a manufacturing site after an inspection, not to students.'),
      q('Does the course cover validation?', 'Yes, as a concept: calibration and validation when a laboratory is set up, and validation protocols with the GMP topics. Computer system validation and the validation of analytical methods are not separate topics.'),
      q('Are ISO quality standards part of the course?', 'Yes. The ISO 9000 topics cover documentation, audits and the evaluation of packaging material. The course does not qualify you as an ISO lead auditor.'),
      q('Is this a PG diploma in pharmaceutical quality assurance?', 'No. It is a three-month programme in quality control and quality assurance with a completion certificate from HR Remedy India.'),
    ],
  },
};
