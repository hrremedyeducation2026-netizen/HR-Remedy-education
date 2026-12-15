'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Placement journey: briefcase → CV → paper pathway → interview desk → readiness document. Original layered vector
 * paper artwork in the hero's material family (ivory paper, emerald underside, champagne-gold trim). No people data,
 * employer marks, salaries or outcome claims.
 *
 * Motion: one section-scoped, scrubbed ScrollTrigger (reversible) assembles the scene; on a fine pointer, outer
 * wrapper groups get a small independent parallax. Scroll tweens own the inner groups and pointer tweens own the
 * outer `.pz-p-*` groups, so the two never write the same transform. The server render is the finished composition
 * (anchor navigation, reduced motion, no JS).
 */

const IVORY = '#fff5de';
const CREAM = '#f6e8c8';
const EM = '#157653';
const EM_D = '#064531';
const TRIM = '#d5b36f';
const TRIM_L = '#ffe5a4';
const SAGE = '#b8d5c3';
const TERRA = '#c97952';

/** Pathway centre line from the CV to the desk platform, and from the platform to the readiness document. */
const PATH_A = 'M196 304 C 220 290, 232 266, 256 252';
const PATH_B = 'M528 232 C 548 216, 552 160, 552 112';

function Defs() {
  return (
    <defs>
      <radialGradient id="pz-glow" cx="0.5" cy="0.52" r="0.5">
        <stop offset="0" stopColor="#2a9c6d" stopOpacity="0.34" />
        <stop offset="0.55" stopColor="#d8bd7c" stopOpacity="0.14" />
        <stop offset="1" stopColor="#d8bd7c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pz-shadow">
        <stop offset="0" stopColor="#000" stopOpacity="0.5" />
        <stop offset="0.6" stopColor="#000" stopOpacity="0.16" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pz-paper" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#fffbf0" />
        <stop offset="1" stopColor={CREAM} />
      </linearGradient>
      <linearGradient id="pz-paper-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efdcb6" />
        <stop offset="1" stopColor="#e2c99a" />
      </linearGradient>
      <linearGradient id="pz-em" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor="#1d8a61" />
        <stop offset="1" stopColor={EM_D} />
      </linearGradient>
      <linearGradient id="pz-em-side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0a5a3e" />
        <stop offset="1" stopColor="#043524" />
      </linearGradient>
      <linearGradient id="pz-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={TRIM_L} />
        <stop offset="0.5" stopColor={TRIM} />
        <stop offset="1" stopColor="#f3dba2" />
      </linearGradient>
      <linearGradient id="pz-glint" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff8e2" stopOpacity="0" />
        <stop offset="0.5" stopColor="#fff8e2" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fff8e2" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="pz-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fbf1dc" />
        <stop offset="1" stopColor="#ead6ad" />
      </linearGradient>
      {/* Fine leather grain for the briefcase. */}
      <pattern id="pz-grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 3h6" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1" />
      </pattern>
      <clipPath id="pz-case-mouth">
        <path d="M60 120h240v258H60Z" />
      </clipPath>
      <clipPath id="pz-clasp-clip">
        <rect x="163" y="372" width="34" height="22" rx="4" />
      </clipPath>
    </defs>
  );
}

