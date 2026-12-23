/**
 * One extra section per keyword page that was short: a worked example or a decision aid that belongs to that keyword
 * only. Examples use invented sample data and say so. Never copy a section to a second page (unit-tested).
 */
export const DEPTH_SECTIONS: Record<string, { heading: string; body: string[]; bullets?: string[] }> = {
  // ───────── Clinical research ─────────
  '/training/clinical-research-courses-pune': {
    heading: 'A quick way to shortlist two courses',
    body: [
      'Read three job adverts for each role that interests you and underline the verbs. Adverts that say coordinate, schedule and file point to clinical trials. Adverts that say validate, query and reconcile point to data management. Adverts that say assess, code and submit point to pharmacovigilance.',
      'Then bring the two best matches to a counselling session in Baner and ask to see a sample exercise from each course. Ten minutes with a real exercise tells you more than a list of module names, because you find out whether you enjoy the work itself.',
    ],
  },
  '/training/courses-in-clinical-data-management': {
    heading: 'How the same topic differs between the two routes',
    body: [
      'Take data queries as an example. In the diploma you learn what a query is, who raises it and why it matters to the study. In the focused programme you write a set of queries, compare the wording and learn which ones a site could answer without a phone call.',
      'The same is true of database lock. One route explains the milestone; the other works through the list of things that must be finished before it. Decide which level of detail your next job needs, and choose on that basis rather than on the length of the course.',
    ],
  },
  '/training/clinical-research-practical-training': {
    heading: 'What a well-written data query looks like',
    body: [
      'Suppose a sample record shows a participant’s weight as 72 kg at one visit and 27 kg at the next. A weak query says “check weight”. A useful query names the visit, states both values and asks the site to confirm or correct the second one against the source document.',
      'You practise that difference repeatedly. The query must not suggest the answer, because the correction has to come from the source record and not from the person reviewing the data. The same discipline applies to consent forms and safety narratives.',
    ],
  },
  '/training/practical-clinical-research-training': {
    heading: 'Turning practice into interview answers',
    body: [
      'Interviewers for entry roles often ask you to describe something you have done. Prepare one example for each exercise: the material you were given, the problem you found, what you did and what you would check next time.',
      'For a coordinator role, talk through how you used a visit schedule to spot a missed procedure. For a data role, explain how you worded a query. For a safety role, describe how you put the events of a sample case in order. For a coding role, explain why you rejected a term that looked correct. Say clearly that the material was sample data.',
    ],
  },
  '/training/pg-diploma-in-clinical-research-in-pune': {
    heading: 'Planning your months in Pune',
    body: [
      'If you are moving to Pune for the diploma, plan for the two phases separately. Theory follows a class timetable, so living within easy reach of Baner saves hours each week. The practical phase may follow a different routine, so ask about its location before you sign a long rental agreement.',
      'If you already live in the city, check the travel time at the hour your class would start, not at midday. Students who work part-time should ask early about batch timings, because evening and weekend options depend on the batch.',
    ],
  },
  '/training/clinical-trials-course': {
    heading: 'Reading a visit schedule: a small example',
    body: [
      'A protocol usually contains a table with visits across the top and procedures down the side. Imagine that visit 3 is due on day 28, with two days allowed either side, and needs a blood sample before the morning dose.',
      'From that one line a coordinator works out the earliest and latest date for the visit, tells the participant not to take the dose at home that morning and makes sure the sample kit is ready. If the visit happens on day 31, it is outside the window and has to be recorded as a deviation. The course teaches you to read a schedule in this way.',
    ],
  },
  '/training/clinical-data-management-course-in-pune': {
    heading: 'What to compare when you visit a CDM classroom',
    body: [
      'Ask to see one exercise from start to finish: the blank form, the completed record with mistakes in it and the corrected version. It shows whether the course teaches data checking or only describes it.',
      'Also ask how many records you will review yourself, who comments on your queries and whether you will design a form as well as fill one in. Designing a form is the quickest way to understand why data goes wrong: a free-text box for a date will be completed in five different formats, while a fixed date field will not.',
    ],
  },
  '/training/pharmacovigilance-course-in-pune': {
    heading: 'Serious and severe are not the same word',
    body: [
      'New learners often mix up these two terms, and the difference decides how a case is handled. Severity describes intensity: a headache can be severe. Seriousness describes the outcome, for example a hospital stay, a life-threatening event or death.',
      'So a severe headache that passes at home may be non-serious, while a mild reaction that leads to a hospital admission is serious. Seriousness affects how quickly a case has to be reported, so you practise making this decision on sample cases before you move on to narratives.',
    ],
  },
  '/training/medical-coding-classes': {
    heading: 'How the MedDRA levels fit together',
    body: [
      'MedDRA has five levels. The most specific is the lowest level term, which is close to the words a reporter would use. Several of these link to one preferred term, which stands for a single medical concept. Above that are the high level term, the high level group term and the system organ class.',
      'In class you usually search at the lowest level and then look at the preferred term it belongs to. Checking the levels above is a quick test of sense: if a stomach complaint has landed under a skin category, you have chosen the wrong term.',
    ],
  },
  '/training/medical-coding-classes-in-pune': {
    heading: 'Getting the most from a classroom session',
    body: [
      'Code the practice terms on your own before you look at anyone else’s answers. Then mark each one as sure, unsure or guessed. The unsure group is what classroom time is for, because the trainer can explain which detail in the report should have settled the choice.',
      'Keep a short error log with three columns: the reported words, the term you chose and the reason it was wrong. After a few sessions a pattern appears. Some learners add details that were not reported; others stop at the first match. Knowing your own habit improves accuracy faster than coding more terms.',
    ],
  },
  '/training/medical-coding-practical-training': {
    heading: 'One report, three codes',
    body: [
      'A practice report reads: “Patient had vomiting and dizziness after taking the antibiotic for a throat infection.” There are two events here, vomiting and dizziness, and each is coded separately. The throat infection is the reason for treatment, not a reaction, so it belongs in a different field.',
      'The antibiotic is not named, so it cannot be matched to an exact product, and the right step is to ask for the name. A short sentence like this one tests four habits at once, which is why mixed examples follow the single-term exercises.',
    ],
  },
  '/training/regulatory-affairs-course': {
    heading: 'How a dossier is organised',
    body: [
      'Many authorities accept the Common Technical Document, a shared structure with five modules. Module 1 holds regional administrative information. Module 2 contains summaries. Module 3 covers quality, meaning how the product is made and controlled. Module 4 holds non-clinical study reports and Module 5 holds clinical study reports.',
      'Knowing the structure helps you work quickly. If a reviewer asks about the shelf life of a tablet, you look in Module 3. If the question is about a trial result, you look in Module 5 and check that the summary in Module 2 says the same thing.',
    ],
  },
  '/training/medical-writing-course': {
    heading: 'The same finding, written for two readers',
    body: [
      'Take a sample result: 12 of 80 participants on the medicine reported nausea, compared with 5 of 80 on placebo. In a study report you would state the numbers, the groups and the table they come from, without comment.',
      'For a patient leaflet you would write that some people may feel sick, and say what to do about it. Neither version is a simplified copy of the other. Each answers a different question for a different reader, and both must agree with the same source. Exercises of this kind are the centre of learning to write for medicine.',
    ],
  },
  '/pharmacovigilance-courses': {
    heading: 'Where drug-safety reports come from',
    body: [
      'Reports arrive from doctors, pharmacists, patients, clinical trials and published articles. Each source has its own weakness. A patient may describe a symptom clearly but not know the dose. A journal article may give clinical detail but not enough to identify the individual case.',
      'A drug safety associate looks for four basics before a case can be processed: an identifiable patient, an identifiable reporter, a suspected medicine and an event. If one is missing, the first task is follow-up. This is why the work suits people who are good at noticing what is not there.',
    ],
  },
  '/pharmacovigilance-certificate-course': {
    heading: 'What to keep alongside the certificate',
    body: [
      'A certificate shows that you finished; samples show what you can do. Keep one case narrative you wrote from sample data, together with the comments you received and the improved version. It gives you something concrete to discuss in an interview.',
      'Add a one-page summary of the terms you can explain without notes, such as adverse event, adverse reaction, seriousness, causality, expectedness and signal. If you hesitate over any of them, revise that topic before you apply. Employers often check these definitions early in a drug-safety interview.',
    ],
  },
  '/pharmacovigilance-training-online': {
    heading: 'A study routine that works for remote learners',
    body: [
      'Safety work is detailed, so short daily practice is better than one long weekend session. After each live class, take one sample case and write the narrative the same day, while the discussion is fresh. Read it aloud the next morning; missing dates and unclear order are easier to hear than to see.',
      'Send your questions before the next session with the case number and the exact sentence you are unsure about. Trainers can answer a precise question in a minute. If your connection is unreliable, join from a phone as a backup so that you still hear the case discussion.',
    ],
  },
  '/pharmacovigilance-courses-in-pune': {
    heading: 'Is a classroom better for drug safety?',
    body: [
      'It helps with one skill in particular: judgement. Two learners can read the same sample case and disagree about whether the event was serious or whether the medicine could have caused it. Hearing how someone else reasoned, and what the trainer thought of it, is easier across a table.',
      'Choose the Baner classroom if you learn by discussion, are new to professional English or want a fixed routine. Choose live online if you work shifts or live outside Pune. The case material is the same, so decide on the setting in which you will actually finish the exercises.',
    ],
  },
  '/medical-coding-course': {
    heading: 'Is medical coding the right work for you?',
    body: [
      'Try this small test. Read the phrase “patient felt burning while passing urine since two days”. A coder’s first thought is the medical concept, painful urination, and the second is what must not be added. Nothing in the sentence says there is an infection, so an infection cannot be coded.',
      'If you enjoy that kind of precision, coding is likely to suit you. The work is quiet, rule-based and measured on accuracy. If you would rather talk to people for most of the day, look at trial coordination instead.',
    ],
  },
  '/medical-coding-course-in-pune': {
    heading: 'Which employers use clinical coding skills',
    body: [
      'Coding is rarely a department of its own. Look for it inside clinical data management teams, drug-safety teams and the service companies that support pharmaceutical sponsors. Job titles vary, so search for medical coder, clinical coder, safety associate and data associate rather than one title only.',
      'Hospitals and insurance service companies in Pune also advertise for coders, but usually for billing codes. Read the advert for the names of the code sets: MedDRA and WHODD point to clinical research, while ICD and CPT point to billing. Applying to the right group saves time.',
    ],
  },
  '/medical-coding-classes-online': {
    heading: 'Setting up for dictionary practice at home',
    body: [
      'Coding needs two things on screen at once: the reported text and the dictionary. A second monitor is useful, but a laptop with two windows side by side works. A phone alone is too small for browsing a term hierarchy.',
      'Agree on a fixed practice time with yourself, and time a set of twenty terms each week. Record how many were right and how long they took. Accuracy should improve first and speed later; if speed improves while accuracy falls, slow down. Share the terms you missed at the next live session so that the trainer can work through them with the group.',
    ],
  },
  '/medical-coding-institute-in-pune': {
    heading: 'Five questions for a visit or a first call',
    body: ['Ask the same questions at every institute, write down the answers and compare them at home.'],
    bullets: [
      'Which code sets are taught, and which are not?',
      'How many terms will I code myself, and who checks them?',
      'May I see a mock test paper and how it is marked?',
      'What exactly will be printed on the certificate?',
      'What is included in the fee, and is it confirmed in writing?',
    ],
  },
  // ───────── HR: general ─────────
  '/training/hr-training-courses': {
    heading: 'Three example learning paths',
    body: ['These are examples of a sensible order, not fixed packages. A counsellor can adjust them to your background.'],
    bullets: [
      'Commerce graduate who likes numbers: generalist training first, then Advanced Payroll Management, then Compensation and Benefits',
      'Recruiter who wants a wider role: generalist training to fill the payroll and compliance gaps, then HR Business Partner after some experience',
      'HR executive asked for reports every month: HR Analytics straight away, because the operational basics are already in place',
      'Graduate with a free year who wants everything in one programme: the PG Diploma in Human Resource Management',
    ],
  },
  '/training/hr-classes': {
    heading: 'An example exercise: writing a job description',
    body: [
      'You are told that a sales manager wants “a dynamic person for the team”. That is not enough to hire on. In class you write the questions to ask: what will this person do in the first month, which skills are essential, who do they report to and what is the working pattern?',
      'You then turn the answers into a job description and shortlist three sample CVs against it. Learners usually find that a vague requirement produces a vague shortlist. That is the point of the exercise: most hiring problems start before the advert is published.',
    ],
  },
  '/training/human-resource-courses': {
    heading: 'Which function suits which kind of person',
    body: ['Think about the part of your current work or studies you would happily do more of.'],
    bullets: [
      'You like meeting people and working to targets: talent acquisition',
      'You like order, rules and a clear right answer: payroll and compliance',
      'You like finding patterns in numbers: HR analytics',
      'You notice gaps and inconsistencies: HR audit',
      'You enjoy explaining and persuading: HR business partnering',
      'You care about fairness and structure: compensation or performance management',
    ],
  },
  '/training/human-resource-classes': {
    heading: 'Following one employee through the topics',
    body: [
      'Imagine a sample employee, Asha, who joins on the 10th of the month. The hiring class covers her offer. The onboarding class covers her documents and employee file. The payroll class works out how many days she is paid for in the first month.',
      'Six months later she is confirmed, so a letter is needed. After two years she resigns, and the exit class covers her notice period, handover, unused leave and final settlement. Following one person in this way shows how a mistake in the first week, such as a wrong joining date, reappears in payroll and again at exit.',
    ],
  },
  // ───────── HR: Pune ─────────
  '/training/hr-classes-in-pune': {
    heading: 'Choosing between a weekday and a weekend batch',
    body: [
      'A weekday batch keeps topics close together, so you remember Monday’s salary structure when you calculate deductions on Wednesday. It suits students and people between jobs. A weekend batch leaves several days between sessions, which works well if you can use them for practice.',
      'If you work full-time, be realistic about travel. Baner is convenient from Aundh, Balewadi, Pashan and Hinjawadi, but a long cross-city journey after a working week is a common reason for missed classes. In that case ask about live online sessions instead.',
    ],
    bullets: ['Bring a laptop if you have one', 'Carry your degree documents to the first meeting', 'Ask who to call if you will be late or absent'],
  },
  '/training/hr-course-in-pune': {
    heading: 'What to ask before paying for a first course',
    body: [
      'Ask to see the module list with hours, not only topic names. A course that gives payroll two hours and one that gives it twenty-four are different courses, even if both brochures say “payroll”.',
      'Ask what you will produce yourself. A completed salary sheet, a joining checklist and a sourcing exercise are things you can describe to an employer. Then ask what happens after the last class: who reviews your CV, and how many practice interviews are included. Finally, ask for the fee and the certificate wording in writing.',
    ],
  },
  '/training/hr-courses-pune': {
    heading: 'Courses that are often confused',
    body: ['Some names in the list sound alike. This is how they differ.'],
    bullets: [
      'Digital HR and AI in HR: the first is about using HR systems and portals, the second about using AI assistants responsibly in HR tasks',
      'Payroll and Global Payroll: the first runs Indian payroll, the second checks payroll delivered by partners in several countries',
      'Payroll and Compensation: the first pays the salary correctly, the second decides what the salary should be',
      'HR Audit and HR Analytics: the first checks whether work follows policy and law, the second studies what the workforce data shows',
      'PG Diploma and Advanced HR Practices: the first starts from the basics, the second assumes HR experience',
    ],
  },
  '/training/human-resource-management-courses-in-pune': {
    heading: 'A management question worked through',
    body: [
      'A sample company in Pune plans to open a second shift. An administrator asks how many offer letters to print. A manager asks different questions first: how many people the shift needs, which skills are missing, whether current staff could move and what it will cost over a year.',
      'You then compare three options: hire, retrain or use contract staff. Each one has a cost, a time to fill and a compliance effect. There is rarely one right answer, so you learn to set out the choices clearly enough for a business head to decide. That is the step from HR administration to HR management.',
    ],
  },
  // ───────── HR: certification ─────────
  '/training/hr-certification-classes': {
    heading: 'What makes a good assignment submission',
    body: [
      'Trainers look for the reasoning as well as the result. For a payroll sheet, leave the formulas visible and add a note on any figure you had to assume. For a dashboard, write one sentence under each chart saying what it shows. For an audit checklist, record the evidence you looked at, not only “yes” or “no”.',
      'Submit a complete draft rather than a perfect half. Feedback on a full piece of work tells you which part to fix, while an unfinished one only tells you that it is unfinished. Keep the corrected version, because it is what you will show later.',
    ],
  },
  '/training/hr-certification': {
    heading: 'How to list an HR certification on your CV',
    body: [
      'Give the full programme name, the organisation that issued it and the year. Then add one line about the work: for example, “prepared a monthly payroll for a sample company, including statutory deductions and one final settlement”.',
      'Avoid the word “certified” on its own, because a reader cannot tell which body you mean. Do not list a training certificate under degrees; place it under training or professional development. An honest entry is easier to defend in an interview, and a specific one is more useful to the person reading it.',
    ],
  },
  '/training/human-resource-certification': {
    heading: 'Check your starting point first',
    body: ['Answer yes or no to each question. Two or more “no” answers suggest starting with generalist training before a specialist certification.'],
    bullets: [
      'Can you explain the difference between gross and net salary?',
      'Have you taken a new joiner through documents and onboarding?',
      'Can you use a lookup formula and a PivotTable in Excel?',
      'Do you know which registers and returns your workplace has to maintain?',
      'Have you explained an HR policy to an employee who disagreed with it?',
    ],
  },
  // ───────── HR: diploma ─────────
  '/training/post-graduate-diploma-in-hr': {
    heading: 'Fitting nine months around the rest of your life',
    body: [
      'Before you enrol, write down the hours you can really give each week, including practice time. Payroll and analytics both need regular work in Excel between classes. If you are also preparing for entrance exams or working full-time, say so, and ask which batch pattern suits you.',
      'It also helps to agree with yourself when job applications begin. Many learners wait until the last month. A better plan is to prepare a basic CV after the recruitment module, because you will have just learned how recruiters read one, and to add each project as you finish it.',
    ],
  },
  '/training/pg-diploma-in-human-resource': {
    heading: 'Why the operational half matters later',
    body: [
      'Every advanced topic depends on clean operations. An attrition report is wrong if exit dates were recorded late. A salary benchmark is misleading if job titles are inconsistent. A performance rating cannot be linked to pay if the salary structure is not understood.',
      'So treat the early modules as more than an introduction. When you prepare an employee master sheet, think about who will use each column later. When you calculate a final settlement, note which earlier record supplied each figure. Learners who make these connections find the analytics and business partner modules much easier.',
    ],
  },
  '/training/pg-diploma-in-hrm': {
    heading: 'One problem seen by five modules',
    body: [
      'A sample company loses many new joiners within ninety days. HR analytics measures it: which teams, which recruiters, which month. Performance management asks whether goals were set in the first weeks. The business partner module turns the finding into a conversation with the team manager.',
      'Strategic HRM asks whether the hiring plan was realistic in the first place, and AI in HR helps you summarise exit comments without exposing anyone’s name. Working on one problem from five sides shows why these modules are taught together rather than as separate short courses.',
    ],
  },
  // ───────── HR: analytics, audit ─────────
  '/training/hr-analytics-certification': {
    heading: 'Attrition explained with a small sample',
    body: [
      'A sample team starts the year with 48 people and ends with 52, and 5 people leave during the year. Average headcount is 50, so attrition is 5 divided by 50, or one in ten. That is the easy part.',
      'The useful questions come next. Were the five who left new or experienced? Did they leave one manager? Were any of them internal transfers that should not have been counted? With a team this small, one more exit changes the figure sharply, so you also learn to say when a number is too small to support a conclusion.',
    ],
  },
  '/training/hr-audit-training': {
    heading: 'Writing one finding properly',
    body: ['A sample audit of 20 employee files finds that 4 have no signed appointment letter. A complete finding has four parts.'],
    bullets: [
      'Condition: 4 of the 20 files reviewed had no signed appointment letter',
      'Expected standard: company policy requires a signed copy on file from the joining date',
      'Risk: the terms of employment may be difficult to prove in a dispute',
      'Action: obtain the missing copies, name the person responsible and set a date, then check the next joiners',
    ],
  },
  '/training/certified-hr-auditor-course': {
    heading: 'A situation every HR auditor meets',
    body: [
      'You find a gap in a register and the person who maintains it asks you not to report it, because they will correct it by evening. An auditor’s job is to record what was found on the day and then record that it was corrected. Both statements are true, and both belong in the report.',
      'The programme uses situations like this because technique is only half of the role. People must be able to trust that you will report fairly, keep employee information confidential and never audit work that you did yourself.',
    ],
  },
  // ───────── HR: specialist ─────────
  '/training/payroll-training-in-pune': {
    heading: 'A one-line example: paid days',
    body: [
      'A sample employee joins on the 11th of a 30-day month and takes one day of unpaid leave. They are employed for 20 days and paid for 19. If the monthly gross is 30,000, a calendar-day method gives 19,000 before deductions.',
      'A company that uses working days instead of calendar days reaches a different figure from the same attendance. Neither is a calculation mistake; it is a policy choice that has to be applied to everyone in the same way. You learn to ask for the rule first and calculate second.',
    ],
  },
  '/training/global-payroll-certification': {
    heading: 'A sample pay calendar problem',
    body: [
      'A company pays staff in India, Germany and the United Arab Emirates. The three teams have different weekends and public holidays, and each partner needs approved inputs several working days before payment. A bonus approved late on a Thursday may be early enough for one country and too late for another.',
      'You practise building one calendar that shows the cut-off, review, approval and payment date for each country, working backwards from pay day. It is a simple sheet, yet it prevents many of the errors that reach employees.',
    ],
  },
  '/training/compensation-and-benefits-course': {
    heading: 'Where someone sits in a salary band',
    body: [
      'A sample band runs from 40,000 to 60,000 a month, with a midpoint of 50,000. One employee earns 42,000 and another earns 58,000 for the same job. Dividing each salary by the midpoint gives 0.84 and 1.16, a measure called the compa-ratio.',
      'The number does not say who is paid unfairly. It tells you where to look. The first person may be new to the role and the second very experienced. If they have equal experience and results, you have a pay question to raise. The course teaches you to use the figure as a starting point for that discussion.',
    ],
  },
  '/training/performance-management-system-training': {
    heading: 'Rewriting a weak goal',
    body: [
      'A manager writes “improve recruitment” as a goal. Nobody can rate it fairly at the end of the year. You practise turning it into something both sides can check: “close the six approved sales vacancies by 30 June, with each new joiner completing probation”.',
      'The second version says what, how many and by when, and it includes quality as well as speed. You also learn what to do when circumstances change. If two vacancies are cancelled in April, the goal is revised and noted then, not argued about in the review meeting.',
    ],
  },
  '/training/hr-business-partner-certification': {
    heading: 'A first meeting with a business head',
    body: [
      'A sample operations head says, “I need ten more people.” An HR executive opens ten vacancies. An HR business partner asks what is not getting done, looks at overtime and absence, and finds that one shift is short while another has spare capacity.',
      'The proposal may then be four new hires, a change to the shift plan and training for two supervisors. You practise preparing for that conversation: which figures to bring, which questions to ask first and how to disagree without losing the relationship.',
    ],
  },
  '/training/advanced-hr-certification': {
    heading: 'How the specialisms meet in one project',
    body: [
      'A sample company believes it is losing good people because of pay. Salary benchmarking checks whether that is true. Analytics compares who left with their performance ratings. An audit looks at whether increments followed the policy.',
      'The answer may be that pay is competitive, but increments were applied unevenly between departments. A leader with only one specialism could easily have recommended a costly pay rise. Working across the modules teaches you to test the first explanation before you act on it, which is what senior HR roles require.',
    ],
  },
};
