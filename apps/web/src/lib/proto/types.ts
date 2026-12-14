// Shared record shapes. These mirror the MongoDB collections the Node.js API will own:
// courses, enquiries, staff, followUps, activity, reviewItems. IDs are stable strings.

export type FamilyId = 'hr' | 'dm' | 'cr' | 'pharma' | 'ds' | 'ent' | 'fin' | 'scm' | 'mkt' | 'ops' | 'hcm' | 'ib' | 'it' | 'ai' | 'cloud';
export type Role = 'super_admin' | 'admin' | 'counselor';
export type CourseStatus = 'draft' | 'in_review' | 'published';
export type Verification = 'source_checked' | 'title_listed' | 'proposed';
export type EnquiryStatus = 'new' | 'assigned' | 'contacted' | 'followup' | 'enrolled' | 'closed';

export interface Family { id: FamilyId; name: string; short: string; blurb: string; }

export interface Module { title: string; items: string[]; }
export interface Faq { q: string; a: string; }

export interface Course {
  id: string;
  slug: string;
  title: string;
  family: FamilyId;
  summary: string;
  learn: string[];          // "what you will learn" bullets for cards
  suits: string[];          // who the course suits
  practise: string[];       // practical work
  modules: Module[];
  eligibility?: string;     // only when the source states it
  delivery?: string;
  duration?: string;
  certificate?: string;
  brochureUrl?: string | null; // only when a real file exists
  tools?: string[];         // software and tools used in practice
  projects?: string[];      // example practical projects
  keywords: string[];
  faqs: Faq[];
  sourceUrl: string;
  verification: Verification;
  status: CourseStatus;
  updatedAt: string;
  updatedBy?: string;
  mergedFrom?: string[];
}

