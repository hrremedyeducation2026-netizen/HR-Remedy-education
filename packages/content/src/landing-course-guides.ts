import type { LandingPage } from '@hrri/shared';
import { keywordPath } from './paths';

const UPDATED = '2026-12-29';

/**
 * Course guide pages added on 2026-12-29. One keyword = one page; the title and the H1 are the keyword. Facts come only
 * from the published programme records: no fees, no unpublished durations, no placement numbers and no laboratory or
 * software access that is not confirmed. Every worked example uses invented sample data and says so.
 */

const VENUE = 'Classroom batches run from the training centre at 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045.';
const FEES = 'Fees and batch dates depend on the programme and mode. A counsellor gives you both when you enquire, and asking costs nothing.';
const CERT = 'After the training and assessments you receive a programme completion certificate from HR Remedy India. It is a training certificate, not a university degree or a licence from an outside body.';
const SUPPORT = 'Placement assistance covers CV preparation, interview practice and job-portal guidance. It does not promise a job or a salary.';
const CR_WHO = 'Learners are usually life-science, pharmacy, nursing, medical and allied-health graduates. Employers set their own requirements for each role, so a counsellor checks your degree before you enrol.';
const PHARMA_WHO = 'B.Pharm, M.Pharm, D.Pharm, B.Sc and M.Sc graduates can apply, as can people already working in pharma. A counsellor confirms eligibility for the programme you choose.';

const s = (heading: string, body: string | string[], bullets?: string[]) => ({ heading, body: [body].flat(), ...(bullets ? { bullets } : {}) });

interface Draft {
  description: string;
  eyebrow: string;
  lead: string;
  programmes: string[];
  sections: LandingPage['sections'];
  faqs: [string, string][];
  related: string[];
}
const make = (categorySlug: string) => (keyword: string, d: Draft): LandingPage => {
  const local = / in Pune$/.test(keyword);
  return {
    path: keywordPath(keyword),
    type: local ? 'location' : 'guide',
    intent: local ? 'local' : 'commercial',
    ...(local ? { location: 'pune' } : {}),
    categorySlug,
    programmeSlugs: d.programmes,
    status: 'published',
    seo: { title: keyword, description: d.description, h1: keyword, primaryKeyword: keyword.toLowerCase(), secondaryKeywords: [] },
    hero: { eyebrow: d.eyebrow, lead: d.lead },
    sections: d.sections,
    faqs: d.faqs.map(([q, a]) => ({ q, a })),
    related: d.related,
    updatedAt: UPDATED,
  };
};
const hr = make('hr');
const cr = make('clinical-research');
const dm = make('digital-marketing');
const pharma = make('pharmaceutical');

