import { ArrowUpRight } from 'lucide-react';
import { studentSuccessPlaylistUrl } from '@/lib/site';

/**
 * "View More Success Stories": opens the official YouTube playlist in a new tab. Rendered only when a verified playlist
 * URL is configured (lib/site.ts studentSuccessPlaylistUrl), so a missing or invalid link never reaches the page.
 */
export function SuccessStoriesCta({ href = studentSuccessPlaylistUrl }: { href?: string | null }) {
  if (!href) return null;
  return (
    <div className="st-more">
      <a className="st-more-btn" href={href} target="_blank" rel="noopener noreferrer">
        <svg className="st-yt" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor" />
          <path d="M10 9.2v5.6l4.8-2.8z" fill="#f5e5be" />
        </svg>
        View More Success Stories
        <span className="sr-only"> on YouTube (opens in a new tab)</span>
        <ArrowUpRight size={18} className="arr" aria-hidden />
      </a>
    </div>
  );
}
