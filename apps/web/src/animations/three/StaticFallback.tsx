/**
 * Zero-GPU stand-in for the 3D bridge: the same composition drawn once in SVG (campus blocks, gold twin
 * arches, deck with milestones, corporate towers, floor grid). Used for reduced motion, devices without
 * WebGL, Save-Data / low-memory devices, and as the fallback if WebGL cannot hold a smooth frame rate.
 */
const W = 1600;
const DECK = 610;
const arch = (x: number, lift: number) => DECK - lift * (1 - ((x - 800) / 820) ** 2);
const archPath = (lift: number, dy: number) =>
  Array.from({ length: 41 }, (_, i) => {
    const x = -20 + (1640 * i) / 40;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(arch(x, lift) + dy).toFixed(1)}`;
  }).join(' ');
const HANGERS = Array.from({ length: 15 }, (_, i) => 120 + i * 97).filter((x) => DECK - arch(x, 300) > 18);
const MILESTONES = Array.from({ length: 11 }, (_, i) => 150 + i * 130);
const CAMPUS = [[30, 50], [80, 34], [130, 62], [185, 40]];
const TOWERS = [[1330, 120], [1380, 190], [1432, 150], [1480, 240], [1530, 170], [1575, 210]];

export function StaticFallback() {
  return (
    <svg className="bg3d-static" viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g stroke="#00875f" strokeOpacity=".1" strokeWidth="1">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`h${i}`} x1="0" x2={W} y1={680 + i * i * 2.2} y2={680 + i * i * 2.2} />
        ))}
        {Array.from({ length: 25 }, (_, i) => (
          <line key={`v${i}`} x1={800 + (i - 12) * 40} y1="680" x2={800 + (i - 12) * 160} y2="900" />
        ))}
      </g>
      <g fill="#9fe3c7" fillOpacity=".25" stroke="#14b8a6" strokeOpacity=".6">
        {CAMPUS.map(([x, h]) => (
          <rect key={x} x={x} y={DECK + 30 - h} width="42" height={h} />
        ))}
      </g>
      <g fill="#064e3b" fillOpacity=".07" stroke="#00875f" strokeOpacity=".5">
        {TOWERS.map(([x, h], i) => (
          <rect key={x} x={x} y={DECK + 30 - h} width="40" height={h} stroke={i % 3 === 0 ? '#e0a024' : undefined} />
        ))}
      </g>
      <g stroke="#00875f" strokeOpacity=".45" strokeWidth="1.5">
        {HANGERS.map((x) => (
          <line key={x} x1={x} x2={x} y1={DECK} y2={arch(x, 300)} />
        ))}
      </g>
      <path d={archPath(300, 0)} fill="none" stroke="#e0a024" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" />
      <path d={archPath(286, 14)} fill="none" stroke="#f5b83d" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
      <rect x="-20" y={DECK} width="1640" height="14" fill="#00875f" fillOpacity=".14" stroke="#14b8a6" strokeOpacity=".7" />
      <g>
        {MILESTONES.map((x, i) => (
          <circle key={x} cx={x} cy={DECK - 14} r="9" fill="none" stroke={i % 3 === 0 ? '#e0a024' : '#00875f'} strokeOpacity=".7" strokeWidth="2.5" />
        ))}
      </g>
    </svg>
  );
}
