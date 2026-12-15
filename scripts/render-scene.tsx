// Renders the placement scene's resting composition to a standalone HTML file for quick visual checks.
// Usage: npx tsx --tsconfig apps/web/tsconfig.json scripts/render-scene.tsx <out.html>
import { writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { PlacementScene } from '../apps/web/src/components/placements/PlacementScene';
const svg = renderToStaticMarkup(createElement(PlacementScene));
writeFileSync(
  process.argv[2],
  `<!doctype html><html><body style="margin:0;background:radial-gradient(1200px 600px at 70% 30%,#123e2e,#062a1f)"><div style="width:600px;padding:20px">${svg}</div></body></html>`,
);
