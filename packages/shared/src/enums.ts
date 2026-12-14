export const PUBLICATION_STATUSES = ['draft', 'in_review', 'scheduled', 'published', 'archived'] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

/**
 * How well a programme's facts are evidenced.
 * - source_checked: distinct first-party page with programme-specific syllabus.
 * - title_listed: listed on the official training menu; details come from a shared family template.
 * - proposed: appears only in the prototype; needs management approval. Never published automatically.
 */
export const VERIFICATION_LEVELS = ['source_checked', 'title_listed', 'proposed'] as const;
export type VerificationLevel = (typeof VERIFICATION_LEVELS)[number];

export const TRAINING_MODES = ['classroom', 'online', 'hybrid'] as const;
export type TrainingMode = (typeof TRAINING_MODES)[number];

export const LEAD_STATUSES = [
  'new',
  'assigned',
  'contacted',
  'no_response',
  'interested',
  'follow_up',
  'counselling_scheduled',
  'counselling_completed',
  'payment_pending',
  'enrolled',
  'not_interested',
  'lost',
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  assigned: 'Assigned',
  contacted: 'Contacted',
  no_response: 'No Response',
  interested: 'Interested',
  follow_up: 'Follow-up',
  counselling_scheduled: 'Counselling Scheduled',
  counselling_completed: 'Counselling Completed',
  payment_pending: 'Payment Pending',
  enrolled: 'Enrolled',
  not_interested: 'Not Interested',
  lost: 'Lost',
};
export const CLOSED_LEAD_STATUSES: LeadStatus[] = ['enrolled', 'not_interested', 'lost'];

export const LEAD_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const ENQUIRY_TYPES = ['enquiry', 'counselling', 'brochure', 'fee', 'callback', 'contact', 'syllabus'] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export const PAYMENT_STATUSES = [
  'created',
  'pending',
  'paid',
  'failed',
  'cancelled',
  'refunded',
  'partially_refunded',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ENROLLMENT_STATUSES = ['pending_payment', 'active', 'completed', 'cancelled', 'refunded'] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export const NOTIFICATION_STATUSES = ['queued', 'processing', 'sent', 'failed', 'captured', 'skipped'] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

export const EMAIL_TEMPLATES = [
  'new_enquiry',
  'counselling_request',
  'brochure_request',
  'student_acknowledgement',
  'enrolment_confirmation',
  'payment_confirmation',
  'batch_information',
  'email_verification',
  'password_reset',
] as const;
export type EmailTemplate = (typeof EMAIL_TEMPLATES)[number];

export const ORG_RELATIONSHIPS = [
  'historical_client',
  'verified_hiring_partner',
  'learner_employer',
  'certification_body',
  'educational_partner',
  'software_tool',
  'award_body',
] as const;
export type OrgRelationship = (typeof ORG_RELATIONSHIPS)[number];
export const ORG_RELATIONSHIP_LABELS: Record<OrgRelationship, string> = {
  historical_client: 'Organisations listed as clients',
  verified_hiring_partner: 'Verified hiring partners',
  learner_employer: 'Where our learners have worked',
  certification_body: 'Certification bodies',
  educational_partner: 'Educational partners',
  software_tool: 'Software and tools',
  award_body: 'Awarding bodies',
};

export const MEDIA_APPROVAL = ['pending', 'approved', 'rejected', 'archived'] as const;
export type MediaApproval = (typeof MEDIA_APPROVAL)[number];

export const SEARCH_INTENTS = ['transactional', 'commercial', 'informational', 'navigational', 'local'] as const;
export type SearchIntent = (typeof SEARCH_INTENTS)[number];

export const SEO_PAGE_TYPES = [
  'home',
  'hub',
  'category',
  'programme',
  'location',
  'mode',
  'guide',
  'article',
  'tool',
  'comparison',
  'static',
] as const;
export type SeoPageType = (typeof SEO_PAGE_TYPES)[number];
