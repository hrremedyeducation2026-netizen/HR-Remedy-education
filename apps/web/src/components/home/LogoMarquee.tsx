'use client';

import Image from 'next/image';
import type { OrgView } from '@/lib/data';

/**
 * Curated logo strip (capped per section, never all 5,000 logos).
 * Renders original logo colours without distortion, auto-scrolls only when motion is allowed,
 * and pauses on hover/focus.
 */
export function LogoMarquee({ logos, label = 'Organisations', reverse = false }: { logos: OrgView[]; label?: string; reverse?: boolean }) {
  if (!logos.length) return null;

  const item = (o: OrgView, hidden = false) => (
    <li key={`${o.slug}${hidden ? '-dup' : ''}`} aria-hidden={hidden || undefined} className="flex h-16 w-40 shrink-0 items-center justify-center px-4">
      <Image
        src={o.logoUrl}
        alt={hidden ? '' : o.name}
        width={o.logoWidth ?? 160}
        height={o.logoHeight ?? 64}
        loading="lazy"
        sizes="160px"
        className="max-h-11 w-auto max-w-[8.5rem] object-contain transition-transform duration-300 hover:scale-105"
      />
    </li>
  );

  return (
    <div className="relative">
      <div className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <ul
          className="flex w-max motion-safe:animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
          style={{
            ['--marquee-duration' as string]: `${Math.max(32, logos.length * 2.8)}s`,
            animationDirection: reverse ? 'reverse' : 'normal',
          }}
          aria-label={label}
        >
          {logos.map((o) => item(o))}
          {logos.map((o) => item(o, true))}
        </ul>
      </div>
    </div>
  );
}
