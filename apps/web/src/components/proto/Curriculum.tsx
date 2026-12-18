'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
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
  const toggle = () => {
    const next = !all;
    root.current?.querySelectorAll('details').forEach((d) => (d.open = next));
    setAll(next);
  };
  return (
    <div className="curric" ref={root}>
      {ready && modules.length > 1 && (
        <button type="button" className="btn btn-ghost curric-all" onClick={toggle} aria-pressed={all}>
          {all ? collapseLabel : expandLabel}
        </button>
      )}
      <ol className="curric-list">
        {modules.map((m, i) => (
          <li key={`${i}-${m.title}`}>
            <details open={i === 0}>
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
                    <h4>{g.title}</h4>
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
