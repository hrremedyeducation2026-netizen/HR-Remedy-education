'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { BarChart3, Boxes, CalendarRange, ClipboardList, Cloud, Code2, Database, FileSpreadsheet, FlaskConical, IndianRupee, LineChart, Search, Sheet, Users, Video, X, type LucideIcon } from 'lucide-react';
import { FAMILY_TOOLS, SEMANTIC_ICON, SOFTWARE, type SemanticIcon, type SoftwareTool } from '@/lib/proto/software';
import type { FamilyId } from '@/lib/proto/types';

const set0 = (f: FamilyId) => [...FAMILY_TOOLS[f].named, ...FAMILY_TOOLS[f].common];

const ICONS: Record<SemanticIcon, LucideIcon> = {
  sheet: Sheet, chart: BarChart3, meeting: Video, erp: Boxes, timeline: CalendarRange, cloud: Cloud, code: Code2, people: Users,
  payroll: IndianRupee, search: Search, ledger: FileSpreadsheet, stats: LineChart, form: ClipboardList, trial: FlaskConical, database: Database,
};

/** Official mark when licensed for use; otherwise a semantic icon (never generated initials). The name is always shown beside it. */
function Mark({ t, big }: { t: SoftwareTool; big?: boolean }) {
  const s = big ? 48 : 40; // spec: 40–56px desktop; CSS scales tiles down to 32–44px on phones
  if (!t.logo) {
    const Icon = ICONS[SEMANTIC_ICON[t.id] ?? 'database'];
    return (
      <span className="tl-mono" style={{ width: s, height: s }} aria-hidden>
        <Icon size={Math.round(s * 0.62)} strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <svg className="tl-svg" aria-hidden focusable="false" width={s} height={s} viewBox="0 0 24 24" fill={`#${t.logo.hex}`}>
      <path d={t.logo.path} />
    </svg>
  );
}

export function ToolLogos({
  fam,
  headingLevel = 3,
  title = 'Tools & Technologies You’ll Explore',
}: {
  fam: FamilyId;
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
  const allIds = set0(fam);
  const H = `h${headingLevel}` as 'h3' | 'h4';
  const Hs = `h${headingLevel + 1}` as 'h4' | 'h5';
  const set = FAMILY_TOOLS[fam];
  const groups = [
    { key: 'named', label: 'Named on HR Remedy India programme pages', ids: set.named },
    { key: 'common', label: set.named.length ? 'Common industry tools' : 'Common industry tools for this area', ids: set.common },
  ].filter((g) => g.ids.length);
  const total = set.named.length + set.common.length;
  const tool = open ? SOFTWARE[open] : null;
  let shown = 0;

  return (
    <div className="tl" aria-labelledby={`${uid}-h`} role="region">
      <div className="tl-head">
        <H id={`${uid}-h`}>{title}</H>
        <p className="small muted">Select a tool to see how it is used at work.</p>
      </div>
      {groups.map((g) => (
        <div key={g.key} className="tl-group">
          <Hs className="tl-glabel">{g.label}</Hs>
          <ul className="tl-grid" role="list">
            {g.ids.map((id) => {
              const t = SOFTWARE[id];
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
              <div>
                <dt>Industry application</dt>
                <dd>{tool.application}</dd>
              </div>
              <div>
                <dt>Example practical activity</dt>
                <dd>{tool.activity}</dd>
              </div>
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
            </dl>
          </div>
        )}
      </div>
      <p className="xs muted tl-note">
        Logos are trademarks of their owners, shown only to identify software. They do not imply endorsement, partnership or official certification.
        Tools listed as common industry tools are examples from the field; a counsellor confirms which tools each programme uses.
      </p>
    </div>
  );
}
