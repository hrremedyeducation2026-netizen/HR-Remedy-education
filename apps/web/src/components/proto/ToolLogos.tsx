'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useSharedCopy, useSiteContent } from '@/components/cms/SiteContent';
import { TECH_COPY } from '@/lib/proto/shared-copy';
import { gridTools } from '@/lib/proto/technology';
import type { FamilyId } from '@/lib/proto/types';
import { ToolLogo } from './ToolLogo';

export function ToolLogos({
  fam,
  slug,
  headingLevel = 3,
  title,
}: {
  fam: FamilyId;
  /** Programme slug: uses the programme’s own tool list when the technology library has one. */
  slug?: string;
  headingLevel?: 3 | 4;
  title?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const tiles = useRef<Record<string, HTMLButtonElement | null>>({});
  const infoH = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    if (open && focusNext.current === 'info') infoH.current?.focus();
    else if (focusNext.current && focusNext.current !== 'info') tiles.current[focusNext.current]?.focus();
    focusNext.current = null;
  }, [open, all]);

  // Escape hides the tooltip of the tile under the pointer or in focus.
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') for (const el of Object.values(tiles.current)) if (el?.matches(':hover, :focus')) el.classList.add('tip-off');
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);

  const toggle = (id: string) => {
    focusNext.current = open === id ? id : 'info';
    setOpen(open === id ? null : id);
  };
  const close = () => {
    focusNext.current = open;
    setOpen(null);
  };
  const c = useSharedCopy('tech', TECH_COPY);
  const override = useSiteContent()?.tech;
  const tools = useMemo(() => gridTools(fam, slug, override), [fam, slug, override]);
  const H = `h${headingLevel}` as 'h3' | 'h4';
  const Hs = `h${headingLevel + 1}` as 'h4' | 'h5';
  const tool = open ? tools.find((t) => t.id === open) : null;
  if (!tools.length) return null;

  return (
    <div className="tl" aria-labelledby={`${uid}-h`} role="region">
      <div className="tl-head">
        <H id={`${uid}-h`}>{title ?? c.title}</H>
        <p className="small muted">{c.help}</p>
      </div>
      <ul className="tl-grid" role="list">
        {tools.map((t, i) => {
          const id = t.id;
          return (
            <li key={id} className={!all && i >= 12 ? 'tl-more' : undefined}>
              <button
                type="button"
                className="tl-tile"
                ref={(el) => {
                  tiles.current[id] = el;
                }}
                aria-expanded={open === id}
                aria-describedby={`${uid}-tip-${id}`}
                onClick={() => toggle(id)}
                onBlur={(e) => e.currentTarget.classList.remove('tip-off')}
                onMouseLeave={(e) => e.currentTarget.classList.remove('tip-off')}
              >
                <ToolLogo src={t.logo} />
                <span className="tl-name">{t.name}</span>
                <span id={`${uid}-tip-${id}`} className="tl-tip" aria-hidden="true">
                  {t.purpose}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {tools.length > 12 && !all && (
        <button
          type="button"
          className="btn btn-soft btn-sm tl-showall"
          onClick={() => {
            focusNext.current = tools[12].id;
            setAll(true);
          }}
        >
          Show all {tools.length} tools
        </button>
      )}
      <div id={`${uid}-info`} className="tl-info" hidden={!tool}>
        {tool && (
          <div className="tl-info-in">
            <div className="tl-info-top">
              <ToolLogo src={tool.logo} />
              <div>
                <Hs className="tl-info-t" ref={infoH} tabIndex={-1}>
                  {tool.name}
                </Hs>
                <p className="small muted">{tool.purpose}</p>
              </div>
              <button type="button" className="icon-btn" aria-label={`Close ${tool.name} details`} onClick={close}>
                <X size={18} aria-hidden />
              </button>
            </div>
            <dl className="tl-dl">
              {tool.application ? (
                <div>
                  <dt>Industry application</dt>
                  <dd>{tool.application}</dd>
                </div>
              ) : null}
              {tool.activity ? (
                <div>
                  <dt>Example practical activity</dt>
                  <dd>{tool.activity}</dd>
                </div>
              ) : null}
              {tool.skills.length ? (
                <div>
                  <dt>Skills associated</dt>
                  <dd>
                    <ul className="chip-list" role="list">
                      {tool.skills.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        )}
      </div>
      <p className="xs muted tl-note">
        {c.note}
      </p>
    </div>
  );
}
