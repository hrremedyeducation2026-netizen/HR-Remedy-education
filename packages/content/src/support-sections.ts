import type { LandingPage } from '@hrri/shared';

/**
 * Extra answers for existing pages: questions that belong on a page we already have and that its copy did not answer yet.
 * Keyed by public address.
 *
 * Landing pages in this repository get them in landing.ts. Course pages, area pages and landing pages whose text lives in
 * the CMS get them at render time, after the CMS text, so staff edits are never replaced. Facts come only from the
 * published programme records, and every worked example uses invented sample data.
 */
export interface SupportContent {
  sections?: LandingPage['sections'];
  faqs?: LandingPage['faqs'];
  /** More related pages (landing pages only). */
  related?: string[];
}

const s = (heading: string, body: string | string[], bullets?: string[]) => ({ heading, body: [body].flat(), ...(bullets ? { bullets } : {}) });
const q = (question: string, a: string) => ({ q: question, a });

export const SUPPORT_CONTENT: Record<string, SupportContent> = {
  // ───────────────────────── HR ─────────────────────────
  '/hr-courses': {
    related: ['/hr-courses-for-freshers', '/mba-vs-pgdm-in-hr', '/payroll-course'],
    sections: [
      s('HRM courses and HR management courses', [
        'HRM stands for human resource management. It covers the whole path of an employee: planning a vacancy, hiring, paying, developing and saying goodbye properly. A course named HRM, HR management or human resource management should therefore teach more than recruitment.',
        'If you want that full range, compare the PG Diploma in Human Resource Management with a specialist certification. The diploma follows the employee from start to finish. A certification takes one stage, such as pay or performance, and goes deeper.',
      ]),
      s('How to compare HR courses in India', 'Many lists name the best HR course without saying how it was chosen. Use the same five questions for every institute.', [
        'Does the page show a module list, or only a promise?',
        'What will you have produced by the end, for example a payroll or a hiring file?',
        'Who issues the certificate, and what must you complete first?',
        'Can you attend in the way you need, in a classroom or live online?',
        'Is the placement support described in detail, with its limits?',
      ]),
      s('Short-term HR courses: count the hours, not the weeks', [
        'A short course can be a good choice when you need one skill, such as payroll or HR analytics. “Short” can mean anything, though. Ask for the number of teaching hours, the number of assignments and the time that the project will need at home.',
        'Then check the starting level. A short specialist course may assume that you already know basic HR terms, and a longer programme may save a beginner time in the end. If a course has a fixed duration, you will find it on its page. For the others, the training desk will give you the session plan.',
      ]),
    ],
    faqs: [
      q('What should I ask about HR course fees?', 'Ask for the total amount, what it includes, the instalment options, the refund terms and whether any examination or certificate is charged separately. Ask for the answer in writing. Requesting the fee is free.'),
      q('Do the HR courses include placement assistance?', 'Yes. It means CV preparation, interview practice and job-portal guidance. It does not mean a promised job, and you can read how it works on our placements page.'),
    ],
  },
  '/hr-training-online-classes': {
    sections: [
      s('Assessment and the online certificate', [
        'Attendance alone is not the goal. You complete the same assignments as a classroom learner, share your files for review and correct what the trainer marks. The completion certificate follows once the training and assessments are finished.',
        'It is issued by HR Remedy India and shows the name of the programme you completed. Before you choose any online HR certification, check the same two points: who issues it and what you have to submit.',
      ]),
      s('Online HR classes for working professionals', 'Before you enrol, plan around your working week. These questions help.', [
        'Which days in my month are always busy, such as payroll closing or quarter end?',
        'Can I join from a quiet place at the batch time, or will I be travelling?',
        'If I miss a session, how soon will the recording be available and when can I ask my doubts?',
        'Which evening will I keep free for assignments?',
      ]),
    ],
  },
  '/hr-certification-courses': {
    sections: [
      s('What you complete before the certificate is issued', [
        'Each certification has teaching sessions, practice work and an assessment. The practice work is different for each subject. In payroll you process a sample month; in HR analytics you prepare a dashboard and explain it.',
        'Ask three things at the start: how many assignments there are, who checks them and what happens if you need a second attempt. A certificate is worth more in an interview when you can open the file you made and talk about it.',
      ]),
    ],
    faqs: [q('What is a certificate course in human resource management?', 'It is a training programme in HR work that ends with a completion certificate instead of a degree. It can cover the whole of HRM or one part of it, such as payroll or HR audit, so read the module list before you compare two courses.')],
  },
  '/pg-diploma-in-hr': {
    related: ['/mba-vs-pgdm-in-hr'],
    faqs: [q('Is this an HR diploma course for people who are already graduates?', 'Yes. It is a post graduate diploma programme, so it is planned for graduates and postgraduates. You do not need an MBA or earlier HR experience. If you are still studying, ask a counsellor when you can start.')],
  },
  '/hr-courses-in-pune': {
    related: ['/hr-analytics-course-in-pune', '/hr-courses-for-freshers'],
    sections: [
      s('HR certification options in the Pune classroom', 'If you want a certificate in one HR subject, and not a full diploma, these run at the Baner centre.', [
        'Payroll: salary structures, deductions, the monthly run and settlements',
        'HR analytics: metrics, Excel dashboards and Power BI',
        'HR audit: audit steps, checklists and the audit report',
        'Compensation and benefits: pay structures, benefits and recognition',
        'Performance management: goals, reviews and development plans',
        'HR business partnering: business numbers, consulting and employee experience',
      ]),
    ],
    faqs: [q('How does placement help work for Pune learners?', 'You work on your CV, practise interviews and learn to search and apply on job portals. Being in Pune lets you attend interviews in the city at short notice. We do not promise a job or a salary.')],
  },
  '/hr-training-pune': {
    related: ['/hr-analytics-course-in-pune', '/hr-courses-for-freshers'],
    sections: [
      s('Two tasks from an HR practical session', [
        'Task one is shortlisting. The invented vacancy asks for an accounts assistant who knows Tally and can work in Hinjewadi. One CV shows Tally but no location, another lives nearby but lists only Excel. You write down the one question you would ask each person before saying yes or no.',
        'Task two is a payroll input check. The attendance sheet shows an employee present for 26 days in a month where the person joined on the 10th. Something is wrong. You find the joining date in the record, correct the number of payable days and note who approved the change.',
        'Neither task needs a formula you have never seen. Both need the habit of checking, and that habit is what practical training builds.',
      ]),
    ],
  },
  '/hr-analytics-course': {
    related: ['/hr-analytics-course-in-pune'],
    sections: [
      s('People analytics: read the number before you act', [
        'People analytics and HR analytics are two names for the same idea: using employee data to answer a question. Take an invented example. Sales has 12 leavers this year and Finance has 4. Sales looks worse until you see that Sales has 120 people and Finance has 16. One in ten people left Sales, but one in four left Finance.',
        'The next step is not to blame the Finance manager. You check how long the leavers had worked there, what they said when they left and whether pay or workload changed. Four people is also a small number, so you say so in your report. HR analytics training is practice in asking these questions in the right order.',
      ]),
      s('Power BI for HR work', [
        'Two of the ten modules are about Power BI. In the first you connect HR data and set up how the tables relate to each other. In the second you build visuals, tell the story of the data and publish the report.',
        'The examples come from HR: hiring by source, headcount by department and attrition over time. If you want a general Power BI course for finance or sales data, this is not the right one. If you want to present HR numbers clearly, it is.',
      ]),
    ],
  },
  '/payroll-training-pune': {
    related: ['/payroll-course'],
    sections: [
      s('PF, ESI and statutory compliance in payroll training', [
        'The statutory part of the course covers four deductions: Provident Fund (PF), Employees’ State Insurance (ESI or ESIC), Professional Tax and tax deducted at source on salary. For each one you learn what it is for, which employees and wages it applies to, how it is worked out on a sample payslip and which record supports it.',
        'You practise with a simple rule: never type a rate from memory. Look at the official notification, note its date in your working sheet and then calculate. Rates and wage limits change, and a sheet that shows its source is easy to correct.',
        'The course teaches payroll work. It is not legal advice, and companies still consult a professional for difficult cases.',
      ]),
    ],
  },
  '/advanced-hr-certification': {
    sections: [
      s('A strategic HR decision to think through', [
        'An invented company with 300 people wants to open a second office in six months. It needs 40 trained support staff. HR can hire all 40, train 25 existing employees and hire 15, or move one team and hire more slowly.',
        'Operational HR asks how to fill the posts. Strategic HR management asks which choice fits the business plan, what each option costs, how long training takes and what happens to the first office. You compare the options on one page, recommend one and name its main risk.',
        'This programme brings that kind of thinking together through HR business partnering, analytics, rewards, performance and audit.',
      ]),
    ],
  },
  '/practical-hr-training': {
    sections: [
      s('HR operations: the work behind every employee record', [
        'HR operations keeps the employee lifecycle moving. It includes joining documents, employee files, attendance and leave, HR letters, transfers, policy documents and exits. It is quiet work until something is missing, and then everyone notices.',
        'If operations interests you, look at the core HR modules in the PG Diploma in Human Resource Management. Digital HR training adds the software side of the same work, and payroll takes over where the attendance data ends.',
      ]),
      s('Recruitment and talent acquisition practice', 'Recruitment is a module of its own in the PG Diploma in Human Resource Management. You follow one vacancy through these steps.', [
        'Write the job description with the hiring manager’s real needs in it',
        'Search job portals with keywords and Boolean operators',
        'Screen CVs, then call candidates about experience, notice period and expectations',
        'Hand over to the interviewer with a short note: why this person, and what still needs checking',
        'Follow up on feedback, the offer and the joining date',
      ]),
    ],
  },
  '/ai-in-hr-training': {
    sections: [
      s('Generative AI in an HR task: a screening example', [
        'An invented vacancy has 60 applications. You ask a generative AI assistant to turn the job description into eight clear screening criteria. The draft is quick and mostly good, but it adds “recent graduate preferred”, which nobody asked for and which could unfairly exclude people.',
        'You remove that line, check the other criteria with the hiring manager and then use them yourself on every CV in the same way. The assistant drafted the list. You decided what was fair and relevant, and you can explain it.',
        'All names and CVs used in practice are fictitious. Never paste a real candidate’s details into a public AI tool.',
      ]),
    ],
    faqs: [
      q('What does the AI in HR course cover?', 'Where AI helps in HR and where it should not decide, prompts for job descriptions, policies and communication, support for screening and reporting, and responsible use, including bias, privacy and data protection.'),
      q('Do I need technical skills for AI in HR?', 'No programming is needed. You need to know the HR task well enough to judge whether the answer is right.'),
    ],
  },
  '/digital-hr-training': {
    sections: [
      s('An HRMS workflow, from joining to report', [
        'An HRMS is the software that holds employee records and runs routine HR steps. Follow one invented new joiner through it. The applicant record becomes an employee record. The employee uploads documents through a self-service portal. The manager is asked to approve a leave request. At the end of the month, attendance goes to payroll and a headcount report is ready.',
        'At each step you ask who enters the data, who approves it and who can see it. If you understand that flow, you can learn the screens of any particular system much faster.',
      ]),
    ],
    faqs: [
      q('Is this an HRMS training course?', 'HRMS is one part of it. The course covers applicant tracking, HRMS, payroll and attendance systems, digital joining, records, self-service and reports. HR portals are shown as a demonstration.'),
      q('Does it include SAP or Workday certification?', 'No. It explains how HR systems work in general and does not lead to a certificate from a software company.'),
    ],
  },
  '/master-certification-in-compensation-and-benefits': {
    sections: [
      s('A compensation task: place a job in a pay band', [
        'An invented company has a pay band of 4 to 6 lakh rupees a year for team leaders. A strong internal candidate earns 3.6 lakh and an outside candidate asks for 6.4 lakh. You have to recommend an offer for each.',
        'You look at the band, at what other team leaders earn, at the skills each person brings and at the benefits that cost the company money but do not show in the monthly pay. Then you write two short recommendations with reasons. If the outside candidate gets more than every present team leader, you must be able to explain it.',
      ]),
    ],
    faqs: [q('How is the compensation and benefits certification assessed?', 'You complete the training, the practice work and the assessments, including the project: a total rewards proposal for a growing company. The completion certificate is issued by HR Remedy India.')],
  },

  // ───────────────────────── Clinical research ─────────────────────────
  '/clinical-research-course': {
    related: ['/clinical-research-course-online', '/clinical-research-courses-for-life-science-graduates', '/msc-in-clinical-research-vs-pg-diploma'],
    sections: [
      s('Fees and career support: what to ask', 'Course fees differ by programme and mode, so a single number would mislead you. Ask for these details together, in writing.', [
        'The total fee, what it includes and the instalment options',
        'The start date, the class timings and the length of each phase',
        'Where the practical phase takes place and what you will do in it',
        'Which certificate you receive, and who issues it',
        'What placement assistance includes: CV preparation, interview practice and job-portal guidance',
      ]),
    ],
  },
  '/clinical-research-courses': {
    related: ['/clinical-research-course-online', '/clinical-research-courses-for-life-science-graduates', '/clinical-research-coordinator-course'],
    sections: [
      s('Short-term course or full diploma?', [
        'People often search for a short-term course in clinical research because they want to start work soon. A single-area programme is the shorter route here, since it covers one subject and not seven. We do not list a fixed number of weeks for these programmes, so ask for the session plan of the current batch.',
        'Be careful with very short offers. A weekend can introduce clinical research, but it cannot give you practice with study documents. Ask how many documents you will complete yourself.',
      ]),
      s('Clinical research courses across India', 'You do not have to move to Pune to join. The theory of every programme can be attended live online from anywhere in India. Before you enrol from another city, settle these points.', [
        'How the practical phase works for someone who lives outside Pune',
        'Whether any part needs you to be present in person',
        'Which cities you would accept a first job in, because many research employers are in the larger cities',
      ]),
    ],
  },
  '/clinical-trials-course': {
    related: ['/clinical-research-coordinator-course'],
    sections: [
      s('For future clinical research associates', [
        'A clinical research associate, or CRA, visits study sites for the sponsor or a research organisation. On a visit the CRA compares study forms with source records, checks consent forms, counts the study medicine and writes a report with follow-up actions.',
        'The monitoring and close-out module teaches the thinking behind those visits, and the documentation module teaches what a complete file looks like. The certificate names the Clinical Trials programme. There is no separate CRA certificate, and employers often fill CRA posts with people who have already worked at a site or in a trial team.',
      ]),
    ],
  },
  '/pg-diploma-in-clinical-research': {
    related: ['/msc-in-clinical-research-vs-pg-diploma'],
    faqs: [q('What are the PG diploma in clinical research fees?', 'The fee depends on the batch and the mode, so the training desk gives you the current figure with the instalment options. Ask at the same time what the practical phase includes, so that you compare the full cost with other institutes.')],
  },
  '/medical-coding-course': {
    related: ['/medical-coding-course-eligibility'],
    sections: [
      s('How to compare medical coding institutes', 'No independent body ranks every medical coding institute in India, so be careful with any claim to be the best one. Compare facts.', [
        'Dictionaries and code sets: which ones are taught in depth, and which are only introduced?',
        'Practice: how many terms or reports will you code, and who corrects them?',
        'Mock tests: how many are there, and do you get the reasons for wrong answers?',
        'Job match: do local adverts ask for clinical trial coding or for hospital and insurance coding?',
        'Certificate: is it from the institute or from an outside examination body?',
      ]),
    ],
    faqs: [
      q('How long is the medical coding course, and what does it cost?', 'The duration and the fee depend on the batch and mode, so we confirm both together when you ask. The programme follows a week-wise session plan, and you can request it before you decide.'),
      q('Is this the same as an outside medical coding certification?', 'No. You receive a programme completion certificate from HR Remedy India. Professional coding credentials are awarded by outside bodies through their own examinations.'),
    ],
  },
  '/medical-coding-training': {
    related: ['/medical-coding-course-eligibility'],
    sections: [
      s('ICD-10, CPT and HCPCS: what each code set is for', 'Medical coding uses different code sets for different purposes. The curriculum includes these three along with medical terminology and anatomy.', [
        'ICD-10 describes the diagnosis: why the patient needed care',
        'CPT describes procedures and services: what was done',
        'HCPCS covers items and services such as supplies, equipment and some medicines',
      ]),
      s('MedDRA and WHODD in clinical research', [
        'Clinical trials and drug safety use a second family of dictionaries. MedDRA is for medical events and WHODD is for medicines. They have their own modules in this programme, with examples, coding queries and two mock tests.',
        'If your goal is hospital or insurance coding, tell the counsellor before you enrol and ask how many sessions your batch spends on ICD-10 and CPT. If your goal is clinical trial or safety coding, ask the same about MedDRA and WHODD.',
      ]),
    ],
  },
  '/clinical-data-management-course': {
    related: ['/pharmacovigilance-and-clinical-data-management'],
    faqs: [
      q('What does the clinical data management certification show?', 'It shows that you completed the training and assessments of the Clinical Data Management programme at HR Remedy India. It is a training certificate. It is not an examination of a professional data management society.'),
      q('Does the course include placement assistance?', 'Yes: CV preparation, interview practice and job-portal guidance for data roles. It helps you to apply well, and it does not guarantee a job.'),
    ],
  },
  '/clinical-data-management-practical-training': {
    related: ['/pharmacovigilance-and-clinical-data-management'],
    sections: [
      s('A data query review, step by step', [
        'An invented form records a tablet count. The site gave 30 tablets, the participant should have taken 14, and 20 came back. The numbers do not add up, because 16 should have been returned.',
        'First you check that you are reading the right visit. Then you write one query that states the three numbers and asks the site to verify them against the source record. When the answer arrives, you confirm that the data was corrected at the source and close the query. You never change the number yourself.',
      ]),
      s('Working with electronic data capture', [
        'In electronic data capture, or EDC, the site types data directly into an electronic case report form. The system can stop some mistakes at once. It can refuse a date in the future or ask for a missing value. These rules are called edit checks.',
        'You work with sample electronic forms to see which mistakes a rule can catch and which ones need a person. A pulse of 720 is easy for a rule. Two forms that are each possible but contradict one another need a careful reader. The training explains these principles and does not certify you in a particular vendor’s EDC product.',
      ]),
    ],
  },
  '/pharmacovigilance-practical-training': {
    related: ['/pharmacovigilance-and-clinical-data-management'],
    sections: [
      s('Drug safety associate: how the modules match the role', 'A drug safety associate is a common starting role in pharmacovigilance. This is how the four modules line up with a normal working day.', [
        'Morning inbox: decide which messages contain a possible adverse event (pharmacovigilance basics)',
        'Case entry: record the patient, the reporter, the medicine and the event, then set the priority (case processing)',
        'Writing: choose the dictionary term and prepare a short narrative (coding and narratives)',
        'Deadlines: check when the case must be submitted and what is still missing (reporting and signals)',
      ]),
    ],
    faqs: [q('Is there a separate drug safety associate certificate?', 'No. The completion certificate names the Pharmacovigilance programme. Drug safety associate is a job title, and employers decide who qualifies for it.')],
  },
  '/regulatory-affairs-course': {
    faqs: [
      q('Can I take the regulatory affairs course in Pune?', 'Yes. Classroom batches run at our Baner centre in Pune, and the theory is also taught live online. Ask which mode the next batch uses before you plan travel.'),
      q('Does regulatory affairs training include placement assistance?', 'Yes. You get help with your CV, interview practice and guidance on job portals. Regulatory teams often ask for a pharmacy or life-science degree, and no institute can promise you a job.'),
    ],
  },
  '/medical-writing-course': {
    faqs: [
      q('Can I learn medical writing online or in Pune?', 'Both. The programme runs in the Pune classroom and as live online sessions. Writing exercises suit online learning well, because comments can be made directly on your draft.'),
      q('What is scientific medical writing?', 'It is writing for doctors and researchers, for example a journal article, an abstract or a conference poster. You learn how to structure it, how to cite sources and how to avoid claiming more than the data shows.'),
      q('Is there a medical writing certification?', 'You receive a programme completion certificate from HR Remedy India. When you apply for work, a small portfolio of two or three samples usually tells an employer more than any certificate.'),
    ],
  },
  '/clinical-research-training-pune': {
    sections: [
      s('How to compare clinical research institutes in Pune', 'Pune has several institutes, and each one can call itself the best. Visit two or three, ask the same questions and write down the answers.', [
        'May I see a sample exercise and a corrected assignment?',
        'Who will teach my batch, and what have they worked on?',
        'Where does the practical phase take place, and is that in writing?',
        'What exactly will the certificate say?',
        'What does placement support include, and what does it not include?',
      ]),
    ],
  },
  '/medical-coding-course-pune': {
    related: ['/medical-coding-course-eligibility'],
    faqs: [q('Does medical coding training in Pune come with placement assistance?', 'Yes. Pune learners get help with the CV, interview practice and job-portal searches for coding roles. It is assistance and not a placement guarantee, because employers make their own decisions.')],
  },
  '/clinical-research-course-pune': {
    sections: [
      s('Placement support for Pune learners', [
        'Support begins before you apply. You prepare a CV that names the documents you have practised on, rehearse common interview questions and learn which job titles to search for. Pune learners can do this in person at the Baner centre.',
        'Then the applications are yours to make, and employers decide whom they hire. We do not promise an interview, a job or a salary. Our placements page explains the process in full.',
      ]),
    ],
  },

  '/medical-coding-classes-online': { related: ['/medical-coding-course-eligibility'] },
  '/pharmacovigilance-courses': { related: ['/pharmacovigilance-and-clinical-data-management'] },

  // ───────────────────────── Digital marketing ─────────────────────────
  '/practical-digital-marketing-training': {
    sections: [
      s('How to compare a digital marketing institute', 'Search results are full of “best digital marketing course in India” lists, and many of them are advertisements. Judge an institute by what it lets you check.', [
        'A full syllabus that you can read before you pay',
        'Examples of learner work, such as a campaign plan or an SEO audit',
        'A trainer who reviews your work and tells you what to improve',
        'Clear words about certificates: which come from the institute and which from Google, Meta or others',
        'Honest limits on placement support',
      ]),
      s('Broad, short or advanced: which level do you need?', 'Digital marketing training comes at three levels, and the right one depends on what you can already do.', [
        'Broad: Digital Marketing with AI covers 15 modules in three months and suits beginners',
        'Shorter and focused: one channel, such as Google Ads, Meta Ads, social media or analytics. Ask for the current schedule',
        'Further along: Performance Marketing with AI suits people who already run campaigns and want better testing and budgeting. SEO training includes the advanced track',
      ]),
      s('Email marketing within the course', [
        'Email is taught as a module of Digital Marketing with AI and not as a separate course. You learn to divide a list into groups, write a welcome series, set up an automatic sequence and read open, click and unsubscribe figures.',
        'A small example: a customer who bought running shoes last week should not get the same email as a person who left them in the cart. Two groups, two messages, one simple rule.',
      ]),
    ],
  },
  '/digital-marketing-course-pune': {
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus', '/digital-marketing-course-online', '/seo-course', '/social-media-marketing-course'],
    sections: [
      s('A campaign decision for a sample Pune business', [
        'An invented dance studio in Baner has 15,000 rupees to spend before its new term. It could run search ads for “dance classes near me”, promote a video on Instagram or print leaflets. You have one hour to recommend a plan.',
        'A good answer starts with people who are already looking. Put part of the money into search ads for nearby areas, send visitors to a page with timings and a trial-class form, and use a short student video, with permission, to reach local parents. Count trial bookings, not likes. After one week, move money to whatever brings bookings.',
      ]),
      s('Choosing a digital marketing institute in Pune', 'Visit before you pay, and take this list with you.', [
        'Sit where the class sits. Is there room for your laptop, and can you see the screen?',
        'Ask to see the syllabus and one corrected assignment',
        'Ask who teaches each channel, and whether one person teaches everything',
        'Check your real travel time at the hour of the class',
        'Ask for the fee, the instalments and the refund terms in writing',
      ]),
    ],
    faqs: [
      q('Where are the digital marketing classes in Baner held?', 'At our training centre on the 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045. This is our Pune classroom. If you live in another part of the city, you can also join live online.'),
      q('Is there a weekend digital marketing batch in Pune?', 'Timings change from batch to batch, so ask the training desk which weekday and weekend timings are open now. Please confirm before you plan leave or travel.'),
      q('What are the digital marketing course fees in Pune?', 'The fee depends on the programme and on classroom or online mode. The training desk shares the current amount and any instalment options, and you do not pay anything to ask.'),
      q('Is placement support available with the Pune course?', 'Yes. You get help with a CV and portfolio, interview practice and job-portal guidance. It supports your own job search, and no job is promised.'),
    ],
  },
  '/performance-marketing-course': {
    sections: [
      s('A reporting assignment with a decision at the end', [
        'An invented online store spent 20,000 rupees on search ads and got 40 orders. It spent the same amount on social ads and got 25 orders. Each search order cost 500 rupees and each social order cost 800, so search looks better.',
        'Now add the order value. Search orders averaged 900 rupees and social orders averaged 2,000. Search returned 36,000 rupees and social returned 50,000. The channel with the dearer order brought in more money. Your report has to show both numbers and say what you would do with next month’s budget.',
      ]),
      s('Media buying and conversion improvement', [
        'Media buying means deciding where the money goes, in what amounts and for how long. In this course it appears under budgeting, where you divide a budget across channels and change the split when the results come in.',
        'Conversion rate optimisation means getting more results from the visitors you already have. The testing module teaches the method: change one thing, keep the rest the same, wait for enough data and only then decide. Neither subject is a separate certificate here.',
      ]),
    ],
    faqs: [q('Can I take the performance marketing course online?', 'Yes. It runs as live online sessions and in the Pune classroom. Reports and dashboards are reviewed on a shared screen, so the online format suits the subject.')],
  },
  '/google-ads-course-pune': {
    sections: [
      s('SEM, PPC and Google Ads: one sample campaign', [
        'Three names cause confusion. Search engine marketing (SEM) usually means paid visibility in search results. Pay per click (PPC) is the way you are charged: you pay when someone clicks. Google Ads is the platform on which you set the campaign up.',
        'Take an invented AC repair shop. The keyword “AC repair Aundh” shows a person who needs help today. The keyword “AC” could mean anything. You put the first one in its own ad group, write an ad that mentions same-day visits, send the click to a page with a phone button and add “AC repair jobs” as a negative keyword, so that you do not pay for job seekers.',
        'After a few days you look at the search terms and the calls, not only the clicks. Then you change one thing and check again.',
      ]),
    ],
    faqs: [
      q('Is the Google Ads course only for people in Pune?', 'No. The classroom is in Pune, and the same programme is offered as live online sessions for learners in other cities.'),
      q('Will I get a Google certificate?', 'You receive a digital marketing training certificate from HR Remedy India. Google runs its own certifications separately, and you can take them on Google’s learning platform when you feel ready.'),
    ],
  },
  '/meta-ads-course': {
    sections: [
      s('Facebook ads as part of the Meta course', [
        'Facebook ads are created in Meta Ads Manager, the same place where Instagram ads are created. One campaign can appear on both. That is why the course teaches the two together instead of offering a separate Facebook ads certificate.',
        'The two audiences behave differently, though. For an invented tuition centre, a Facebook ad to parents might show fees, timings and a lead form. An Instagram ad to students might show a short clip of a class. You learn to choose the placement, the format and the message for each group and then compare the cost of one enquiry.',
      ]),
    ],
    faqs: [q('Is the Facebook ads course available online?', 'Yes. The Meta Ads programme, which includes Facebook and Instagram, runs as live online sessions and in the classroom in Pune.')],
  },
  '/digital-marketing-course-with-ai': {
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus'],
    sections: [
      s('Generative AI in a marketing task', [
        'You have to write five ad headlines for an invented organic honey brand. A generative AI tool gives you twenty in a few seconds. Three say that the honey “cures cough”, which is a health claim you cannot support. Six sound like every other brand. Two are really good.',
        'Your job is to give the tool better information, throw out what is false or dull, and test the good ones. The course teaches AI in this way, as a fast assistant that needs an editor.',
      ]),
      s('Prompts that work for marketers', 'Prompt writing is taught inside the AI and content modules. It is not a separate prompt-engineering credential. A useful prompt has five parts.', [
        'Who: the customer, described in one line',
        'What: the exact piece you need, with its length and format',
        'Facts: the only product facts that it may use',
        'Tone: two or three words, and one example you like',
        'Limits: words or claims to avoid',
      ]),
    ],
    faqs: [q('Which AI tools are part of the course?', 'The syllabus includes AI writing assistants and design tools, for example ChatGPT and Canva’s AI features. Tools change quickly, so the exact set can differ between batches.')],
  },
  '/google-analytics-course': {
    sections: [
      s('A sample measurement plan in Google Analytics 4', 'Before you open a report, decide what you need to know. Here is a plan for an invented coaching website.', [
        'Business question: which pages bring enquiries?',
        'Key event: the enquiry form is submitted',
        'Supporting events: brochure download, call button click and video play',
        'Segments: new and returning visitors, mobile and desktop',
        'Decision: improve the three pages with many visitors and few enquiries',
      ]),
      s('Where Google Tag Manager fits', [
        'Google Analytics 4 collects and reports data. Google Tag Manager is the control panel that decides when a tag sends that data. With it you can record a click on the call button without asking a developer to change the page each time.',
        'You learn to set up an event, test it in preview mode and check that it arrives in GA4 only once. Double counting is a common mistake, and it makes every later marketing report wrong.',
      ]),
    ],
    faqs: [q('Is this a marketing analytics course?', 'Yes, with a focus on websites. You learn to set up GA4, read acquisition and engagement reports, analyse segments and present a decision to other people. The certificate is from HR Remedy India and not from Google.')],
  },

  '/seo-course-pune': { related: ['/seo-course'] },
  '/social-media-marketing-course-pune': { related: ['/social-media-marketing-course'] },

  // ───────────────────────── Pharmaceutical ─────────────────────────
  '/pharmaceutical-production-training': {
    sections: [
      s('Pharmaceutical operations management in the syllabus', [
        'Operations management in a plant means getting the right batch made, at the right time, with the right people, material and records. The production management module covers planning, scheduling, resource allocation and performance measures.',
        'Consider an invented week. Two products need the same tablet press, one has a longer cleaning time and one has an urgent order. If you run the urgent order first, you lose half a day to cleaning later. A planner writes down both sequences, compares the lost hours and checks that neither one tempts the team to skip a cleaning record.',
      ]),
    ],
    faqs: [q('Is this a pharmaceutical operations management course?', 'Operations topics such as planning, scheduling, productivity and cost control are part of it, along with manufacturing processes and good manufacturing practice. The certificate names the production and manufacturing programme.')],
  },
  '/pharmaceutical-brand-management-course': {
    sections: [
      s('Product management or brand management?', 'In pharma companies the two titles overlap, and one person often does both. The difference is easier to see in the questions they ask.', [
        'Product work: which strengths and packs do we sell, what do doctors still need and is stock available?',
        'Brand work: what should doctors remember about us, and does every visit and printed piece say the same thing?',
        'Shared work: the yearly plan, the budget, the launch and the training of the field team',
      ]),
      s('A brand decision to try', [
        'An invented antacid brand is well known, but its share is falling. The team has money for one of three things: a new pack design, a doctor education programme or a price offer to chemists. You list what the falling share might mean and what you would check before you spend. If chemists have stopped stocking the brand, a new design will not help.',
        'The course covers positioning, promotional material, budgets and the measurement of results. It does not award a separate product management title.',
      ]),
    ],
  },
  '/pharma-sales-and-marketing-course': {
    related: ['/medical-representative-course'],
    sections: [
      s('A field-visit planning exercise', [
        'An invented area manager looks after four representatives. One district has many doctors and weak sales. Another has few doctors and strong sales. The third has good prescriptions, but chemists run out of stock. The manager has five days to spend in the field this month.',
        'Many learners spend all five days in the weakest district. Look again at the third one: the demand is there already and only the supply fails, so a single day with the stockist may bring the fastest result. Then plan two joint visits in the weak district, and one day to learn what works in the strong one. Keep the last day for reviews.',
      ]),
      s('Sales management, territory work and marketing', 'The syllabus covers both sides of the commercial team. This is how the topics match the jobs people search for.', [
        'Pharma sales management: targets, performance tracking and field-force productivity',
        'Territory management: coverage, visit frequency, stockists and chemists',
        'Area sales manager preparation: reading team numbers and planning joint fieldwork',
        'Pharmaceutical marketing: segments, positioning, pricing and promotion to doctors',
      ]),
    ],
    faqs: [
      q('Is pharma sales training available online?', 'Yes. The three-month programme runs as live online sessions and in the Pune classroom. Role plays of doctor visits can be practised on video as well.'),
      q('Will this course make me an area sales manager?', 'It prepares you for the thinking the role needs. Companies usually promote people to area manager after some years of field results, so treat the course as one step.'),
      q('What should I look for in a pharma sales training institute?', 'Look for a published module list, practice with visit and territory planning, clear ethical rules on promotion and an honest description of placement assistance.'),
    ],
  },
  '/qc-qa-training-for-pharma': {
    related: ['/qa-qc-course-in-pune'],
    sections: [
      s('Quality assurance in pharma: what you study', 'Quality assurance (QA) makes sure that the whole system works, not only the last test. These topics are part of the combined programme.', [
        'QA and QC compared, with total quality management principles',
        'Good manufacturing practice (GMP, also written cGMP) and audit readiness',
        'Quality management systems and ISO 9000 documentation',
        'Standard operating procedures: writing them and keeping them current',
        'Audits, deviations and corrective and preventive action (CAPA)',
      ]),
      s('A sample QA task: review a batch record', [
        'A batch manufacturing record tells the story of one batch, and a batch packing record does the same for its packing. An invented record shows that 100 kg of granules went in and 91 kg of tablets came out. The permitted range is 95 to 100. The operator signed, the supervisor signed and the next step has already started.',
        'You stop at the yield, not at the signatures. Where did the missing material go? Was it spilled, sampled, left in the machine or weighed wrongly? You note the deviation, ask for an investigation and make sure that the batch waits. You practise with batch record and procedure templates.',
      ]),
      s('Quality control in pharma: what you study', 'Quality control (QC) checks the material itself. The programme explains the concepts behind the work of a QC team.', [
        'Duties, documentation and compliance in the QC department',
        'How a laboratory is set up, with calibration and validation',
        'Raw material testing, finished product inspection and stability studies',
        'Safety testing: microbiological, pyrogen and stability protocols',
      ]),
      s('A sample QC task: check a results record', [
        'The invented record lists three assay results for one batch: 99.1, 98.7 and 89.9. The limit is 95 to 105. Someone has written “average 95.9, passes” at the bottom.',
        'An average must not hide a result that is out of specification. You mark the third value, check whether a clear laboratory error was recorded at the time and ask for the investigation that the procedure requires. You do not repeat the test until you get a number you like.',
        'These are exercises on paper. The syllabus explains testing and equipment as concepts and does not list hands-on practice on analytical instruments.',
      ]),
    ],
    faqs: [
      q('Are quality assurance and quality control separate courses?', 'No. They are taught together in one three-month programme with one completion certificate from HR Remedy India. If you want to work in only one of the two, you still benefit from understanding the other side.'),
      q('Can I join after B.Pharm or M.Sc Chemistry?', 'Yes. B.Pharm, M.Pharm and chemistry graduates are the learners the programme is planned for, including freshers. D.Pharm and other science graduates should ask a counsellor to confirm eligibility.'),
      q('Can I take the QA QC course online?', 'Yes. The programme runs as live online sessions and in the Pune classroom. Document reviews and case exercises work well on a shared screen.'),
      q('How do I get the fee, and is there placement assistance?', 'The training desk shares the current fee for your mode and batch. Placement assistance covers CV preparation, interview practice and job-portal guidance, without a promise of a job.'),
    ],
  },
  '/pharma-courses-pune': {
    related: ['/pharmaceutical-management-course', '/medical-representative-course', '/qa-qc-course-in-pune'],
    sections: [
      s('From search to course: pharma options in Pune', 'People in Pune use different names for the same four programmes. Find yours here.', [
        'Pharmaceutical management: start by choosing sales, brand, quality or production, because each is its own programme',
        'Pharma sales management: sales and marketing, with territory planning and field reports',
        'Pharmaceutical marketing: sales and marketing for the broad view, brand management for planning campaigns',
        'Pharma production: manufacturing processes, planning and good manufacturing practice',
      ]),
      s('How to judge a pharma training institute in Pune', [
        'Words such as “best” and “job oriented” tell you very little. Ask what a graduate of the course can do on the first day of work. For sales, it could be a week’s visit plan. For quality, a batch record review. For production, a simple schedule.',
        'Then visit the centre, read the module list and ask for the fee and the certificate wording on paper. Take a day to compare before you decide.',
      ]),
    ],
    faqs: [
      q('Which pharma course should I take in Pune after B.Pharm?', 'Choose by the kind of day you want. Field sales suits people who enjoy meeting others, quality suits careful readers of documents, production suits people who like plant work, and brand management suits those who already understand the market.'),
      q('Are these pharma courses job oriented?', 'They are built around the tasks of specific roles and take three months each. You also get CV help, interview practice and job-portal guidance. We do not guarantee a job.'),
      q('Do you offer a PGDM or MBA in pharma in Pune?', 'No. We offer practical training programmes with a completion certificate. For an MBA or PGDM, look for a university or an institute with the required approval.'),
    ],
  },
};

/** Day this text was last changed: the sitemap date of the pages that show it. */
export const SUPPORT_UPDATED = '2026-12-29';

/** Text that a page already has (a CMS row saved with it, for example) is not added a second time. */
const added = <T>(own: T[], extra: T[] = [], key: (x: T) => unknown) => [...own, ...extra.filter((x) => !own.some((o) => key(o) === key(x)))];

export const withSupportFaqs = (path: string, faqs: LandingPage['faqs']) => added(faqs, SUPPORT_CONTENT[path]?.faqs, (f) => f.q);

/** A landing page with its support text after its own text. */
export function withSupport(page: LandingPage): LandingPage {
  const x = SUPPORT_CONTENT[page.path];
  if (!x) return page;
  return {
    ...page,
    sections: added(page.sections, x.sections, (y) => y.heading),
    faqs: withSupportFaqs(page.path, page.faqs),
    ...(x.related ? { related: added(page.related ?? [], x.related, (y) => y) } : {}),
  };
}
