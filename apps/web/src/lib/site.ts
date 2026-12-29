import { publicPath } from '@hrri/content/paths';
import { BRAND } from '@hrri/shared';

export const PRODUCTION_ORIGIN = 'https://www.hrremedy-india.com';

/**
 * Public origin for canonicals, OG images, robots and sitemap. A missing or local value falls back to the production
 * origin on the production deployment (VERCEL_ENV=production or indexing enabled), so localhost never reaches crawlers.
 */
export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const v = (env.NEXT_PUBLIC_SITE_URL || env.SITE_URL || '').trim().replace(/\/$/, '');
  const local = !v || /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/i.test(v);
  const production = env.VERCEL_ENV === 'production' || env.ALLOW_INDEXING === 'true';
  // Production canonicals must be HTTPS and never a Vercel preview host (*.vercel.app) or a local address.
  if (production && (local || !/^https:\/\//i.test(v) || /\.vercel\.app(:|\/|$)/i.test(v))) return PRODUCTION_ORIGIN;
  return v || 'http://localhost:3000';
}

export const SITE_URL = resolveSiteUrl();
/** Indexing is opt-in: only the verified production deployment sets ALLOW_INDEXING=true. */
export const INDEXABLE = process.env.ALLOW_INDEXING === 'true';
export const API_URL = process.env.API_URL ?? 'http://localhost:4000';

export const PHONE_HREF = `tel:${BRAND.phoneE164}`;
export const WHATSAPP_HREF = `https://wa.me/${BRAND.phoneE164.replace('+', '')}?text=${encodeURIComponent('Hello, I would like to know about practical training at HR Remedy India.')}`;
export const MAIL_HREF = `mailto:${BRAND.email}`;

/** Official YouTube channel (footer of hrremedyindia.com, verified 2026-12-15). */
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@hrremedyindia2046';
/** Official per-area testimonial playlists ("See More" links on hrremedyindia.com/hr-remedy-india-review/, verified 2026-12-15). */
export const STUDENT_SUCCESS_PLAYLISTS = {
  hr: 'https://www.youtube.com/playlist?list=PLAtQthWXKvxl54AUrDjsxkIKz8PCZF2e8',
  cr: 'https://www.youtube.com/playlist?list=PLAtQthWXKvxnuw7GE58z8VHmU-hwPGWjs',
} as const;

const PLAYLIST_URL = /^https:\/\/www\.youtube\.com\/playlist\?list=[A-Za-z0-9_-]{10,}$/;
/** A playlist URL, or null if the value is missing or not a YouTube playlist (never a channel, video or search page). */
export const playlistUrl = (url: string | undefined | null) => (url && PLAYLIST_URL.test(url.trim()) ? url.trim() : null);
/**
 * One official playlist of all student success stories, for the homepage "View More Success Stories" CTA. No combined
 * playlist is published yet, so this stays null and the CTA is not rendered until NEXT_PUBLIC_STUDENT_SUCCESS_PLAYLIST_URL
 * is set to a verified playlist URL.
 */
export const studentSuccessPlaylistUrl = playlistUrl(process.env.NEXT_PUBLIC_STUDENT_SUCCESS_PLAYLIST_URL);

export const photo = (name: string, size: 640 | 1200 = 1200) => `/media/photos/${name}-${size}.webp`;

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Practical Training', href: '/training' },
  { label: 'Placements', href: '/placements' },
  { label: 'Student Success Stories', href: '/student-success-stories' },
  { label: 'Free Tools for Today', href: '/free-student-tools' },
  { label: 'Contact Us', href: '/contact' },
];

export const FOOTER_LINKS: { heading: string; links: NavItem[] }[] = [
  {
    heading: 'Practical training',
    links: [
      { label: 'Human resources', href: publicPath('/training/hr') },
      { label: 'Digital marketing', href: publicPath('/training/digital-marketing') },
      { label: 'Clinical research', href: publicPath('/training/clinical-research') },
      { label: 'Pharmaceutical', href: publicPath('/training/pharmaceutical') },
      { label: 'Data science', href: publicPath('/training/data-science') },
      { label: 'Entrepreneurship', href: publicPath('/training/entrepreneurship') },
    ],
  },
  {
    heading: 'Learn your way',
    links: [
      { label: 'Online training', href: '/online-training' },
      { label: 'Classroom training in Pune', href: publicPath('/classroom-training') },
      { label: 'Compare programmes', href: '/compare' },
      { label: 'Free Tools for Today', href: '/free-student-tools' },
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
      { label: 'FAQ', href: '/faq' },
      { label: 'Verify a certificate', href: '/verify-certificate' },
      { label: 'Privacy policy', href: '/privacy-policy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Refund policy', href: '/refund-policy' },
    ],
  },
];

/** A programme's duration for visitors: without a note on where the figure comes from, such as “(as published)”. */
export const plainDuration = <T extends string | null | undefined>(d: T) => (d ? d.replace(/\s*\((?:as|sum of) published[^)]*\)\s*$/i, '') : d);
