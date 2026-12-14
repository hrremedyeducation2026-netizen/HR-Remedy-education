import { Children, cloneElement, isValidElement, type ElementType, type ReactElement, type ReactNode } from 'react';

/**
 * A heading whose words are rendered (on the server) inside mask spans so GSAP / CSS can reveal them
 * word by word. Nothing is hidden in the HTML: without JavaScript, or with reduced motion, the heading
 * is plain readable text. Nested elements such as <em> or <span class="h-big"> keep their markup and
 * have their own words split, so the approved typography is unchanged.
 */
type Props = {
  as?: 'h1' | 'h2' | 'h3';
  children: ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  /** 'scroll' (default) is revealed by the MotionProvider; 'load' is revealed by CSS on first paint (hero). */
  trigger?: 'scroll' | 'load';
};

/** Plain text of the heading (screen readers get it as one phrase, not word by word). */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode; className?: string }>;
    return el.props.className?.includes('sr-only') ? '' : textOf(el.props.children);
  }
  return '';
}

function split(node: ReactNode, counter: { i: number }, key = 'w'): ReactNode {
  if (typeof node === 'string' || typeof node === 'number') {
    const parts = String(node).split(/(\s+)/);
    return parts.map((part, j) => {
      if (part === '') return null;
      if (/^\s+$/.test(part)) return part;
      const i = counter.i++;
      return (
        <span className="ah-w" key={`${key}-${j}`}>
          <span className="ah-i" style={{ ['--i' as string]: i }}>
            {part}
          </span>
        </span>
      );
    });
  }
  if (Array.isArray(node)) return node.map((n, j) => split(n, counter, `${key}-${j}`));
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode; className?: string }>;
    // Screen-reader-only fragments and elements without text stay as they are.
    if (el.props.className?.includes('sr-only') || el.props.children == null) return el;
    return cloneElement(el, { key }, split(Children.toArray(el.props.children), counter, key));
  }
  return node;
}

export function AnimatedHeading({ as = 'h2', children, className, id, style, trigger = 'scroll' }: Props) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={['ah', className].filter(Boolean).join(' ')}
      id={id}
      style={style}
      data-split={trigger}
      aria-label={textOf(children).replace(/\s+/g, ' ').trim()}
    >
      {split(children, { i: 0 })}
    </Tag>
  );
}
