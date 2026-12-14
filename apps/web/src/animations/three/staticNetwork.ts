import { rng } from './sceneData';

/** Deterministic 2D network for the static background (right-hand cluster + sparse left margin). */
export function buildStaticNetwork() {
  const r = rng(2007);
  const nodes: [number, number, number, boolean][] = [];
  for (let i = 0; i < 46; i++) {
    const right = i < 34;
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = right ? 1180 + Math.cos(a) * d * 380 : 80 + r() * 260;
    const y = right ? 360 + Math.sin(a) * d * 300 : 120 + r() * 680;
    nodes.push([Math.round(x), Math.round(y), 2 + Math.round(r() * 2), r() > 0.82]);
  }
  const lines: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    const near = nodes
      .map((n, j) => [j, (n[0] - nodes[i][0]) ** 2 + (n[1] - nodes[i][1]) ** 2] as const)
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 2);
    for (const [j, d2] of near) if (d2 < 200 ** 2 && i < j) lines.push([i, j]);
  }
  return { nodes, lines };
}