const HR: LandingPage[] = [
  hr('HR Courses for Freshers', {
    description: 'HR courses for freshers, matched to the first job you want: recruiter, HR executive or payroll executive. Includes a sample hiring task and joining checklist.',
    eyebrow: 'Your first HR role',
    lead: 'As a fresher you do not need to choose an HR career for life. You need to choose a first job and a course that teaches its daily work. This page compares three common first roles and lets you try a small task from each.',
    programmes: ['pg-diploma-hrm', 'payroll', 'digital-hr'],
    sections: [
      s('Three first jobs in HR', 'Read what each person does on an ordinary day and notice which one you would enjoy.', [
        'Recruiter: searches job portals, calls candidates, arranges interviews and follows up offers. It suits people who like talking and quick results.',
        'HR executive: collects joining documents, keeps employee files, answers questions and tracks attendance. It suits organised people who like helping others.',
        'Payroll executive: checks attendance, works out salaries and deductions and prepares payslips. It suits careful people who like numbers.',
      ]),
      s('Which course fits which job', [
        'The PG Diploma in Human Resource Management covers all three roles. It moves through recruitment, core HR, payroll, statutory compliance and labour law, then adds analytics, performance management and business partnering. It asks for more time than a single certification, so request the month-by-month schedule of the current batch before you join.',
        'The Advanced Payroll Management certification goes straight to pay. Commerce graduates often like it because it uses skills they already have. Digital HR training is about the software side: applicant tracking, employee records and self-service portals.',
      ]),
      s('Try a recruitment task', [
        'Here is an invented vacancy: a customer support executive in Pune, Marathi and English, one year of experience, able to join in 30 days. Three sample CVs arrive. The first has two years of experience but a 90-day notice period. The second has eleven months of experience and speaks both languages. The third has the right experience but does not mention languages.',
        'A beginner often rejects the second CV for one missing month and forgets to ask the third candidate about languages. A better answer is to call the second and third candidates, ask one clear question each and record the first as available later. Shortlisting is about asking, not only filtering.',
      ]),
      s('A joining-day checklist', 'This is typical of the paperwork an HR executive handles for each new employee.', [
        'Signed offer letter and completed joining form',
        'Copies of identity, address and education documents',
        'Bank details and nomination forms passed to payroll',
        'Entry in the employee master and attendance system',
        'Induction plan with the name of the person who will meet the new employee',
      ]),
      s('Joining as a fresher', [
        'Graduates and postgraduates from any stream can apply, with or without an MBA, and no HR experience is needed. A counsellor confirms the entry requirement for each programme.',
        'You can attend in the classroom in Baner, Pune, or through live online sessions. Bring a laptop if you can, because much of the practice uses Excel.',
        SUPPORT,
      ]),
    ],
    faqs: [
      ['Which HR course should a fresher take first?', 'Take the PG diploma if you want the full range of HR work, or the payroll certification if you already know you prefer numbers. If you cannot decide, speak to a counsellor before you pay for anything.'],
      ['Can a B.Com or B.Sc graduate start in HR?', 'Yes. HR teams hire from many streams. Commerce graduates often start in payroll, while graduates from other streams often start in recruitment or HR operations.'],
      ['Is English important for a first HR job?', 'You need to write clear emails and speak to candidates with confidence. Practise short messages and phone calls during the course, because interviewers notice both.'],
    ],
    related: ['/hr-courses', '/hr-training-pune', '/pg-diploma-in-hr', '/payroll-course', '/hr-training-online-classes'],
  }),

  hr('MBA vs PGDM in HR', {
    description: 'MBA vs PGDM in HR explained simply: who awards each qualification, what to check before you apply and where a short practical HR course fits in your plan.',
    eyebrow: 'A qualification decision',
    lead: 'An MBA and a PGDM can both lead to an HR career, but they are awarded in different ways. This guide explains the difference, the checks to make before you pay and what a practical training certificate can and cannot do.',
    programmes: ['pg-diploma-hrm', 'hr-business-partner', 'analytics'],
    sections: [
      s('The difference in one minute', 'Both usually take two years and both can include an HR specialisation. The main difference is the awarding body.', [
        'MBA: a master’s degree awarded by a university, or by a college affiliated to one. The university sets the syllabus and conducts the examinations.',
        'PGDM: a post graduate diploma in management awarded by an institute in its own name. Institutes need approval from the All India Council for Technical Education (AICTE) to offer it.',
        'PG diploma or certificate in HR: a shorter training programme from a training provider. It is neither an MBA nor a PGDM.',
      ]),
      s('Checks to make before you apply', 'Ask for documents, not spoken assurances, and verify them on the official website of the body concerned.', [
        'For an MBA: is the university recognised by the University Grants Commission (UGC), and is this college affiliated to it for this course?',
        'For a PGDM: does the institute have AICTE approval for this programme in the current academic year?',
        'If you plan a PhD or a government job: does the PGDM have equivalence to an MBA from the Association of Indian Universities (AIU)?',
        'For either: which HR subjects are taught, who teaches them and which companies offered HR roles to last year’s students?',
      ]),
      s('When each choice makes sense', [
        'An MBA suits people who want a university degree that is easy to explain anywhere, including for further study. A PGDM suits people who have found an approved institute whose syllabus and recruiters match their goal. The name of the qualification matters less than the quality of the particular institute.',
        'Neither one is required for every HR job. Many entry roles ask for a graduate who can run a hiring process, keep records and handle payroll inputs. Read ten job adverts for the role you want and count how many of them name an MBA or PGDM.',
      ]),
      s('Where practical HR training fits', [
        'We do not offer an MBA or a PGDM. Our PG Diploma in Human Resource Management is a practical training programme with a completion certificate from HR Remedy India. It suits graduates who want working skills soon, and MBA or PGDM students who want practice that their course does not give them.',
        'It does not replace a degree where an employer or a university asks for one. Decide first whether you need the qualification, the skills or both.',
      ]),
      s('A simple way to decide', 'Write down your answers to these four questions before you compare institutes.', [
        'Does the job or course I want next name a degree as a condition?',
        'Can I study full time for two years, or do I need to earn sooner?',
        'What will the full cost be, with accommodation and lost salary?',
        'Which HR tasks can I already do, and which ones do interviewers keep asking about?',
      ]),
    ],
    faqs: [
      ['Is a PGDM equal to an MBA?', 'Not automatically. A PGDM is a diploma, and only programmes with AIU equivalence are treated as equal to an MBA for purposes such as doctoral study. Check the current AIU list for the institute and the programme.'],
      ['Which is better for HR, MBA or PGDM?', 'Neither is better in every case. Compare the approval, the HR syllabus, the teachers and the HR recruiters of the exact institutes you are considering.'],
      ['Is your PG diploma in HR the same as a PGDM?', 'No. It is a practical training programme and does not carry AICTE approval as a PGDM. We say this clearly so that you can choose the right route.'],
      ['Can I do practical HR training along with an MBA?', 'Yes. Students often add payroll, recruitment or HR analytics practice during or after an MBA. A counsellor can suggest a schedule that fits your timetable.'],
    ],
    related: ['/pg-diploma-in-hr', '/hr-courses', '/hr-courses-for-freshers', '/hr-certification-courses'],
  }),

  hr('HR Analytics Course in Pune', {
    description: 'HR analytics course in Pune with Excel and Power BI, taught in a Baner classroom. See a sample headcount exercise and what to set up on your laptop first.',
    eyebrow: 'Excel and Power BI · Baner, Pune',
    lead: 'This is the classroom route for people in Pune who want to work with HR data. You learn to clean a sheet, build a dashboard and explain what it means, with a trainer beside you when a formula or a chart goes wrong.',
    programmes: ['analytics'],
    sections: [
      s('What you work on in class', 'The programme has ten modules. The first half builds the thinking; the second half builds the reports.', [
        'HR metrics: hiring, attrition, absenteeism and cost, each with one agreed definition',
        'From describing what happened to predicting what may happen next',
        'Excel: cleaning data, PivotTables and an HR dashboard',
        'Power BI: connecting HR data, building visuals and publishing a report',
      ]),
      s('A headcount exercise to try', [
        'Imagine an invented company with 200 employees on 1 April. During the month 14 people join and 10 leave. Closing headcount is 204, and average headcount is 202. Monthly attrition is 10 divided by 202, or a little under five in every hundred.',
        'Now look closer. Suppose 8 of the 10 leavers worked in one support team of 40. The company figure looks calm, but one team has lost a fifth of its people in a month. In class you learn to split a total like this before anyone draws a conclusion from it.',
      ]),
      s('Prepare your laptop before the first class', 'Ten minutes of preparation saves an hour of the first session.', [
        'Check that a desktop version of Excel opens and that PivotTables work',
        'Power BI Desktop runs on Windows. If you use a Mac, ask the training desk what to do',
        'Keep some free disk space and carry your charger',
        'Revise basic formulas such as SUM, IF and COUNTIF',
        'Do not bring real employee data. The practice uses sample data',
      ]),
      s('Coming to the Baner centre', [
        VENUE,
        'If you want to see the room first, ask for a counselling visit. Weekday and weekend timings depend on the batch, so confirm yours before you plan travel or leave.',
      ]),
      s('Who this suits, and what you receive', [
        'HR executives, MBA HR students and managers who present numbers to leadership are the usual learners. You do not need Power BI experience, because it is taught after the Excel modules.',
        CERT,
      ]),
    ],
    faqs: [
      ['Is Power BI taught in the Pune HR analytics course?', 'Yes. Two modules cover Power BI for HR: one on connecting data and one on building and publishing reports. Excel analysis and dashboards come first.'],
      ['Can I attend some HR analytics sessions online?', 'The programme also runs as live online sessions. If you want to mix the two, ask before you enrol, because it depends on the batch.'],
      ['How long does the Pune course take?', 'The duration depends on the batch, so it is not listed here. The training desk will give you the session plan with the fee.'],
    ],
    related: ['/hr-analytics-course', '/hr-courses-in-pune', '/hr-training-pune', '/payroll-training-pune'],
  }),

  hr('Payroll Course', {
    description: 'Payroll course for HR and commerce graduates: salary structures, PF, ESIC, PT, TDS and settlements. Follow a sample employee from attendance to payslip.',
    eyebrow: 'From attendance sheet to payslip',
    lead: 'A payroll course should leave you able to produce something: a correct payslip, a register that balances and an answer when an employee asks why the net pay changed. This page shows how that work is built up.',
    programmes: ['payroll', 'global-payroll', 'compensation-benefits'],
    sections: [
      s('From attendance to payslip: a sample month', [
        'Meet an invented employee with a monthly gross salary of 30,000 rupees in a 30-day month. The attendance sheet shows two days of leave without pay.',
        'Pay for the month is therefore 30,000 divided by 30 and multiplied by 28, which gives 28,000. Next come the deductions that apply to this employee, such as provident fund and professional tax, and any tax to be held back. What remains is the net pay, and each step appears as its own line on the payslip.',
        'The arithmetic is short. The skill lies in checking the inputs: was the leave approved, did the salary change mid-month, is this person covered by the scheme you are deducting for?',
      ]),
      s('What the payroll course covers', 'The Advanced Payroll Management certification has four modules.', [
        'Salary structuring: CTC, gross pay, net pay, earnings and deduction heads',
        'Statutory deductions: Provident Fund, ESIC, Professional Tax and TDS on salary',
        'Payroll processing: attendance and leave inputs, the monthly run, checks, payslips and registers',
        'Settlements and bonus: full-and-final settlement and bonus calculation',
      ]),
      s('What you produce', 'The main project is a payroll for 25 sample employees with the statutory reports that go with it. By the end you have your own set of working files.', [
        'A salary structure that adds up to the agreed CTC',
        'A monthly register with new joiners, leavers and unpaid leave',
        'Payslips that match the register line by line',
        'A full-and-final settlement with each item explained',
      ]),
      s('Payroll training, certification and management: what the names mean', [
        'These phrases are used for the same kind of learning. Training usually means the practice, certification means that you are assessed and receive a certificate, and payroll management means running the whole monthly cycle rather than one calculation. The Advanced Payroll Management programme covers all three.',
        'The certificate is issued by HR Remedy India on completing the training and assessments. It is not a government licence, and no licence is needed to work as a payroll executive.',
      ]),
      s('Who should take it', [
        'Commerce and HR graduates, HR and accounts executives and owners who run their own payroll are the usual learners. Classes run in Pune and as live online sessions.',
        'Rates and limits for statutory schemes change. You learn where to check the current rule and how to update a sheet, rather than memorising a number that may be out of date next year.',
        FEES,
      ]),
    ],
    faqs: [
      ['Is payroll a good career for a commerce graduate?', 'It can be. Payroll sits between HR and accounts, so commerce graduates already know part of the language. Employers set their own requirements for each vacancy.'],
      ['Which software is used in the payroll course?', 'Calculations are done in Excel so that you understand each step. Payroll software is shown as a demonstration.'],
      ['Do payroll rules change after I finish the course?', 'Yes. Contribution limits and tax rules are revised from time to time, so check the official notification before you use a figure in a live payroll.'],
      ['Can I learn payroll without knowing accounts?', 'Yes. You need comfort with percentages and basic Excel. The accounting entries behind payroll are not the main subject.'],
    ],
    related: ['/payroll-training-pune', '/hr-courses', '/hr-certification-courses', '/hr-courses-for-freshers'],
  }),
];

