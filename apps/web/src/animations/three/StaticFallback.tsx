import { buildStaticNetwork } from './staticNetwork';

/**
 * Zero-GPU stand-in for the 3D background: a faint, motionless knowledge network drawn in SVG.
 * Used for reduced-motion visitors, devices without WebGL, Save-Data / low-memory devices, and as
 * the automatic fallback if the WebGL scene cannot hold a smooth frame rate.
 */
const NET = buildStaticNetwork();

export function StaticFallback() {
  return (
    <svg className="bg3d-static" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g stroke="#0b6b4f" strokeOpacity=".12" strokeWidth="1" fill="none">
        {NET.lines.map(([a, b], i) => (
          <line key={i} x1={NET.nodes[a][0]} y1={NET.nodes[a][1]} x2={NET.nodes[b][0]} y2={NET.nodes[b][1]} />
        ))}
      </g>
      <g>
        {NET.nodes.map(([x, y, r, gold], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={gold ? '#c9a063' : '#087956'} fillOpacity={gold ? 0.35 : 0.22} />
        ))}
      </g>
    </svg>
  );
}
