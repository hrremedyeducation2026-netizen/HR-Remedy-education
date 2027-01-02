import type { LandingPage } from '@hrri/shared';
import { make, s, SUPPORT } from './landing-course-guides';

/**
 * Topic guides added on 2026-12-30: subjects that people ask the training desk about and that no other page explains.
 * The same rules as for the course guides apply. Facts about outside bodies (AAPC, AHIMA, SHRM, HRCI, Google, Meta, HubSpot)
 * were read on their own websites on that day; the links are in SUPPORT_CONTENT[path].sources. Check them again once a year:
 * exam windows and entry rules change. HR Remedy India is not a partner of any of these bodies, and each page says so.
 *
 * Six more were added on 2027-01-02. Four of them cover subjects that we do not teach (HPLC, computer system validation,
 * clinical SAS, HR software certificates) and say so in the first lines; they never claim a laboratory, software or exam.
 */
const updated = '2026-12-30';
const added = '2027-01-02';
const hr = make('hr');
const cr = make('clinical-research');
const dm = make('digital-marketing');
const pharma = make('pharmaceutical');

export const TOPIC_GUIDE_PAGES: LandingPage[] = [
  dm('Digital Marketing Certification', {
    updated,
    description: 'Digital marketing certification explained: what Google, Meta and HubSpot test, what an institute’s certificate shows and which one to take first.',
    eyebrow: 'Google · Meta · HubSpot · course certificate',
    lead: 'A digital marketing certification can mean two different things: a test run by a platform such as Google or Meta, or a certificate from a training institute. This guide explains both, so that you know what each one proves before you spend time or money on it.',
    programmes: ['digital-marketing-with-ai', 'google-ads', 'google-analytics', 'meta-ads'],
    sections: [
      s('Two kinds of certificate', 'They answer different questions, so many people collect one of each.', [
        'Platform certification: Google, Meta and HubSpot test what you know about their own tools. You can study alone and take the test without joining an institute.',
        'Course certificate: an institute confirms that you completed its classes, assignments and assessment. The certificate from HR Remedy India is of this kind.',
        'What we are not: we are not a certification partner of Google, Meta or HubSpot, and we do not issue their certificates.',
      ]),
      s('Google digital marketing courses and certificates', 'Google has several, and their names are similar.', [
        'Google Ads certifications: separate tests for Search, Display, Video, Shopping and Apps on Skillshop, Google’s learning website. The pass mark is 80 per cent, and a certification is valid for one year.',
        'Google Analytics Certification: one test, also on Skillshop. Google offers four free courses that prepare you for it.',
        'Google Digital Marketing & E-commerce Certificate: a beginner series of seven courses on Coursera. Google suggests six months at ten hours a week. Check the current Coursera price before you start.',
      ]),
      s('Meta certification', [
        'Meta’s tests are about advertising on Facebook, Instagram and Messenger. The entry level is Digital Marketing Associate. Media buying, media planning and creative strategy come next, and marketing science is the advanced level. The entry certificate is valid for 24 months.',
        'Meta offers free courses, study guides and practice tests. You then register for an online exam. Look up the fee for India on Meta’s website, because it can change.',
      ]),
      s('HubSpot certification', [
        'HubSpot Academy’s certification courses are free and end with an online test. They suit people who want to work with content, email and customer records, because HubSpot sells software for exactly those jobs.',
        'If the adverts you read mention CRM or marketing automation, this is a sensible first certificate.',
      ]),
      s('Which one should you take first?', 'Read ten job adverts for the role you want, then choose. The number of badges does not matter.', [
        'Search advertising or performance marketing: Google Ads Search, then Google Analytics',
        'Social media advertising: Meta’s Digital Marketing Associate',
        'Content, email or CRM work: HubSpot',
        'Not sure yet: take a broad course first, and pick a test once you know which channel you enjoy',
      ]),
      s('How our course helps you prepare', [
        'Digital Marketing with AI takes three months and has 15 modules. The modules on Google Ads, Meta Ads, analytics and automation teach the ideas behind these tests: campaign structure, audiences, conversion tracking and reports. You also use them in a campaign project.',
        'You book and pass the platform tests yourself, on the platform’s own website. Our completion certificate is separate and names the programme you took.',
      ]),
      s('Putting a certificate on your CV', 'Interviewers will ask about it, so be exact.', [
        'Write the full name of the certificate, the issuer and the year',
        'Leave out certificates that have expired, or renew them first',
        'Add one line about work you did: the goal, what you changed and what happened',
      ]),
    ],
    faqs: [
      ['Can I get a Google certificate from your institute?', 'No. Google issues its own certificates through its own websites. We teach the skills and give you a completion certificate from HR Remedy India.'],
      ['Is a free certificate worth anything?', 'It shows that you passed a test on one tool. It does not show your own work, so prepare one campaign plan or report that you can explain in an interview.'],
      ['How often do I have to renew a Google Ads certification?', 'Every year. The certification is valid for one year, and you pass the test again to renew it.'],
      ['Do I need a certificate to work in digital marketing?', 'That is up to the employer. Read the adverts for the role you want: they show whether a certificate, work samples or both are expected.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus', '/content-writing-course', '/seo-course'],
  }),

  dm('Content Writing Course', {
    updated,
    description: 'Content writing course topics: blogs, ad copy, emails and landing pages, taught as one module of the three-month Digital Marketing with AI programme.',
    eyebrow: 'Module 6 of Digital Marketing with AI',
    lead: 'We teach content writing, content marketing and copywriting together, as one module of the Digital Marketing with AI programme. There is no separate content writing course to buy. This page shows what you learn in the module and lets you compare four pieces of writing for one product.',
    programmes: ['digital-marketing-with-ai', 'seo'],
    sections: [
      s('Content writing, copywriting and content marketing', 'The three words are often used as if they were the same. They describe different work.', [
        'Content writing explains or teaches: a blog article, a guide, an answer to a question',
        'Copywriting asks for an action: an ad, an email subject line, the text next to a button',
        'Content marketing decides what to publish, for whom, where and when, and then checks whether it worked',
      ]),
      s('What the module covers', 'The module has nine parts. They move from planning to writing and end with measurement.', [
        'The path from a first visit to a purchase, and the kind of content each stage needs',
        'Planning: buyer personas, a content calendar, keyword research and gaps that competitors left',
        'Blog articles for search: structure, topic clusters and internal links',
        'Short and long formats, from a caption to a case study',
        'Copywriting patterns such as AIDA (attention, interest, desire, action) and PAS (problem, agitation, solution), and when a pattern gets in the way',
        'Writing for ads, emails, landing pages and social media',
        'AI writing tools: prompts, editing and honest use',
        'Turning one article into an email series, a video script and a carousel',
        'Measuring content with Google Analytics 4 and Looker Studio',
      ]),
      s('One product, four pieces of writing', 'The product is an invented lunch box that keeps food warm for five hours. Notice how the reader changes the words.', [
        'Blog article: “How to pack a warm lunch at 7 a.m. and still enjoy it at 1 p.m.” The reader wants help, so the box appears late in the text.',
        'Search ad: “Warm lunch at 1 p.m. Steel box, 5 hours, no plug.” The reader is comparing, so give facts.',
        'Email subject line: “Your cold lunch has one week left.” The reader knows you, so you can be playful.',
        'Landing page: the five-hour test, the size, the washing instructions, then the order button. The reader is nearly ready, so remove doubts.',
      ]),
      s('Using AI and still sounding like yourself', [
        'An AI tool gives you a first draft in seconds. The draft is usually correct in grammar and empty in content: “In today’s fast-paced world, a good lunch is essential.” Anyone could have written it about any product.',
        'The editor’s work is to add what the tool cannot know. Did the box really stay warm? Who tested it? What did the customer complain about? You delete the general sentences, check every fact and keep the few lines that only you could write. Search engines and readers both look for exactly that.',
      ]),
      s('What to keep in your portfolio', 'Ask for feedback on each piece during the course and keep the corrected version.', [
        'One article of 800 to 1,000 words on a subject you know well',
        'Three ads for the same product, each for a different reader',
        'A welcome email and its subject line',
        'One landing page, with a note on why you put the parts in that order',
      ]),
      s('Duration, mode and certificate', [
        'The whole programme takes three months and has 15 modules, so you also learn search, social media, advertising and analytics. Classes run in Baner, Pune, and live online.',
        'The completion certificate from HR Remedy India names the Digital Marketing with AI programme. It does not name content writing or copywriting separately. For fees and the next batch, ask the training desk.',
      ]),
    ],
    faqs: [
      ['Can I join only the content writing module?', 'The module is part of the three-month programme and is not sold alone. A counsellor can tell you when it is taught in the next batch.'],
      ['Do I need perfect English?', 'No, but you need clear English and the patience to rewrite. Short sentences and correct facts matter more than rare words.'],
      ['Can I work as a freelance content writer after the course?', 'You can start looking for clients. The last module covers freelance profiles, proposals and a portfolio. How much work you find depends on your samples and your effort.'],
      ['Is SEO part of content writing?', 'Yes. You learn keyword research, headings, topic clusters and internal links, so that people can find what you write.'],
    ],
    related: ['/digital-marketing-course', '/digital-marketing-course-syllabus', '/seo-course', '/digital-marketing-certification'],
  }),

  cr('Medical Coding Certification', {
    updated,
    description: 'Medical coding certification explained: the CPC from AAPC, the CCS from AHIMA, what changes in 2027 and how a training certificate differs from both.',
    eyebrow: 'CPC · CCS · training certificate',
    lead: 'A medical coding certification is usually an exam held by an outside body: most often the CPC from AAPC or the CCS from AHIMA. This guide explains who awards each one, what to check before you register and what a training course can and cannot do for you.',
    programmes: ['medical-coding'],
    sections: [
      s('Credential or training certificate?', 'Job adverts use the word “certified” loosely. Ask which of these two the employer means.', [
        'Professional credential: CPC, CCS and similar titles. You pass the outside body’s own exam and follow its renewal rules.',
        'Training certificate: an institute confirms that you completed its course. Ours comes from HR Remedy India.',
        'We are not a licensed training partner of AAPC or AHIMA. We do not register you for their exams, and our certificate is not a CPC or a CCS.',
      ]),
      s('CPC: Certified Professional Coder, from AAPC', 'AAPC is a professional body in the United States. The CPC covers three code sets for outpatient and physician services: ICD-10-CM for diagnoses, CPT for procedures and HCPCS Level II for supplies and other services.', [
        'Format: 100 multiple-choice questions in four hours. You need 70 correct answers.',
        'Place: at a testing centre, or online with a live proctor. Check on AAPC’s website which option is open to you in India.',
        'Books: you may use the approved code books, and AAPC recommends the current year’s editions.',
        'Little experience: if you pass without two years of coding experience, the title is CPC-A. The A stands for apprentice, and AAPC explains how to remove it.',
        'Renewal: you keep up your AAPC membership and earn 36 continuing education units every two years.',
      ]),
      s('CCS: Certified Coding Specialist, from AHIMA', [
        'AHIMA is the American Health Information Management Association. Its CCS is for people who code hospital records, both inpatient and outpatient. The association describes it as a natural next step for people with that experience or with its CCA credential.',
        'The entry rules change soon. Until 2 May 2027, coursework or experience is recommended but not required. From 3 May 2027, candidates need a high school diploma or its equivalent and one of four things: coursework in a set list of subjects, at least one year of paid full-time coding work (two years if part-time), the CCA credential plus six months of paid full-time coding work, or an active CCS-P, RHIT or RHIA credential. Read the current list on AHIMA’s website before you plan a date.',
      ]),
      s('Which one fits your goal?', 'Start from the work, not from the title.', [
        'Coding for doctors’ and outpatient services: this is the work the CPC exam tests',
        'Hospital inpatient coding: look at the CCS',
        'Clinical trial data and drug safety: medical terms are coded with the MedDRA and WHO Drug (WHODD) dictionaries, which are not among the code sets of the CPC exam',
      ]),
      s('What our medical coding training covers', [
        'The programme begins with medical terminology and anatomy, introduces ICD-10, CPT and HCPCS, and gives most of its time to MedDRA and WHODD, the dictionaries used in clinical research. Mock tests are part of the course.',
        'If the CPC is your goal, tell the counsellor before you enrol. Ask how many sessions go to CPT and ICD-10 in your batch, and plan extra time for full-length practice papers.',
      ]),
      s('Questions for any institute that advertises CPC training', 'Ask for the answers in writing.', [
        'Does AAPC itself confirm that the institute may teach its course?',
        'Does the fee include the exam, the membership and the code books?',
        'Whose name will be on the certificate I receive at the end?',
        'How many full-length practice exams are there, and who explains the wrong answers?',
      ]),
    ],
    faqs: [
      ['Is CPC certification compulsory for a medical coding job in India?', 'The CPC is a credential from a professional body, not a government licence. Each employer decides whether to ask for it, so read the advert and ask when you must have it.'],
      ['Does your course include medical billing?', 'No. Billing deals with claims and payments after the codes have been assigned. The syllabus covers coding only.'],
      ['Who can join the medical coding training?', 'Learners usually have a life-science, pharmacy, nursing, medical or allied-health background. A counsellor checks your degree against the roles you want.'],
      ['Which should I do first, the training or the exam?', 'Learn the terminology and practise coding first. The exam has a fee, so book it when your practice scores are steady.'],
    ],
    related: ['/medical-coding-course', '/medical-coding-course-eligibility', '/medical-coding-course-pune', '/medical-coding-classes-online'],
  }),

  hr('SHRM Certification India', {
    updated,
    description: 'SHRM certification India guide: who can apply for SHRM-CP and SHRM-SCP, the 2027 exam windows, the HRCI options and how to plan your preparation.',
    eyebrow: 'SHRM-CP · SHRM-SCP · HRCI',
    lead: 'SHRM certification India: this guide is for people here who are thinking about the SHRM-CP or SHRM-SCP exam. It covers who can apply, when the exam takes place in 2027, how HRCI’s certificates differ and what our own HR courses do and do not cover.',
    programmes: ['pg-diploma-hrm', 'hr-business-partner', 'payroll'],
    sections: [
      s('SHRM-CP and SHRM-SCP: who can apply', 'SHRM stands for Society for Human Resource Management, a professional association based in the United States. It has two certificates.', [
        'SHRM-CP is for people in general HR work, and for students and others who want an HR career. You do not need an HR title, a degree or earlier HR experience. SHRM recommends a basic working knowledge of HR or a degree from an academically aligned programme.',
        'SHRM-SCP, first route: you have done strategic HR work for at least three years. A calendar year counts when you spent at least 1,000 hours on it. Part-time work and consulting for clients can qualify.',
        'SHRM-SCP, second route: you have held the SHRM-CP for at least three years, and you work in a strategic role or are moving into one',
        'On both SHRM-SCP routes you need no HR title and no degree. Students must meet the same conditions as everybody else.',
        'SHRM has separate notes for members of the United States armed forces and their spouses.',
        'SHRM checks a random share of applications, so keep proof of your work history.',
      ]),
      s('Exam windows for 2027', 'You apply first and then take the exam in person at a Prometric testing centre. SHRM lists two windows.', [
        '1 May to 15 July 2027: applications from 4 January to 28 May 2027',
        '1 December 2027 to 15 February 2028: applications from 7 June to 17 December 2027',
        'Fees are in US dollars. They are lower if you apply early, are a SHRM member or study in an HR degree programme',
        'Before you pay, check which test centres in India have free dates in your window',
      ]),
      s('HRCI certification: aPHRi, PHRi and SPHRi', 'HRCI is a separate organisation with its own exams. Three of its certificates are designed for people who work outside the United States.', [
        'aPHRi, the Associate Professional in Human Resources – International: for people at the start of an HR career. No HR experience is needed. The exam has 65 scored questions and 25 trial questions in 1 hour and 45 minutes, at a Pearson VUE centre or online.',
        'PHRi: for practitioners. You need professional-level HR experience: one year with a master’s degree, two years with a bachelor’s degree or four years without a degree.',
        'SPHRi: for leaders who shape HR strategy. You need four years with a master’s degree, five with a bachelor’s degree or seven without, and documented knowledge of local employment laws.',
        'The aPHRi is valid for three years. You renew it with 45 credits or by taking the exam again.',
      ]),
      s('How to choose', 'Each of these exams has a fee, so begin with the job you want.', [
        'You work, or want to work, for a multinational company: look for SHRM or HRCI in its adverts',
        'You have no HR experience: compare SHRM-CP with aPHRi, first on content and then on total cost',
        'You want a first HR job in an Indian company: read ten adverts and count how many ask for a certificate and how many ask for recruitment, payroll or compliance skills',
        'You have several years of strategic HR work, or have held the SHRM-CP for three years: compare the conditions of SHRM-SCP and SPHRi above',
      ]),
      s('What our HR courses do', [
        'We are not a partner of SHRM or HRCI, and we do not run a preparation course for their exams. Our programmes teach the daily work of an HR team in India: hiring, employee records, salary calculation, PF and ESIC, labour laws and HR reports.',
        'That knowledge helps you in the job, whichever certificate you hold. Our completion certificate comes from HR Remedy India.',
        SUPPORT,
      ]),
      s('A simple preparation plan', 'This example takes about 14 weeks. Stretch or shorten it to fit your working hours.', [
        'Week 1: read the entry rules and the exam outline on the organisation’s website',
        'Week 2: take a sample test to find your weak subjects',
        'Weeks 3 to 10: study one subject a week and write short notes in your own words',
        'Weeks 11 to 13: timed practice tests, with a review of every wrong answer',
        'Last week: light revision, and a check of your ID and the route to the test centre',
      ]),
    ],
    faqs: [
      ['Is SHRM certification valid in India?', 'It is a professional certificate from an association in the United States, not a government licence. The entry rules on SHRM’s website name no country. Each employer decides how much the certificate counts.'],
      ['Can I take the SHRM-SCP exam without the SHRM-CP?', 'Yes, if you have at least three years of strategic HR work as SHRM counts it. Otherwise you first hold the SHRM-CP for at least three years and work in, or move towards, a strategic role.'],
      ['Can a fresher take the SHRM-CP exam?', 'Yes, SHRM does not ask for HR experience. It recommends a basic working knowledge of HR, so learn how an HR department works before you book.'],
      ['Is the “SHRM” module in an HR diploma the same thing?', 'No. In a syllabus, SHRM can stand for strategic human resource management. That is a subject. The SHRM certificate comes only from the association of the same name.'],
      ['Do SHRM certificates expire?', 'Yes, they run in three-year cycles. You renew with 60 professional development credits and a fee, or by taking the exam again.'],
    ],
    related: ['/hr-certification-courses', '/mba-vs-pgdm-in-hr', '/advanced-hr-certification', '/hr-business-partner-certification'],
  }),

  hr('Corporate HR Training Programs', {
    updated,
    description: 'Corporate HR training programs for companies: POSH awareness, leadership and people skills, how a session is planned and what to send with your enquiry.',
    eyebrow: 'For companies and teams',
    lead: 'Corporate HR training programs work when they start from a real problem: new managers who avoid difficult talks, a team that misses deadlines, a committee that has never handled a complaint. HR Remedy India has offered corporate training since 2010. This page helps you to plan a session with us.',
    programmes: ['payroll', 'analytics', 'ai-in-hr'],
    sections: [
      s('Subjects for teams and managers', 'We plan sessions on these subjects. One session should have one main subject.', [
        'Leading people: leadership, team building and conflict management',
        'Personal skills: time management, stress management and motivation',
        'Working with customers: sales and negotiation',
        'A fair workplace: POSH, diversity and inclusion, and disability awareness',
      ]),
      s('POSH training for employees and the Internal Committee', 'POSH stands for the prevention of sexual harassment. The Act of 2013 on sexual harassment of women at work covers public and private workplaces. A workplace with ten or more workers needs an Internal Committee. For smaller workplaces, complaints go to the Local Committee of the district.', [
        'The employer must organise workshops and awareness programmes for employees, and training for the committee members',
        'Employees need clear examples of what is not acceptable, and must know whom to contact',
        'Managers need to know what to do when somebody tells them about an incident',
        'Committee members need the complaint process, the time limits and the rules on confidentiality',
        'A training session supports your duties. It does not replace advice from a lawyer on a real complaint',
      ]),
      s('Skills for your HR team', [
        'Our open courses cover payroll, HR analytics, recruitment, performance management and AI in HR. If several people in your team need the same skill, tell us, and the training desk will say whether a group session or places in an open batch make more sense.',
        'Bring one of your own problems, without personal data. A payroll team might bring a full-and-final settlement that caused a dispute. A recruitment team might bring a vacancy that stayed open for four months.',
      ]),
      s('Digital marketing training for company teams', [
        'Our digital marketing programme is an open course. If you want a session for your own marketing team, ask the training desk whether it is possible. Say which channel matters now: search, social advertising, email or analytics. Also say who will do the work after the training. A team that has an agency needs to read reports and ask good questions. A team that runs its own campaigns needs practice inside the tools.',
      ]),
      s('What to send with your enquiry', 'With these details we can suggest an outline instead of a brochure.', [
        'The problem you want to solve, in one or two sentences',
        'The number of people, their roles and their experience',
        'The city, or online, with two or three possible dates',
        'The language of the session and the hours people can be away from work',
        'For POSH: whether the session is for employees, managers or committee members',
      ]),
      s('How to judge the result', 'Decide this before the session, with us or with any other provider.', [
        'What should people do differently on the next working day?',
        'Who will check it after 30 days?',
        'Which number should move: open positions, payroll errors, complaints answered in time?',
      ]),
    ],
    faqs: [
      ['Can the training take place at our office?', 'Yes. Sessions are planned for your location or online. Tell us the city and the size of the room, so that the trainer can plan the exercises.'],
      ['What does corporate training cost?', 'It depends on the subject, the length, the group and the place. Ask the training desk for a quotation once these points are clear.'],
      ['Is POSH training compulsory?', 'The Act makes the employer responsible for awareness programmes and for training the Internal Committee. Ask your legal adviser which other duties apply to your company.'],
      ['Do participants get a certificate?', 'Say in your enquiry if you need one and what it should state. We agree on it before the session.'],
    ],
    related: ['/hr-courses', '/payroll-course', '/digital-marketing-course', '/shrm-certification-india'],
  }),

  pharma('HPLC Training Course Guide', {
    updated: added,
    description: 'HPLC training course guide: what the technique involves, the syllabus to look for, how to judge practical training and the questions to ask a provider.',
    eyebrow: 'A guide to choosing · not a course we run',
    lead: 'Many quality control jobs in pharma ask for HPLC. HR Remedy India does not offer an HPLC course, and operating instruments is not part of our quality programme. This guide explains what good HPLC training contains, so that you can judge a provider before you pay.',
    programmes: ['quality-control-assurance'],
    sections: [
      s('What HPLC does', [
        'High performance liquid chromatography (HPLC) separates the substances in a liquid sample and shows how much of each is present. A pump pushes a liquid, called the mobile phase, through a narrow column filled with fine material. Each substance is held back for a different time, so the substances leave the column one after another. A detector at the end records each of them as a peak.',
        'In reversed-phase HPLC, the packing in the column is less polar than the liquid. Polar substances come out first and less polar ones later. A quality control laboratory uses results like these to check how much active ingredient a tablet contains, whether impurities stay within their limits and whether a product keeps its quality during storage.',
      ]),
      s('Who benefits from HPLC training', 'It pays off when the job you want has you working at the instrument.', [
        'B.Pharm, M.Pharm and chemistry graduates who want to work in quality control or analytical development',
        'Laboratory staff who do wet chemistry now and want to move to instruments',
        'Students whose research project needs chromatography',
        'Less useful for you: if you want to work in quality assurance documents, production planning or sales, you will read HPLC results but not produce them',
      ]),
      s('A suitable syllabus', 'Compare the provider’s module list with this one. A missing topic is a good question for the trainer.', [
        'Basics: polarity, pH and buffers, retention time and resolution',
        'Preparing the mobile phase: weighing, filtering, removing dissolved gas and labelling',
        'The instrument: pump, injector, column and detector, and what a change in pressure tells you',
        'A full run: system suitability, standards, samples and the integration of peaks',
        'Calculation: assay and impurity results from peak areas',
        'Method validation: specificity, accuracy, precision, range and robustness',
        'Care and faults: washing and storing a column, the logbook, leaks and drifting baselines',
        'Records: raw data, audit trail and data integrity',
      ]),
      s('Validation and data integrity: the topics that are often missing', [
        'A method has to be shown to work before its results count. The guideline ICH Q2(R2) describes the tests for this, and it has applied in the European Union since 14 June 2024. A second guideline, Q14, covers how a method is developed. You do not need to know them by heart, but a trainer should be able to explain both.',
        'The records matter as much as the run. The US regulator FDA describes data integrity as data that is complete, consistent and accurate. Its guidance uses the word ALCOA: attributable, legible, contemporaneously recorded, original or a true copy, and accurate. Ask the trainer to show you a run that failed and what was written down about it.',
      ]),
      s('How to evaluate the practical part', 'The word “practical” can mean a day of watching. Ask for numbers.', [
        'How many learners share one instrument, and how many hours will you operate it yourself?',
        'Do you work on a real instrument, on a simulation or with a video?',
        'Do you prepare your own mobile phase and standards?',
        'Do you calculate a result from your own run, and does someone check it?',
        'In which laboratory has the trainer worked, and for how long?',
      ]),
      s('Laboratory facilities to verify on a visit', 'Visit on a day when a class is running. Look for these things.', [
        'The instrument is switched on, a column is fitted and the logbook has recent entries',
        'A calibration label with a date on the HPLC, the balance and the pH meter',
        'HPLC-grade solvents, filters and labelled bottles',
        'Fume extraction, gloves, eye protection and separate containers for solvent waste',
        'The software that records the runs, with a login for each person',
      ]),
      s('Questions to ask before you pay', 'Ask for the answers in writing.', [
        'What is the total fee, and does it include solvents, columns and other material?',
        'What happens if the instrument is out of order during my batch?',
        'What exactly will the certificate say about practical work?',
        'What are the refund rules if the batch is moved or cancelled?',
        'What does placement support include, and what does it not include?',
      ]),
      s('Jobs that use HPLC', [
        'In pharma, look for quality control analyst, stability analyst, analytical development and method validation roles. Contract testing laboratories, food and water laboratories and research institutes also use the technique.',
        'Read ten adverts for the city you want. Write down the instruments and software they name and whether they ask for a certificate or for months of work at the instrument. That list tells you which training is worth its price.',
      ]),
      s('What you can study with us', [
        'Our three-month programme in quality control and quality assurance explains the system around the instrument: how a QC laboratory is set up, calibration and validation as concepts, testing of raw materials and finished products, stability studies, good manufacturing practice, documentation and audits. You work with templates for procedures and batch records.',
        'It does not replace instrument practice. If you need both, learn HPLC at a provider with a working laboratory and use our programme for the quality system.',
      ]),
    ],
    faqs: [
      ['Does HR Remedy India offer HPLC training?', 'No. We have no HPLC course and we do not give an HPLC certificate. Our quality programme covers quality concepts and documents. This page is a guide to choosing a provider.'],
      ['How long does HPLC training take?', 'There is no fixed length. A short workshop can show you the instrument and one run. Preparing solutions, running a sequence and finding faults take repeated practice. Compare the hours you spend at the instrument, not the number of days.'],
      ['Can I learn HPLC online?', 'Partly. Theory, calculations and reading chromatograms work well online. Preparing a mobile phase, fitting a column or finding a leak has to be practised in a laboratory.'],
      ['What is the difference between HPLC and GC?', 'In HPLC a liquid carries the sample through the column. In gas chromatography (GC) a gas does, so the sample must turn into vapour without breaking down. Many medicines do not, and that is why pharma laboratories use HPLC so often.'],
      ['Do I need an HPLC certificate for a QC job?', 'Each employer decides. In an interview, expect questions about what you did yourself: how you prepared the mobile phase, what you checked before the run and what you did when a result was out of limits.'],
    ],
    related: ['/qa-qc-course-in-pune', '/computer-system-validation-training-guide', '/courses-after-b-pharmacy', '/pharma-courses-pune'],
  }),

  pharma('Computer System Validation Training Guide', {
    updated: added,
    description: 'Computer system validation training guide for pharma: the rules behind CSV, the documents you learn to write, and how to judge a course before paying.',
    eyebrow: 'CSV in pharma · a guide to choosing',
    lead: 'Computer system validation (CSV) proves that software used in making or testing medicines does what it should, and keeps proving it. HR Remedy India does not run a CSV course. This guide shows what the subject contains, which rules stand behind it and how to compare training providers.',
    programmes: ['quality-control-assurance', 'production-manufacturing'],
    sections: [
      s('What computer system validation means', [
        'A pharma plant relies on software: for laboratory samples, for batch records, for warehouse stock, for the instruments in quality control. If one of these systems calculates wrongly or loses a record, a patient can be harmed and nobody may notice. Validation is the documented evidence that the system is fit for its intended use, from the first requirement to the day it is switched off.',
        'CSV here has nothing to do with the CSV file format. In job adverts you will also see “computerised system validation”, which means the same.',
      ]),
      s('The rules and guides you will meet', 'Ask which of these a course covers, and which version.', [
        '21 CFR Part 11: the rule of the US regulator FDA on electronic records and electronic signatures. It sets out when they count as much as paper records.',
        'EU GMP Annex 11: the European rules on computerised systems. The version in force dates from January 2011. A new draft went through public consultation from July to October 2025, together with a new Annex 22 on artificial intelligence, so check its status.',
        'GAMP 5, second edition: an industry guide published by ISPE in July 2022. It is not a law, but many companies base their procedures on it.',
        'Computer software assurance: FDA guidance for the production and quality system software of medical device makers. Some courses present it as a general replacement for CSV. Read its scope first.',
      ]),
      s('Documents a good course teaches you to write', 'CSV work is mostly careful writing and testing. These are the usual documents, in order.', [
        'User requirements: what the system must do, written so that each point can be tested',
        'Validation plan: who does what, and how much testing the risk justifies',
        'Risk assessment: what could go wrong, how bad it would be and how it would be noticed',
        'Test protocols for installation, operation and performance (IQ, OQ and PQ)',
        'Traceability matrix: a table that links every requirement to its test',
        'Validation report: what was tested, what failed and why the system may be used',
        'Change control and periodic review: how the system stays validated after an update',
      ]),
      s('An exercise to ask for', [
        'You do not need expensive software to learn the method. A spreadsheet that calculates a laboratory result is enough. Ask whether you will write its requirements, rate its risks, test it and decide what to do when a test fails.',
        'A course that only shows slides about regulations leaves out the skill that employers pay for: writing a test that another person can repeat.',
      ]),
      s('Who the work suits', 'You do not have to be a programmer. You do have to like order.', [
        'Pharmacy and science graduates who know good manufacturing practice and are comfortable with software',
        'Engineers and IT staff who want to move into a regulated industry',
        'Quality assurance, quality control and production staff whose plant is introducing a new system',
      ]),
      s('How to compare CSV courses', 'Put these questions to every provider.', [
        'Which systems has the trainer validated, and in what role?',
        'How many documents will I write myself, and who corrects them?',
        'Does the course cover data integrity, suppliers and cloud software?',
        'Is the material up to date for Annex 11 and GAMP 5?',
        'What does the certificate say, and who issues it?',
      ]),
      s('What you can study with us', [
        'Our three-month programmes in pharma quality and in production teach the ground that CSV stands on: good manufacturing practice, documentation, batch records, calibration and validation as concepts, audits, deviations and corrective action. Computer system validation is not a separate topic in them.',
        'If you are new to pharma, this order works well: learn how a regulated plant documents its work, then add CSV with a specialist provider.',
      ]),
    ],
    faqs: [
      ['Does HR Remedy India offer a CSV course?', 'No. We teach quality concepts and documentation in our pharma programmes. For computer system validation, use the questions on this page to choose a specialist provider.'],
      ['Is there a licence for CSV professionals?', 'We know of no licence that a regulator requires. Certificates come from training providers and professional bodies. Ask the employers you have in mind which ones they recognise.'],
      ['Do I need to know programming?', 'No. You need to understand what a system should do, describe it clearly and test it. Basic knowledge of databases, user rights and backups helps.'],
      ['What is the difference between CSV and software testing?', 'Software testing looks for faults. Validation goes further: it shows with approved documents that the system suits its use in a regulated process, and it continues after the system goes live.'],
    ],
    related: ['/hplc-training-course-guide', '/qa-qc-course-in-pune', '/courses-after-b-pharmacy', '/pharma-courses-pune'],
  }),

  pharma('Courses After B Pharmacy', {
    updated: added,
    description: 'Courses after B Pharmacy compared: M.Pharm, Pharm.D, MBA, clinical research and short pharma programmes, with the length and the work each one leads to.',
    eyebrow: 'Degree, clinical research or a job-focused programme',
    lead: 'After B.Pharm you can study for another degree, move into clinical research or learn one job in a pharma company. The right choice depends on the work you want to do every day. This page compares the routes and says plainly which of them we teach.',
    programmes: ['quality-control-assurance', 'production-manufacturing', 'sales-marketing', 'brand-management'],
    sections: [
      s('Start with one question: degree or job skill?', 'A degree opens doors that stay closed without it. A short programme gets you ready for one kind of work.', [
        'Choose a degree if you want to teach, do research or apply for roles that name M.Pharm, Pharm.D or MBA as a condition',
        'Choose a job-focused programme if the adverts you like accept B.Pharm and ask for practical knowledge',
        'Not sure: collect ten adverts and count how many demand a further degree',
      ]),
      s('M.Pharm', [
        'The M.Pharm regulations of the Pharmacy Council of India set two academic years of full-time study, and the second year includes a dissertation. It suits people who want to specialise, for example in pharmaceutics, analysis or pharmacology, and it is the usual route towards teaching and research.',
        'Check that the college is approved by the council, and ask it which entrance test and marks it requires this year.',
      ]),
      s('Pharm.D (Post Baccalaureate)', [
        'B.Pharm graduates can enter Pharm.D through the post-baccalaureate course. It takes three academic years: two years of study and one year of internship or residency. You need a B.Pharm from an institution approved by the Pharmacy Council of India.',
        'The work is close to patients and hospital wards. Choose it if clinical pharmacy attracts you more than industry does.',
      ]),
      s('MBA or PGDM with a pharma focus', [
        'A management degree takes about two years and prepares you for business roles such as product management. Ask whether pharma is a full specialisation or only one or two subjects. Our page on pharmaceutical management courses explains the difference between MBA, PGDM and a certificate.',
      ]),
      s('Clinical research and drug safety', 'B.Pharm graduates are among the usual learners in this field, because they already know medicines and pharmacology.', [
        'Clinical trials: site visits, consent and study documents',
        'Clinical data management: case report forms, data checks and queries',
        'Pharmacovigilance: collecting and assessing reports of side effects',
        'Regulatory affairs: dossiers and answers to the authority',
        'Medical coding and medical writing: for people who like terms and texts',
        'PG Diploma in Clinical Research: all of these in seven modules, for people who have not decided yet',
      ]),
      s('Three-month programmes for pharma companies', 'We teach four, in Pune and live online. Each one is built around one kind of job.', [
        'Quality control and quality assurance: for careful readers of procedures and records',
        'Production: for people who like plant work, planning and batch records',
        'Sales and marketing: for people who enjoy meeting doctors and chemists',
        'Brand management: for people who already understand the market and like to plan campaigns',
      ]),
      s('Compare cost, time and proof', 'Write the answers for your two favourite options side by side.', [
        'How many months will I have no salary, or a smaller one?',
        'What is the total cost, including travel, books and exams?',
        'Who awards the certificate or degree, and do the employers I want accept it?',
        'What will I be able to show at an interview: a dissertation, a project or a corrected assignment?',
      ]),
    ],
    faqs: [
      ['Which course is best after B.Pharm?', 'There is no single best course. M.Pharm suits research and teaching, Pharm.D suits hospital work, clinical research suits people who like studies and data, and a pharma programme suits people who want one particular job in industry.'],
      ['Can I work in pharma without M.Pharm?', 'Many entry roles in quality, production, sales and drug safety accept B.Pharm. Read the adverts for your city, because each employer sets its own conditions.'],
      ['Which route is the shortest?', 'A single-subject programme. Our four pharma programmes take three months each. M.Pharm takes two academic years and Pharm.D (Post Baccalaureate) three.'],
      ['Do you offer M.Pharm, Pharm.D or an MBA?', 'No. We offer practical programmes with a completion certificate from HR Remedy India. For a degree, apply to a college or university with the required approval.'],
      ['Can D.Pharm holders join your programmes?', 'D.Pharm holders can apply for the pharma programmes. Send the training desk your marks and year of passing, and a counsellor confirms whether the programme suits you.'],
    ],
    related: ['/clinical-research-courses-for-life-science-graduates', '/clinical-research-vs-pharmacovigilance', '/pharma-courses-pune', '/medical-representative-course', '/hplc-training-course-guide'],
  }),

  cr('Clinical Research vs Pharmacovigilance', {
    updated: added,
    description: 'Clinical research vs pharmacovigilance: how the daily work, documents, rules and entry roles differ, and how to decide which training suits you.',
    eyebrow: 'Two careers compared',
    lead: 'Clinical research finds out whether a treatment works and is safe, through planned studies. Pharmacovigilance watches over the safety of medicines, during studies and for as long as they are sold. The two fields share many terms, but the working day is quite different.',
    programmes: ['pg-diploma-clinical-research', 'clinical-trials', 'pharmacovigilance', 'clinical-data-management'],
    sections: [
      s('The difference side by side', 'Five points in which the two fields differ.', [
        'The question. Clinical research: does the treatment work in this study? Pharmacovigilance: is this medicine still safe for the people who use it?',
        'The time. Clinical research: from the protocol to the final report of a study. Pharmacovigilance: from the first trial to the last day on the market.',
        'The documents. Clinical research: protocol, consent form, case report form and monitoring report. Pharmacovigilance: safety case report, case narrative and periodic safety report.',
        'The people. Clinical research: investigators, participants and site staff. Pharmacovigilance: doctors and patients who report, safety physicians and authorities.',
        'The rhythm. Clinical research: visits and study milestones. Pharmacovigilance: a daily inbox of cases with fixed deadlines.',
      ]),
      s('A working day in clinical research', [
        'At a hospital site, a coordinator plans participant visits, checks that consent is recorded and files the study documents. A monitor visits several sites and compares the entries with the source records. In the office, others clean data, prepare submissions or write reports.',
        'The work suits people who like planning, talking to others and following one project for a long time. Some roles involve regular travel.',
      ]),
      s('A working day in pharmacovigilance', [
        'A drug safety associate receives reports of side effects, checks whether the key facts are there, enters the case, codes the terms and writes a short narrative. Serious cases have short deadlines. Later the cases are looked at together to find a pattern, called a signal.',
        'The work suits people who like to read closely, write briefly and finish many small tasks on time. It is mostly office work, and some teams work in shifts.',
      ]),
      s('Rules both fields share', [
        'Good Clinical Practice, ICH E6, applies to trials. Its revision E6(R3) has been in use in the European Union since 23 July 2025 with its principles and Annex 1, and Annex 2 follows on 15 January 2027. In India, the New Drugs and Clinical Trials Rules, 2019 set out how serious adverse events in trials are reported.',
        'The World Health Organization describes pharmacovigilance as detecting, assessing, understanding and preventing adverse effects and other problems with medicines and vaccines. India’s own programme, the Pharmacovigilance Programme of India (PvPI), started in July 2010. Its coordination centre has been at the Indian Pharmacopoeia Commission in Ghaziabad since April 2011.',
      ]),
      s('Where data management and medical coding fit', [
        'Clinical data management belongs to the study side: it designs the forms, checks the entries and locks the database. Medical coding serves both sides. The same dictionary, MedDRA, is used for side effects in a trial and for cases after approval.',
        'If you like safety topics but prefer tables to texts, look at data management or coding before you decide.',
      ]),
      s('How to decide', 'Say yes or no to each line. The side with more yes answers is a good place to start.', [
        'Clinical research: I like meeting people, planning visits and changing tasks during the day',
        'Clinical research: I can travel, or I want to work in a hospital',
        'Pharmacovigilance: I notice missing details and do not mind repeating a careful process',
        'Pharmacovigilance: I know drug names and can write a clear paragraph in English',
        'Both: I accept strict rules, and I write down what I did and when',
      ]),
      s('Training for either field', [
        'The PG Diploma in Clinical Research covers both, with pharmacovigilance as module 4 of 7. Choose it if you want to compare the areas before you apply. If you have already decided, the single programmes in clinical trials, pharmacovigilance or clinical data management go straight to one subject.',
        'All of them end with a completion certificate from HR Remedy India. A counsellor checks your degree first, because employers in both fields usually look for life-science, pharmacy, nursing or medical graduates.',
      ]),
    ],
    faqs: [
      ['Is pharmacovigilance part of clinical research?', 'Partly. Safety reporting is a duty in every trial, and the methods are the same. Pharmacovigilance also continues after approval, when there is no study any more, so companies run it as a department of its own.'],
      ['Which is better after B.Pharm, clinical research or pharmacovigilance?', 'Both accept B.Pharm graduates. Knowledge of medicines helps most in pharmacovigilance. If you want to work with study sites and participants, choose clinical research.'],
      ['Can I move from pharmacovigilance to clinical research later?', 'Yes, people move in both directions. Good Clinical Practice, MedDRA and safety reporting are useful in both, so your experience counts.'],
      ['Do I need two certificates?', 'No. One programme that fits the job is enough for a first application. Add a second subject when the adverts you read ask for it.'],
    ],
    related: ['/pharmacovigilance-courses', '/pharmacovigilance-course-pune', '/clinical-research-course-pune', '/pharmacovigilance-and-clinical-data-management', '/courses-after-b-pharmacy'],
  }),

  cr('Clinical SAS Course Guide', {
    updated: added,
    description: 'Clinical SAS course guide: what SAS programmers do in trials, the syllabus to look for, CDISC standards, the SAS exam and free ways to practise.',
    eyebrow: 'Clinical programming · a guide to choosing',
    lead: 'Clinical SAS programmers turn trial data into the tables and datasets that a study report needs. HR Remedy India does not teach SAS programming. This guide explains the work, a sound syllabus and the exam, so that you can choose a provider or start alone.',
    programmes: ['clinical-data-management', 'clinical-trials'],
    sections: [
      s('What clinical SAS means', [
        'SAS is software for working with data and statistics. “Clinical SAS” is not a separate product. It means using SAS for clinical trials: reading the cleaned data, building standard datasets and producing the tables, listings and figures of the study report.',
        'In the order of a trial, data management collects and cleans the data and locks the database. The SAS programmers take over from there, together with the statisticians. After them, medical writers describe the results.',
      ]),
      s('A sound syllabus', 'Look for these topics in this order. A course that starts with clinical tables and skips the basics will leave gaps.', [
        'Base SAS: reading files, cleaning, combining and summarising data',
        'SAS macros and PROC SQL: writing code that can be used again',
        'CDISC standards: the Study Data Tabulation Model (SDTM) for the collected data and the Analysis Data Model (ADaM) for the analysis',
        'Tables, listings and figures for a study report',
        'Define-XML: the file that describes the datasets to an authority',
        'Basic statistics: enough to understand what the statistician asks for',
        'Checking: a second person programs the same result independently, and the two are compared',
      ]),
      s('SDTM and ADaM in two sentences', [
        'SDTM arranges the collected trial data in a standard structure, so that a reviewer finds every study laid out in the same way. ADaM builds the datasets for the analysis on top of it, and each number can be traced back. CDISC, the Clinical Data Interchange Standards Consortium, is the organisation behind both. It lists them as required standards for data submitted to the US regulator FDA.',
      ]),
      s('The SAS exam', 'SAS runs its own certification. These details were correct on 2 January 2027. Check them again before you book.', [
        'Name: SAS Certified Professional: Clinical Trials Programming Using SAS 9.4, exam A00-282',
        'Length: 60 to 70 questions in 1 hour and 50 minutes',
        'Pass mark: 68 per cent',
        'Condition: you first hold the Base Programming Specialist or the Advanced Programming Professional credential from SAS',
      ]),
      s('Practise without paying for software', [
        'SAS OnDemand for Academics is free for students, teachers and independent learners and runs in the browser. Make three small files with invented data: participants, visits and side effects. Join them, count the side effects for each group and write down how you checked the result. This one exercise covers a large part of what an entry interview asks.',
      ]),
      s('SAS or R?', [
        'Some clinical teams also use R, which is free. The ideas carry over: clean data, standard datasets, checked results. If the adverts in your city name R, learn it after the basics of SAS, or the other way round. The CDISC standards describe the data and not the program, so that part is useful with either.',
      ]),
      s('How to choose a provider', 'Ask each provider the same questions.', [
        'Is the provider authorised by SAS? SAS asks learners to check this with its own training team in India.',
        'Is the practice data invented or public, and may I keep my programs as work samples?',
        'How many programs will I write myself, and who reviews them?',
        'Does the course prepare me for exam A00-282, including the credential I need first?',
        'What does the certificate say, and who issues it?',
      ]),
      s('What you can study with us', [
        'Our Clinical Data Management programme teaches the step before SAS: designing case report forms, setting up checks, resolving queries and locking the database. You work with sample forms and Excel. People who know this step understand where the data comes from and why it looks the way it does.',
        'There is no SAS or R module in it. If programming is your goal, combine it with a SAS course or go to the SAS course directly.',
      ]),
    ],
    faqs: [
      ['Does HR Remedy India offer a clinical SAS course?', 'No. We teach clinical data management, clinical trials and other clinical research subjects. This page helps you to choose a SAS provider.'],
      ['Who can learn clinical SAS?', 'People from two sides: life-science and pharmacy graduates who like logic, and statistics, mathematics or computing graduates who are willing to learn the language of trials.'],
      ['Should I learn clinical data management or SAS first?', 'If you have never seen a case report form, data management first makes SAS easier. If you already write code, start with SAS and read about trials beside it.'],
      ['Is clinical SAS difficult for a beginner?', 'The first weeks are, if you have never programmed. Small daily exercises help more than long weekend sessions. Try the free version for two weeks before you pay for a course.'],
    ],
    related: ['/clinical-data-management-course', '/clinical-data-management-course-pune', '/clinical-research-vs-pharmacovigilance', '/clinical-trials-course'],
  }),

  hr('HRMS Training Guide', {
    updated: added,
    description: 'HRMS training guide: what HR software does, which tasks to practise, and what SAP SuccessFactors and Workday training involve before you pay for a course.',
    eyebrow: 'HR software · SuccessFactors · Workday',
    lead: 'An HRMS is the system in which a company keeps its employee records, leave, attendance and reports. Using one is part of almost every HR job. Setting one up for a company is a different job. This guide helps you to choose the training that fits your goal.',
    programmes: ['digital-hr', 'generalist', 'payroll'],
    sections: [
      s('HRMS, HRIS, HCM and ATS: what the letters mean', 'Vendors use the names loosely. In practice they point to these things.', [
        'HRIS, human resource information system: the employee database, with records and documents',
        'HRMS, human resource management system: the database plus daily processes such as leave, attendance, payroll inputs and reviews',
        'HCM, human capital management: a wider suite for large companies, often with learning, pay planning and succession',
        'ATS, applicant tracking system: handles vacancies and candidates before they join',
      ]),
      s('Two goals, two kinds of training', 'Decide this first. It saves the most money.', [
        'HR user: you work in an HR team and need to keep records, run leave and attendance, prepare payroll inputs and pull reports. General HR training with HRMS practice is enough.',
        'HRMS consultant: you set up the system for companies, with their rules, workflows and access rights. This needs training on one product, usually from the software maker or its partners.',
      ]),
      s('Tasks every HR user should practise', 'If you can explain these steps, you will find your way in any system.', [
        'Turn a selected candidate into an employee record',
        'Collect documents through self-service and chase the missing ones',
        'Correct a wrong joining date, and record who approved the change',
        'Close the attendance month and pass the inputs to payroll',
        'Pull a headcount report and explain why it differs from last month',
        'Give a manager access to the team, and to nobody else',
      ]),
      s('Practise without a software licence', [
        'Build a small version in a spreadsheet with ten invented employees. Use one sheet for master data, one for leave and one that logs every change with date and reason. Then answer three questions from it: how many people work in each department, who has used the most leave, and which documents are missing.',
        'The exercise shows you why systems insist on employee numbers, fixed lists and approval steps. It also gives you a good example for an interview.',
      ]),
      s('SAP SuccessFactors training', [
        'SuccessFactors is SAP’s cloud software for HR. SAP offers free learning journeys on its own learning website. SAP also states there that the professional certification programme for SuccessFactors is being discontinued and that the courses and exams have moved to SAP Learning.',
        'So be careful with adverts that promise “SAP SuccessFactors certification”. Look up the current rules at SAP first, and ask the provider which credential you would receive and who issues it.',
      ]),
      s('Workday training', [
        'Workday marks each of its training offers with the people it is meant for. Introductory offers such as the Workday Basics Series are open to everyone. Some certifications are listed for customers and partners only, which means you take them through an employer. The Platform Administrator certification is listed for customers and for everyone.',
        'Read that line before you pay a third party. If the certificate you want is reserved for customers and partners, a private course cannot give it to you.',
      ]),
      s('What we teach', [
        'Digital HR Training covers applicant tracking, HRMS, payroll and attendance systems, digital joining, employee records, self-service and reports. HR portals are shown as a demonstration. The HR Generalist programme lists HRMS workflows in Keka and Darwinbox among its tools, next to recruitment, payroll and compliance.',
        'We are not a training partner of SAP or Workday, and our certificate does not replace theirs. It confirms that you completed our programme.',
      ]),
    ],
    faqs: [
      ['Which HRMS should I learn first?', 'The one that appears most often in the adverts for your city and your type of company. Start-ups and mid-sized companies in India often name different products from large international ones.'],
      ['Do you offer SAP SuccessFactors or Workday certification?', 'No. Those credentials come from the software makers. We teach how HR systems work and how HR teams use them.'],
      ['Do I need to know coding for HRMS work?', 'Not as an HR user. Consultants who set up systems work with rules, formulas and data files, and some of them learn a little code later.'],
      ['Is an HRMS course enough to get an HR job?', 'Usually not by itself. Employers look for knowledge of recruitment, records, payroll and labour law, and the software is the tool for that work. Learn the two together.'],
    ],
    related: ['/hr-courses', '/hr-generalist-training-pune', '/payroll-course', '/hr-analytics-course', '/hr-training-online-classes'],
  }),
];
