import { permanentRedirect } from 'next/navigation';

/**
 * Retired (2026-12-17): batch dates are not published on the website. Counsellors give the next start
 * date, so the closest equivalent page is counselling (not the homepage). Kept as a 308 so old links
 * and bookmarks still land somewhere useful; excluded from navigation and the sitemap.
 */
export default function UpcomingBatches(): never {
  permanentRedirect('/counselling');
}
