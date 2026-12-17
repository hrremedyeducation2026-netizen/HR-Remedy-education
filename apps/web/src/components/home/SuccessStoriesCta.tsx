import { ArrowUpRight } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL, studentSuccessPlaylistUrl } from '@/lib/site';

/**
 * "View More Success Stories": opens the official combined YouTube playlist when a verified one is configured
 * (lib/site.ts studentSuccessPlaylistUrl). Until then it links to the official channel and says so, never
 * presenting the channel as a playlist.
 */
export function SuccessStoriesCta({ href = studentSuccessPlaylistUrl }: { href?: string | null }) {
  const playlist = Boolean(href);
  return (
    <div className="st-more">
      <a className="st-more-btn" href={href || YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
        <svg className="st-yt" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor" />
          <path d="M10 9.2v5.6l4.8-2.8z" fill="#f5e5be" />
        </svg>
        {playlist ? 'View More Success Stories' : 'More videos on our YouTube channel'}
        <span className="sr-only">{playlist ? ' on YouTube' : ''} (opens in a new tab)</span>
        <ArrowUpRight size={18} className="arr" aria-hidden />
      </a>
    </div>
  );
}
