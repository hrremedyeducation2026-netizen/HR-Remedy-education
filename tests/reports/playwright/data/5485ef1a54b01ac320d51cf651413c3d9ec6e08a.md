# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public.spec.ts >> public site >> homepage: one H1, brand, primary navigation says Practical Training
- Location: tests\e2e\public.spec.ts:4:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('navigation', { name: /main|primary/i }).first().getByText('Practical Training').first()
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('navigation', { name: /main|primary/i }).first().getByText('Practical Training').first() with timeout 10000ms
  - waiting for getByRole('navigation', { name: /main|primary/i }).first().getByText('Practical Training').first()

```

```yaml
- banner:
  - link "Skip to main content":
    - /url: "#main"
  - link "HR Remedy India Education — home":
    - /url: /
  - button "Search practical training"
  - link "Talk to a Counsellor":
    - /url: /counselling
  - button "Open menu" [expanded]
  - dialog "Menu":
    - text: Menu
    - button "Close menu"
    - navigation "Mobile":
      - paragraph: Practical training
      - list:
        - listitem:
          - link "Practical HR Training 12":
            - /url: /training/hr
        - listitem:
          - link "Practical Digital Marketing Training 8":
            - /url: /training/digital-marketing
        - listitem:
          - link "Practical Clinical Research Training 7":
            - /url: /training/clinical-research
        - listitem:
          - link "Practical Pharmaceutical Training 4":
            - /url: /training/pharmaceutical
        - listitem:
          - link "Practical Data Science Training 6":
            - /url: /training/data-science
        - listitem:
          - link "Entrepreneurship Development Training 5":
            - /url: /training/entrepreneurship
      - list:
        - listitem:
          - link "Upcoming Batches":
            - /url: /upcoming-batches
        - listitem:
          - link "Student Tools":
            - /url: /free-student-tools
        - listitem:
          - link "Success Stories":
            - /url: /student-success-stories
        - listitem:
          - link "Blog":
            - /url: /blog
        - listitem:
          - link "About":
            - /url: /about
        - listitem:
          - link "Contact":
            - /url: /contact
        - listitem:
          - link "Student login":
            - /url: /login
    - link "Talk to a Counsellor":
      - /url: /counselling
    - link "Call":
      - /url: tel:+919921004643
    - link "WhatsApp (opens in new tab)":
      - /url: https://wa.me/919921004643?text=Hello%2C%20I%20would%20like%20to%20know%20about%20practical%20training%20at%20HR%20Remedy%20India.
    - paragraph: +91 9921004643
