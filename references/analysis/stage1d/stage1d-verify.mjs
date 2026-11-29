// Stage 1D: decode artwork in Edge canvas (no colour conversion), compare mug + branding regions, build plate.
// Run from repo root: node references/analysis/stage1d/stage1d-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1d');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p, mime) => `data:${mime};base64,` + fs.readFileSync(path.join(ROOT, p)).toString('base64');

const sources = {
  master: b64('references/master-reference.png', 'image/png'),
  clean: b64('references/analysis/room-base-clean.png', 'image/png'),
  webp: b64('site/assets/artwork/room-base.webp', 'image/webp'),
  render1c: b64('references/analysis/stage1c/crt-empty-assembly.png', 'image/png'),
};
const regions = {
  'obj-18-coffee-cup': { x: 753, y: 335, w: 113, h: 110 },
  'obj-19-cup-logo': { x: 785, y: 360, w: 38, h: 45 },
  'obj-02-evergreen-banner': { x: 595, y: 0, w: 253, h: 118 },
  'obj-33-crt-evergreen-logo': { x: 353, y: 379, w: 92, h: 27 },
  'obj-29-operator-manual': { x: 0, y: 432, w: 260, h: 144 },
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage();
const result = await page.evaluate(async ({ sources, regions }) => {
  const img = {};
  for (const [k, url] of Object.entries(sources)) {
    const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    img[k] = { w: bmp.width, h: bmp.height, bmp, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
  }
  const hex = (d, i) => '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  const cmp = (a, b, r) => {
    let changed = 0, max = 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = (y * 1024 + x) * 4;
      const m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (m) changed++; if (m > max) max = m;
    }
    return { compared: r.w * r.h, changed, maxRgbDiff: max };
  };
  // nearest pixel to a sampled colour inside a region (validates sampled swatches against actual pixels)
  const nearest = (d, r, target) => {
    const t = [1, 3, 5].map(o => parseInt(target.slice(o, o + 2), 16));
    let best = { dist: 1e9 }, exact = 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = (y * 1024 + x) * 4;
      const dist = Math.max(...t.map((v, k) => Math.abs(v - d[i + k])));
      if (!dist) exact++;
      if (dist < best.dist) best = { dist, x, y, hex: hex(d, i) };
    }
    return { target, exactMatches: exact, nearest: best };
  };
  // tight bounds of "mug material" = bright cream pixels (R>200,G>170) inside a padded search box
  const brightBounds = (d, r, pad) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = r.y - pad; y < r.y + r.h + pad; y++) for (let x = r.x - pad; x < r.x + r.w + pad; x++) {
      const i = (y * 1024 + x) * 4;
      if (d[i] > 200 && d[i + 1] > 170 && d[i + 2] > 110) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    }
    return { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  };
  const out = { dims: Object.fromEntries(Object.entries(img).map(([k, v]) => [k, `${v.w}x${v.h}`])), regions: {}, full: {} };
  const full = { x: 0, y: 0, w: 1024, h: 576 };
  out.full.cleanVsWebp = cmp(img.clean.d, img.webp.d, full);
  out.full.webpVsRender1c = cmp(img.webp.d, img.render1c.d, full);
  out.full.masterVsWebp = cmp(img.master.d, img.webp.d, full);
  for (const [id, r] of Object.entries(regions)) {
    out.regions[id] = {
      bounds: r,
      masterVsClean: cmp(img.master.d, img.clean.d, r),
      masterVsWebp: cmp(img.master.d, img.webp.d, r),
      masterVsRender1c: cmp(img.master.d, img.render1c.d, r),
      webpVsRender1c: cmp(img.webp.d, img.render1c.d, r),
    };
  }
  out.swatches = {
    mugHighlight: nearest(img.master.d, regions['obj-18-coffee-cup'], '#FFF2BB'),
    mugShadowTone: nearest(img.master.d, regions['obj-18-coffee-cup'], '#975623'),
    logoInk: nearest(img.master.d, regions['obj-19-cup-logo'], '#47290C'),
  };
  out.mugBrightCeramicBounds = brightBounds(img.master.d, regions['obj-18-coffee-cup'], 12);

  // ---- comparison plate ----
  const S = 3, M = regions['obj-18-coffee-cup'], pad = 8, lab = 22;
  const brand = ['obj-02-evergreen-banner', 'obj-33-crt-evergreen-logo', 'obj-19-cup-logo', 'obj-29-operator-manual'];
  const bs = { 'obj-02-evergreen-banner': 1.5, 'obj-33-crt-evergreen-logo': 3, 'obj-19-cup-logo': 3, 'obj-29-operator-manual': 1 };
  const CTX = { x: 690, y: 300, w: 230, h: 176 }, CS = (M.h * S) / CTX.h;
  const row1W = 4 * (M.w * S + pad) + CTX.w * CS + 2 * pad, row1H = M.h * S + lab + pad;
  const short = { 'obj-02-evergreen-banner': 'wall banner', 'obj-33-crt-evergreen-logo': 'CRT chin', 'obj-19-cup-logo': 'mug logo', 'obj-29-operator-manual': 'manual' };
  const colW = id => Math.max(regions[id].w * bs[id], 230);
  const row2W = brand.reduce((s, id) => s + colW(id) + pad, pad);
  const row2H = Math.max(...brand.map(id => regions[id].h * bs[id])) + lab + pad;
  const W = Math.max(row1W, row2W), H = 34 + row1H + 10 + row2H * 2 + 20;
  const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#14100c'; g.fillRect(0, 0, W, H);
  g.font = '13px monospace'; g.fillStyle = '#e8dcc0';
  g.fillText('STAGE 1D — obj-18 coffee mug + Evergreen branding  |  native-scale crops, nearest-neighbour zoom', pad, 20);
  // diff image (master vs 1C render) amplified x20
  const dc = new OffscreenCanvas(M.w, M.h), dg = dc.getContext('2d'), di = dg.createImageData(M.w, M.h);
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
    const i = ((M.y + y) * 1024 + M.x + x) * 4, j = (y * M.w + x) * 4;
    for (let k = 0; k < 3; k++) di.data[j + k] = Math.min(255, Math.abs(img.master.d[i + k] - img.render1c.d[i + k]) * 20);
    di.data[j + 3] = 255;
  }
  dg.putImageData(di, 0, 0);
  const r = out.regions['obj-18-coffee-cup'];
  const cols = [
    ['master-reference.png', img.master.bmp, M],
    ['room-base.webp', img.webp.bmp, M],
    ['Stage 1C empty render', img.render1c.bmp, M],
    [`diff x20 (changed=${r.masterVsRender1c.changed})`, dc, { x: 0, y: 0, w: M.w, h: M.h }],
  ];
  let x = pad, y = 34;
  for (const [t, src, rr] of cols) {
    g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14);
    g.drawImage(src, rr.x, rr.y, rr.w, rr.h, x, y + lab - 4, rr.w * S, rr.h * S);
    x += M.w * S + pad;
  }
  g.fillStyle = '#e8dcc0'; g.fillText('context (master): yellow=obj-18, cyan=obj-19', x, y + 14);
  g.drawImage(img.master.bmp, CTX.x, CTX.y, CTX.w, CTX.h, x, y + lab - 4, CTX.w * CS, CTX.h * CS);
  for (const [col, b] of [['#ffd84a', M], ['#4ae0ff', regions['obj-19-cup-logo']]]) {
    g.strokeStyle = col; g.lineWidth = 1;
    g.strokeRect(x + (b.x - CTX.x) * CS + 0.5, y + lab - 4 + (b.y - CTX.y) * CS + 0.5, b.w * CS, b.h * CS);
  }
  // branding rows: master then room-base.webp
  y += row1H + 10;
  for (const [t, src] of [['master', img.master.bmp], ['room-base.webp', img.webp.bmp]]) {
    x = pad;
    for (const id of brand) {
      const b = regions[id], s = bs[id], rr = out.regions[id].masterVsWebp;
      g.fillStyle = '#e8dcc0'; g.fillText(`${short[id]} [${t}] Δ${rr.changed}`, x, y + 14);
      g.drawImage(src, b.x, b.y, b.w, b.h, x, y + lab - 4, b.w * s, b.h * s);
      x += colW(id) + pad;
    }
    y += row2H;
  }
  const blob = await c.convertToBlob({ type: 'image/png' });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  out.plate = btoa(bin);
  return out;
}, { sources, regions });
await browser.close();

fs.writeFileSync(path.join(OUT, 'mug-branding-comparison.png'), Buffer.from(result.plate, 'base64'));
delete result.plate;
result.decoder = 'Microsoft Edge (Playwright channel msedge) createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData';
result.render1cSource = 'references/analysis/stage1c/crt-empty-assembly.png (Stage 1C 1024x576 empty browser capture)';
fs.writeFileSync(path.join(OUT, 'mug-branding-pixel-audit.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 1));
