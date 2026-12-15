import { useId } from 'react';
/**
 * Server-rendered still of "The Career Journey": the hero composition drawn as SVG (no three.js, no client
 * JavaScript). It is the hero's first frame while the WebGL scene loads, and the permanent illustration for
 * reduced motion, devices without WebGL and low-power devices. Cross-faded out once the live canvas has
 * rendered (html.c3d-live, styles/journey.css). Decorative: hidden from assistive technology.
 */

const meridians = [-60, -30, 0, 30, 60];
const parallels = [-0.62, -0.32, 0, 0.32, 0.62];

export function JourneyStill() {
  // Unique per instance: the still appears several times on the homepage.
  const u = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gx = 372;
  const gy = 168;
  const gr = 112;
  return (
    <svg className="c3d-still" viewBox="0 0 680 460" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${u}-globe`} cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#1c5a50" />
          <stop offset=".6" stopColor="#0d3a36" />
          <stop offset="1" stopColor="#07221f" />
        </radialGradient>
        <radialGradient id={`${u}-atmo`} cx="50%" cy="50%" r="50%">
          <stop offset=".82" stopColor="#61d7c4" stopOpacity="0" />
          <stop offset=".93" stopColor="#61d7c4" stopOpacity=".38" />
          <stop offset="1" stopColor="#61d7c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}-plinth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24363f" />
          <stop offset="1" stopColor="#0e1b21" />
        </linearGradient>
        <linearGradient id={`${u}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22353e" />
          <stop offset="1" stopColor="#121f26" />
        </linearGradient>
        <linearGradient id={`${u}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cba75e" />
          <stop offset=".36" stopColor="#fff0bc" />
          <stop offset=".72" stopColor="#c9a359" />
          <stop offset="1" stopColor="#f0d797" />
        </linearGradient>
        <linearGradient id={`${u}-screen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12303b" />
          <stop offset="1" stopColor="#0b2027" />
        </linearGradient>
        <radialGradient id={`${u}-bulb`} cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#fff1c9" stopOpacity=".95" />
          <stop offset=".5" stopColor="#ffd890" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffd890" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${u}-pool`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#61d7c4" stopOpacity=".22" />
          <stop offset="1" stopColor="#61d7c4" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${u}-globe-clip`}>
          <circle cx={gx} cy={gy} r={gr} />
        </clipPath>
      </defs>

      {/* Foundation: two stepped tiers, gold rim, cyan edge light. */}
      <ellipse cx="340" cy="402" rx="330" ry="60" fill={`url(#${u}-pool)`} />
      <path d="M28 372 a312 58 0 0 0 624 0 v16 a312 58 0 0 1 -624 0 z" fill={`url(#${u}-plinth)`} />
      <ellipse cx="340" cy="388" rx="312" ry="58" fill="none" stroke="#7bdcd9" strokeOpacity=".7" strokeWidth="1.4" />
      <path d="M58 352 a282 52 0 0 0 564 0 v20 a282 52 0 0 1 -564 0 z" fill={`url(#${u}-plinth)`} />
      <ellipse cx="340" cy="352" rx="282" ry="52" fill={`url(#${u}-top)`} />
      <ellipse cx="340" cy="352" rx="282" ry="52" fill="none" stroke={`url(#${u}-gold)`} strokeWidth="2.4" />
      <ellipse cx="340" cy="352" rx="200" ry="36" fill="none" stroke="#c8a96b" strokeOpacity=".4" strokeWidth="1.2" />

      {/* Globe at the rear, with latitude/longitude lines, dotted surface and connection points. */}
      <circle cx={gx} cy={gy} r={gr + 14} fill={`url(#${u}-atmo)`} />
      <circle cx={gx} cy={gy} r={gr} fill={`url(#${u}-globe)`} />
      <g clipPath={`url(#${u}-globe-clip)`} fill="none" stroke="#61d7c4" strokeOpacity=".24" strokeWidth="1">
        {parallels.map((p) => (
          <ellipse key={p} cx={gx} cy={gy + p * gr} rx={gr * Math.sqrt(1 - p * p)} ry={gr * 0.12 * Math.sqrt(1 - p * p)} />
        ))}
        {meridians.map((m) => (
          <ellipse key={m} cx={gx + Math.sin((m * Math.PI) / 180) * gr * 0.5} cy={gy} rx={Math.abs(Math.cos((m * Math.PI) / 180)) * gr * 0.42 + 2} ry={gr} />
        ))}
      </g>
      <g clipPath={`url(#${u}-globe-clip)`} fill="#7bdcd9" fillOpacity=".5">
        {Array.from({ length: 90 }, (_, i) => {
          const y = 1 - (i / 89) * 2;
          const r = Math.sqrt(1 - y * y);
          const a = i * 2.39996;
          const z = Math.sin(a) * r;
          if (z < -0.05) return null;
          return <circle key={i} cx={(gx + Math.cos(a) * r * gr).toFixed(1)} cy={(gy - y * gr).toFixed(1)} r={1.1 + z * 0.9} />;
        })}
      </g>
      <path d={`M${gx - 18} ${gy + 26} q 40 -70 96 -40`} fill="none" stroke="#ffe5a3" strokeOpacity=".7" strokeWidth="1.6" />
      <path d={`M${gx - 18} ${gy + 26} q -30 -60 -70 -54`} fill="none" stroke="#ffe5a3" strokeOpacity=".55" strokeWidth="1.4" />
      {[[gx - 18, gy + 26], [gx + 78, gy - 14], [gx - 88, gy - 28], [gx + 24, gy + 60]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill="#ffe5a3" />
      ))}

      {/* Growth chart behind the books. */}
      <g transform="translate(470 250)">
        <rect x="-6" y="70" width="150" height="9" rx="3" fill="#33434b" />
        {[34, 54, 76, 102].map((h, i) => (
          <g key={h}>
            <rect x={i * 36} y={70 - h} width="24" height={h} fill={['#155c45', '#1a6b51', '#26775c', '#36836a'][i]} />
            <rect x={i * 36 - 1} y={68 - h} width="26" height="3" fill={`url(#${u}-gold)`} />
          </g>
        ))}
        <path d="M-10 40 C 20 30, 40 10, 50 4 S 90 -26, 132 -52" fill="none" stroke={`url(#${u}-gold)`} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M124 -56 l14 -2 -6 13 z" fill="#e4cf9f" />
      </g>

      {/* Laptop, front left: dashboard on screen. */}
      <g transform="translate(118 222) skewY(-6)">
        <rect x="0" y="0" width="190" height="118" rx="7" fill="#33434b" />
        <rect x="6" y="6" width="178" height="106" rx="4" fill={`url(#${u}-screen)`} />
        <circle cx="52" cy="58" r="22" fill="none" stroke="#b8d2c2" strokeOpacity=".2" strokeWidth="7" />
        <path d="M52 36 a22 22 0 1 1 -21 28" fill="none" stroke="#61d7c4" strokeWidth="7" strokeLinecap="round" />
        <rect x="90" y="34" width="78" height="7" rx="3.5" fill="#c8a96b" />
        <rect x="90" y="50" width="60" height="7" rx="3.5" fill="#36836a" />
        <rect x="90" y="66" width="46" height="7" rx="3.5" fill="#36836a" />
        <path d="M24 98 L60 90 L96 93 L130 80 L168 70" fill="none" stroke="#ffe5a3" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-14 120 h218 l14 20 h-246 z" fill="#3c4d56" />
        <path d="M-28 140 h246 v5 h-246 z" fill="#1f2b31" />
      </g>

      {/* Books, front right, with gold spine lines. */}
      <g transform="translate(436 300)">
        {[
          [0, 30, 130, '#155c45'],
          [8, 15, 116, '#1d3b4c'],
          [2, 0, 108, '#0f4a38'],
        ].map(([x, y, w, c]) => (
          <g key={String(y)}>
            <rect x={x as number} y={y as number} width={w as number} height="15" rx="2" fill={c as string} />
            <rect x={(x as number) + 6} y={(y as number) + 3} width={(w as number) - 8} height="9" fill="#efe7d3" />
            <rect x={x as number} y={(y as number) + 4} width="4" height="2" fill="#c8a96b" />
            <rect x={x as number} y={(y as number) + 9} width="4" height="2" fill="#c8a96b" />
          </g>
        ))}
      </g>

      {/* Knowledge bulb above the books. */}
      <circle cx="560" cy="232" r="56" fill={`url(#${u}-bulb)`} />
      <path d="M560 200 a26 26 0 0 1 14 47 v8 h-28 v-8 a26 26 0 0 1 14 -47 z" fill="#fff1c9" fillOpacity=".35" stroke="#fff1c9" strokeOpacity=".7" strokeWidth="1.2" />
      <path d="M552 236 q4 -8 8 0 q4 8 8 0" fill="none" stroke="#fff1c9" strokeWidth="2" />
      <rect x="547" y="255" width="26" height="14" rx="3" fill="#a77b32" />
      <path d="M547 259 h26 M547 264 h26" stroke="#d6b878" strokeWidth="1.4" />

      {/* Graduation cap, upper left, champagne tassel. */}
      <g transform="translate(150 120) rotate(-8)">
        <path d="M-40 18 v26 q40 18 80 0 v-26 z" fill="#17283a" />
        <path d="M0 -14 L74 12 L0 38 L-74 12 Z" fill="#1d3247" stroke="#2c4458" strokeWidth="1" />
        <circle cx="0" cy="12" r="4" fill="#d6b878" />
        <path d="M0 12 L54 20 L56 52" fill="none" stroke="#d6b878" strokeWidth="2.2" />
        <path d="M52 50 h8 l4 20 h-16 z" fill={`url(#${u}-gold)`} />
      </g>

      {/* Connection paths: cyan from the laptop to the globe, gold career path from the books to the cap. */}
      <path d="M215 222 C 190 150, 220 92, 286 82" fill="none" stroke="#7bdcd9" strokeOpacity=".75" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M520 300 C 640 260, 610 120, 520 60 S 300 10, 214 110" fill="none" stroke="#ffe5a3" strokeOpacity=".8" strokeWidth="2.2" strokeLinecap="round" />

      {/* Skill plates on the orbit (featured payroll plate in gold). */}
      {[
        [76, 286, false],
        [620, 160, true],
        [292, 300, false],
        [612, 330, false],
      ].map(([x, y, f]) => (
        <g key={`${x}`} transform={`translate(${x as number} ${y as number})`}>
          <rect x="-17" y="-17" width="34" height="34" rx="8" fill={f ? `url(#${u}-gold)` : '#152d3a'} stroke={f ? '#a77b32' : '#e4cf9f'} strokeOpacity={f ? 1 : 0.6} />
          <path d="M-8 -8 h16 v16 h-16 z M-8 -3 h16 M-3 -3 v11" fill="none" stroke={f ? '#102f26' : '#ffe5a3'} strokeWidth="1.8" />
        </g>
      ))}
    </svg>
  );
}