const CR: LandingPage[] = [
  cr('Clinical Research Course Online', {
    description: 'Clinical research course online with live classes: how remote sessions run, a sample group review of a study record, what you need and how feedback works.',
    eyebrow: 'Live online classes',
    lead: 'Clinical research is learned by working on documents, and documents travel well. This page shows what an online learner does in a session, what to set up at home and which parts of the training need a separate conversation.',
    programmes: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance'],
    sections: [
      s('A group review, step by step', [
        'Picture a live session in which the trainer shares an invented study record. The consent form is dated 12 March, but the first blood sample is dated 11 March. Small groups read the record and write down what is wrong.',
        'Most groups notice the dates. The better question is what to do next. The group writes one factual sentence for the site, without guessing the reason and without changing the record. The trainer then compares the sentences from each group and explains which ones a study site could act on.',
      ]),
      s('What you need at home', 'You do not need special software to begin.', [
        'A laptop. A phone is too small for reading study documents',
        'A steady internet connection and a headset with a microphone',
        'A word processor and a spreadsheet program',
        'A quiet place, because you will be asked to speak and present',
      ]),
      s('How feedback and assessment work', [
        'You attend live, ask questions in the session and submit assignments. A trainer reviews them and tells you what to correct. Recordings help you revise a session, but they do not replace taking part in it.',
        'The certificate is the same for classroom and online learners. It is issued by HR Remedy India after you finish the training and assessments, and it is a training certificate rather than a degree.',
      ]),
      s('Courses you can take online', 'Each programme has its own page with the full module list.', [
        'PG Diploma in Clinical Research: seven subject areas, from trials to medical coding',
        'Clinical Trials: protocols, site visits, essential documents and close-out',
        'Clinical Data Management: form design, queries and database lock',
        'Pharmacovigilance: safety cases, narratives and reporting',
        'Medical Coding, Regulatory Affairs and Medical Writing',
      ]),
      s('Ask about the practical phase first', [
        'The PG diploma has about two months of theory followed by about four months of practical training. If you live outside Pune, ask how the practical phase will work for your batch and get the answer in writing before you enrol.',
        CR_WHO,
        FEES,
      ]),
    ],
    faqs: [
      ['Can clinical research be learned fully online?', 'The theory and the document work can. Site exposure cannot be copied on a screen, so ask how the practical phase of your programme is arranged before you choose the online mode.'],
      ['Is an online clinical research certificate valid for jobs?', 'Employers look at your degree, your skills and how you answer in the interview. Our certificate shows that you completed the training and assessments. It is not a government licence.'],
      ['What if I miss a live class?', 'Recorded support is available for revision, and you can bring your questions to a doubt-resolution session. Tell the training desk early if you expect to miss several classes.'],
    ],
    related: ['/clinical-research-course', '/clinical-research-courses', '/medical-coding-classes-online', '/pharmacovigilance-training-online', '/pg-diploma-in-clinical-research'],
  }),

  cr('Clinical Research Courses for Life Science Graduates', {
    description: 'Clinical research courses for life science graduates: compare trials, data management, drug safety and medical coding by starting skill and daily output.',
    eyebrow: 'B.Sc · M.Sc · B.Pharm · Biotechnology',
    lead: 'A life science degree opens several doors in clinical research, and each one leads to a different desk. Compare four areas by the skill you start with and the work you would hand over at the end of a day.',
    programmes: ['pg-diploma-clinical-research', 'clinical-trials', 'clinical-data-management', 'pharmacovigilance', 'medical-coding'],
    sections: [
      s('Four areas compared', 'Match your strongest habit with the output that sounds most satisfying.', [
        'Clinical trials: start with planning and communication. You hand over a completed visit file with every form signed and dated.',
        'Clinical data management: start with patience for tables. You hand over a clean list of data with open queries clearly worded.',
        'Pharmacovigilance: start with pharmacology and careful reading. You hand over a safety case with events in order and a short narrative.',
        'Medical coding: start with anatomy and medical terms. You hand over reported terms matched to standard dictionary terms.',
      ]),
      s('Using what your degree already taught you', 'Your subjects give you a head start in some areas. None of them closes the others.', [
        'Microbiology and biotechnology: laboratory documentation and study design will feel familiar',
        'Biochemistry and zoology: physiology helps with coding and safety cases',
        'Pharmacy: pharmacology and drug names help most in pharmacovigilance and regulatory work',
        'Botany and general science: data management rewards accuracy more than a particular subject',
      ]),
      s('After B.Pharm: a worked example', [
        'Take an imaginary B.Pharm graduate who enjoyed pharmacology and dislikes travel. Clinical trials would involve site visits, so it drops down the list. Pharmacovigilance uses drug knowledge at a desk, and regulatory affairs uses pharmacy law and documentation. The graduate tries a sample safety case and a sample dossier exercise, then chooses.',
        'Pharmacy graduates are eligible for the clinical research programmes. The same method works for other degrees: remove what you would not do daily, then test what is left.',
      ]),
      s('One subject or the full diploma', [
        'The PG Diploma in Clinical Research covers seven areas in one programme and suits graduates who want to see the whole field. A single programme goes deeper into one area and suits graduates who have already decided.',
        CR_WHO,
      ]),
      s('From here to your first application', [
        'Pick two areas and read five job adverts for each. Note the qualification they ask for and the words they repeat. Bring the list to a counselling session, where we can match it with the module plans.',
        SUPPORT,
      ]),
    ],
    faqs: [
      ['Can a B.Sc graduate join a clinical research course?', 'Yes, life-science graduates are among the usual learners. Tell the counsellor your subjects and your year of passing, because some employers ask for particular degrees.'],
      ['Is clinical research possible without laboratory experience?', 'Yes. Most entry roles in trials, data, safety and coding are document and computer based. Laboratory experience is useful background but not a condition for the training.'],
      ['Which clinical research area is best after M.Sc?', 'It depends on your subject and the work you enjoy. M.Sc graduates who like writing often look at medical writing and regulatory work as well as the four areas compared here.'],
    ],
    related: ['/clinical-research-course', '/clinical-research-courses', '/clinical-research-training-pune', '/pg-diploma-in-clinical-research', '/pharmacovigilance-and-clinical-data-management'],
  }),

  cr('Clinical Research Coordinator Course', {
    description: 'Clinical research coordinator course guide: what a coordinator does at a study site, which modules teach it and a sample visit day to plan for yourself.',
    eyebrow: 'Site coordination skills',
    lead: 'A clinical research coordinator keeps a study running at the hospital or clinic. Coordinator skills are taught inside our Clinical Trials programme and the PG diploma. There is no separate coordinator certificate, and this page shows which modules matter for the role.',
    programmes: ['clinical-trials', 'pg-diploma-clinical-research'],
    sections: [
      s('What a coordinator is responsible for', 'The coordinator works for the study site, under the investigator, and is often the person participants know best.', [
        'Checking possible participants against the entry criteria',
        'Supporting the consent process and filing signed forms',
        'Booking visits inside the allowed dates',
        'Completing study forms from the source record',
        'Preparing for monitoring visits and closing open queries',
      ]),
      s('Coordinator or clinical research associate?', [
        'The two titles are easy to confuse. A coordinator is based at one site and looks after participants, visits and records. A clinical research associate usually works for the sponsor or a research organisation, travels between sites and checks that each one follows the protocol.',
        'Many people start on the site side, because it teaches how a study really runs. Others begin in an office-based trial assistant role. Compare the travel and the contact with participants before you decide.',
      ]),
      s('Plan a visit day: a sample exercise', [
        'An invented study has three visits on the same morning. Participant A needs a fasting blood sample. Participant B is on the last permitted day of the visit window. Participant C has called to say there may be a side effect.',
        'A sensible order is to alert the investigator about participant C at once, take the fasting sample from A early so that the person can eat, and make sure B is seen today, because tomorrow would be a deviation. Then write down what was done and when. In training you learn to justify that order from the protocol.',
      ]),
      s('Modules that teach these skills', 'In the Clinical Trials programme, coordination runs through all four modules.', [
        'Trial design and protocols: phases, endpoints and eligibility criteria',
        'Site management: feasibility, initiation and participant visits',
        'Documentation: essential documents and source data',
        'Monitoring and close-out: preparing for visits and finishing the study',
      ]),
      s('Who can apply, and how to begin', [
        CR_WHO,
        'You can attend in the Baner classroom or join live online. The certificate names the programme you complete, for example Clinical Trials. If an employer asks for a specific good clinical practice certificate, check who must issue it before you enrol anywhere.',
      ]),
    ],
    faqs: [
      ['Do you award a clinical research coordinator certificate?', 'No separate coordinator certificate is awarded. You receive the completion certificate of the programme you take, and the coordinator tasks form part of its syllabus.'],
      ['Can a nurse become a clinical research coordinator?', 'Nursing graduates are among our usual learners, and experience with patients and records is valuable at a study site. Each hospital sets its own requirements.'],
      ['Does a coordinator need to travel?', 'Usually much less than a clinical research associate, because the coordinator is based at one site. Ask about travel in every interview, since some organisations cover several sites.'],
    ],
    related: ['/clinical-trials-course', '/clinical-research-course', '/pg-diploma-in-clinical-research', '/clinical-research-training-pune', '/clinical-research-courses-for-life-science-graduates'],
  }),

  cr('MSc in Clinical Research vs PG Diploma', {
    description: 'MSc in Clinical Research vs PG diploma compared by award, entry rules, time, research depth and career use, with questions to ask before you commit.',
    eyebrow: 'Degree or practical diploma',
    lead: 'One is a university degree and the other is a shorter, practical programme. The better choice depends on what you want to be allowed to do next. We offer a PG diploma and not an MSc, so this page keeps the two clearly apart.',
    programmes: ['pg-diploma-clinical-research'],
    sections: [
      s('Side by side', 'These points describe how the two routes usually differ. Always check the rules of the exact institution.', [
        'Award: an MSc is a master’s degree from a university. A PG diploma from a training provider is a certificate of completed training.',
        'Time: an MSc commonly takes two years. PG diplomas are shorter, often between several months and a year.',
        'Research depth: an MSc normally includes statistics, research methods and a dissertation. A diploma gives more of its time to working documents.',
        'Entry: an MSc asks for a relevant science degree and sometimes minimum marks or an entrance test. A diploma usually asks for a relevant degree.',
        'Further study: an MSc can lead towards a PhD. A training diploma is not a substitute for a master’s degree.',
      ]),
      s('Choose the MSc route if', 'Look at universities, and confirm that the degree is recognised, when one of these is true.', [
        'You want to teach, do academic research or apply for a doctorate',
        'You plan to study or work abroad where a master’s degree is asked for',
        'You can commit to full-time study and want a deep base in statistics',
      ]),
      s('Choose a PG diploma if', 'A practical diploma suits a different set of needs.', [
        'You already have a life-science or pharmacy degree and want working skills soon',
        'You want to try trials, data, safety, coding and writing before you specialise',
        'You are employed in healthcare and are moving towards research work',
      ]),
      s('What our PG diploma contains', [
        'The PG Diploma in Clinical Research covers seven areas: clinical research basics, clinical trials, data management, pharmacovigilance, regulatory affairs, medical writing and medical coding. It has about two months of theory and about four months of practical training.',
        'You receive a completion certificate from HR Remedy India. It is not a university award.',
      ]),
      s('Questions to ask either institution', 'Put these to a university and to a training provider, and compare the written answers.', [
        'Whose name is on the final certificate?',
        'How many hours will I spend working on study documents?',
        'What exactly happens in the practical or dissertation phase, and where?',
        'What is the full cost, including examination and travel costs?',
        'Can I speak to someone who finished last year?',
      ]),
    ],
    faqs: [
      ['Is a PG diploma equal to an MSc in clinical research?', 'No. An MSc is a university master’s degree. A PG diploma from a training provider shows completed practical training and does not give the same academic standing.'],
      ['Can I do a PG diploma after an MSc?', 'Yes. Some MSc graduates in microbiology, biotechnology or pharmacy take a diploma to learn trial documents, data queries and safety reporting.'],
      ['Which one do employers prefer?', 'It varies by role. Research and academic posts often ask for a master’s degree, while many operational roles focus on a relevant degree and practical understanding. Read current adverts for the role you want.'],
    ],
    related: ['/pg-diploma-in-clinical-research', '/clinical-research-course', '/clinical-research-courses-for-life-science-graduates', '/clinical-research-courses'],
  }),

  cr('Medical Coding Course Eligibility', {
    description: 'Medical coding course eligibility by background: pharmacy, nursing, life science and freshers. Includes a readiness check and how outside exams differ.',
    eyebrow: 'Can I join?',
    lead: 'There are two separate questions here: can you join a training course, and can you sit an outside examination? This page answers the first by background and shows you where to check the second.',
    programmes: ['medical-coding'],
    sections: [
      s('Eligibility by background', 'Our medical coding learners usually come from these groups.', [
        'Pharmacy graduates: drug names help with the medicine dictionary part of the course',
        'Nursing and allied-health graduates: you already read clinical notes',
        'Life-science graduates: anatomy and physiology are revised during the course',
        'Medical graduates: you know the terms, so your practice focuses on the coding rules',
        'Graduates from other streams: speak to a counsellor first, because employers often ask for a science or healthcare degree',
      ]),
      s('Medical coding for freshers: a readiness check', [
        'You do not need work experience to join. Try this invented line from a report: “Patient had shortness of breath and swelling of both ankles after starting the tablet.”',
        'Can you pick out the two events? Can you find the medical word for shortness of breath? Did you notice that the tablet is not named? If you found this interesting rather than tiring, you are ready to start. If the words were new, spend two weeks on basic anatomy and medical terms before the course begins.',
      ]),
      s('What the course starts with', [
        'The programme opens with clinical trial basics, medical terminology, anatomy and how diseases affect the body. After that come the MedDRA dictionary for medical events and the WHODD dictionary for medicines, with examples, queries and mock tests.',
        'That order means a fresher is not expected to know the dictionaries on the first day.',
      ]),
      s('Course entry is not exam eligibility', [
        'Professional coding credentials are awarded by outside bodies, which set their own rules on membership, experience and fees. Finishing our course does not award one of those credentials.',
        'If your target job names a credential, open the website of the body that issues it, read the current rules and note the exam format. Then ask us which parts of our syllabus help you prepare.',
      ]),
      s('Questions a fresher should ask', 'Take this list to any institute, including ours.', [
        'Which code sets or dictionaries will I practise on?',
        'Who marks my practice work, and how soon?',
        'Which degrees do employers in this area usually accept?',
        'What is included in the fee, and is any outside exam fee separate?',
      ]),
    ],
    faqs: [
      ['Can I do a medical coding course after B.Sc?', 'Yes, life-science graduates are eligible. If your B.Sc is in a subject such as physics or computer science, ask a counsellor how employers treat it before you join.'],
      ['How do I confirm that I am eligible?', 'Send the training desk your degree, your subjects and your year of passing. A counsellor confirms entry before you pay any fee.'],
      ['Do I need typing or computer skills?', 'You need basic computer skills and patience for detail. Accuracy matters more than typing speed when you begin.'],
      ['Can I join without a science degree?', 'Discuss it with a counsellor before you enrol. The terminology can be learned, but many coding employers ask for a life-science or healthcare background.'],
    ],
    related: ['/medical-coding-course', '/medical-coding-classes-online', '/medical-coding-course-pune', '/clinical-research-courses-for-life-science-graduates'],
  }),

  cr('Pharmacovigilance and Clinical Data Management', {
    description: 'Pharmacovigilance and clinical data management compared through two sample exercises, so you can choose drug safety or data work, or plan to study both.',
    eyebrow: 'Drug safety or trial data',
    lead: 'Both fields work with medical information, both need accuracy and both are open to life-science graduates. The difference is in the question you answer all day. Try two short exercises and see which one holds your attention.',
    programmes: ['pharmacovigilance', 'clinical-data-management', 'pg-diploma-clinical-research'],
    sections: [
      s('Exercise one: a drug safety case', [
        'An invented email reads: “My father took the new blood pressure tablet for four days and fainted on the fourth day. He is fine now.”',
        'Your output is a safety case. You list the reporter, the patient, the medicine and the event. You see that the name of the tablet, the patient’s age, the dose and any hospital visit are missing, and you write a short, polite follow-up question. Then you write two neutral sentences that tell the story in date order.',
      ]),
      s('Exercise two: a data review', [
        'An invented table lists five participants with a date of birth, a visit date and a pulse reading. One visit date is a Sunday, one pulse reading is 710 and one date of birth would make the participant four years old in a study for adults.',
        'Your output is a set of queries. The pulse of 710 and the date of birth each need a question to the site. The Sunday visit may be perfectly correct, so you check the site’s working days before you raise anything. Knowing what not to query is part of the skill.',
      ]),
      s('What the two exercises tell you', 'Think about which one you wanted to continue.', [
        'Pharmacovigilance deals with one person’s story at a time. It uses pharmacology, writing and judgement about seriousness and deadlines.',
        'Clinical data management deals with many records at once. It uses logic, consistency checks and clear, short questions.',
        'Safety teams report to regulators against fixed deadlines. Data teams work towards database lock, the point where a study’s data is final.',
      ]),
      s('Where the two teams meet', [
        'Serious events are recorded in both the safety database and the trial database, and the two must agree. Comparing them is called reconciliation. Someone who understands both sides finds the difference between “fainted” in one system and “dizziness” in the other, and knows whom to ask.',
        'This is why some learners study one area first and add the other later.',
      ]),
      s('How to study one or both', [
        'Pharmacovigilance and Clinical Data Management are two separate programmes, each with its own completion certificate. We do not run them as one combined certificate. The PG Diploma in Clinical Research includes a module on each, along with five other areas.',
        CR_WHO,
        FEES,
      ]),
    ],
    faqs: [
      ['Which is easier, pharmacovigilance or clinical data management?', 'Neither is easier for everyone. People who like reading and writing usually settle faster in drug safety, and people who like tables and rules usually settle faster in data management.'],
      ['Can I learn both together?', 'You can study them one after the other, or take the PG Diploma in Clinical Research, which has a module on each. A counsellor can compare the time each option needs.'],
      ['Do both jobs involve computers?', 'Yes. Safety cases and trial data are both handled in databases. In training you work on sample case forms, sample study forms and spreadsheets.'],
    ],
    related: ['/pharmacovigilance-courses', '/clinical-data-management-course', '/pg-diploma-in-clinical-research', '/clinical-research-courses-for-life-science-graduates'],
  }),
];

