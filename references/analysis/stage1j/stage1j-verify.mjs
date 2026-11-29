// Stage 1J: static-environment preservation audit (adapted from stage1e/1i scripts).
// Per-object decoded RGB comparison across master / room-base-clean / room-base.webp / a fresh warm harness
// capture, with the authorized Stage 1B CRT-cleaning mask excluded from master-vs-clean; dim-vs-warm luminance
// per region (lighting consistency); one comparison plate.
// Run from repo root: node references/analysis/stage1j/stage1j-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1j');
const PORT = 4051, BASE = `http://127.0.0.1:${PORT}`;
const HARNESS = fs.readFileSync(path.join(ROOT, 'tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'references/asset-manifest.json'), 'utf8'));
const IDS = ['obj-01-bg-wall', 'obj-02-evergreen-banner', 'obj-03-bg-photo', 'obj-04-tech-drawing', 'obj-05-hanging-plant', 'obj-06-shelving-equipment',
  'obj-11-crt-vents', 'obj-14-sticky-note', 'obj-25-calendar', 'obj-28-storage-cases', 'obj-29-operator-manual', 'obj-30-pen-holder',
  'obj-31-wooden-desk', 'obj-32-foreground-shadows', 'obj-33-crt-evergreen-logo', 'obj-34-bg-left-chassis', 'obj-35-bg-right-chassis'];
const REGIONS = Object.fromEntries(IDS.map((id) => { const b = manifest.assets.find((a) => a.id === id).sourceBounds; return [id, { x: b.x, y: b.y, w: b.width, h: b.height }]; }));
const PLATE = [ // representative crops (master px)
  ['plant (obj-05)', { x: 0, y: 0, w: 258, h: 318 }], ['banner (obj-02)', REGIONS['obj-02-evergreen-banner']],
  ['calendar (obj-25)', REGIONS['obj-25-calendar']], ['technical drawing (obj-04)', REGIONS['obj-04-tech-drawing']],
  ['manual (obj-29)', REGIONS['obj-29-operator-manual']], ['pen holder (obj-30)', REGIONS['obj-30-pen-holder']],
  ['storage cases (obj-28)', REGIONS['obj-28-storage-cases']], ['desk (obj-31 crop)', { x: 640, y: 496, w: 384, h: 80 }],
];
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE + '/')).ok) break; } catch {}
    if (i > 50) throw new Error('preview server did not start');
    await new Promise((r) => setTimeout(r, 200));
  }
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, deviceScaleFactor: 1 });
  const hp = await ctx.newPage(), errors = [];
  hp.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await hp.route('**/__dev/room-hotspots-harness.html*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await hp.goto(`${BASE}/__dev/room-hotspots-harness.html`, { waitUntil: 'networkidle' });
  await hp.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth) && window.STAGE1F_HARNESS?.lighting);
  await hp.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await hp.mouse.move(2, 2);
  const warm = await hp.screenshot();
  const state = await hp.evaluate(() => ({ ...window.STAGE1F_HARNESS.lighting.getState(), floppy: window.STAGE1F_HARNESS.floppy.state, active: document.activeElement.tagName }));
  await hp.evaluate(() => window.STAGE1F_HARNESS.lighting.setMood('dim'));
  await hp.waitForTimeout(900);
  const dim = await hp.screenshot();
  await ctx.close();

  const page = await browser.newPage();
  const res = await page.evaluate(async ({ src, REGIONS, PLATE }) => {
    const dec = async (mime, d) => {
      const bmp = await createImageBitmap(await (await fetch(`data:${mime};base64,${d}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
      return { bmp, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const I = { master: await dec('image/png', src.master), clean: await dec('image/png', src.clean), webp: await dec('image/webp', src.webp), mask: await dec('image/png', src.mask), warm: await dec('image/png', src.warm), dim: await dec('image/png', src.dim) };
    const authorized = (i) => I.mask.d[i] > 0; // Stage 1B CRT-cleaning mask: non-black = authorized edit
    const FULL = { x: 0, y: 0, w: 1024, h: 576 };
    const cmp = (a, b, r, useMask = false) => {
      let changed = 0, max = 0, inMask = 0, changedInMask = 0;
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const i = (y * 1024 + x) * 4, m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        if (useMask && authorized(i)) { inMask++; if (m) changedInMask++; continue; }
        if (m) changed++; if (m > max) max = m;
      }
      const o = { compared: r.w * r.h - inMask, changed, maxRgbDiff: max };
      if (useMask) Object.assign(o, { authorizedMaskPixelsExcluded: inMask, changedInsideAuthorizedMask: changedInMask });
      return o;
    };
    const lum = (d, r) => { let s = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const i = (y * 1024 + x) * 4; s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; } return s / (r.w * r.h); };
    const out = { regions: {}, full: {} };
    for (const [id, r] of Object.entries(REGIONS)) {
      out.regions[id] = {
        bounds: r,
        masterVsCleanOutsideCrtMask: cmp(I.master.d, I.clean.d, r, true),
        cleanVsWebp: cmp(I.clean.d, I.webp.d, r),
        webpVsWarmRender: cmp(I.webp.d, I.warm.d, r),
        dimToWarmLuminance: +(lum(I.dim.d, r) / lum(I.warm.d, r)).toFixed(3),
      };
    }
    out.full.masterVsCleanOutsideCrtMask = cmp(I.master.d, I.clean.d, FULL, true);
    out.full.cleanVsWebp = cmp(I.clean.d, I.webp.d, FULL);
    out.full.cleanVsWarmRender = cmp(I.clean.d, I.warm.d, FULL);
    // plate: master | production (fresh warm render) per item, cells fit 300x200 keeping aspect, nearest-neighbour
    const CW = 300, CH = 200, pad = 10, lab = 20, cols = 4;
    const c = new OffscreenCanvas(cols * (CW + pad) + pad, 30 + Math.ceil((PLATE.length * 2) / cols) * (CH + lab + pad)), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '12px monospace';
    g.fillStyle = '#e8dcc0'; g.fillText('STAGE 1J — static environment: master-reference.png vs production (fresh warm browser render of room-base.webp)', pad, 18);
    PLATE.flatMap(([t, r]) => [[`${t} — master`, I.master, r], [`${t} — production`, I.warm, r]]).forEach(([t, img, r], n) => {
      const x = pad + (n % cols) * (CW + pad), y = 30 + Math.floor(n / cols) * (CH + lab + pad), s = Math.min(CW / r.w, CH / r.h, 3);
      g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 13);
      g.drawImage(img.bmp, r.x, r.y, r.w, r.h, x, y + lab - 2, Math.round(r.w * s), Math.round(r.h * s));
    });
    const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return { out, plate: btoa(s) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png'), webp: b64('site/assets/artwork/room-base.webp'), mask: b64('references/analysis/crt-edit-mask.png'), warm: warm.toString('base64'), dim: dim.toString('base64') }, REGIONS, PLATE });
  await browser.close();

  fs.writeFileSync(path.join(OUT, 'environment-comparison-plate.png'), Buffer.from(res.plate, 'base64'));
  const buf = fs.readFileSync(path.join(ROOT, 'site/assets/artwork/room-base.webp')); const chunks = []; let o = 12;
  while (o + 8 <= buf.length) { const n = buf.readUInt32LE(o + 4); chunks.push(`${buf.toString('latin1', o, o + 4)}:${n}`); o += 8 + n + (n & 1); }
  const audit = { ...res.out, roomBaseWebpChunks: chunks.join(' '), harnessState: state, consoleErrors: errors, decoder: 'Microsoft Edge createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData', authorizedMask: 'references/analysis/crt-edit-mask.png (Stage 1B, non-black = authorized CRT edit)' };
  fs.writeFileSync(path.join(OUT, 'environment-pixel-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  for (const [id, r] of Object.entries(audit.regions)) console.log(id.padEnd(28), 'm/c', r.masterVsCleanOutsideCrtMask.changed, '(mask', r.masterVsCleanOutsideCrtMask.authorizedMaskPixelsExcluded + ')', 'c/w', r.cleanVsWebp.changed, 'w/r', r.webpVsWarmRender.changed, 'cmp', r.cleanVsWebp.compared, 'dim/warm', r.dimToWarmLuminance);
  console.log('full', JSON.stringify(audit.full), audit.roomBaseWebpChunks, JSON.stringify(state), errors.length);
} finally {
  server.kill();
}
