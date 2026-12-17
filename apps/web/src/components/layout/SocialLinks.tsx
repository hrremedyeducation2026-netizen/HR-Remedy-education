import { SOCIAL_PLATFORMS, type SocialAccount } from '@/lib/social';

/** Official social profiles as icon links. Server-renderable; pass the result of safeSocial(). */
export function SocialLinks({ accounts, className = '', label = 'HR Remedy India on social media' }: { accounts: SocialAccount[]; className?: string; label?: string }) {
  if (!accounts.length) return null;
  return (
    <ul className={`social-links ${className}`} aria-label={label}>
      {accounts.map((a) => {
        const icon = SOCIAL_PLATFORMS[a.platform].icon;
        return (
          <li key={a.id}>
            <a href={a.href} target="_blank" rel="noopener noreferrer" className="social-link" data-platform={a.platform} aria-label={`${a.label} (opens in a new tab)`}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path d={icon.path} fill="currentColor" />
              </svg>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
