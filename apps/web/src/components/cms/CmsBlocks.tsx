import { publicPath } from '@hrri/content/paths';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Accordion } from '@/components/proto/ui';
import type { ResolvedBlock } from '@/lib/cms/visual/spec';

/**
 * Renderer for sections added in the CMS (curated block types only), using the site's existing
 * section, card and button styles. Plain text only: values are escaped by React.
 */
const isExternal = (href: string) => /^https:\/\//.test(href);
function Btn({ link, soft }: { link?: { label?: string; href?: string }; soft?: boolean }) {
  if (!link?.label || !link.href) return null;
  const cls = soft ? 'btn btn-soft' : 'btn';
  return isExternal(link.href) ? (
    <a className={cls} href={link.href} rel="noopener">
      {link.label}
    </a>
  ) : (
    <Link className={cls} href={publicPath(link.href)}>
      {link.label}
      <ArrowRight size={16} className="arr" aria-hidden />
    </Link>
  );
}

export function CmsBlock({ block }: { block: ResolvedBlock }) {
  const f = block.fields as Record<string, any>;
  const hid = `cms-${block.id}-h`;
  switch (block.type) {
    case 'text':
      return (
        <section className="section" aria-labelledby={hid} data-cms-block={block.id}>
          <div className="wrap" style={{ maxWidth: 860 }}>
            <h2 id={hid}>{f.heading}</h2>
            {(f.paragraphs as string[]).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      );
    case 'callout':
      return (
        <section className="section-tight" aria-labelledby={hid} data-cms-block={block.id}>
          <div className="wrap">
            <div className="card card-pad" style={{ borderLeft: '4px solid var(--marigold-400, #c9a24a)' }}>
              <h2 id={hid} style={{ marginTop: 0, fontSize: '1.35rem' }}>
                {f.title}
              </h2>
              {f.body ? <p>{f.body}</p> : null}
              <Btn link={f.link} soft />
            </div>
          </div>
        </section>
      );
    case 'faq':
      return (
        <section className="section" aria-labelledby={hid} data-cms-block={block.id}>
          <div className="wrap" style={{ maxWidth: 860 }}>
            <h2 id={hid}>{f.heading}</h2>
            <Accordion items={(f.items as { q: string; a: string }[]).map((x) => ({ title: x.q, body: <p>{x.a}</p> }))} />
          </div>
        </section>
      );
    case 'cta':
      return (
        <section className="section-tight" aria-labelledby={hid} data-cms-block={block.id}>
          <div className="wrap ready-band">
            <div>
              <h2 id={hid}>{f.heading}</h2>
              {f.body ? <p style={{ margin: 0 }}>{f.body}</p> : null}
            </div>
            <Btn link={f.button} />
          </div>
        </section>
      );
    default:
      return null;
  }
}

/** Slot for added sections on pages whose built-in order is fixed (after the page content). */
export function CmsExtraBlocks({ blocks }: { blocks: ResolvedBlock[] }) {
  const extra = blocks.filter((b) => b.type && b.visible && !b.archived);
  if (!extra.length) return null;
  return (
    <div data-cms-slot="extra">
      {extra.map((b) => (
        <CmsBlock key={b.id} block={b} />
      ))}
    </div>
  );
}
