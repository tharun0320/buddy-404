// Stage 1H: extract the original "Buddy v0.1" floppy (obj-26/27) with a traced alpha mask and
// reconstruct the hidden desk under it. Reads only references/master-reference.png (never modified).
// Run from repo root: node references/analysis/stage1h/stage1h-extract.mjs  (QA/production tool; not part of site/)
//
// Method (all in headless Edge canvas, decoded with colorSpaceConversion:'none'):
//  - Floppy alpha = anti-aliased fill of the hand-traced silhouette polygon FLOPPY (master px).
//  - Hole = FLOPPY dilated 5 px + the contact-shadow band under its bottom edge, clipped to x >= 798 (keyboard).
//  - Hole fill = harmonic (Laplace) solve from surrounding wood (protected objects excluded as boundary)
//                x woodgrain ratio from one real wood band below the hole (rows 535..550), mirrored per row.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1h');
export const FLOPPY = [[828.3, 448.7], [934.8, 464.1], [940.5, 468.4], [942, 476], [918, 526], [798, 512]];
export const FLOPPY_BOX = { x: 797, y: 447, w: 147, h: 81 }; // asset crop (covers polygon + AA edge)
export const PATCH_BOX = { x: 794, y: 439, w: 158, h: 101 }; // desk patch crop (hole + untouched margin)
const SHADOW_BAND = [[798, 511], [918, 525], [922, 534], [798, 521]];