/** A seated miniature professional (paper-craft figure, naturally posed; not rigged). */
function Person({
  x,
  y,
  facing,
  jacket,
  jacketShade,
  skin,
  hair,
  long,
  rest,
}: {
  x: number;
  y: number;
  facing: 1 | -1;
  jacket: string;
  jacketShade: string;
  skin: string;
  hair: string;
  long?: boolean;
  /** forearm resting on the desk */
  rest?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
      {/* legs (seated) */}
      <path d="M-4 30 L14 31 L16 50 L9 50 L8 38 L-5 38Z" fill="#2f3b3a" />
      <path d="M14 48 h8 v4 h-10Z" fill="#1d2524" />
      {/* torso */}
      <path d="M-10 4 C -10 -6, 10 -6, 10 4 L 11 32 L -9 32Z" fill={jacket} />
      <path d="M-10 4 C -10 -2, -4 -5, 0 -5 L -1 32 L -9 32Z" fill={jacketShade} />
      <path d="M-2 -4 L 2 -4 L 3 10 L 0 14 L -3 10Z" fill="#fbf6ec" />
      {/* neck + head */}
      <rect x="-2.6" y="-10" width="5.2" height="7" rx="2" fill={skin} />
      <ellipse cx="0.5" cy="-17" rx="7.2" ry="8.4" fill={skin} />
      {long ? (
        <path d="M-7.5 -16 C -9 -28, 9 -30, 8.5 -17 C 8 -14, 6 -19, 2 -21 C -2 -18, -5 -16, -6 -8 C -9 -6, -10 -12, -7.5 -16Z" fill={hair} />
      ) : (
        <path d="M-7 -18 C -7 -28, 9 -28, 8 -18 C 6 -22, 1 -23, -3 -21 C -5 -20, -6 -18, -7 -14Z" fill={hair} />
      )}
      <circle cx="4.4" cy="-17.5" r="0.9" fill="#2b211c" />
      {rest && <path d="M2 4 L 9 16 L 22 14" fill="none" stroke={jacketShade} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
      {rest && <circle cx="23" cy="14" r="2.4" fill={skin} />}
    </g>
  );
}

function Art() {
  return (
    <svg className="pz-svg" viewBox="0 0 600 520" focusable="false" aria-hidden="true">
      <Defs />
      <g className="pz-p-rear">
        <ellipse className="pz-glow" cx="320" cy="270" rx="300" ry="235" fill="url(#pz-glow)" />
      </g>

      {/* ---------- rear layer: pathway, desk scene, readiness document ---------- */}
      <g className="pz-p-mid">
        {/* recruitment network (sparse) */}
        <g className="pz-net" stroke={TRIM} strokeOpacity="0.55" strokeWidth="1.1" fill="none">
          <path className="pz-net-line" d="M236 150 L 284 116 L 336 138" pathLength={1} strokeDasharray="1 1" strokeDashoffset="0" />
          <path className="pz-net-line" d="M284 116 L 300 70" pathLength={1} strokeDasharray="1 1" strokeDashoffset="0" />
        </g>
        {/* pathway B (to the document), drawn as a folded strip: emerald underside, ivory face, gold edge */}
        <g className="pz-path-b">
          <path
            className="pz-strip-under"
            d={PATH_B}
            fill="none"
            stroke={EM_D}
            strokeWidth="22"
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
            transform="translate(3 5)"
          />
          <path
            className="pz-strip-face"
            d={PATH_B}
            fill="none"
            stroke="url(#pz-paper)"
            strokeWidth="20"
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
          />
          <path
            className="pz-strip-edge"
            d={PATH_B}
            fill="none"
            stroke={TRIM}
            strokeWidth="1.2"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
            transform="translate(-1 -10)"
          />
        </g>

        {/* readiness document (folded corner, emerald check) */}
        <g className="pz-doc">
          <g transform="translate(22 -40)">
            <ellipse cx="530" cy="150" rx="38" ry="7" fill="url(#pz-shadow)" opacity="0.55" />
            <g transform="rotate(6 528 104)">
              <path d="M500 62 H 546 L 560 76 V 146 H 500 Z" fill="url(#pz-paper)" stroke="#c9ad73" strokeWidth="0.9" />
              <path d="M546 62 V 76 H 560Z" fill="url(#pz-paper-shade)" />
              <path d="M508 76 h 26" stroke={EM} strokeWidth="3.5" strokeLinecap="round" />
              <g stroke="#d8c39a" strokeWidth="2" strokeLinecap="round">
                <path d="M508 88 h 42" />
                <path d="M508 96 h 34" />
              </g>
              <circle cx="530" cy="122" r="13" fill="url(#pz-em)" stroke="url(#pz-gold)" strokeWidth="1.6" />
              <path
                className="pz-doc-check"
                d="M524 122 l 4.4 4.4 8 -9"
                fill="none"
                stroke={TRIM_L}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset="0"
              />
            </g>
          </g>
        </g>

        {/* desk platform at the pathway's bend (the whole interview scene is drawn at 1.38x about its centre) */}
        <g transform="translate(395 246) scale(1.38) translate(-395 -246)">
          <g className="pz-platform">
            <ellipse cx="392" cy="292" rx="122" ry="16" fill="url(#pz-shadow)" opacity="0.5" />
            <path d="M290 246 L 456 210 L 500 240 L 332 278Z" fill="url(#pz-paper)" />
            <path d="M332 278 L 500 240 L 500 252 L 332 291Z" fill="url(#pz-em-side)" />
            <path d="M290 246 L 332 278 L 332 291 L 290 258Z" fill="url(#pz-em)" />
            <path d="M290 246 L 332 278 L 500 240" fill="none" stroke="url(#pz-gold)" strokeWidth="1.8" strokeLinejoin="round" />
            <path
              className="pz-edge-glint"
              d="M290 246 L 332 278 L 500 240"
              fill="none"
              stroke="url(#pz-glint)"
              strokeWidth="2.6"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="0.22 1.2"
              strokeDashoffset="-1.2"
            />
          </g>

          {/* interview: chairs, desk, counsellor (left) reviewing the candidate's CV, candidate (right) */}
          <g className="pz-desk">
            {/* chairs */}
            <path d="M330 222 l 22 -4 l 2 26 l -20 4Z" fill={TERRA} />
            <path d="M326 244 l 30 -6 l 4 8 l -30 6Z" fill="#b2653f" />
            <path d="M440 208 l 22 -4 l -2 26 l -22 4Z" fill={TERRA} />
            <path d="M432 232 l 30 -6 l 2 8 l -30 6Z" fill="#b2653f" />
            {/* desk */}
            <path d="M366 222 l 2 26 M 430 208 l 2 26" stroke="#c8ad7c" strokeWidth="3" />
            <path d="M356 214 L 432 198 L 446 210 L 370 226Z" fill="url(#pz-wood)" stroke="#d9bf8b" strokeWidth="0.8" />
            <path d="M370 226 L 446 210 L 446 214 L 370 230Z" fill="#d4b886" />
          </g>
          <g className="pz-people">
            <Person x={352} y={196} facing={1} jacket={EM} jacketShade={EM_D} skin="#b77b58" hair="#2a1c17" long />
            <Person x={448} y={180} facing={-1} jacket="#e8dcc3" jacketShade="#cdbd9c" skin="#a86e4d" hair="#1f1814" rest />
            {/* portfolio on the desk */}
            <path d="M398 207 l 20 -4 l 4 5 l -20 4Z" fill={EM} stroke={TRIM} strokeWidth="0.8" />
            {/* counsellor's hand with the CV she is reviewing (gesture pivots at the shoulder) */}
            <g className="pz-gesture">
              <path d="M358 202 L 378 200" stroke={EM} strokeWidth="5" strokeLinecap="round" />
              <g transform="rotate(-14 384 196)">
                <rect x="376" y="182" width="17" height="22" rx="1.5" fill="url(#pz-paper)" stroke="#c9ad73" strokeWidth="0.7" />
                <path d="M380 188 h 9 M 380 192 h 7 M 380 196 h 9" stroke="#cdb88f" strokeWidth="1.2" />
              </g>
              <circle cx="378" cy="200" r="2.6" fill="#b77b58" />
            </g>
          </g>
        </g>

        {/* gold line linking the stages */}
        <path
          className="pz-link"
          d="M194 246 C 204 206, 218 172, 236 150 L 284 116 C 360 66, 460 60, 522 70"
          fill="none"
          stroke={TRIM}
          strokeWidth="1.3"
          strokeDasharray="1 1"
          strokeDashoffset="0"
          pathLength={1}
          opacity="0.85"
        />
        <g className="pz-net-nodes" fill={IVORY} stroke={TRIM} strokeWidth="1.4">
          <circle cx="236" cy="150" r="4" />
          <circle cx="284" cy="116" r="5" />
          <circle cx="336" cy="138" r="4" />
          <circle cx="300" cy="70" r="3.5" />
        </g>

        {/* pathway A (CV → platform) */}
        <g className="pz-path-a">
          <path
            className="pz-strip-under"
            d={PATH_A}
            fill="none"
            stroke={EM_D}
            strokeWidth="24"
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
            transform="translate(3 6)"
          />
          <path
            className="pz-strip-face"
            d={PATH_A}
            fill="none"
            stroke="url(#pz-paper)"
            strokeWidth="22"
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
          />
          <path
            className="pz-strip-edge"
            d={PATH_A}
            fill="none"
            stroke={TRIM}
            strokeWidth="1.2"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset="0"
            transform="translate(-1 -11)"
          />
          {/* paper steps */}
          <g className="pz-steps" fill="none" stroke="#d9c49b" strokeWidth="1.3" strokeLinecap="round">
            <path d="M206 288 l 9 9" />
            <path d="M224 274 l 9 8" />
            <path d="M241 262 l 8 7" />
          </g>
        </g>
      </g>

      {/* ---------- front layer: briefcase and CV ---------- */}
      <g className="pz-p-front">
        <g transform="translate(-30 22)">
          <ellipse cx="180" cy="470" rx="142" ry="18" fill="url(#pz-shadow)" opacity="0.7" />
          <g className="pz-case">
            {/* lid (open, hinged along the back edge), ivory lining */}
            <g className="pz-lid">
              <path d="M74 352 L 290 352 L 300 300 L 86 300Z" fill="url(#pz-em)" />
              <path d="M80 350 L 286 350 L 294 306 L 90 306Z" fill="url(#pz-paper-shade)" />
              <path d="M92 310 L 292 310" stroke="#d7bf8f" strokeWidth="1" />
              <path d="M86 300 L 300 300" stroke="url(#pz-gold)" strokeWidth="2" />
            </g>
            {/* CV rising out of the case */}
            <g clipPath="url(#pz-case-mouth)">
              <g className="pz-cv">
                <g transform="rotate(-8 180 300)">
                  <rect x="124" y="214" width="108" height="150" rx="3" fill="url(#pz-paper)" stroke="#c9ad73" strokeWidth="1" />
                  <circle cx="148" cy="242" r="13" fill={SAGE} />
                  <circle cx="148" cy="238" r="5" fill="#6f9f84" />
                  <path d="M139 251 c 3 -7 15 -7 18 0" fill="#6f9f84" />
                  <path d="M168 236 h 46" stroke={EM} strokeWidth="4" strokeLinecap="round" />
                  <path d="M168 247 h 32" stroke="#cdb88f" strokeWidth="2.2" strokeLinecap="round" />
                  <g stroke="#d8c39a" strokeWidth="2" strokeLinecap="round">
                    <path d="M136 272 h 84" />
                    <path d="M136 282 h 72" />
                    <path d="M136 292 h 80" />
                    <path d="M136 306 h 60" />
                    <path d="M136 316 h 76" />
                  </g>
                  <path d="M136 330 h 46" stroke={TRIM} strokeWidth="1.8" strokeLinecap="round" />
                  {/* gold paper clip */}
                  <path
                    d="M212 206 v 30 c 0 6 9 6 9 0 v -24 c 0 -4 -5 -4 -5 0 v 22"
                    fill="none"
                    stroke="url(#pz-gold)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* verification mark */}
                  <circle cx="212" cy="330" r="11" fill="url(#pz-em)" />
                  <path
                    className="pz-cv-check"
                    d="M207 330 l 3.6 3.6 6.6 -7.4"
                    fill="none"
                    stroke={TRIM_L}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset="0"
                  />
                </g>
              </g>
            </g>
            {/* body: front, right side, top rim; handle; clasp */}
            <path d="M60 352 H 300 V 462 H 60Z" fill="url(#pz-em)" />
            <path d="M60 352 H 300 V 462 H 60Z" fill="url(#pz-grain)" />
            <path d="M300 352 L 318 340 V 450 L 300 462Z" fill="url(#pz-em-side)" />
            <path d="M60 352 L 74 342 H 318 L 300 352Z" fill="#0d6847" />
            <path d="M60 352 H 300 L 318 340" fill="none" stroke="url(#pz-gold)" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M66 440 H 294" stroke={TRIM} strokeWidth="1" opacity="0.55" />
            <path d="M150 352 C 150 326, 210 326, 210 352" fill="none" stroke="#0a4d34" strokeWidth="9" strokeLinecap="round" />
            <path d="M150 352 C 150 330, 210 330, 210 352" fill="none" stroke="url(#pz-gold)" strokeWidth="3" strokeLinecap="round" />
            <g className="pz-clasp">
              <rect x="163" y="372" width="34" height="22" rx="4" fill="url(#pz-gold)" stroke="#a88442" strokeWidth="0.8" />
              <rect x="174" y="379" width="12" height="8" rx="1.6" fill="#8a6a2f" opacity="0.55" />
              <g clipPath="url(#pz-clasp-clip)">
                <rect className="pz-clasp-glint" x="150" y="364" width="10" height="38" fill="url(#pz-glint)" transform="skewX(-18)" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

const draw = (tl: gsap.core.Timeline, sel: string, at: gsap.Position, vars: gsap.TweenVars = {}) =>
  tl.fromTo(sel, { strokeDashoffset: 1, autoRound: false }, { strokeDashoffset: 0, autoRound: false, duration: 0.12, ...vars }, at);

export function PlacementScene({ className = '' }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = root.current;
      if (reduced || !el) return;
      const section = el.closest('section') ?? el;
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          end: 'center 45%',
          scrub: 0.6,
        },
      });
      // 0–20%: briefcase settles, light crosses the clasp, the lid opens a little around its hinge.
      tl.from('.pz-case', { y: 16, duration: 0.1 }, 0)
        .fromTo('.pz-clasp-glint', { x: 0 }, { x: 64, duration: 0.1 }, 0.04)
        .from('.pz-lid', { scaleY: 0.55, svgOrigin: '180 352', duration: 0.12 }, 0.06)
        // 20–40%: the CV rises and its verification mark draws.
        .from('.pz-cv', { y: 120, duration: 0.18 }, 0.2);
      draw(tl, '.pz-cv-check', 0.34, { duration: 0.06 });
      // 40–65%: the pathway unfolds to the desk; the counsellor presents the CV.
      draw(tl, '.pz-path-a .pz-strip-under, .pz-path-a .pz-strip-face, .pz-path-a .pz-strip-edge', 0.4, { duration: 0.1 });
      tl.from('.pz-steps path', { opacity: 0, stagger: 0.02, duration: 0.04 }, 0.46)
        .from('.pz-platform', { y: 14, opacity: 0, duration: 0.1 }, 0.48)
        .from(['.pz-desk', '.pz-people'], { y: 10, opacity: 0, duration: 0.08, stagger: 0.03 }, 0.53)
        .from('.pz-gesture', { rotation: 12, svgOrigin: '358 202', duration: 0.06 }, 0.59);
      // 65–85%: steps on to the document, recruitment connections, readiness document.
      draw(tl, '.pz-path-b .pz-strip-under, .pz-path-b .pz-strip-face, .pz-path-b .pz-strip-edge', 0.65, { duration: 0.08 });
      draw(tl, '.pz-link', 0.65, { duration: 0.16 });
      draw(tl, '.pz-net-line', 0.7, { duration: 0.06, stagger: 0.03 });
      tl.from('.pz-net-nodes circle', { scale: 0, transformOrigin: '50% 50%', stagger: 0.02, duration: 0.04 }, 0.7).from(
        '.pz-doc',
        { y: 14, opacity: 0, duration: 0.08 },
        0.74,
      );
      draw(tl, '.pz-doc-check', 0.8, { duration: 0.05 });
      // 85–100%: one gold reflection along the platform edge, then rest.
      tl.fromTo(
        '.pz-edge-glint',
        { strokeDashoffset: 0.22, autoRound: false },
        {
          strokeDashoffset: -1.2,
          autoRound: false,
          duration: 0.15,
          ease: 'none',
        },
        0.85,
      );

      // Pointer parallax (fine pointers only): outer groups, independent of the scroll timeline.
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const layers = [
        { sel: '.pz-p-rear', x: 8, y: 5, r: 0 },
        { sel: '.pz-p-mid', x: 10, y: 6, r: 2 },
        { sel: '.pz-p-front', x: 14, y: 9, r: 3 },
      ].map((l) => {
        const t = el.querySelector(l.sel);
        return {
          ...l,
          qx: gsap.quickTo(t, 'x', { duration: 0.7, ease: 'power3.out' }),
          qy: gsap.quickTo(t, 'y', { duration: 0.7, ease: 'power3.out' }),
          qr: gsap.quickTo(t, 'rotation', {
            duration: 0.9,
            ease: 'power3.out',
          }),
        };
      });
      gsap.set(
        layers.map((l) => el.querySelector(l.sel)),
        { svgOrigin: '300 300' },
      );
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        for (const l of layers) {
          l.qx(nx * l.x);
          l.qy(ny * l.y);
          l.qr(nx * l.r);
        }
      };
      const leave = () => {
        for (const l of layers) {
          l.qx(0);
          l.qy(0);
          l.qr(0);
        }
      };
      section.addEventListener('pointermove', move as EventListener, {
        passive: true,
      });
      section.addEventListener('pointerleave', leave);
      return () => {
        section.removeEventListener('pointermove', move as EventListener);
        section.removeEventListener('pointerleave', leave);
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={`pz ${className}`} aria-hidden="true">
      <Art />
    </div>
  );
}
