/**
 * Policy pages. DRAFTS prepared for management and legal review — they are rendered with a visible
 * "being updated" notice and `noindex` until `reviewed` is set true by an administrator in the CMS.
 */
export interface PolicyPage {
  slug: string;
  title: string;
  description: string;
  reviewed: boolean;
  sections: { heading: string; paragraphs: string[] }[];
}

const CONTACT = 'training@hrremedyindia.com or +91 9921004643';

export const POLICIES: PolicyPage[] = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    description: 'How HR Remedy India Education collects, uses, stores and protects personal data of website visitors, enquirers and students.',
    reviewed: false,
    sections: [
      { heading: 'Who we are', paragraphs: ['This website is operated by HR Remedy India for its education and training activities. For any privacy question, contact ' + CONTACT + '.'] },
      {
        heading: 'What we collect',
        paragraphs: [
          'Enquiry details you submit: name, mobile number, email address, programme of interest, preferred callback time, training mode and any message.',
          'Account details if you register: name, email, mobile, password (stored only as a one-way hash), profile details you add, enrolments, attendance, assignment submissions, results, certificates and payment records.',
          'Technical data: pages visited, referring page and campaign parameters (UTM), and essential cookies needed to keep you signed in. Analytics cookies are used only where enabled and never receive your name, phone number, email or resume contents.',
        ],
      },
      {
        heading: 'How we use it',
        paragraphs: [
          'To respond to your enquiry and provide counselling; to deliver training, assessments and certificates; to process payments and issue receipts; to meet legal and accounting obligations; and to improve the website. We do not sell personal data.',
        ],
      },
      {
        heading: 'Free student tools',
        paragraphs: ['The Resume Readiness Checker processes your resume inside your browser. The file is not uploaded to our servers. Assessment answers are not stored unless you choose to save or share results.'],
      },
      {
        heading: 'Sharing',
        paragraphs: ['We share data only with service providers who help us operate (for example, hosting, email delivery and payment processing), under appropriate safeguards, or where required by law.'],
      },
      {
        heading: 'Retention and security',
        paragraphs: [
          'Enquiries are retained for up to 24 months after the last contact unless you enrol; student records are retained for as long as needed for certification and legal obligations. Data is protected with access controls, encrypted connections and audit logging.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: ['You can ask to access, correct or delete your personal data, or withdraw consent to be contacted, by writing to ' + CONTACT + '.'],
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms and Conditions',
    description: 'Terms that apply to use of the HR Remedy India Education website, student accounts and training enrolment.',
    reviewed: false,
    sections: [
      { heading: 'Using this website', paragraphs: ['Content is provided for information about HR Remedy India training programmes. Programme details may change; the training desk confirms current details before enrolment.'] },
      { heading: 'Accounts', paragraphs: ['You are responsible for keeping your login credentials confidential. Accounts are personal and may not be shared.'] },
      {
        heading: 'Enrolment',
        paragraphs: ['Enrolment is confirmed only after payment is verified by our payment system and a confirmation is issued. Batch dates, timings and modes are confirmed at enrolment.'],
      },
      { heading: 'Certificates', paragraphs: ['Certificates are issued on completion of the programme requirements communicated at enrolment, such as attendance and assessments.'] },
      { heading: 'Placement assistance', paragraphs: ['Placement assistance is support (such as CV preparation, interview practice and sharing suitable openings). It is not a guarantee of employment.'] },
      { heading: 'Intellectual property', paragraphs: ['Training materials are for the personal use of enrolled learners and may not be redistributed.'] },
    ],
  },
  {
    slug: 'refund-policy',
    title: 'Refund Policy',
    description: 'When and how training fees paid to HR Remedy India Education can be refunded.',
    reviewed: false,
    sections: [
      { heading: 'Refund periods and deductions', paragraphs: ['Ask the training desk for the refund periods and deductions that apply to your enrolment before you pay.'] },
      { heading: 'Requesting a refund', paragraphs: ['Write to ' + CONTACT + ' with your enrolment details. Refund requests are acknowledged and reviewed by the finance team.'] },
      { heading: 'Processing', paragraphs: ['Approved refunds are returned to the original payment method. Refund status is visible in your student dashboard.'] },
    ],
  },
  {
    slug: 'cancellation-policy',
    title: 'Cancellation Policy',
    description: 'How to cancel or transfer an enrolment, and what happens if a batch is rescheduled.',
    reviewed: false,
    sections: [
      { heading: 'Cancellation and transfer periods', paragraphs: ['Ask the training desk for the cancellation and transfer periods that apply to your batch before you enrol.'] },
      { heading: 'Learner cancellation or transfer', paragraphs: ['Contact the training desk to cancel or move to another batch. Eligibility for refund follows the Refund Policy.'] },
      { heading: 'Batch changes', paragraphs: ['If a batch is rescheduled or cancelled by HR Remedy India, you will be offered another batch or a refund according to the Refund Policy.'] },
    ],
  },
  {
    slug: 'grievance',
    title: 'Contact and Grievance Redressal',
    description: 'How to raise a concern or grievance with HR Remedy India Education and how it is handled.',
    reviewed: false,
    sections: [
      { heading: 'Raise a concern', paragraphs: ['Email ' + CONTACT + ' with “Grievance” in the subject, your name, contact details and a description of the issue.'] },
      { heading: 'Grievance officer', paragraphs: ['Contact the training desk for the name and contact details of the grievance officer.'] },
      { heading: 'Response', paragraphs: ['We acknowledge grievances and aim to resolve them promptly. You will receive updates by email.'] },
    ],
  },
];
export const getPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug);
