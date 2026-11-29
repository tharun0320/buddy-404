// Stage 1L: writes site/assets/character/buddy-face.svg — the canonical happy face as a static SVG,
// generated from the same traced rects as site/assets/js/buddy-face.js. It is the no-JavaScript /
// pre-initialisation fallback inside the CRT; main.js swaps in the live SVG.
// Run from repo root: node references/analysis/stage1l/build-static-face.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { HEAD, EXPRESSION_FEATURES, FACE_VIEWBOX } = await import(pathToFileURL(path.join(ROOT, 'site/assets/js/buddy-face.js')).href);
const happy = EXPRESSION_FEATURES.happy;
const rects = (list) => list.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
const { x, y, w, h } = FACE_VIEWBOX;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges">` +
  `<g fill="#89C975">${rects(HEAD)}${rects(happy.eyes)}${rects(happy.mouth)}</g>` +
  `<g fill="#96E27E">${rects(happy.sparkles.flat())}</g></svg>\n`;
const out = path.join(ROOT, 'site/assets/character/buddy-face.svg');
fs.writeFileSync(out, svg);
console.log(`wrote ${path.relative(ROOT, out)} (${svg.length} bytes)`);
