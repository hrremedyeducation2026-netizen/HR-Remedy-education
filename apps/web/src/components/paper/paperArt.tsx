/**
 * Miniature paper sculptures: the same material family as the homepage hero ribbon (ivory folded paper, emerald
 * underside, fine champagne-gold trim, soft grounded shadow). Each variant is layered SVG facets with class names that
 * PaperMotion animates (parts move like folded paper: hinge, lift, unroll), so nothing is a distorted flat image.
 *
 * Pure markup, safe to render on the server. Gradient ids are prefixed per variant and tone; each variant appears at
 * most once per page.
 */
import type { ReactNode } from 'react';

export type PaperVariant =
  | 'trophy'
  | 'portfolio'
  | 'certificate'
  | 'question'
  | 'envelope'
  | 'briefcase'
  | 'resume'
  | 'megaphone'
  | 'spreadsheet'
  | 'microscope'
  | 'parcel'
  | 'cloud';
export type PaperTone = 'light' | 'dark';

/** Shared materials. `light`: on cream/white sections (edge definition + warm shadow); `dark`: on emerald sections. */
function Materials({ p, tone }: { p: string; tone: PaperTone }) {
  const dark = tone === 'dark';
  return (
    <defs>
      <linearGradient id={`${p}-paper`} x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stopColor="#fffdf7" />
        <stop offset="1" stopColor="#f2e6cf" />
      </linearGradient>
      <linearGradient id={`${p}-paper2`} x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#f1e4c9" />
        <stop offset="1" stopColor="#dfcca8" />
      </linearGradient>
      <linearGradient id={`${p}-em`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#13865a" />
        <stop offset="1" stopColor="#08573a" />
      </linearGradient>
      <linearGradient id={`${p}-em2`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#0b5e3e" />
        <stop offset="1" stopColor="#053d28" />
      </linearGradient>
      <linearGradient id={`${p}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4dea2" />
        <stop offset="0.5" stopColor="#c99a4b" />
        <stop offset="1" stopColor="#e9c67c" />
      </linearGradient>
      <linearGradient id={`${p}-glint`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff8e2" stopOpacity="0" />
        <stop offset="0.5" stopColor="#fff8e2" stopOpacity={dark ? 0.85 : 0.75} />
        <stop offset="1" stopColor="#fff8e2" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${p}-shadow`}>
        <stop offset="0" stopColor={dark ? '#000' : '#5a3b1c'} stopOpacity={dark ? 0.45 : 0.3} />
        <stop offset="1" stopColor={dark ? '#000' : '#5a3b1c'} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

type Art = (p: string, tone: PaperTone) => { viewBox: string; body: ReactNode };

/** Edge definition: a fine warm line on light sections, a soft champagne edge light on emerald ones. */
const edge = (tone: PaperTone) => (tone === 'dark' ? 'rgba(244, 222, 162, 0.55)' : 'rgba(122, 92, 52, 0.28)');

const ART: Record<PaperVariant, Art> = {
  trophy: (p, t) => ({
    viewBox: '0 0 160 160',
    body: (
      <>
        <ellipse className="pa-shadow" cx="80" cy="146" rx="50" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-base">
          <path d="M44 124 80 113 116 124 80 135Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M44 124 80 135v11l-36-11Z" fill={`url(#${p}-em)`} />
          <path d="M80 135 116 124v11l-36 11Z" fill={`url(#${p}-em2)`} />
          <path d="M44 124 80 135 116 124" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
        <g className="pa-stem">
          <path d="M73 94 80 97v24l-7-3Z" fill={`url(#${p}-paper2)`} />
          <path d="M80 97 87 94v24l-7 3Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.6" />
        </g>
        <g className="pa-handles" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="3" strokeLinecap="round">
          <path d="M51 47C33 46 34 70 60 73" />
          <path d="M109 47C127 46 126 70 100 73" />
        </g>
        <path className="pa-cup-in" d="M50 41 80 33 110 41 80 50Z" fill={`url(#${p}-em2)`} />
        <path className="pa-sideL" d="M48 41 80 51v45C62 86 52 66 48 41Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
        <path className="pa-sideR" d="M112 41 80 51v45c18-10 28-30 32-55Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.8" />
        <g className="pa-rim" fill="none" stroke={`url(#${p}-gold)`} strokeLinejoin="round">
          <path d="M48 41 80 51 112 41" strokeWidth="1.6" />
          <path d="M48 41 80 33 112 41" strokeWidth="0.9" opacity="0.8" />
        </g>
        <path className="pa-mark" d="m64 62 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" fill={`url(#${p}-em)`} />
        <path className="pa-shine" d="M80 52v42" pathLength={1} fill="none" stroke={`url(#${p}-gold)`} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.3 1" strokeDashoffset="-1" />
      </>
    ),
  }),

  portfolio: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <ellipse className="pa-shadow" cx="88" cy="134" rx="62" ry="8" fill={`url(#${p}-shadow)`} />
        <path d="M30 50 36 41l28-3 5 7 52-6 10 80-90 12Z" fill={`url(#${p}-em2)`} />
        <g className="pa-sheet2">
          <path d="M42 50 116 42l7 70-74 8Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.7" />
        </g>
        <g className="pa-page">
          <path d="M46 44 118 36l6 68-72 8Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M56 52 84 49" stroke="#0e6b45" strokeWidth="4" strokeLinecap="round" />
          <g stroke="#cdbb93" strokeWidth="2" strokeLinecap="round">
            <path d="M57 63 110 57" />
            <path d="M58 71 104 66" />
            <path d="M59 79 111 73" />
          </g>
          <g className="pa-page-bars">
            <path d="M62 99v-8" stroke="#0e6b45" strokeWidth="5" />
            <path d="M71 98V86" stroke="#0e6b45" strokeWidth="5" />
            <path d="M80 97V82" stroke="#13865a" strokeWidth="5" />
          </g>
          <path d="M92 95 112 92" stroke={`url(#${p}-gold)`} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g className="pa-flap">
          <path d="M34 82 128 70l6 46-90 12Z" fill={`url(#${p}-em)`} />
          <path d="M34 82 128 70" stroke={`url(#${p}-gold)`} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M76 94 92 92" stroke={`url(#${p}-gold)`} strokeWidth="3" strokeLinecap="round" />
        </g>
      </>
    ),
  }),

  certificate: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <defs>
          <clipPath id={`${p}-sheet-clip`}>
            <path d="M38 36 130 30l4 74-92 7Z" />
          </clipPath>
        </defs>
        <ellipse className="pa-shadow" cx="88" cy="134" rx="58" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-sheet">
          <path d="M38 36 130 30l4 74-92 7Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M45 42 124 37l3 61-79 6Z" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1" opacity="0.9" />
          <path d="M68 52 106 49" stroke="#0e6b45" strokeWidth="3.5" strokeLinecap="round" />
          <g stroke="#cdbb93" strokeWidth="1.8" strokeLinecap="round">
            <path d="M58 64 116 60" />
            <path d="M60 72 104 69" />
            <path d="M58 86 88 84" />
          </g>
          <g clipPath={`url(#${p}-sheet-clip)`}>
            <rect className="pa-glint" x="-40" y="20" width="34" height="110" fill={`url(#${p}-glint)`} transform="skewX(-20)" />
          </g>
        </g>
        <g className="pa-rollT">
          <rect x="32" y="22" width="106" height="14" rx="7" fill={`url(#${p}-paper2)`} transform="rotate(-3.6 85 29)" />
          <path d="M34 32 136 25.6" stroke={`url(#${p}-gold)`} strokeWidth="1.2" opacity="0.9" />
        </g>
        <g className="pa-rollB">
          <rect x="34" y="103" width="106" height="15" rx="7.5" fill={`url(#${p}-paper2)`} transform="rotate(-3.6 87 110)" stroke={edge(t)} strokeWidth="0.6" />
          <path d="M37 115 139 108.6" stroke={`url(#${p}-gold)`} strokeWidth="1.2" opacity="0.9" />
        </g>
        <g className="pa-seal">
          <path d="m104 104-6 22 7-5 4 7 3-21Z" fill={`url(#${p}-em2)`} />
          <path d="m116 104 2 21 5-6 6 5-5-22Z" fill={`url(#${p}-em)`} />
          <circle cx="110" cy="96" r="14" fill={`url(#${p}-em)`} stroke={`url(#${p}-gold)`} strokeWidth="2.2" />
          <circle cx="110" cy="96" r="9" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="0.9" />
          <path d="m105 96 3.6 3.6 6.6-7" fill="none" stroke="#f4dea2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>
    ),
  }),

  question: (p, t) => ({
    viewBox: '0 0 150 160',
    body: (
      <>
        <ellipse className="pa-shadow" cx="76" cy="146" rx="40" ry="6" fill={`url(#${p}-shadow)`} />
        <g className="pa-curl-g">
          <path
            className="pa-curl"
            d="M48 58C46 32 68 22 82 24c20 3 30 18 26 34-4 16-26 20-28 40v8"
            pathLength={1}
            fill="none"
            stroke={`url(#${p}-em)`}
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="pa-curl-in"
            d="M48 58C46 32 68 22 82 24c20 3 30 18 26 34-4 16-26 20-28 40v8"
            pathLength={1}
            fill="none"
            stroke={`url(#${p}-paper)`}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(-3.5 -3)"
          />
          <path
            className="pa-curl-edge"
            d="M38 58C36 26 64 12 83 14c26 3 40 24 34 45-5 19-27 25-27 39"
            pathLength={1}
            fill="none"
            stroke={`url(#${p}-gold)`}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
        <g className="pa-dot">
          <path d="M80 120 92 127 80 134 68 127Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M68 127 80 134v6l-12-7Z" fill={`url(#${p}-em)`} />
          <path d="M80 134 92 127v6l-12 7Z" fill={`url(#${p}-em2)`} />
          <path d="M68 127 80 134 92 127" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.1" />
        </g>
      </>
    ),
  }),

  envelope: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <ellipse className="pa-shadow" cx="85" cy="136" rx="62" ry="7" fill={`url(#${p}-shadow)`} />
        <path className="pa-flapOpen" d="M28 66 85 26l57 40Z" fill={`url(#${p}-em)`} stroke={`url(#${p}-gold)`} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M28 66h114v58H28Z" fill={`url(#${p}-paper2)`} />
        <defs>
          <clipPath id={`${p}-inside`}>
            <path d="M0 0h170v123H0Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${p}-inside)`}>
          <g className="pa-letter">
            <path d="M40 40h90v62H40Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
            <path d="M50 51h36" stroke="#0e6b45" strokeWidth="4" strokeLinecap="round" />
            <g stroke="#cdbb93" strokeWidth="2" strokeLinecap="round">
              <path d="M50 62h68" />
              <path d="M50 70h58" />
              <path d="M50 78h64" />
            </g>
          </g>
        </g>
        <path d="M28 124 85 86l57 38Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.6" />
        <path d="M28 66 76 96 28 124Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.6" />
        <path d="M142 66 94 96l48 28Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.6" opacity="0.94" />
        <path className="pa-front" d="M28 66 85 104l57-38Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
        <path className="pa-front" d="M28 66 85 104l57-38" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M28 124h114" stroke={`url(#${p}-gold)`} strokeWidth="1" opacity="0.7" />
      </>
    ),
  }),

  briefcase: (p, t) => ({
    viewBox: '0 0 170 160',
    body: (
      <>
        <ellipse className="pa-shadow" cx="86" cy="144" rx="60" ry="8" fill={`url(#${p}-shadow)`} />
        <g className="pa-case">
          <g className="pa-docs">
            <path d="M52 62 56 34l52 2-2 28Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.6" />
            <path d="M60 64 66 38l50 6-6 24Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.7" />
            <path d="M70 46 92 49" stroke="#0e6b45" strokeWidth="3" strokeLinecap="round" />
            <path d="M69 54 104 58" stroke="#cdbb93" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <path d="M34 80h92v50H34Z" fill={`url(#${p}-em)`} />
          <path d="M126 80 138 72v50l-12 8Z" fill={`url(#${p}-em2)`} />
          <g className="pa-lid">
            <path d="M34 64h92v18H34Z" fill={`url(#${p}-em)`} />
            <path d="M34 64 46 56h92l-12 8Z" fill={`url(#${p}-em2)`} stroke={edge(t)} strokeWidth="0.6" />
            <path d="M126 64 138 56v18l-12 8Z" fill={`url(#${p}-em2)`} />
            <path d="M64 56c0-14 32-14 32 0" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="4" strokeLinecap="round" />
            <path d="M34 82h92l12-8" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.4" strokeLinejoin="round" />
          </g>
          <g className="pa-clasp">
            <rect x="73" y="76" width="14" height="12" rx="2.5" fill={`url(#${p}-gold)`} />
            <rect x="77" y="80" width="6" height="4" rx="1" fill="#8a6a2f" opacity="0.6" />
          </g>
          <path d="M34 130h92l12-8" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1" opacity="0.6" />
        </g>
      </>
    ),
  }),

  resume: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <ellipse className="pa-shadow" cx="86" cy="136" rx="60" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-check">
          <path d="M92 40 140 46l-8 76-48-6Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.7" />
          {[58, 74, 90].map((y, i) => (
            <g key={y}>
              <rect x={97 - i * 0.8} y={y} width="8" height="8" rx="1.5" fill="none" stroke="#0e6b45" strokeWidth="1.4" transform={`rotate(7 ${101 - i * 0.8} ${y + 4})`} />
              <path className="pa-tick" d={`M${98.4 - i * 0.8} ${y + 4} l2.6 2.8 5-6`} pathLength={1} fill="none" stroke="#0e6b45" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" />
              <path d={`M${112 - i * 0.8} ${y + 5}h18`} stroke="#cdbb93" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(7 ${121 - i * 0.8} ${y + 5})`} />
            </g>
          ))}
        </g>
        <g className="pa-cv">
          <path d="M30 36 96 30l6 86-66 6Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <circle cx="54" cy="54" r="10" fill={`url(#${p}-em)`} />
          <circle cx="54" cy="51" r="3.6" fill="#f2e6cf" />
          <path d="M47 60c2-5 12-5 14 0" fill="#f2e6cf" />
          <path d="M70 48 90 46" stroke="#0e6b45" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M70 56 86 55" stroke="#cdbb93" strokeWidth="1.8" strokeLinecap="round" />
          <g stroke="#cdbb93" strokeWidth="1.8" strokeLinecap="round">
            <path d="M42 76 92 72" />
            <path d="M42 84 86 81" />
            <path d="M43 92 92 88" />
            <path d="M43 100 80 97" />
          </g>
          <path d="M42 108 70 106" stroke={`url(#${p}-gold)`} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <path className="pa-clip" d="M66 22v26c0 5 8 5 8 0V27c0-3-4-3-4 0v19" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  }),

  megaphone: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <ellipse className="pa-shadow" cx="80" cy="136" rx="56" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-waves" fill="none" strokeLinecap="round">
          <path className="pa-wave" d="M128 52c8 8 8 26 0 34" pathLength={1} stroke={`url(#${p}-gold)`} strokeWidth="2.6" strokeDasharray="1 1" />
          <path className="pa-wave" d="M138 42c14 14 14 40 0 54" pathLength={1} stroke="#0e6b45" strokeWidth="2.4" strokeDasharray="1 1" />
        </g>
        <g className="pa-mega">
          <path d="M44 106 52 118l10-4-6-14Z" fill={`url(#${p}-em2)`} />
          <path d="M36 66 108 36v66L36 84Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M36 84 108 102v-8L36 80Z" fill={`url(#${p}-paper2)`} />
          <ellipse cx="108" cy="69" rx="10" ry="33" fill={`url(#${p}-em)`} stroke={`url(#${p}-gold)`} strokeWidth="1.6" />
          <ellipse cx="110" cy="69" rx="5" ry="22" fill={`url(#${p}-em2)`} />
          <path d="M26 68h12v14H26Z" fill={`url(#${p}-em)`} />
          <path d="M36 66 108 36" stroke={`url(#${p}-gold)`} strokeWidth="1.2" />
        </g>
        <g className="pa-card">
          <path d="M18 98 52 94l3 26-34 4Z" fill="#e9a07f" />
          <circle cx="30" cy="106" r="4" fill="#fff4e4" />
          <path d="M37 112 49 110" stroke="#fff4e4" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 98 52 94" stroke={`url(#${p}-gold)`} strokeWidth="1" />
        </g>
      </>
    ),
  }),

  spreadsheet: (p, t) => {
    const bars = [
      [48, 28],
      [66, 40],
      [84, 54],
      [102, 70],
    ];
    return {
      viewBox: '0 0 170 150',
      body: (
        <>
          <ellipse className="pa-shadow" cx="86" cy="136" rx="64" ry="8" fill={`url(#${p}-shadow)`} />
          <g className="pa-sheet">
            <path d="M24 92 92 70l58 26-68 24Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
            <path d="M24 92v6l58 28v-6Z" fill={`url(#${p}-em)`} />
            <path d="M82 120v6l68-24v-6Z" fill={`url(#${p}-em2)`} />
            <g stroke="#d8c8a6" strokeWidth="0.8">
              {[0.2, 0.4, 0.6, 0.8].map((f) => (
                <path key={`r${f}`} d={`M${24 + 58 * f} ${92 + 28 * f}L${92 + 58 * f} ${70 + 26 * f}`} />
              ))}
              {[0.2, 0.4, 0.6, 0.8].map((f) => (
                <path key={`c${f}`} d={`M${24 + 68 * f} ${92 - 22 * f}L${82 + 68 * f} ${120 - 24 * f}`} />
              ))}
            </g>
            <path d="M24 92 82 120 150 96" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.3" />
          </g>
          {bars.map(([x, h], i) => (
            <g className="pa-bar" key={x}>
              <path d={`M${x} ${104 - i * 6}v${-h}l8 4v${h}Z`} fill={`url(#${p}-em)`} />
              <path d={`M${x + 8} ${108 - i * 6}v${-h}l8-4v${h}Z`} fill={`url(#${p}-em2)`} />
              <path d={`M${x} ${104 - i * 6 - h}l8-4 8 4-8 4Z`} fill="#5fae86" />
            </g>
          ))}
          <path
            className="pa-traj"
            d="M48 70 66 58 84 46 102 26 114 18"
            pathLength={1}
            fill="none"
            stroke={`url(#${p}-gold)`}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
          />
          <path className="pa-traj-tip" d="m108 16 8 1-3 7" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ),
    };
  },

  microscope: (p, t) => ({
    viewBox: '0 0 150 160',
    body: (
      <>
        <ellipse className="pa-shadow" cx="76" cy="146" rx="50" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-scope">
          <path d="M34 128 76 116l42 12-42 12Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M34 128 76 140v6l-42-12Z" fill={`url(#${p}-em)`} />
          <path d="M76 140 118 128v6l-42 12Z" fill={`url(#${p}-em2)`} />
          <path d="M34 128 76 140 118 128" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.3" />
          <path d="M92 122C112 104 110 70 90 54" fill="none" stroke={`url(#${p}-em)`} strokeWidth="11" strokeLinecap="round" />
          <path d="M92 122C112 104 110 70 90 54" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1.2" transform="translate(5 1)" />
          <path d="M44 98 96 92l1 8-52 6Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.7" />
          <path d="M60 100 82 97" stroke="#9fc4ad" strokeWidth="2" strokeLinecap="round" />
          <g className="pa-tube">
            <path d="M58 30 76 22l20 48-18 8Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
            <path d="M76 22 80 20l20 48-4 2Z" fill={`url(#${p}-paper2)`} />
            <path d="M54 22 74 13l5 11-19 8Z" fill={`url(#${p}-em)`} stroke={`url(#${p}-gold)`} strokeWidth="1" />
            <path d="M80 76 90 72l3 10-8 4Z" fill={`url(#${p}-em2)`} stroke={`url(#${p}-gold)`} strokeWidth="1" />
          </g>
          <circle className="pa-light" cx="87" cy="88" r="5" fill="#fff4cf" opacity="0.9" />
        </g>
      </>
    ),
  }),

  parcel: (p, t) => ({
    viewBox: '0 0 170 150',
    body: (
      <>
        <ellipse className="pa-shadow" cx="86" cy="136" rx="64" ry="7" fill={`url(#${p}-shadow)`} />
        <g className="pa-belt">
          <path d="M20 104 128 80l24 10-108 26Z" fill={`url(#${p}-em)`} />
          <path d="M44 116 152 90v7L44 124Z" fill={`url(#${p}-em2)`} />
          <path d="M20 104 128 80" stroke={`url(#${p}-gold)`} strokeWidth="1.2" />
          {[36, 64, 92, 120].map((x, i) => (
            <circle key={x} className="pa-roller" cx={x + 12} cy={117 - i * 6.6} r="3.4" fill={`url(#${p}-gold)`} />
          ))}
        </g>
        <g className="pa-parcel">
          <path d="M58 70 84 62l24 8-26 8Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
          <path d="M58 70 82 78v28l-24-8Z" fill={`url(#${p}-paper2)`} stroke={edge(t)} strokeWidth="0.6" />
          <path d="M82 78 108 70v28l-26 8Z" fill="#d9c39a" stroke={edge(t)} strokeWidth="0.6" />
          <path d="M70 66 96 74v6" fill="none" stroke="#0e6b45" strokeWidth="3" />
          <path d="M58 70 82 78 108 70" fill="none" stroke={`url(#${p}-gold)`} strokeWidth="1" />
        </g>
        <g className="pa-arrows" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="pa-arrow" d="M116 50h22m-7-7 7 7-7 7" pathLength={1} stroke="#0e6b45" strokeWidth="3" strokeDasharray="1 1" />
          <path className="pa-arrow" d="M124 30h18m-6-6 6 6-6 6" pathLength={1} stroke={`url(#${p}-gold)`} strokeWidth="2.4" strokeDasharray="1 1" />
        </g>
      </>
    ),
  }),

  cloud: (p, t) => {
    const nodes = [
      [50, 108],
      [78, 122],
      [108, 108],
      [128, 124],
      [64, 134],
    ];
    const links = [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [0, 4],
    ];
    return {
      viewBox: '0 0 170 160',
      body: (
        <>
          <ellipse className="pa-shadow" cx="88" cy="148" rx="54" ry="6" fill={`url(#${p}-shadow)`} />
          <g className="pa-links" stroke="#3b5fc4" strokeWidth="1.6" strokeLinecap="round">
            {links.map(([a, b]) => (
              <path
                key={`${a}-${b}`}
                className="pa-link"
                d={`M${nodes[a][0]} ${nodes[a][1]}L${nodes[b][0]} ${nodes[b][1]}`}
                pathLength={1}
                strokeDasharray="1 1"
              />
            ))}
            <path className="pa-link" d="M80 84v38" pathLength={1} strokeDasharray="1 1" stroke="#0e6b45" />
          </g>
          {nodes.map(([x, y]) => (
            <circle key={`${x}-${y}`} className="pa-node" cx={x} cy={y} r="4.4" fill="#f4f7ff" stroke="#3b5fc4" strokeWidth="1.6" />
          ))}
          <g className="pa-cloud">
            <path d="M40 84c-14 0-18-20-4-24 0-16 20-24 32-14 6-16 32-18 40 0 14-4 26 8 22 22 12 4 8 18-4 18Z" fill={`url(#${p}-paper)`} stroke={edge(t)} strokeWidth="0.8" />
            <path d="M40 84c-14 0-18-20-4-24 4 8 12 10 20 8 8 10 30 10 40 2 10 6 26 6 34 0 12 4 8 18-4 18Z" fill={`url(#${p}-paper2)`} />
            <path d="M40 84h86" stroke={`url(#${p}-gold)`} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M52 60c4-8 14-10 20-4" fill="none" stroke="#13865a" strokeWidth="2" strokeLinecap="round" />
          </g>
        </>
      ),
    };
  },
};

export function PaperArt({ variant, tone }: { variant: PaperVariant; tone: PaperTone }) {
  const p = `pa-${variant}-${tone}`;
  const { viewBox, body } = ART[variant](p, tone);
  return (
    <svg className="pa-svg" viewBox={viewBox} focusable="false" aria-hidden="true">
      <Materials p={p} tone={tone} />
      {body}
    </svg>
  );
}