const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage();
const res = await page.evaluate(async ({ master, FLOPPY, FLOPPY_BOX, PATCH_BOX, SHADOW_BAND }) => {
  const W = 1024, H = 576;
  const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${master}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const mc = new OffscreenCanvas(W, H), mg = mc.getContext('2d'); mg.drawImage(bmp, 0, 0);
  const M = mg.getImageData(0, 0, W, H).data;
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };

  // 1) floppy alpha (anti-aliased polygon coverage)
  const ac = new OffscreenCanvas(W, H), ag = ac.getContext('2d');
  ag.fillStyle = '#fff'; poly(ag, FLOPPY); ag.fill();
  const A = ag.getImageData(0, 0, W, H).data;

  // 2) hole mask
  const hc = new OffscreenCanvas(W, H), hg = hc.getContext('2d');
  hg.fillStyle = '#fff'; hg.strokeStyle = '#fff'; hg.lineWidth = 10; hg.lineJoin = 'round';
  poly(hg, FLOPPY); hg.fill(); hg.stroke(); poly(hg, SHADOW_BAND); hg.fill();
  hg.clearRect(0, 0, 798, H);
  const HD = hg.getImageData(0, 0, W, H).data;
  // objects that must never feed the fill (or be overwritten): keyboard, mug base, cord loop, storage cases
  const protect = (x, y) => x <= 797 || (y <= 443 && x <= 870) || (y <= 436 && x <= 962) || (x >= 948 && y <= 495);
  const hole = new Uint8Array(W * H);
  let holeCount = 0, hx0 = W, hy0 = H, hx1 = 0, hy1 = 0;
  for (let i = 0; i < W * H; i++) if (HD[i * 4 + 3] > 0 && !protect(i % W, Math.floor(i / W))) {
    hole[i] = 1; holeCount++;
    const x = i % W, y = (i - x) / W; hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y);
  }

  // 3) harmonic fill (SOR), Neumann at protected neighbours
  const idx = []; const pos = new Int32Array(W * H).fill(-1);
  for (let i = 0; i < W * H; i++) if (hole[i]) { pos[i] = idx.length; idx.push(i); }
  const n = idx.length, U = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  const nb = idx.map((i) => { const x = i % W; return [i - 1, i + 1, i - W, i + W].filter((j) => { const jx = j % W, jy = (j - jx) / W; return Math.abs(jx - x) <= 1 && jy >= 0 && jy < H && (hole[j] || !protect(jx, jy)); }); });
  let mean = [0, 0, 0], cnt = 0;
  idx.forEach((i, k) => nb[k].forEach((j) => { if (!hole[j]) { for (let c = 0; c < 3; c++) mean[c] += M[j * 4 + c]; cnt++; } }));
  for (let c = 0; c < 3; c++) U[c].fill(mean[c] / cnt);
  for (let it = 0; it < 4000; it++) for (let k = 0; k < n; k++) {
    const js = nb[k]; if (!js.length) continue;
    for (let c = 0; c < 3; c++) {
      let s = 0; for (const j of js) s += hole[j] ? U[c][pos[j]] : M[j * 4 + c];
      U[c][k] += 1.85 * (s / js.length - U[c][k]);
    }
  }

  // 4) woodgrain detail: high-pass of the real desk, mirrored from just below / above the hole in the same column
  const blur = new Float32Array(W * H * 3), R = 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    let s = 0, m = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H || hole[yy * W + xx]) continue;
      s += M[(yy * W + xx) * 4 + c]; m++;
    }
    blur[(y * W + x) * 3 + c] = m ? s / m : 0;
  }
  // Donor = one band of real wood just below the hole (rows DONOR_Y..+BAND) spanning every hole column.
  // Same donor row for a whole hole row keeps the horizontal grain continuous; mirrored (ping-pong) vertically.
  // Grain is applied as a ratio (donor / local blur) so it transfers into lit and shadowed areas alike,
  // and fades in over the first 3 px from the hole edge to avoid a high-frequency seam.
  const BAND = 16, DONOR_Y = 535, ping = (d) => { const p = d % (2 * BAND); return p < BAND ? p : 2 * BAND - 1 - p; };
  const P = new Uint8ClampedArray(W * H * 4); P.set(M);
  for (let k = 0; k < n; k++) {
    const i = idx[k], x = i % W, y = (i - x) / W;
    let yb = y; while (yb < H && hole[yb * W + x]) yb++;
    let yt = y; while (yt >= 0 && hole[yt * W + x]) yt--;
    let xl = x; while (xl >= 0 && hole[y * W + xl]) xl--;
    let xr = x; while (xr < W && hole[y * W + xr]) xr++;
    const edge = Math.min(1, Math.min(yb - y, y - yt, x - xl, xr - x) / 3);
    const dy = DONOR_Y + ping(y - hy0), j = dy * W + x;
    for (let c = 0; c < 3; c++) {
      const ratio = Math.max(0.75, Math.min(1.3, M[j * 4 + c] / Math.max(1, blur[j * 3 + c])));
      P[i * 4 + c] = U[c][k] * (1 + (ratio - 1) * edge);
    }
    P[i * 4 + 3] = 255;
  }

  // 5) crops + encodes
  const crop = (data, B, alpha) => {
    const c = new OffscreenCanvas(B.w, B.h), g = c.getContext('2d'), im = g.createImageData(B.w, B.h);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
      const s = ((B.y + y) * W + B.x + x) * 4, d = (y * B.w + x) * 4;
      for (let k = 0; k < 3; k++) im.data[d + k] = data[s + k];
      im.data[d + 3] = alpha ? alpha[s + 3] : 255;
    }
    g.putImageData(im, 0, 0); return { c, im };
  };
  const enc = async (c, type, quality) => {
    const u = new Uint8Array(await (await c.convertToBlob(quality === undefined ? { type } : { type, quality })).arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const floppy = crop(M, FLOPPY_BOX, A), patch = crop(P, PATCH_BOX, null);
  const maskC = new OffscreenCanvas(FLOPPY_BOX.w, FLOPPY_BOX.h), maskG = maskC.getContext('2d'), maskI = maskG.createImageData(FLOPPY_BOX.w, FLOPPY_BOX.h);
  const holeC = new OffscreenCanvas(PATCH_BOX.w, PATCH_BOX.h), holeG = holeC.getContext('2d'), holeI = holeG.createImageData(PATCH_BOX.w, PATCH_BOX.h);
  for (let y = 0; y < FLOPPY_BOX.h; y++) for (let x = 0; x < FLOPPY_BOX.w; x++) { const a = A[((FLOPPY_BOX.y + y) * W + FLOPPY_BOX.x + x) * 4 + 3], d = (y * FLOPPY_BOX.w + x) * 4; maskI.data.fill(a, d, d + 3); maskI.data[d + 3] = 255; }
  for (let y = 0; y < PATCH_BOX.h; y++) for (let x = 0; x < PATCH_BOX.w; x++) { const v = hole[(PATCH_BOX.y + y) * W + PATCH_BOX.x + x] ? 255 : 0, d = (y * PATCH_BOX.w + x) * 4; holeI.data.fill(v, d, d + 3); holeI.data[d + 3] = 255; }
  maskG.putImageData(maskI, 0, 0); holeG.putImageData(holeI, 0, 0);

  // round-trip check: decoded WebP vs source pixels (RGB where alpha=255, and alpha everywhere)
  const verify = async (b64data, im, mime) => {
    const bm = await createImageBitmap(await (await fetch(`data:${mime};base64,${b64data}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(bm.width, bm.height), g = c.getContext('2d'); g.drawImage(bm, 0, 0);
    const d = g.getImageData(0, 0, bm.width, bm.height).data;
    let rgbChanged = 0, rgbMax = 0, aChanged = 0, partial = 0, partialMax = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] !== im.data[i + 3]) aChanged++;
      const m = Math.max(Math.abs(d[i] - im.data[i]), Math.abs(d[i + 1] - im.data[i + 1]), Math.abs(d[i + 2] - im.data[i + 2]));
      if (im.data[i + 3] === 255) { if (m) rgbChanged++; rgbMax = Math.max(rgbMax, m); }
      else if (im.data[i + 3] > 0) { partial++; partialMax = Math.max(partialMax, m); }
    }
    return { width: bm.width, height: bm.height, opaqueRgbChanged: rgbChanged, opaqueRgbMaxDiff: rgbMax, alphaChanged: aChanged, partialAlphaPixels: partial, partialAlphaRgbMaxDiff: partialMax };
  };
  const out = {
    floppyWebp: await enc(floppy.c, 'image/webp', 1), floppyPng: await enc(floppy.c, 'image/png'),
    patchWebp: await enc(patch.c, 'image/webp', 1), patchPng: await enc(patch.c, 'image/png'),
    maskPng: await enc(maskC, 'image/png'), holePng: await enc(holeC, 'image/png'),
  };
  out.floppyCheck = await verify(out.floppyWebp, floppy.im, 'image/webp');
  out.patchCheck = await verify(out.patchWebp, patch.im, 'image/webp');
  let opaque = 0, partial = 0; for (let i = 3; i < A.length; i += 4) { if (A[i] === 255) opaque++; else if (A[i]) partial++; }
  out.stats = { holePixels: holeCount, holeBounds: { x: hx0, y: hy0, w: hx1 - hx0 + 1, h: hy1 - hy0 + 1 }, floppyOpaquePixels: opaque, floppyEdgePixels: partial, laplaceIterations: 4000, detailBandRows: BAND };
  return out;
}, { master: b64('references/master-reference.png'), FLOPPY, FLOPPY_BOX, PATCH_BOX, SHADOW_BAND });
await browser.close();

const w = (rel, b) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.from(b, 'base64')); return p; };
w('site/assets/objects/floppy-disk.webp', res.floppyWebp);
w('site/assets/artwork/desk-patch-floppy.webp', res.patchWebp);
w('references/analysis/stage1h/floppy-disk-archive.png', res.floppyPng);
w('references/analysis/stage1h/desk-patch-floppy-archive.png', res.patchPng);
w('references/analysis/stage1h/floppy-alpha-mask.png', res.maskPng);
w('references/analysis/stage1h/desk-patch-hole-mask.png', res.holePng);
const riff = (p) => fs.readFileSync(path.join(ROOT, p)).subarray(12, 16).toString('latin1');
const report = { ...res.stats, floppyCheck: res.floppyCheck, patchCheck: res.patchCheck, floppyWebpChunk: riff('site/assets/objects/floppy-disk.webp'), patchWebpChunk: riff('site/assets/artwork/desk-patch-floppy.webp'), FLOPPY, FLOPPY_BOX, PATCH_BOX, SHADOW_BAND };
fs.writeFileSync(path.join(OUT, 'extraction-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 1));
