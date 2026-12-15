import type { ReactNode } from 'react';

/**
 * A skill label in a `.chip-list`. Informational (a list item, not a control): no pointer cursor and no hover motion.
 * Every skill pill shares one soft sage treatment (styles/system.css); no skill is highlighted over the others.
 */
export function SkillPill({ children }: { children: ReactNode }) {
  return <li className="skill-pill">{children}</li>;
}
