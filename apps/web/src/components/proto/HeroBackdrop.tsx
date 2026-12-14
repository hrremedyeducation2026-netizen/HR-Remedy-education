'use client';

import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const OUTER = 'M 150 556 C 290 574, 500 556, 614 452 S 690 170, 590 18';
const END = { x: 590, y: 18 };
const DUR = '14s';

export function HeroBackdrop() {
  const reduced = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const el = svg.current;
    if (!el) return;
    if (paused) el.unpauseAnimations();
    else el.pauseAnimations();
    setPaused(!paused);
  };
  return (
    <>
      <svg ref={svg} className={`hb${paused ? ' is-paused' : ''}`} viewBox="0 0 680 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="hb-glow">
            <stop offset="0" stopColor="#c9a063" stopOpacity=".95" />
            <stop offset=".45" stopColor="#c9a063" stopOpacity=".35" />
            <stop offset="1" stopColor="#c9a063" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="hb-back">
          <path d="M 56 330 C 80 220, 170 110, 330 50 S 600 8, 700 70" />
          <path d="M 230 600 C 380 540, 560 470, 700 330" />
        </g>
        <g className="hb-front">
          <path className="hb-outer" d={OUTER} pathLength={1} />
          <path d="M 58 250 C 80 170, 140 100, 250 56" />
        </g>
        <g className="hb-dots">
          <circle cx="150" cy="556" r="3.2" />
          <circle cx="612" cy="452" r="3.2" />
          <circle cx="653" cy="300" r="2.6" />
          <circle cx="250" cy="56" r="2.6" />
          <circle cx="590" cy="18" r="3.6" />
        </g>
        {reduced ? (
          <circle className="hb-hi is-static" cx={END.x} cy={END.y} r="12" fill="url(#hb-glow)" />
        ) : (
          <>
            <path className="hb-trail" d={OUTER} pathLength={1} />
            <circle className="hb-hi" r="12" fill="url(#hb-glow)">
              <animateMotion
                dur={DUR}
                begin="0.6s"
                repeatCount="indefinite"
                path={OUTER}
                calcMode="spline"
                keyPoints="0;1;0"
                keyTimes="0;.5;1"
                keySplines=".45 0 .55 1;.45 0 .55 1"
              />
            </circle>
          </>
        )}
      </svg>
      {!reduced && (
        <button type="button" className="hb-toggle" onClick={toggle} title={paused ? 'Play background animation' : 'Pause background animation'}>
          {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
          <span className="sr-only">{paused ? 'Play background animation' : 'Pause background animation'}</span>
        </button>
      )}
    </>
  );
}
