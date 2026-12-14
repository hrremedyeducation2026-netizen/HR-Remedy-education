'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const OUTER = 'M 150 556 C 290 574, 500 556, 614 452 S 690 170, 590 18';
const END = { x: 590, y: 18 };
const DUR = '14s';

export function HeroBackdrop() {
  const reduced = useReducedMotion();
  const svg = useRef<SVGSVGElement>(null);

  // Decorative loop: no visible control. It pauses itself whenever it cannot be seen (scrolled away or
  // tab hidden) and is fully static for reduced motion (OS setting or the footer "Reduce motion" switch).
  useEffect(() => {
    const el = svg.current;
    if (!el || reduced) return;
    let onScreen = true;
    const apply = () => {
      const run = onScreen && !document.hidden;
      if (run) el.unpauseAnimations();
      else el.pauseAnimations();
      el.classList.toggle('is-paused', !run);
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      apply();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', apply);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', apply);
    };
  }, [reduced]);

  return (
    <>
      <svg ref={svg} className="hb" viewBox="0 0 680 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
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
    </>
  );
}