- main:
  - region "19+ years of practical learning, now in one place.":
    - paragraph: Since 2007
    - heading "19+ years of practical learning, now in one place." [level=1]:
      - text: 19+ years of practical learning,
      - emphasis: now in one place.
    - paragraph: Practical training in human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship — taught by people who do the work. Classroom training in Pune and live online.
    - link "Talk to a Counsellor":
      - /url: /counselling
    - link "Explore Practical Training":
      - /url: /training
    - paragraph:
      - text: Prefer to call?
      - link "+91 9921004643":
        - /url: tel:+919921004643
    - img "Learners in a practical training classroom session at HR Remedy India"
    - img "Learners holding their training certificates"
    - img "Group photo at a practical training workshop"
  - region "Organisations HR Remedy India has worked with and where our learners have worked":
    - heading "Organisations HR Remedy India has worked with and where our learners have worked" [level=2]
    - list "Organisations":
      - listitem:
        - img "Tata Consultancy Services"
      - listitem:
        - img "HDFC Bank"
      - listitem:
        - img "Larsen & Toubro"
      - listitem:
        - img "Philips"
      - listitem:
        - img "Infosys"
      - listitem:
        - img "Taj Hotels Resorts and Palaces"
      - listitem:
        - img "Schneider Electric"
      - listitem:
        - img "Kotak Mahindra Bank"
      - listitem:
        - img "Accenture"
      - listitem:
        - img "Wipro"
      - listitem:
        - img "Cognizant"
      - listitem:
        - img "Tech Mahindra"
      - listitem:
        - img "Genpact"
      - listitem:
        - img "Mahindra"
      - listitem:
        - img "Novartis"
      - listitem:
        - img "ITC Limited"
      - listitem:
        - img "Amdocs"
      - listitem:
        - img "Unilever"
    - button "Pause logo scroll"
    - paragraph:
      - link "See all industry connections":
        - /url: /industry-connections
  - region "Choose the industry you want to work in":
    - paragraph: Practical training
    - heading "Choose the industry you want to work in" [level=2]
    - text: Each area is built around the tasks you will do at work, using the same formats and tools teams use.
    - list:
      - listitem:
        - link "Practical HR Training Recruitment, payroll, statutory compliance, analytics and the everyday work of an HR team, practised on the formats HR teams actually use. 12 programmes":
          - /url: /training/hr
          - heading "Practical HR Training" [level=3]
          - paragraph: Recruitment, payroll, statutory compliance, analytics and the everyday work of an HR team, practised on the formats HR teams actually use.
          - paragraph: 12 programmes
      - listitem:
        - link "Practical Digital Marketing Training SEO, social media, Google and Meta ads, analytics and AI tools, learned by planning and running real campaign formats. 8 programmes":
          - /url: /training/digital-marketing
          - heading "Practical Digital Marketing Training" [level=3]
          - paragraph: SEO, social media, Google and Meta ads, analytics and AI tools, learned by planning and running real campaign formats.
          - paragraph: 8 programmes
      - listitem:
        - link "Practical Clinical Research Training Clinical trials, data management, drug safety, medical coding, regulatory affairs and medical writing, explained in the order a medicine reaches patients. 7 programmes":
          - /url: /training/clinical-research
          - heading "Practical Clinical Research Training" [level=3]
          - paragraph: Clinical trials, data management, drug safety, medical coding, regulatory affairs and medical writing, explained in the order a medicine reaches patients.
          - paragraph: 7 programmes
      - listitem:
        - link "Practical Pharmaceutical Training Pharma sales and marketing, brand management, quality control and assurance, and manufacturing, for pharmacy and science graduates. 4 programmes":
          - /url: /training/pharmaceutical
          - heading "Practical Pharmaceutical Training" [level=3]
          - paragraph: Pharma sales and marketing, brand management, quality control and assurance, and manufacturing, for pharmacy and science graduates.
          - paragraph: 4 programmes
      - listitem:
        - link "Practical Data Science Training Python, data analytics, machine learning, deep learning and generative AI, practised on projects with real datasets. 6 programmes":
          - /url: /training/data-science
          - heading "Practical Data Science Training" [level=3]
          - paragraph: Python, data analytics, machine learning, deep learning and generative AI, practised on projects with real datasets.
          - paragraph: 6 programmes
      - listitem:
        - 'link "Entrepreneurship Development Training Turn an idea into a business plan: business models, finance, legal setup, funding, marketing, operations and a business simulation. 5 programmes"':
          - /url: /training/entrepreneurship
          - heading "Entrepreneurship Development Training" [level=3]
          - paragraph: "Turn an idea into a business plan: business models, finance, legal setup, funding, marketing, operations and a business simulation."
          - paragraph: 5 programmes
  - region "What do you want to do next?":
    - paragraph: Start from your goal
    - heading "What do you want to do next?" [level=2]
    - list:
      - listitem:
        - link "Start a career in HR":
          - /url: /training/hr/generalist
      - listitem:
        - link "Move into HR analytics":
          - /url: /training/hr/analytics
      - listitem:
        - link "Become a payroll executive":
          - /url: /training/hr/payroll
      - listitem:
        - link "Get into digital marketing":
          - /url: /training/digital-marketing/digital-marketing-with-ai
      - listitem:
        - link "Work in clinical research":
          - /url: /training/clinical-research/pg-diploma-clinical-research
      - listitem:
        - link "Learn data analytics":
          - /url: /training/data-science/data-analytics
      - listitem:
        - link "Start a business":
          - /url: /training/entrepreneurship/entrepreneurship-training
      - listitem:
        - link "Not sure? Take the career quiz":
          - /url: /free-student-tools/career-path-finder
  - region "Featured practical training":
    - paragraph: Popular with learners
    - heading "Featured practical training" [level=2]
    - link "View all 42 programmes":
      - /url: /training
    - list:
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "Data Analytics and Visualisation" [level=3]:
            - link "Data Analytics and Visualisation":
              - /url: /training/data-science/data-analytics
          - paragraph: Clean, analyse and present data so others can understand it at a glance.
          - button "Save Data Analytics and Visualisation"
          - button "Compare Data Analytics and Visualisation"
          - status
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "Digital Marketing with AI" [level=3]:
            - link "Digital Marketing with AI":
              - /url: /training/digital-marketing/digital-marketing-with-ai
          - paragraph: Broad digital marketing training covering SEO, social media, ads, email and analytics, with AI tools used for research, content and optimisation.
          - button "Save Digital Marketing with AI"
          - button "Compare Digital Marketing with AI"
          - status
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "Entrepreneurship Development Programme" [level=3]:
            - link "Entrepreneurship Development Programme":
              - /url: /training/entrepreneurship/entrepreneurship-training
          - paragraph: "The complete entrepreneurship programme: nine modules from business environment to a team business simulation and business-plan presentation."
          - paragraph: About 130 hours across nine modules (sum of published module hours)
          - button "Save Entrepreneurship Development Programme"
          - button "Compare Entrepreneurship Development Programme"
          - status
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "HR Generalist Practical Training" [level=3]:
            - link "HR Generalist Practical Training":
              - /url: /training/hr/generalist
          - paragraph: "Learn the day-to-day work of an HR generalist by doing it: hiring, core HR administration, payroll, statutory compliance and labour law, practised on real formats."
          - paragraph: 100+ hours of learning
          - button "Save HR Generalist Practical Training"
          - button "Compare HR Generalist Practical Training"
          - status
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "Master Certification in Advanced Payroll Management" [level=3]:
            - link "Master Certification in Advanced Payroll Management":
              - /url: /training/hr/payroll
          - paragraph: Practise salary structuring, statutory deductions and monthly payroll processing on Excel-based assignments, up to full-and-final settlement.
          - button "Save Master Certification in Advanced Payroll Management"
          - button "Compare Master Certification in Advanced Payroll Management"
          - status
      - listitem:
        - article:
          - text: Popular Classroom Online
          - heading "Master Certification in HR Analytics" [level=3]:
            - link "Master Certification in HR Analytics":
              - /url: /training/hr/analytics
          - paragraph: Use HR data to answer real questions about hiring, attrition and performance, and present the answer in Excel and Power BI dashboards.
          - button "Save Master Certification in HR Analytics"
          - button "Compare Master Certification in HR Analytics"
          - status
  - region "Concept, demonstration, practice, project, job preparation":
    - paragraph: How practical training works
    - heading "Concept, demonstration, practice, project, job preparation" [level=2]
    - text: Every module follows the same five steps, so you leave able to do the task — not just describe it.
    - list:
      - listitem:
        - paragraph: "01"
        - heading "Understand the concept" [level=3]
        - paragraph: Each topic starts with why it matters at work and how an organisation uses it, so the practice that follows makes sense.
      - listitem:
        - paragraph: "02"
        - heading "See it done" [level=3]
        - paragraph: "Trainers demonstrate the task on the formats used at work: a job portal search, a salary register, a campaign dashboard, a case report form."
      - listitem:
        - paragraph: "03"
        - heading "Practise it yourself" [level=3]
        - paragraph: You repeat the task on sample data with the trainer on hand, then on a fresh case without help.
      - listitem:
        - paragraph: "04"
        - heading "Apply it to a project" [level=3]
        - paragraph: A practical project brings the modules together, giving you work to discuss in interviews.
      - listitem:
        - paragraph: "05"
        - heading "Prepare for the job" [level=3]
        - paragraph: CV preparation and interview practice focus on the role you are aiming for.
  - region "Classroom training in Pune or live online":
    - paragraph: Learn your way
    - heading "Classroom training in Pune or live online" [level=2]
    - link "Classroom training Learn alongside a batch in Baner, Pune, with trainers on hand while you practise. Classroom details":
      - /url: /classroom-training
      - heading "Classroom training" [level=3]
      - paragraph: Learn alongside a batch in Baner, Pune, with trainers on hand while you practise.
      - text: Classroom details
    - link "Live online training Join live sessions from anywhere in India, with the same practical exercises and trainer feedback. Online details":
      - /url: /online-training
      - heading "Live online training" [level=3]
      - paragraph: Join live sessions from anywhere in India, with the same practical exercises and trainer feedback.
      - text: Online details
    - link "Upcoming batches See batches that are open for enrolment, or ask a counsellor about the next start date. See batches":
      - /url: /upcoming-batches
      - heading "Upcoming batches" [level=3]
      - paragraph: See batches that are open for enrolment, or ask a counsellor about the next start date.
      - text: See batches
  - region "What learners say about practical training":
    - paragraph: In learners' words
    - heading "What learners say about practical training" [level=2]
    - list:
      - listitem:
        - blockquote:
          - paragraph: “I completed a training program at the HR REMEDY INDIA, and I must say it was an exceptional experience. The instructors were incredibly knowledgeable and engaging, making complex HR concepts easy to grasp.”
        - paragraph: Sayu Krishna
        - paragraph: Practical HR training
      - listitem:
        - blockquote:
          - paragraph: “The training materials were comprehensive and up-to-date, I appreciated the depth of knowledge shared during the sessions, The instructors were experienced and had a strong understanding of HR concepts Their real-world examples added value to the theoretical concepts.”
        - paragraph: Prashu Gowda
        - paragraph: Practical HR training
      - listitem:
        - blockquote:
          - paragraph: “HR Remedy India Pvt Ltd and believe that with continual refinement, the company has the potential to reach even greater heights.”
        - paragraph: Soham Mandal
        - paragraph: Practical HR training
      - listitem:
        - blockquote:
          - paragraph: “We had a amazing digital marketing session with Aarti ma'am, she thought us variety of things regarding digital marketing, my biggest takeaway was, website development through wix, SEO and Digital marketing.”
        - paragraph: Sarth Patankar
        - paragraph: Digital marketing
      - listitem:
        - blockquote:
          - paragraph: “HR Remedy India is an outstanding place to learn and grow in the HR field! My experience with their training program was truly enriching. I gained in-depth knowledge of three essential HR modules, and the training was clear, well-structured, and easy to grasp.”
        - paragraph: Shoubhik Dutta
        - paragraph: Practical HR training
      - listitem:
        - blockquote:
          - paragraph: “I had a great experience with HR Remedy’s HR Generalist practical training and placement assistance. The training was well-structured, covering all essential HR functions with real-world case studies and practical applications.”
        - paragraph: Ankita Gurung
        - paragraph: Practical HR training
    - paragraph:
      - link "Read student success stories":
        - /url: /student-success-stories
  - region "Plan your next step before you enrol":
    - paragraph: Free student tools
    - heading "Plan your next step before you enrol" [level=2]
    - text: Free, no sign-up. Everything runs in your browser.
    - list:
      - listitem:
        - link "Career Path Finder Answer eight questions about what you enjoy and get practical training areas that fit. About 3 min":
          - /url: /free-student-tools/career-path-finder
          - heading "Career Path Finder" [level=3]
          - paragraph: Answer eight questions about what you enjoy and get practical training areas that fit.
          - paragraph: About 3 min
      - listitem:
        - link "Industry Readiness Assessment Score yourself on twelve workplace skills and see where to focus first. About 4 min":
          - /url: /free-student-tools/industry-readiness
          - heading "Industry Readiness Assessment" [level=3]
          - paragraph: Score yourself on twelve workplace skills and see where to focus first.
          - paragraph: About 4 min
      - listitem:
        - link "Resume Readiness Checker Check your resume against a transparent checklist. Your file never leaves your browser. About 2 min":
          - /url: /free-student-tools/resume-checker
          - heading "Resume Readiness Checker" [level=3]
          - paragraph: Check your resume against a transparent checklist. Your file never leaves your browser.
          - paragraph: About 2 min
      - listitem:
        - link "Mock Interview Practice Practise common interview questions for HR, marketing, clinical research and data roles with a timer. About 10 min":
          - /url: /free-student-tools/mock-interview
          - heading "Mock Interview Practice" [level=3]
          - paragraph: Practise common interview questions for HR, marketing, clinical research and data roles with a timer.
          - paragraph: About 10 min
      - listitem:
        - link "Skill Gap Analyser Compare your current skills with a target role and get a prioritised list. About 3 min":
          - /url: /free-student-tools/skill-gap
          - heading "Skill Gap Analyser" [level=3]
          - paragraph: Compare your current skills with a target role and get a prioritised list.
          - paragraph: About 3 min
      - listitem:
        - link "Career Roadmap Generator Turn a target role and your starting point into a week-by-week roadmap. About 3 min":
          - /url: /free-student-tools/career-roadmap
          - heading "Career Roadmap Generator" [level=3]
          - paragraph: Turn a target role and your starting point into a week-by-week roadmap.
          - paragraph: About 3 min
    - link "All student tools":
      - /url: /free-student-tools
  - region "19+ years of practical training":
    - paragraph: Our history
    - heading "19+ years of practical training" [level=2]
    - text: HR Remedy India started in Pune in 2007, working in recruitment, HR services and training. That work is why our training is practical.
    - link "About HR Remedy India":
      - /url: /about
    - list:
      - listitem:
        - paragraph: "2007"
        - heading "HR Remedy India founded" [level=3]
        - paragraph: Started in Pune, working in recruitment, HR services and practical training.
      - listitem:
        - paragraph: "2009"
        - heading "India’s first HR Practical Training Handbook" [level=3]
        - paragraph: HR Remedy India launched what it describes as India’s first HR practical training handbook, used in its HR training.
      - listitem:
        - paragraph: "2026"
        - heading "Practical training across six industries" [level=3]
        - paragraph: Practical training now spans human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship.
  - region "Learn before you decide":
    - paragraph: Career guides
    - heading "Learn before you decide" [level=2]
    - list:
      - listitem:
        - link "What does an HR generalist do? Responsibilities, skills and a typical week An HR generalist handles hiring support, employee records, payroll inputs, compliance and employee questions. Here is what the role involves day to day and the skills it needs. Read guide":
          - /url: /blog/what-does-an-hr-generalist-do
          - heading "What does an HR generalist do? Responsibilities, skills and a typical week" [level=3]
          - paragraph: An HR generalist handles hiring support, employee records, payroll inputs, compliance and employee questions. Here is what the role involves day to day and the skills it needs.
          - text: Read guide
      - listitem:
        - link "HR interview questions for freshers, with how to answer them The questions HR recruiters and HR managers commonly ask freshers applying for HR executive and recruiter roles, and what a strong answer covers. Read guide":
          - /url: /blog/hr-interview-questions-for-freshers
          - heading "HR interview questions for freshers, with how to answer them" [level=3]
          - paragraph: The questions HR recruiters and HR managers commonly ask freshers applying for HR executive and recruiter roles, and what a strong answer covers.
          - text: Read guide
      - listitem:
        - 'link "Payroll career path: from payroll executive to payroll manager Payroll sits between HR, finance and compliance. This guide explains the roles along a payroll career path and the skills each step requires. Read guide"':
          - /url: /blog/payroll-career-path
          - 'heading "Payroll career path: from payroll executive to payroll manager" [level=3]'
          - paragraph: Payroll sits between HR, finance and compliance. This guide explains the roles along a payroll career path and the skills each step requires.
          - text: Read guide
  - region "Questions students ask first":
    - paragraph: FAQ
    - heading "Questions students ask first" [level=2]
    - link "All frequently asked questions":
      - /url: /faq
    - group:
      - text: How is practical training different from theory classes?
      - paragraph: Practical training is organised around the tasks you will do at work. Instead of only learning what payroll or SEO is, you run a mock payroll or optimise a sample page, using the same formats and tools teams use.
    - group: Who teaches the practical training?
    - group: Will I get placement support?
    - group: Do I need work experience to join?
    - group: Can I learn online?
    - group: What are the training fees?
  - region "Talk to a counsellor about the right programme":
    - paragraph: Free counselling
    - heading "Talk to a counsellor about the right programme" [level=2]
    - text: Tell us your background and goal. A counsellor calls you back — no obligation.
    - list:
      - listitem: Programme fit, batch dates and fees explained
      - listitem: Honest advice, including when a programme is not right for you
    - text: Full name
    - textbox "Full name" [required]
    - text: Mobile number
    - textbox "Mobile number" [required]
    - paragraph: 10-digit Indian mobile, e.g. 98765 43210
    - text: Email address
    - textbox "Email address" [required]
    - text: Programme of interest
    - combobox "Programme of interest":
      - option "Not sure yet — help me choose" [selected]
      - option "AI in HR"
      - option "Advanced Payroll"
      - option "Affiliate Marketing"
      - option "Artificial Intelligence"
      - option "Business Start-up"
      - option "Clinical Data Management"
      - option "Clinical Trials"
      - option "Compensation & Benefits"
      - option "Data Analytics"
      - option "Deep Learning"
      - option "Digital HR"
      - option "Digital Marketing with AI"
      - option "Entrepreneurship Development"
      - option "Executive Master in HR Practices"
      - option "Generative AI"
      - option "Global Payroll"
      - option "Google Ads (SEM)"
      - option "Google Analytics"
      - option "HR Analytics"
      - option "HR Audit"
      - option "HR Business Partner"
      - option "HR Generalist"
      - option "Machine Learning"
      - option "Medical Coding"
      - option "Medical Writing"
      - option "Meta Ads"
      - option "PG Diploma in Clinical Research"
      - option "PG Diploma in HRM"
      - option "Performance Management (PMS)"
      - option "Performance Marketing"
      - option "Pharma Brand Management"
      - option "Pharma Sales & Marketing"
      - option "Pharmacovigilance"
      - option "Production & Manufacturing"
      - option "Profitable Small Business"
      - option "Python"
      - option "QC & QA"
      - option "Regulatory Affairs"
      - option "SEO"
      - option "Social Media Marketing"
      - option "Start Up India Learning Programme"
      - option "Start Up India Scheme"
    - text: Best time to call
    - combobox "Best time to call":
      - option "Any time" [selected]
      - option "Morning (10am–12pm)"
      - option "Afternoon (12–4pm)"
      - option "Evening (4–7pm)"
    - text: Preferred mode
    - combobox "Preferred mode":
      - option "Not decided" [selected]
      - option "Classroom (Pune)"
      - option "Live online"
      - option "Hybrid"
    - text: Message (optional)
    - textbox "Message (optional)"
    - checkbox "I agree that HR Remedy India may contact me by phone, WhatsApp or email about this enquiry. See the privacy policy." [required]
    - text: I agree that HR Remedy India may contact me by phone, WhatsApp or email about this enquiry. See the
    - link "privacy policy":
      - /url: /privacy-policy
    - text: .
    - button "Request a call back"
    - status
    - paragraph: Fields marked * are required. We never share your details.
