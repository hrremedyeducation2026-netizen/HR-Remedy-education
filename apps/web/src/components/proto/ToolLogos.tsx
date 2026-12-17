'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BarChart3, Boxes, CalendarRange, ClipboardList, Cloud, Code2, Database, FileSpreadsheet, FlaskConical, IndianRupee, LineChart, Search, Sheet, Users, Video, X, type LucideIcon } from 'lucide-react';
import { useSharedCopy, useSiteContent } from '@/components/cms/SiteContent';
import { TECH_COPY } from '@/lib/proto/shared-copy';
import type { SemanticIcon } from '@/lib/proto/software';
import { toolsFor, type ToolView } from '@/lib/proto/technology';
import type { FamilyId } from '@/lib/proto/types';

const ICONS: Record<SemanticIcon, LucideIcon> = {
  sheet: Sheet, chart: BarChart3, meeting: Video, erp: Boxes, timeline: CalendarRange, cloud: Cloud, code: Code2, people: Users,
  payroll: IndianRupee, search: Search, ledger: FileSpreadsheet, stats: LineChart, form: ClipboardList, trial: FlaskConical, database: Database,
};

/** An uploaded logo, else the official mark when licensed for use; otherwise a semantic icon (never generated initials). The name is always shown beside it. */
function Mark({ t, big }: { t: ToolView; big?: boolean }) {
  const s = big ? 48 : 40; // spec: 40–56px desktop; CSS scales tiles down to 32–44px on phones
  if (t.image) return <img className="tl-img" src={t.image.src} alt="" width={s} height={s} style={{ width: s, height: s, objectFit: 'contain' }} loading="lazy" decoding="async" />;
  if (!t.mark) {
    const Icon = ICONS[t.icon];
    return (
      <span className="tl-mono" style={{ width: s, height: s }} aria-hidden>
        <Icon size={Math.round(s * 0.62)} strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <svg className="tl-svg" aria-hidden focusable="false" width={s} height={s} viewBox="0 0 24 24" fill={`#${t.mark.hex}`}>
      <path d={t.mark.path} />
    </svg>
  );
}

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
  const set = useMemo(() => toolsFor(fam, slug, override), [fam, slug, override]);
  const allIds = [...set.named, ...set.common].map((t) => t.id);
  const H = `h${headingLevel}` as 'h3' | 'h4';
  const Hs = `h${headingLevel + 1}` as 'h4' | 'h5';
  const groups = [
    { key: 'named', label: c.namedLabel, tools: set.named },
    { key: 'common', label: set.named.length || c.commonLabel !== TECH_COPY.commonLabel ? c.commonLabel : 'Common industry tools for this area', tools: set.common },
  ].filter((g) => g.tools.length);
  const total = set.named.length + set.common.length;
  const tool = open ? [...set.named, ...set.common].find((t) => t.id === open) : null;
  let shown = 0;
  if (!total) return null;

  return (
    <div className="tl" aria-labelledby={`${uid}-h`} role="region">
      <div className="tl-head">
        <H id={`${uid}-h`}>{title ?? c.title}</H>
        <p className="small muted">{c.help}</p>
      </div>
      {groups.map((g) => (
        <div key={g.key} className="tl-group">
          <Hs className="tl-glabel">{g.label}</Hs>
          <ul className="tl-grid" role="list">
            {g.tools.map((t) => {
              const id = t.id;
              shown += 1;
              const hide = !all && shown > 12;
              return (
                <li key={id} className={hide ? 'tl-more' : undefined}>
                  <button
                    type="button"
                    className="tl-tile"
                    ref={(el) => {
                      tiles.current[id] = el;
                    }}
                    aria-expanded={open === id}
                    aria-describedby={`${uid}-tip-${id}`}
                    onClick={() => toggle(id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') e.currentTarget.classList.add('tip-off');
                    }}
                    onBlur={(e) => e.currentTarget.classList.remove('tip-off')}
                    onMouseLeave={(e) => e.currentTarget.classList.remove('tip-off')}
                  >
                    <Mark t={t} />
                    <span className="tl-name">{t.name}</span>
                    <span id={`${uid}-tip-${id}`} className="tl-tip" aria-hidden="true">
                      {t.purpose}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {total > 12 && !all && (
        <button
          type="button"
          className="btn btn-soft btn-sm tl-showall"
          onClick={() => {
            focusNext.current = allIds[12];
            setAll(true);
          }}
        >
          Show all {total} tools
        </button>
      )}
      <div id={`${uid}-info`} className="tl-info" hidden={!tool}>
        {tool && (
          <div className="tl-info-in">
            <div className="tl-info-top">
              <Mark t={tool} big />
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
