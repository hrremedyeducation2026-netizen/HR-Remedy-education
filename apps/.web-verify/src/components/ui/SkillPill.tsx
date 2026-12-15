import type { ReactNode } from 'react';

/**
 * A skill label in a `.chip-list`. Informational (a list item, not a control): no pointer cursor and no
 * hover motion. `featured` applies the shared metallic champagne treatment (styles/journey.css) and is set
 * from content data (see `skillItems` in lib/proto/placements.ts), never from position or label text.
 */
export function SkillPill({ variant = 'default', children }: { variant?: 'default' | 'featured'; children: ReactNode }) {
  if (variant === 'featured') {
    return (
      <li className="skill-pill skill-pill--featured">
        <span className="sr-only">Featured skill: </span>
        {children}
      </li>
    );
  }
  return <li className="skill-pill">{children}</li>;
}
