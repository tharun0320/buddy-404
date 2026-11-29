// Stage 1E: decoded RGB audit of flip clock (obj-15) + base unit (obj-16); same pipeline as stage1d-verify.mjs.
// Run from repo root: node references/analysis/stage1e/stage1e-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1e');
const b64 = (p, mime) => `data:${mime};base64,` + fs.readFileSync(path.join(ROOT, p)).toString('base64');

const sources = {
  master: b64('references/master-reference.png', 'image/png'),
  clean: b64('references/analysis/room-base-clean.png', 'image/png'),
  webp: b64('site/assets/artwork/room-base.webp', 'image/webp'),
  render1c: b64('references/analysis/stage1c/crt-empty-assembly.png', 'image/png'),
};
const regions = {
  'obj-15-flip-clock': { x: 69, y: 252, w: 187, h: 92 },
  'obj-16-clock-base-unit': { x: 44, y: 332, w: 249, h: 116 },
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage();
const result = await page.evaluate(async ({ sources, regions }) => {
  const img = {};
  for (const [k, url] of Object.entries(sources)) {
    const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d');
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
  const nearest = (d, r, target) => {
    const t = [1, 3, 5].map(o => parseInt(target.slice(o, o + 2), 16));
    let best = { dist: 1e9 }, exact = 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = (y * 1024 + x) * 4, dist = Math.max(...t.map((v, k) => Math.abs(v - d[i + k])));
      if (!dist) exact++;
      if (dist < best.dist) best = { dist, x, y, hex: hex(d, i) };
    }
    return { target, exactMatches: exact, nearest: best };
  };
  // red indicator lights: connected components of strongly red pixels inside obj-16
  const redLights = (d, r) => {
    const isRed = i => d[i] > 170 && d[i] - d[i + 1] > 90 && d[i] - d[i + 2] > 90;
    const seen = new Set(), blobs = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const k = y * 1024 + x;
      if (seen.has(k) || !isRed(k * 4)) continue;
      const st = [k]; seen.add(k); let n = 0, x0 = x, x1 = x, y0 = y, y1 = y, peak = 0, peakHex = '';
      while (st.length) {
        const p = st.pop(), px = p % 1024, py = (p - px) / 1024; n++;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        if (d[p * 4] > peak) { peak = d[p * 4]; peakHex = hex(d, p * 4); }
        for (const q of [p - 1, p + 1, p - 1024, p + 1024]) {
          const qx = q % 1024, qy = (q - qx) / 1024;
          if (qx < r.x || qx >= r.x + r.w || qy < r.y || qy >= r.y + r.h || seen.has(q) || !isRed(q * 4)) continue;
          seen.add(q); st.push(q);
        }
      }
      blobs.push({ x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, pixels: n, peakHex });
    }
    return blobs;
  };

  const out = { dims: Object.fromEntries(Object.entries(img).map(([k, v]) => [k, `${v.w}x${v.h}`])), regions: {}, full: {} };
  out.full.cleanVsWebp = cmp(img.clean.d, img.webp.d, { x: 0, y: 0, w: 1024, h: 576 });
  out.full.webpVsRender1c = cmp(img.webp.d, img.render1c.d, { x: 0, y: 0, w: 1024, h: 576 });
  for (const [id, r] of Object.entries(regions)) {
    out.regions[id] = {
      bounds: r,
      masterVsClean: cmp(img.master.d, img.clean.d, r),
      masterVsWebp: cmp(img.master.d, img.webp.d, r),
      masterVsRender1c: cmp(img.master.d, img.render1c.d, r),
    };
  }
  out.swatches = {
    clockShell532008: nearest(img.master.d, regions['obj-15-flip-clock'], '#532008'),
    clockNumeral916646: nearest(img.master.d, regions['obj-15-flip-clock'], '#916646'),
    darkDisplay1C0C04: nearest(img.master.d, regions['obj-15-flip-clock'], '#1C0C04'),
    baseRedLedFB5F48: nearest(img.master.d, regions['obj-16-clock-base-unit'], '#FB5F48'),
  };
  out.redIndicatorLights = redLights(img.master.d, regions['obj-16-clock-base-unit']);
  // Stage 1D follow-up: dark ink columns of the CRT chin logo right of its documented edge (x=445)
  const inkCols = [];
  for (let x = 440; x < 475; x++) {
    let n = 0;
    for (let y = 379; y < 406; y++) { const i = (y * 1024 + x) * 4; if (d3(img.master.d, i) < 45) n++; }
    inkCols.push([x, n]);
  }
  function d3(d, i) { return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
  out.obj33InkColumns = inkCols;

  // ---- one comparison plate ----
  const C = regions['obj-15-flip-clock'], B = regions['obj-16-clock-base-unit'], U = { x: 44, y: 252, w: 249, h: 196 };
  const S = 2, pad = 10, lab = 22, CTX = { x: 0, y: 180, w: 380, h: 300 }, CS = 1.4, LG = { x: 340, y: 370, w: 130, h: 42 }, LS = 4;
  const row1H = C.h * S + lab, row2H = B.h * S + lab;
  const W = Math.max(3 * (C.w * S + pad), 2 * (B.w * S + pad) + U.w + pad) + pad;
  const H = 34 + row1H + pad + row2H + pad + CTX.h * CS + lab + pad;
  const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#14100c'; g.fillRect(0, 0, W, H);
  g.font = '13px monospace';
  const label = (t, x, y) => { g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14); };
  const crop = (src, r, x, y, s) => g.drawImage(src, r.x, r.y, r.w, r.h, x, y + lab - 4, r.w * s, r.h * s);
  label('STAGE 1E — obj-15 flip clock (PM 4:04) + obj-16 base unit  |  nearest-neighbour zoom', pad, 6);
  let x = pad, y = 34;
  for (const [t, src] of [['clock: master-reference.png', img.master.bmp], ['clock: room-base.webp', img.webp.bmp], ['clock: Stage 1C browser render', img.render1c.bmp]]) {
    label(`${t} x${S}`, x, y); crop(src, C, x, y, S); x += C.w * S + pad;
  }
  y += row1H + pad; x = pad;
  for (const [t, src] of [['base: master-reference.png', img.master.bmp], ['base: room-base.webp', img.webp.bmp]]) {
    label(`${t} x${S}`, x, y); crop(src, B, x, y, S); x += B.w * S + pad;
  }
  // x20 diff, master vs Stage 1C render, union of both regions
  const dc = new OffscreenCanvas(U.w, U.h), dg = dc.getContext('2d'), di = dg.createImageData(U.w, U.h);
  for (let yy = 0; yy < U.h; yy++) for (let xx = 0; xx < U.w; xx++) {
    const i = ((U.y + yy) * 1024 + U.x + xx) * 4, j = (yy * U.w + xx) * 4;
    for (let k = 0; k < 3; k++) di.data[j + k] = Math.min(255, Math.abs(img.master.d[i + k] - img.render1c.d[i + k]) * 20);
    di.data[j + 3] = 255;
  }
  dg.putImageData(di, 0, 0);
  const ch = out.regions['obj-15-flip-clock'].masterVsRender1c.changed + out.regions['obj-16-clock-base-unit'].masterVsRender1c.changed;
  label(`diff x20 master vs render (${ch} px)`, x, y);
  g.drawImage(dc, x, y + lab - 4);
  g.strokeStyle = '#5a4a3a'; g.strokeRect(x + 0.5, y + lab - 3.5, U.w, U.h);
  y += row2H + pad; x = pad;
  label('context (master): yellow=obj-15, cyan=obj-16', x, y);
  crop(img.master.bmp, CTX, x, y, CS);
  for (const [col, b] of [['#ffd84a', C], ['#4ae0ff', B]]) {
    g.strokeStyle = col; g.strokeRect(x + (b.x - CTX.x) * CS + 0.5, y + lab - 4 + (b.y - CTX.y) * CS + 0.5, b.w * CS, b.h * CS);
  }
  x += CTX.w * CS + pad;
  label('Stage 1D follow-up: obj-33 CRT logo, magenta = documented edge x=445', x, y);
  crop(img.master.bmp, LG, x, y, LS);
  g.strokeStyle = '#ff4ad8'; g.beginPath(); g.moveTo(x + (445 - LG.x) * LS + 0.5, y + lab - 4); g.lineTo(x + (445 - LG.x) * LS + 0.5, y + lab - 4 + LG.h * LS); g.stroke();
  for (let t = 450; t <= 460; t += 10) { g.fillStyle = '#e8dcc0'; g.fillText(String(t), x + (t - LG.x) * LS - 8, y + lab + LG.h * LS + 10); g.fillRect(x + (t - LG.x) * LS, y + lab - 4 + LG.h * LS, 1, 4); }

  const blob = await c.convertToBlob({ type: 'image/png' });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  out.plate = btoa(bin);
  return out;
}, { sources, regions });
await browser.close();

fs.writeFileSync(path.join(OUT, 'flip-clock-base-comparison.png'), Buffer.from(result.plate, 'base64'));
delete result.plate;
result.decoder = 'Microsoft Edge (Playwright channel msedge) createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData';
result.render1cSource = 'references/analysis/stage1c/crt-empty-assembly.png (Stage 1C 1024x576 empty browser capture)';
fs.writeFileSync(path.join(OUT, 'flip-clock-base-pixel-audit.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ ...result, obj33InkColumns: result.obj33InkColumns.map(c => c.join(':')).join(' ') }, null, 1));
