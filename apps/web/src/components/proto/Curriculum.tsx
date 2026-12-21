'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ModuleOutline } from '@hrri/shared';

/**
 * Brochure curriculum as native <details> blocks. They are real HTML, so the syllabus is readable
 * without JavaScript and opens fully in print. "Expand all" is a progressive enhancement.
 */
export function Curriculum({ modules, expandLabel, collapseLabel, hoursLabel }: { modules: ModuleOutline[]; expandLabel: string; collapseLabel: string; hoursLabel: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);
  // False on the server and during hydration, true afterwards: the button only exists when it can work.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sync = () => setAll(!root.current?.querySelector('details:not([open])'));
  const toggle = () => {
    const next = !!root.current?.querySelector('details:not([open])'); // from the page, not stale state
    root.current?.querySelectorAll('details').forEach((d) => (d.open = next));
    setAll(next);
  };
  // Firefox and older Safari hide closed <details> in print: open all for the print, then restore.
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const before = () => {
      closed = [...(root.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])') ?? [])];
      closed.forEach((d) => (d.open = true));
    };
    const after = () => {
      closed.forEach((d) => (d.open = false));
      closed = [];
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
  return (
    <div className="curric" ref={root}>
      {ready && modules.length > 1 && (
        <button type="button" className="btn btn-ghost curric-all" onClick={toggle}>
          {all ? collapseLabel : expandLabel}
        </button>
      )}
      <ol className="curric-list" role="list">
        {modules.map((m, i) => (
          <li key={`${i}-${m.title}`}>
            <details open={i === 0} onToggle={sync}>
              <summary>
                <span className="num">{i + 1}</span>
                <span className="curric-title">{m.title}</span>
                {m.hours != null && (
                  <span className="curric-hours">
                    {m.hours} {hoursLabel}
                  </span>
                )}
              </summary>
              <div className="curric-body">
                {m.objective && <p className="curric-objective">{m.objective}</p>}
                {m.items.length > 0 && (
                  <ul>
                    {m.items.map((x, k) => (
                      <li key={k}>{x}</li>
                    ))}
                  </ul>
                )}
                {m.groups?.map((g, gi) => (
                  <section key={gi} className="curric-group">
                    <h3>{g.title}</h3>
                    {g.items.length > 0 && (
                      <ul>
                        {g.items.map((x, k) => (
                          <li key={k}>{x}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                {m.keyTopics && m.keyTopics.length > 0 && (
                  <p className="curric-meta">
                    <strong>Key topics:</strong> {m.keyTopics.join(' · ')}
                  </p>
                )}
                {m.tools && m.tools.length > 0 && (
                  <p className="curric-meta">
                    <strong>Tools:</strong> {m.tools.join(' · ')}
                  </p>
                )}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}
