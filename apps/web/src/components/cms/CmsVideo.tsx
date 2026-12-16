'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

/**
 * Click-to-load YouTube video (privacy-enhanced domain). Nothing is requested from YouTube until the
 * visitor presses play. The button carries the video title as its accessible name.
 */
export function CmsVideo({ id, title, transcriptUrl, headingId }: { id: string; title: string; transcriptUrl?: string; headingId?: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure style={{ margin: '24px 0 0' }}>
      <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 12, overflow: 'hidden', background: 'var(--green-900, #123524)' }}>
        {on ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            ref={(el) => el?.focus()} // keep keyboard focus on the player that replaced the button
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <button type="button" className="btn" onClick={() => setOn(true)} aria-describedby={headingId} style={{ position: 'absolute', inset: 0, margin: 'auto', width: 'fit-content', height: 'fit-content' }}>
            <Play size={18} aria-hidden /> {`Play video: ${title}`}
          </button>
        )}
      </div>
      {transcriptUrl ? (
        <figcaption className="small" style={{ marginTop: 8 }}>
          <a href={transcriptUrl} rel="noopener">
            Read the transcript
          </a>
        </figcaption>
      ) : null}
    </figure>
  );
}
