import type { LandingPage } from '@hrri/shared';
import { make, s, SUPPORT } from './landing-course-guides';

/**
 * Topic guides added on 2026-12-30: subjects that people ask the training desk about and that no other page explains.
 * The same rules as for the course guides apply. Facts about outside bodies (AAPC, AHIMA, SHRM, HRCI, Google, Meta, HubSpot)
 * were read on their own websites on that day; the links are in SUPPORT_CONTENT[path].sources. Check them again once a year:
 * exam windows and entry rules change. HR Remedy India is not a partner of any of these bodies, and each page says so.
 */
const updated = '2026-12-30';
const hr = make('hr');
const cr = make('clinical-research');
const dm = make('digital-marketing');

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
];