- contentinfo:
  - link "HR Remedy India Education — home":
    - /url: /
  - paragraph: HR Remedy India Education offers practical training in human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship — 19+ years of practical learning since 2007.
  - list:
    - listitem:
      - link "+91 9921004643":
        - /url: tel:+919921004643
    - listitem:
      - link "WhatsApp the training desk (opens in new tab)":
        - /url: https://wa.me/919921004643?text=Hello%2C%20I%20would%20like%20to%20know%20about%20practical%20training%20at%20HR%20Remedy%20India.
    - listitem:
      - link "training@hrremedyindia.com":
        - /url: mailto:training@hrremedyindia.com
    - listitem: 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045
  - navigation "Practical training":
    - paragraph: Practical training
    - list:
      - listitem:
        - link "Human resources":
          - /url: /training/hr
      - listitem:
        - link "Digital marketing":
          - /url: /training/digital-marketing
      - listitem:
        - link "Clinical research":
          - /url: /training/clinical-research
      - listitem:
        - link "Pharmaceutical":
          - /url: /training/pharmaceutical
      - listitem:
        - link "Data science":
          - /url: /training/data-science
      - listitem:
        - link "Entrepreneurship":
          - /url: /training/entrepreneurship
  - navigation "Learn your way":
    - paragraph: Learn your way
    - list:
      - listitem:
        - link "Online training":
          - /url: /online-training
      - listitem:
        - link "Classroom training in Pune":
          - /url: /classroom-training
      - listitem:
        - link "Upcoming batches":
          - /url: /upcoming-batches
      - listitem:
        - link "Compare programmes":
          - /url: /compare
      - listitem:
        - link "Free student tools":
          - /url: /free-student-tools
  - navigation "HR Remedy India":
    - paragraph: HR Remedy India
    - list:
      - listitem:
        - link "About us":
          - /url: /about
      - listitem:
        - link "Industry connections":
          - /url: /industry-connections
      - listitem:
        - link "Student success stories":
          - /url: /student-success-stories
      - listitem:
        - link "Blog and career guides":
          - /url: /blog
      - listitem:
        - link "FAQ":
          - /url: /faq
      - listitem:
        - link "Verify a certificate":
          - /url: /verify-certificate
  - navigation "Help":
    - paragraph: Help
    - list:
      - listitem:
        - link "Contact us":
          - /url: /contact
      - listitem:
        - link "Talk to a counsellor":
          - /url: /counselling
      - listitem:
        - link "Student login":
          - /url: /login
      - listitem:
        - link "Privacy policy":
          - /url: /privacy-policy
      - listitem:
        - link "Terms":
          - /url: /terms
      - listitem:
        - link "Refund policy":
          - /url: /refund-policy
  - paragraph: © 2026 HR Remedy India. All rights reserved.
  - paragraph:
    - text: "Main website:"
    - link "hrremedyindia.com":
      - /url: https://www.hrremedyindia.com/
