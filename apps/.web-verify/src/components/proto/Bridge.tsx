'use client';

import { useEffect, useId, useState } from 'react';
import { BRIDGE_STEPS } from '@/lib/proto/methodology';
import { Tabs } from './ui';

export function useMedia(q: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = matchMedia(q);
    const f = () => setM(mq.matches);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [q]);
  return m;
}

export function MethodBridge({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const [i, setI] = useState(0);
  const uid = useId().replace(/:/g, '');
  const narrow = useMedia('(max-width: 759px)');
  const H = `h${headingLevel}` as 'h2' | 'h3';
  const st = BRIDGE_STEPS[i];
  const pts = [130, 330, 530, 730];
  return (
    <section className="section bridge2" aria-labelledby={`${uid}-h`}>
      <div className="wrap">
        <div className="bridge2-intro">
          <div>
            <span className="eyebrow">Training methodology</span>
            <H id={`${uid}-h`}>A perfect bridge from what you studied to the work you want.</H>
          </div>
          <p>
            Every practical training programme follows the same four checkpoints, in the classroom or online. Choose a checkpoint to see what it looks
            like in three different training areas.
          </p>
        </div>

        <div className="bridge2-art" aria-hidden="true">
          <svg className="b2-h" viewBox="0 0 860 196" preserveAspectRatio="xMidYMid meet" focusable="false">
            <path d="M40 120 Q 430 10 820 120" className="b2-arc" />
            <line x1="40" y1="120" x2="820" y2="120" className="b2-deck" />
            {pts.map((x) => (
              <line key={x} x1={x} x2={x} y1={120} y2={120 - Math.sin((Math.PI * (x - 40)) / 780) * 82} className="b2-cable" />
            ))}
            <rect x="0" y="120" width="70" height="30" rx="6" className="b2-bank" />
            <rect x="790" y="120" width="70" height="30" rx="6" className="b2-bank" />
            <text x="0" y="182" className="b2-lbl">
              What you studied
            </text>
            <text x="860" y="182" className="b2-lbl" textAnchor="end">
              The work you want
            </text>
            {pts.map((x, k) => (
              <g key={k} className={k === i ? 'b2-pt on' : k < i ? 'b2-pt done' : 'b2-pt'}>
                <circle cx={x} cy={120} r={k === i ? 17 : 13} />
                <text x={x} y={125} textAnchor="middle">
                  {k + 1}
                </text>
              </g>
            ))}
          </svg>
          <svg className="b2-v" viewBox="0 0 120 440" focusable="false">
            <text x="60" y="16" textAnchor="middle" className="b2-lbl">
              What you studied
            </text>
            <line x1="60" y1="28" x2="60" y2="412" className="b2-deck" />
            {[80, 170, 260, 350].map((y, k) => (
              <g key={k} className={k === i ? 'b2-pt on' : k < i ? 'b2-pt done' : 'b2-pt'}>
                <circle cx={60} cy={y} r={k === i ? 17 : 13} />
                <text x={60} y={y + 5} textAnchor="middle">
                  {k + 1}
                </text>
              </g>
            ))}
            <text x="60" y="434" textAnchor="middle" className="b2-lbl">
              The work you want
            </text>
          </svg>
        </div>

        <div className={`bridge2-steps${narrow ? ' vertical' : ''}`}>
          <Tabs
            label="Training methodology checkpoints"
            idPrefix={`${uid}-`}
            value={String(i)}
            onChange={(v) => setI(Number(v))}
            orientation={narrow ? 'vertical' : 'horizontal'}
            className="b2-tabs"
            tabs={BRIDGE_STEPS.map((s, k) => ({
              id: String(k),
              describedBy: `${uid}-d${k}`,
              label: (
                <span className="b2-card">
                  <span className="b2-n" aria-hidden>
                    {k + 1}
                  </span>
                  <span className="b2-t">{s.t}</span>
                  <span className="b2-d" id={`${uid}-d${k}`}>
                    {s.d}
                  </span>
                  {k === i && <span className="b2-sel">Selected</span>}
                </span>
              ),
            }))}
          />
          <div className="b2-panel" role="tabpanel" id={`${uid}-panel-${i}`} aria-labelledby={`${uid}-tab-${i}`} tabIndex={0}>
            <h3>
              Checkpoint {i + 1}: {st.t}
            </h3>
            <ul className="b2-ex">
              {st.ex.map(([area, text]) => (
                <li key={area}>
                  <b>{area}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
