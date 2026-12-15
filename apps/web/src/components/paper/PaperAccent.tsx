import { PaperArt, type PaperTone, type PaperVariant } from './paperArt';
import { PaperMotion } from './PaperMotion';

export type { PaperVariant, PaperTone };

/**
 * Decorative miniature paper sculpture (same material family as the hero ribbon). Inline layered SVG, so there is no
 * image request, no WebGL and no layout shift: the box reserves its size from the viewBox aspect ratio. Hidden from
 * assistive technology and pointer events; hidden on small phones unless `mobile` is set.
 *
 * `size` is the desktop width in px (48-180); mobile renders at about half, never under 44px.
 */
export function PaperAccent({
  variant,
  tone = 'light',
  size = 132,
  mobile = false,
  className = '',
}: {
  variant: PaperVariant;
  tone?: PaperTone;
  size?: number;
  mobile?: boolean;
  className?: string;
}) {
  const w = Math.min(180, Math.max(48, size));
  return (
    <PaperMotion
      variant={variant}
      className={`paper-accent${mobile ? ' paper-accent--mobile' : ''}${className ? ` ${className}` : ''}`}
    >
      <span className="pa-box" style={{ ['--pa-w' as string]: `${w}px` }}>
        <PaperArt variant={variant} tone={tone} />
      </span>
    </PaperMotion>
  );
}