- navigation "Quick contact":
  - list:
    - listitem:
      - link "Call":
        - /url: tel:+919921004643
    - listitem:
      - link "WhatsApp (opens in new tab)":
        - /url: https://wa.me/919921004643?text=Hello%2C%20I%20would%20like%20to%20know%20about%20practical%20training%20at%20HR%20Remedy%20India.
    - listitem:
      - link "Talk to a Counsellor":
        - /url: /counselling
- alert
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test.describe('public site', () => {
  4  |   test('homepage: one H1, brand, primary navigation says Practical Training', async ({ page, isMobile }) => {
  5  |     await page.goto('/');
  6  |     await expect(page.locator('h1')).toHaveCount(1);
  7  |     await expect(page).toHaveTitle(/HR Remedy India/);
  8  |     if (isMobile) await page.getByRole('button', { name: /menu/i }).first().click();
  9  |     const nav = page.getByRole('navigation', { name: /main|primary/i }).first();
> 10 |     await expect(nav.getByText('Practical Training').first()).toBeVisible();
     |                                                               ^ Error: expect(locator).toBeVisible() failed
  11 |     await expect(nav.getByRole('link', { name: /^courses$/i })).toHaveCount(0);
  12 |   });
  13 | 
  14 |   test('programme page: course schema, canonical, enrolment CTAs', async ({ page }) => {
  15 |     await page.goto('/training/hr/generalist');
  16 |     await expect(page.locator('h1')).toHaveCount(1);
  17 |     const types = await page.locator('script[type="application/ld+json"]').allTextContents();
  18 |     expect(types.join(' ')).toContain('"Course"');
  19 |     await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/training\/hr\/generalist$/);
  20 |     await expect(page.getByRole('link', { name: /talk to a counsellor/i }).first()).toBeVisible();
  21 |   });
  22 | 
  23 |   test('legacy /courses URLs redirect and unknown pages 404', async ({ page, request }) => {
  24 |     const r = await request.get('/courses', { maxRedirects: 0 });
  25 |     expect([301, 308]).toContain(r.status());
  26 |     const missing = await page.goto('/training/hr/does-not-exist');
  27 |     expect(missing?.status()).toBe(404);
  28 |     await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  29 |   });
  30 | 
  31 |   test('robots and sitemap are served', async ({ request }) => {
  32 |     const robots = await request.get('/robots.txt');
  33 |     expect(robots.ok()).toBe(true);
  34 |     const sitemap = await request.get('/sitemap.xml');
  35 |     expect(sitemap.ok()).toBe(true);
  36 |     expect(await sitemap.text()).toContain('/training/hr/generalist');
  37 |   });
  38 | 
  39 |   test('skip link moves focus to main content', async ({ page, isMobile }) => {
  40 |     test.skip(isMobile, 'keyboard test');
  41 |     await page.goto('/');
  42 |     await page.keyboard.press('Tab');
  43 |     const skip = page.getByRole('link', { name: /skip to (main )?content/i });
  44 |     await expect(skip).toBeFocused();
  45 |     await page.keyboard.press('Enter');
  46 |     await expect(page.locator('#main')).toBeFocused();
  47 |   });
  48 | });
  49 | 
```