import { BRAND } from '@hrri/shared';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
/** Indexing is opt-in: only the verified production deployment sets ALLOW_INDEXING=true. */
export const INDEXABLE = process.env.ALLOW_INDEXING === 'true';
export const API_URL = process.env.API_URL ?? 'http://localhost:4000';

export const PHONE_HREF = `tel:${BRAND.phoneE164}`;
export const WHATSAPP_HREF = `https://wa.me/${BRAND.phoneE164.replace('+', '')}?text=${encodeURIComponent('Hello, I would like to know about practical training at HR Remedy India.')}`;
export const MAIL_HREF = `mailto:${BRAND.email}`;

export const photo = (name: string, size: 640 | 1200 = 1200) => `/media/photos/${name}-${size}.webp`;

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Practical Training', href: '/training' },
  { label: 'Placements', href: '/placements' },
  { label: 'Success Stories', href: '/student-success-stories' },
  { label: 'Student Tools', href: '/free-student-tools' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

export const FOOTER_LINKS: { heading: string; links: NavItem[] }[] = [
  {
    heading: 'Practical training',
    links: [
      { label: 'Human resources', href: '/training/hr' },
      { label: 'Digital marketing', href: '/training/digital-marketing' },
      { label: 'Clinical research', href: '/training/clinical-research' },
      { label: 'Pharmaceutical', href: '/training/pharmaceutical' },
      { label: 'Data science', href: '/training/data-science' },
      { label: 'Entrepreneurship', href: '/training/entrepreneurship' },
    ],
  },
  {
    heading: 'Learn your way',
    links: [
      { label: 'Online training', href: '/online-training' },
      { label: 'Classroom training in Pune', href: '/classroom-training' },
      { label: 'Upcoming batches', href: '/upcoming-batches' },
      { label: 'Compare programmes', href: '/compare' },
      { label: 'Free student tools', href: '/free-student-tools' },
      { label: 'Placement assistance', href: '/placements' },
    ],
  },
  {
    heading: 'HR Remedy India',
    links: [
      { label: 'About us', href: '/about' },
      { label: 'Leadership', href: '/leadership' },
      { label: 'Industry connections', href: '/industry-connections' },
      { label: 'Certifications & awards', href: '/certifications-and-awards' },
      { label: 'Student success stories', href: '/student-success-stories' },
      { label: 'Blog and career guides', href: '/blog' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'Contact us', href: '/contact' },
      { label: 'Talk to a counsellor', href: '/counselling' },
      { label: 'Student login', href: '/login' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Verify a certificate', href: '/verify-certificate' },
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Refund policy', href: '/refund-policy' },
    ],
  },
];