const DM: LandingPage[] = [
  dm('Digital Marketing Course', {
    description: 'Digital marketing course for beginners, students and working people: channels, duration, eligibility and one sample campaign from audience to final report.',
    eyebrow: 'Start with the whole picture',
    lead: 'A good first course shows how the channels work together before you specialise in one. Follow a sample campaign from choosing the audience to reading the report, then decide whether this is the work you want.',
    programmes: ['digital-marketing-with-ai', 'seo', 'google-ads', 'social-media-marketing'],
    sections: [
      s('One campaign from start to finish', [
        'Picture an invented bakery that wants more birthday-cake orders within five kilometres. First you define the audience: parents and office teams nearby who plan a few days ahead. Next you choose channels: local search for people who need a cake now, and Instagram for people who enjoy looking.',
        'Then you make a landing page with prices, photos and one order button. You run it for two weeks and track calls and orders. Say search brought 12 orders and Instagram brought 4, but the Instagram orders were larger. The report does not end with the numbers. It ends with a decision about what to change next.',
      ]),
      s('What the course covers', 'Digital Marketing with AI is the broad programme. It has 15 modules and takes three months.', [
        'Marketing basics, websites, landing pages and conversion',
        'Search engine optimisation and Google Ads',
        'Social media, Meta Ads, video and content writing',
        'Email, automation and lead generation',
        'Analytics, reporting and media planning',
        'AI tools for research, writing and design, with human checking',
      ]),
      s('Beginners, students and career changers', [
        'No coding or marketing background is needed. The programme is open to students, graduates, job seekers, business owners, working professionals and people returning after a career break.',
        'If you have just finished Class 12, ask a counsellor to confirm entry for the batch you want. Discuss whether to study digital marketing now or alongside your degree, because many employers still ask for graduation.',
      ]),
      s('Learning while you work', [
        'Working professionals should plan for more than the class hours. Practice, corrections and the project also need time each week. Ask the training desk for the current weekday and weekend timings and for the time that assignments usually take.',
        'Live online classes remove travel. Classroom batches run in Baner, Pune.',
      ]),
      s('Certificate, placement assistance and fees', [
        'You receive a digital marketing training certificate from HR Remedy India on completion. Certifications from Google, Meta or other platforms are separate. Those companies set the exams and award the credentials themselves.',
        SUPPORT,
        'The fee depends on the programme, batch and mode. The training desk shares the current amount and any instalment options when you ask.',
      ]),
    ],
    faqs: [
      ['How long is the digital marketing course?', 'Digital Marketing with AI is a three-month programme. The specialist courses in SEO, Google Ads, Meta Ads and social media have their own schedules, which a counsellor confirms.'],
      ['Can I join after Class 12?', 'Students are among our learners, and no coding is needed. Entry straight after Class 12 is confirmed by a counsellor, who will also discuss your degree plans with you.'],
      ['Is digital marketing practical or theoretical?', 'It is mostly practical. You plan campaigns, build pages, write content and read reports. The main project is a 30-day multichannel plan for a local business.'],
      ['Should I learn one channel or all of them?', 'Beginners usually do better with the broad course, because interviews ask how channels connect. If you already work in marketing, a single-channel course saves time.'],
    ],
    related: ['/digital-marketing-course-syllabus', '/digital-marketing-course-online', '/digital-marketing-course-pune', '/seo-course', '/social-media-marketing-course'],
  }),

  dm('Digital Marketing Course Syllabus', {
    description: 'Digital marketing course syllabus: all 15 modules, the work each one prepares you for and how the modules connect to the final 30-day campaign plan.',
    eyebrow: '15 modules · 3 months',
    lead: 'A syllabus is easier to judge when you can see what each part is for. Here are the 15 modules of the Digital Marketing with AI programme, grouped by the work they prepare you to do.',
    programmes: ['digital-marketing-with-ai'],
    sections: [
      s('Foundation: a brief and a website', 'You begin with the customer and with the place you will send them.', [
        'Module 1, digital marketing fundamentals: a short customer and channel brief',
        'Module 2, website design, user experience and conversion: basic pages built in WordPress, with a landing page',
      ]),
      s('Getting found: search and advertising', 'These modules teach you to reach people who are already looking.', [
        'Module 3, search engine optimisation: a keyword list grouped by intent, and an improved page',
        'Module 4, search advertising with Google Ads: a campaign structure with budget, keywords and ads',
        'Module 14, media planning and buying: a budget split across channels with reasons',
      ]),
      s('Being remembered: social, content and video', 'Here you learn to give people a reason to follow and return.', [
        'Module 5, social media marketing with Meta Ads: a monthly content calendar and an ad set',
        'Module 6, content marketing and copywriting: articles, captions and page copy',
        'Module 12, video marketing and YouTube SEO: a short script, a title and a thumbnail plan',
        'Module 13, mobile marketing: messages and pages that work on a small screen',
      ]),
      s('Turning interest into customers', 'These modules follow a person from the first click to a sale.', [
        'Module 7, email marketing and automation: a segmented list and a welcome series',
        'Module 10, e-commerce and marketplace marketing: a product listing that answers buyers’ questions',
        'Module 11, lead generation and funnels: a lead form with a follow-up path',
      ]),
      s('Tools, measurement and career', 'The remaining modules support everything above.', [
        'Module 8, AI tools and automation: drafts and designs made with AI, then checked and edited by you',
        'Module 9, analytics, tracking and reporting: a Google Analytics 4 report with Tag Manager basics',
        'Module 15, freelancing, personal branding and career preparation: a portfolio, a LinkedIn profile and mock interviews',
      ]),
      s('How the modules meet in the project', [
        'The main project is a 30-day multichannel campaign plan for a local business. It draws on the customer thinking of module 1, the keywords of module 3, the calendar of module 5, the budget split of module 14 and the reporting of module 9.',
        'When you compare this with another syllabus, ask the same question of each module: what will I have made when it ends? Tools change quickly, so the software shown in class can differ from one batch to the next.',
      ]),
    ],
    faqs: [
      ['How many modules are in the digital marketing syllabus?', 'There are 15 modules in the Digital Marketing with AI programme. They run from marketing fundamentals to portfolio and career preparation.'],
      ['Is WordPress part of the syllabus?', 'Yes, at a basic level. You learn to set up pages in WordPress and to build a landing page. It is not a web development course.'],
      ['Does the syllabus include AI tools?', 'Yes. One module is about AI tools, and AI is also used for research, content and optimisation in other modules. You learn to check facts, tone and accuracy before anything is published.'],
      ['Can I get the detailed syllabus?', 'Yes. Ask the training desk for the brochure, which lists the topics inside each module.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-online', '/seo-course', '/digital-marketing-course-pune'],
  }),

  dm('Digital Marketing Course Online', {
    description: 'Digital marketing course online with live classes: account setup, briefs, trainer feedback and scheduling explained, with a checklist to compare any course.',
    eyebrow: 'Live online training',
    lead: 'Digital marketing is done on a screen, so online learning suits it well, provided that someone checks your work. This page explains how you prepare your accounts, submit a brief and get feedback when you study from home.',
    programmes: ['digital-marketing-with-ai', 'performance-marketing', 'google-analytics', 'meta-ads'],
    sections: [
      s('Before the first class: set up your accounts', 'Use an email address that you will keep, and never share a password in class or in chat.', [
        'A Google account for Analytics, Search Console and Ads practice',
        'A Meta account with access to business tools',
        'A free design account for posts and thumbnails',
        'One folder for briefs, screenshots and reports, with clear file names',
        'Do not add a payment card to any ad account until the trainer explains spending limits',
      ]),
      s('How a brief moves from you to the trainer', [
        'You receive a task, for example a one-week plan for an invented yoga studio. You write the goal, the audience, one message and one way to measure it. You submit it, and the trainer returns comments such as “your goal has no number” or “this audience is too wide”.',
        'You then correct it and explain the change in the next session. That second version is where most of the learning happens, so do not skip it.',
      ]),
      s('Live classes, recordings and self-study', [
        'Sessions are live. You can ask questions, share your screen and see how others solved the same task. Recorded support is there for revision. This is not a self-paced video library, so choose a batch time that you can really attend.',
        'Plan a fixed weekly slot for practice as well. Two sessions of an hour each work better than one long evening before the deadline.',
      ]),
      s('How to judge any online course', 'Lists of the “best” online courses rarely explain their method. Check these points yourself.', [
        'Is a live person teaching, and can you ask questions?',
        'Who reviews your assignments, and what does a review look like?',
        'Which work will you have for a portfolio at the end?',
        'Is the certificate from the training provider or from an ad platform?',
        'What happens if you miss a week?',
      ]),
      s('Certificate and career support for online learners', [
        'Online learners receive the same training certificate from HR Remedy India as classroom learners, after they complete the course. Placement assistance means CV preparation, interview practice and job-portal guidance, without any promise of a job.',
        'The broad programme, Digital Marketing with AI, takes three months. Ask for the fee and the next online batch together, so that you can plan both.',
      ]),
    ],
    faqs: [
      ['Is the online digital marketing course live?', 'Yes. Classes are live sessions with a trainer. Recorded support helps you revise, but the course is built around taking part.'],
      ['Which devices can I use?', 'Use a laptop or desktop for the practice work. A phone is useful for checking how pages and ads appear, but it is not enough for the full course.'],
      ['Do I need money for advertisements while learning?', 'Do not spend anything until you have asked the trainer. Campaign planning can be practised without a live budget, and the training desk will explain how ad practice works in your batch.'],
      ['Can I move from the online to the Pune classroom batch?', 'Ask the training desk. It depends on the batches that are running and on how far you have reached.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus', '/social-media-marketing-course', '/seo-course'],
  }),

  dm('SEO Course', {
    description: 'SEO course overview: search intent, on-page, technical and local SEO, with a sample page check and advice on which search skills to learn first and why.',
    eyebrow: 'Classroom or live online',
    lead: 'SEO is the work of making a page the right answer to a search and easy for search engines to read. Check a sample page with us, learn what search intent means and see which skills to build first.',
    programmes: ['seo', 'digital-marketing-with-ai'],
    sections: [
      s('Check a page in five minutes', [
        'Take an invented page from a furniture shop. The title is “Home”, the heading is “Welcome” and the text says “best quality products”. A person searching for “study table for a small room” would never find it, and would not trust it if they did.',
        'You would name the page after the thing it sells, add sizes and photos of small rooms, answer whether it folds, and link to it from the tables category. Nothing here is a trick. You have simply made the page useful and clear.',
      ]),
      s('Intent: what the searcher really wants', 'Before you write a word, decide which of these the search belongs to.', [
        'To learn: “how to clean a wooden table” needs steps, not a price list',
        'To compare: “solid wood or engineered wood” needs a fair comparison',
        'To buy: “buy folding study table” needs price, stock and delivery details',
        'To visit: “furniture shop near me” needs an address, opening hours and a map',
      ]),
      s('What the SEO course covers', 'The programme has six parts and includes the advanced track.', [
        'Search fundamentals: how pages are crawled, indexed and ranked',
        'Keyword research: finding and grouping searches by intent',
        'On-page SEO: titles, headings, content and internal links',
        'Technical SEO: site structure, speed, sitemaps and structured data',
        'Off-page and local SEO: fair link building and local listings',
        'Reporting with Search Console and analytics',
      ]),
      s('Which skill to learn first', [
        'Start with intent and on-page work, because you can see the result of your own changes. Add technical SEO next. You do not have to be a programmer, but you should be able to tell why a page is not indexed or why it loads slowly.',
        'Local SEO matters if you will work with clinics, shops or institutes that serve one area. Link building comes last, once the pages deserve to be linked to.',
      ]),
      s('Project, certificate and mode', [
        'The project is an SEO audit and a 90-day plan for a sample website. It gives you something concrete to talk about in an interview.',
        'On completion you receive a digital marketing training certificate from HR Remedy India. Search engines do not license SEO professionals, so treat any promise of an official SEO licence with care. You can join live online or in the classroom in Pune.',
      ]),
    ],
    faqs: [
      ['Is coding needed for an SEO course?', 'No. You learn to read simple HTML such as titles, headings and links. Developers usually make the larger technical changes, and your job is to explain what is needed and why.'],
      ['How long does it take to learn SEO?', 'You can learn the basics in weeks, but judgement grows with practice on real pages. The training desk will confirm the schedule of the current batch.'],
      ['Does the SEO course include technical and local SEO?', 'Yes. Technical SEO is a part of its own, and local SEO is taught along with off-page work.'],
      ['Is SEO still useful now that AI answers searches?', 'Clear, accurate and well-organised pages help both readers and the systems that summarise them. If you want to practise with AI tools as well, compare the Digital Marketing with AI programme, which has a module on them.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus', '/digital-marketing-course-pune', '/digital-marketing-course-online'],
  }),

  dm('Social Media Marketing Course', {
    description: 'Social media marketing course covering Instagram, Facebook, LinkedIn, YouTube, influencers and measurement, with a sample one-week campaign calendar.',
    eyebrow: 'Plan · Create · Measure',
    lead: 'Posting every day is not a strategy. A social media marketing course teaches you to choose a channel, plan what to say, reply like a person and prove what worked. Here is what that looks like with a sample brand.',
    programmes: ['social-media-marketing', 'meta-ads', 'digital-marketing-with-ai'],
    sections: [
      s('A one-week calendar for a sample brand', 'Imagine a small plant nursery that wants people to visit on Saturday. Each post has one job.', [
        'Monday: a photo with a question, “Which plant survives your balcony?” Job: start a conversation',
        'Tuesday: a 20-second video on watering. Job: be useful and get saved',
        'Wednesday: replies to every comment and message. Job: build trust',
        'Thursday: a customer’s balcony, shown with permission. Job: give proof',
        'Friday: Saturday’s opening hours and a map. Job: bring visitors',
      ]),
      s('Which channel for which job', 'The course looks at each platform separately, because the same post rarely works everywhere.', [
        'Instagram: pictures, short videos and stories for discovery and daily contact',
        'Facebook: groups, events and local audiences, with paid promotion through Meta',
        'LinkedIn: professional topics, company pages and business-to-business contact',
        'YouTube: longer explanations and videos that people find through search',
      ]),
      s('Working with influencers', [
        'A large following does not always mean a good match. You learn to look at the audience, the comments and past work before contacting a creator. Put the agreement in writing as well: what will be posted, when, for what payment and how the paid partnership will be disclosed.',
        'For the plant nursery, a neighbourhood gardener with 3,000 local followers may bring more visitors than a celebrity.',
      ]),
      s('Managing the account and reading the results', [
        'Social media management is the steady part of the job: scheduling, replying, handling a complaint politely and keeping the brand’s voice the same. In the course you plan content pillars and a calendar, and you practise community replies.',
        'Then you measure. Reach tells you how many people saw a post, engagement tells you who reacted and conversions tell you who acted. In the sample week, visitors on Saturday matter more than likes on Monday.',
      ]),
      s('Joining, certificate and what is separate', [
        'Students, business owners and marketing executives can join, in the Pune classroom or live online. No design background is needed. You practise with common design and scheduling tools.',
        'You receive a digital marketing training certificate from HR Remedy India. Platform certifications, such as those from Meta, are separate exams run by the companies themselves. If you want to concentrate on paid campaigns, look at the Meta Ads programme as well.',
      ]),
    ],
    faqs: [
      ['Does the course cover Instagram and LinkedIn?', 'Yes. Platform strategy covers Instagram, Facebook, LinkedIn and YouTube. They are parts of one course, not separate certificates.'],
      ['Can I learn social media marketing online?', 'Yes. The course is offered as live online sessions as well as in the classroom. Content plans and calendars are easy to review on a shared screen.'],
      ['Is SMM the same as Meta Ads?', 'No. Social media marketing, or SMM, includes planning, content, community and measurement. Meta Ads is the paid advertising part on Facebook and Instagram and has its own programme.'],
      ['Do I need to show my face on camera?', 'No. Many brands use product shots, screen recordings, text and voice. You can work behind the camera and still do the job well.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-online', '/digital-marketing-course-syllabus', '/digital-marketing-course-pune'],
  }),
];

const PHARMA: LandingPage[] = [
  pharma('Pharmaceutical Management Course', {
    description: 'Pharmaceutical management course options compared: sales and marketing, brand management, quality and production. See modules, entry rules and how to choose.',
    eyebrow: 'Four practical paths · 3 months each',
    lead: 'Pharma management is not one job. It covers the people who sell a medicine, build its brand, protect its quality and organise its production. Choose the path first and the course becomes an easy decision.',
    programmes: ['sales-marketing', 'brand-management', 'quality-control-assurance', 'production-manufacturing'],
    sections: [
      s('Choose your path', 'Each path is a separate three-month programme.', [
        'Sales and marketing: for people who like meeting others and working to targets. You study promotion, distribution and territory planning.',
        'Brand management: for people who like ideas and numbers together. You study positioning, campaigns, budgets and promotional material.',
        'Quality control and quality assurance: for people who are careful and like rules. You study testing concepts, documentation, audits and corrective action.',
        'Production and manufacturing: for people who like processes and teams. You study planning, manufacturing practice and cost control.',
      ]),
      s('The same problem, seen from four desks', [
        'Suppose sales of an invented cough syrup fall in one district. The sales manager asks whether doctors were visited and chemists had stock. The brand manager asks whether the message still makes sense. The quality team asks whether there were complaints about the bottle. The production planner asks whether a batch was late.',
        'All four are management questions. Notice which one you would ask first, because it points to your path.',
      ]),
      s('Entry after B.Pharm and other degrees', [
        PHARMA_WHO,
        'After B.Pharm, many graduates compare field sales with quality roles. If you like travel and conversation, start with sales and marketing. If you prefer records and procedures, start with quality. M.Pharm and MBA graduates often look at brand management.',
      ]),
      s('Practical training, not an MBA or PGDM', [
        'These are practical programmes that end with a completion certificate from HR Remedy India. They are not an MBA, a PGDM or a university diploma in pharmaceutical management. If your employer or your next course asks for one of those, look for a university or an approved institute.',
        'If you want business understanding for a specific pharma role, a short programme gets you there faster.',
      ]),
      s('Studying online, and comparing institutes', [
        'All four programmes are offered in the Pune classroom and as live online sessions, so you can join from anywhere in India. The fee depends on the programme and mode, and the training desk will give you the current amount.',
        'When you compare institutes, ask each one for the module list, the name of the certificate issuer, a sample exercise and the way placement assistance works. Choose on those answers rather than on a claim to be the best.',
      ]),
    ],
    faqs: [
      ['What is pharma business management?', 'It is the commercial and operational side of a pharmaceutical company: sales, marketing, distribution, quality systems and production planning. Our four programmes each cover one part of it.'],
      ['How long is the pharmaceutical management course?', 'Each of the four programmes takes three months. You can take one, or add another later.'],
      ['Is this an accredited PG diploma in pharmaceutical management?', 'No. These are practical training programmes with a completion certificate from HR Remedy India.'],
      ['Which path is best for a fresher?', 'Sales and marketing has many field roles for freshers, while quality and production suit graduates who prefer a plant. A counsellor can talk through both with you.'],
    ],
    related: ['/pharma-courses-pune', '/medical-representative-course', '/qa-qc-course-in-pune'],
  }),

  pharma('Medical Representative Course', {
    description: 'Medical representative course guide: plan a sample field day, practise a doctor call and see which sales modules prepare you for pharma field roles.',
    eyebrow: 'Pharma field sales',
    lead: 'A medical representative explains medicines to doctors, checks stock with chemists and manages a territory. The skills are taught in our Pharma Sales and Marketing Management programme. Plan a field day here and see whether the work suits you.',
    programmes: ['sales-marketing'],
    sections: [
      s('Plan a field day', 'Your invented plan for the day has four doctors and two chemists. Try to put the visits in order before you read on.', [
        'Dr A sees representatives only from 10.00 to 10.30',
        'Dr B and Dr C share one clinic and are free after 1.00',
        'Dr D asked last week for information about a dosage question',
        'Two chemists near Dr A reported low stock',
      ]),
      s('How a good plan looks', [
        'Visit the two chemists first, because their stock position gives you something useful to know before you meet Dr A at 10.00. Prepare the answer for Dr D from approved material and make that visit in the late morning. See Dr B and Dr C together after 1.00. Finish by writing the call report on the same day.',
        'The plan saves travel, keeps a promise and leaves time for questions. That is territory management on a small scale.',
      ]),
      s('What a doctor call sounds like', [
        'A call may last three minutes. You greet, give one clear message about one product, answer or note the question and agree on the next step. You speak only from approved information. If you do not know an answer, you say so and come back with it.',
        'You do not advise patients, and you never promise results that the product information does not support.',
      ]),
      s('What you study', 'The three-month programme covers the knowledge behind the visits.', [
        'Pharma markets, product life cycle and segmentation',
        'Detailing, sampling, medical education events and work with key doctors',
        'Stockists, chemists and hospital supply',
        'Targets, field reports and territory management',
        'Basic anatomy, physiology and pharmacology for product discussions',
      ]),
      s('Entry, certificate and career steps', [
        PHARMA_WHO,
        'The completion certificate is from HR Remedy India and names the sales and marketing programme. It is not a separate medical representative licence. Employers train new representatives on their own products after hiring.',
        'Classes are held in Baner, Pune, and live online. With experience, representatives move towards area sales, product management or training roles.',
      ]),
    ],
    faqs: [
      ['What does MR mean in pharma?', 'MR stands for medical representative. Some companies use other titles, such as pharmaceutical sales representative or territory executive, for similar field work.'],
      ['Can a B.Sc graduate become a medical representative?', 'Many companies hire science graduates as well as pharmacy graduates. The rule differs by employer, so read each vacancy carefully.'],
      ['Is a two-wheeler needed?', 'Many field jobs expect you to travel daily, and some ask for a vehicle and a licence. That is a condition of the employer, not of our course.'],
      ['Is the medical representative course available in Pune?', 'Yes. The sales and marketing programme runs in the Baner classroom, and you can also join live online.'],
    ],
    related: ['/pharmaceutical-management-course', '/pharma-courses-pune', '/qa-qc-course-in-pune'],
  }),

  pharma('QA QC Course in Pune', {
    description: 'QA QC course in Pune for pharmacy and science graduates: what the Baner classroom covers, what needs a laboratory and what to ask before you enrol.',
    eyebrow: 'Pharma quality · Baner, Pune',
    lead: 'Pune learners often ask one practical question: will I work on instruments? This page tells you what the classroom programme covers, what belongs in a laboratory and how to check the difference before you pay any institute.',
    programmes: ['quality-control-assurance'],
    sections: [
      s('QA and QC in one programme', [
        'Quality control tests the material: does this batch meet its specification? Quality assurance looks after the system: was the batch made, tested, recorded and released in the right way? Pharma plants need both, and people in one team read the other’s documents every day.',
        'Our three-month programme teaches the two together, and there is one completion certificate for the combined course.',
      ]),
      s('What the Pune classroom covers', 'You study the concepts and work with procedure and batch record templates.', [
        'The difference between QA and QC, and the duties of each team',
        'How a QC laboratory is organised, with calibration and validation explained',
        'Raw material testing, finished product checks and stability studies',
        'Good manufacturing practice, documentation and audit readiness',
        'Standard operating procedures, deviations and corrective and preventive action',
      ]),
      s('What to ask about laboratory work', [
        'The syllabus is about quality concepts and documents. Operating instruments such as HPLC or GC is not listed in it, so do not choose this programme for instrument practice.',
        'If hands-on instrument practice is your main goal, ask any institute these questions and visit before you decide.',
      ], [
        'Which instruments are on the premises, and how many learners share each one?',
        'How many hours will I operate the instrument myself?',
        'Is a visit to a plant or laboratory included in writing, or only mentioned?',
        'Will the certificate describe practical work that I really did?',
      ]),
      s('A document check you can try', [
        'Read this invented extract from a batch record: “Mixing started 09.10. Mixing ended 09.40. Mixing time required: 45 minutes. Checked by: R.K.” The signature is there, so a hurried reader moves on.',
        'A quality person sees that the mixing took 30 minutes, not 45. The batch cannot simply be passed. The difference has to be recorded, investigated and decided on by the right person. Good manufacturing practice is made of small checks like this one.',
      ]),
      s('Joining in Pune', [
        VENUE,
        PHARMA_WHO,
        SUPPORT,
      ]),
    ],
    faqs: [
      ['Is there HPLC training in the Pune QA QC course?', 'HPLC operation is not listed in the syllabus. The programme explains testing, calibration and validation as quality concepts.'],
      ['Can I take only QA or only QC?', 'They are taught as one combined programme. If your interest is in one side, tell the counsellor, who can show you which modules matter most for it.'],
      ['Does the course include GMP?', 'Yes. Good manufacturing practice has its own module, along with audits and documentation. It is a topic within the course, not a separate GMP certificate.'],
      ['How long is the QA QC course in Pune?', 'It takes three months. Ask for the current class timings before you plan your travel to Baner.'],
    ],
    related: ['/pharma-courses-pune', '/pharmaceutical-management-course', '/medical-representative-course'],
  }),
];

export const COURSE_GUIDE_PAGES: LandingPage[] = [...HR, ...CR, ...DM, ...PHARMA];
