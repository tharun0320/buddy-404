// Stage 1H: browser verification of the floppy states in the shared room hotspot harness.
// Resting / lifted / returned (after 3 pointer cycles) / focused captures at 1024x576, decoded RGB audits vs
// room-base-clean.png, authorized-region check for the lifted state, plates and a 5-viewport matrix.
// Run from repo root: node references/analysis/stage1h/stage1h-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1h');
const PORT = 4049, BASE = `http://127.0.0.1:${PORT}`;
const HARNESS = fs.readFileSync(path.join(ROOT, 'tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const FLOPPY_BOX = { x: 797, y: 447, w: 147, h: 81 };
// authorized change region when lifted: desk patch ∪ floppy at anchor ∪ floppy lifted 16px ∪ drop-shadow reach
const AUTH = { x: 784, y: 424, w: 170, h: 124 };
const CROP = { x: 760, y: 400, w: 240, h: 160 };
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE + '/')).ok) break; } catch {}
    if (i > 50) throw new Error('preview server did not start');
    await new Promise((r) => setTimeout(r, 200));
  }
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const open = async (w, h, query = '') => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage(), errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.route('**/__dev/room-hotspots-harness.html*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HARNESS }));
    await page.goto(`${BASE}/__dev/room-hotspots-harness.html${query}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth) && window.STAGE1F_HARNESS?.floppy);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    // the dev-only event badge is debug UI, not room artwork: hide it so captures compare the room only
    await page.addStyleTag({ content: '#harness-event-log { display: none !important; }' });
    await page.mouse.move(2, 2);
    return { ctx, page, errors };
  };
  const waitState = (page, s) => page.waitForFunction((s) => document.getElementById('crt-stage').dataset.floppyState === s, s);
  const settle = (page) => page.waitForTimeout(150);
  const at = async (page, x, y) => { const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics()); return [m.stage.left + (x / 1024) * m.stage.width, m.stage.top + (y / 576) * m.stage.height]; };

  // native captures
  const v = await open(1024, 576);
  const shots = {};
  shots.rest = await v.page.screenshot();
  await v.page.evaluate(() => window.STAGE1F_HARNESS.floppy.lift());
  await waitState(v.page, 'selected'); await settle(v.page);
  shots.lifted = await v.page.screenshot();
  await v.page.evaluate(() => window.STAGE1F_HARNESS.floppy.release());
  await waitState(v.page, 'resting');
  for (let i = 0; i < 3; i++) { // three more pointer cycles
    await v.page.mouse.click(...(await at(v.page, 860, 500))); await waitState(v.page, 'selected');
    await v.page.mouse.click(...(await at(v.page, 860, 484))); await waitState(v.page, 'resting');
  }
  await v.page.mouse.move(2, 2); await settle(v.page);
  shots.returned = await v.page.screenshot();
  const floppyEvents = await v.page.evaluate(() => window.STAGE1F_HARNESS.floppyEvents.length);
  const nativeErrors = v.errors.length;
  await v.ctx.close();
  const fo = await open(1024, 576); // fresh page: Tab x4 = power, keyboard, telephone, floppy
  for (let i = 0; i < 4; i++) await fo.page.keyboard.press('Tab');
  const focusedLabel = await fo.page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  const focusedState = await fo.page.evaluate(() => document.getElementById('crt-stage').dataset.floppyState);
  shots.focused = await fo.page.screenshot();
  await fo.ctx.close();

  // "switch frame": layers swapped in at the anchor, before any movement
  const sw = await open(1024, 576);
  // 'returning' shows patch + floppy at the anchor with the base contact shadow (= first frame of a lift); no timer runs here
  await sw.page.evaluate(() => { document.getElementById('crt-stage').dataset.floppyState = 'returning'; });
  await settle(sw.page);
  shots.switchFrame = await sw.page.screenshot();
  await sw.ctx.close();

  // 5-viewport matrix (lifted, annotated) + metrics
  const alignment = [], thumbs = [];
  for (const [w, h] of VIEWPORTS) {
    const m = await open(w, h, '?annotate=1');
    await m.page.evaluate(() => window.STAGE1F_HARNESS.floppy.lift());
    await waitState(m.page, 'selected'); await settle(m.page);
    alignment.push({ viewport: `${w}x${h}`, ...(await m.page.evaluate(() => window.STAGE1F_HARNESS.getMetrics())), consoleErrors: m.errors.length });
    thumbs.push({ label: `${w}x${h} lifted`, png: (await m.page.screenshot()).toString('base64') });
    await m.ctx.close();
  }

  const page = await browser.newPage();
  const res = await page.evaluate(async ({ src, shots, FB, AUTH, CROP, thumbs }) => {
    const dec = async (mime, d) => {
      const bmp = await createImageBitmap(await (await fetch(`data:${mime};base64,${d}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
      return { bmp, w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const I = { master: await dec('image/png', src.master), clean: await dec('image/png', src.clean), webp: await dec('image/webp', src.webp) };
    for (const [k, s] of Object.entries(shots)) I[k] = await dec('image/png', s);
    const FULL = { x: 0, y: 0, w: 1024, h: 576 };
    const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    const cmp = (a, b, r = FULL, auth = null) => {
      let changed = 0, max = 0, outside = 0, outsideMax = 0, sum = 0, bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1;
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const i = (y * 1024 + x) * 4, m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        sum += m; if (m) { changed++; bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); } if (m > max) max = m;
        if (auth && m && !inside(x, y, auth)) { outside++; outsideMax = Math.max(outsideMax, m); }
      }
      const o = { compared: r.w * r.h, changed, maxRgbDiff: max, meanMaxChannelDiff: +(sum / (r.w * r.h)).toFixed(3), changedBounds: changed ? { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 } : null };
      if (auth) Object.assign(o, { authorizedRegion: auth, changedOutsideAuthorized: outside, maxRgbDiffOutsideAuthorized: outsideMax });
      return o;
    };
    const out = {
      dims: Object.fromEntries(Object.entries(shots).map(([k]) => [k, `${I[k].w}x${I[k].h}`])),
      floppyRegion: { bounds: FB, masterVsClean: cmp(I.master.d, I.clean.d, FB), masterVsWebp: cmp(I.master.d, I.webp.d, FB), masterVsRestRender: cmp(I.master.d, I.rest.d, FB) },
      resting: cmp(I.clean.d, I.rest.d),
      lifted: cmp(I.clean.d, I.lifted.d, FULL, AUTH),
      returnedAfter4Cycles: cmp(I.clean.d, I.returned.d),
      switchFrameFloppyFootprint: cmp(I.clean.d, I.switchFrame.d, FB),
      switchFrameFull: cmp(I.clean.d, I.switchFrame.d, FULL, AUTH),
      focused: cmp(I.clean.d, I.focused.d, FULL, AUTH),
    };
    const png = async (c) => { const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    const diffImg = (a, b, r) => {
      const c = new OffscreenCanvas(r.w, r.h), g = c.getContext('2d'), im = g.createImageData(r.w, r.h);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
        const i = ((r.y + y) * 1024 + r.x + x) * 4, j = (y * r.w + x) * 4;
        for (let k = 0; k < 3; k++) im.data[j + k] = Math.min(255, Math.abs(a[i + k] - b[i + k]) * 20);
        im.data[j + 3] = 255;
      }
      g.putImageData(im, 0, 0); return c;
    };
    // full-frame difference map (lifted vs clean, x20) with the authorized rectangle
    const dfull = diffImg(I.clean.d, I.lifted.d, FULL), dg = dfull.getContext('2d');
    dg.strokeStyle = '#ffd84a'; dg.lineWidth = 1; dg.strokeRect(AUTH.x + 0.5, AUTH.y + 0.5, AUTH.w - 1, AUTH.h - 1);
    dg.font = '12px monospace'; dg.fillStyle = '#ffd84a'; dg.fillText(`lifted vs room-base-clean x20 — changed outside authorized box: ${out.lifted.changedOutsideAuthorized}`, 8, 16);
    // state plate, crops x2
    const S = 2, pad = 10, lab = 22, cols = 3;
    const cells = [
      ['resting (fresh render)', I.rest.bmp], ['switch frame (layers swapped, not moved)', I.switchFrame.bmp], ['selected / lifted 16 px', I.lifted.bmp],
      ['returned after 4 cycles', I.returned.bmp], ['keyboard focus (not selected)', I.focused.bmp], ['diff x20: lifted vs clean', diffImg(I.clean.d, I.lifted.d, FULL)],
    ];
    const c = new OffscreenCanvas(cols * (CROP.w * S + pad) + pad, 30 + 2 * (CROP.h * S + lab + pad)), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '13px monospace';
    g.fillStyle = '#e8dcc0'; g.fillText('STAGE 1H — floppy states in the browser (crop 760,400 240x160, x2)', pad, 18);
    cells.forEach(([t, src], n) => {
      const x = pad + (n % cols) * (CROP.w * S + pad), y = 30 + Math.floor(n / cols) * (CROP.h * S + lab + pad);
      g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14);
      g.drawImage(src, CROP.x, CROP.y, CROP.w, CROP.h, x, y + lab - 4, CROP.w * S, CROP.h * S);
    });
    // alignment matrix
    const TW = 400, mats = await Promise.all(thumbs.map(async (t) => ({ label: t.label, i: await dec('image/png', t.png) })));
    const TH = Math.max(...mats.map((m) => (m.i.h * TW) / m.i.w));
    const mc = new OffscreenCanvas(3 * (TW + pad) + pad, 30 + 2 * (TH + lab + pad)), mg = mc.getContext('2d');
    mg.fillStyle = '#14100c'; mg.fillRect(0, 0, mc.width, mc.height); mg.font = '13px monospace';
    mg.fillStyle = '#e8dcc0'; mg.fillText('STAGE 1H — lifted floppy + all hotspot polygons across 5 viewports (?annotate=1)', pad, 18);
    mats.forEach((m, n) => {
      const x = pad + (n % 3) * (TW + pad), y = 30 + Math.floor(n / 3) * (TH + lab + pad);
      mg.fillStyle = '#e8dcc0'; mg.fillText(m.label, x, y + 14); mg.drawImage(m.i.bmp, x, y + lab - 4, TW, (m.i.h * TW) / m.i.w);
    });
    return { out, statesPlate: await png(c), diff: await png(dfull), matrix: await png(mc) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png'), webp: b64('site/assets/artwork/room-base.webp') }, shots: Object.fromEntries(Object.entries(shots).map(([k, b]) => [k, b.toString('base64')])), FB: FLOPPY_BOX, AUTH, CROP, thumbs });
  await browser.close();

  const w = (name, data) => fs.writeFileSync(path.join(OUT, name), typeof data === 'string' ? Buffer.from(data, 'base64') : data);
  w('floppy-states-plate.png', res.statesPlate);
  w('floppy-lifted-difference.png', res.diff);
  w('floppy-alignment-matrix.png', res.matrix);
  w('floppy-resting-1024.png', shots.rest);
  w('floppy-lifted-1024.png', shots.lifted);
  w('floppy-returned-1024.png', shots.returned);
  w('floppy-focused-1024.png', shots.focused);
  const audit = {
    ...res.out, focusedLabel, focusedState, floppyEventsDuringCycles: floppyEvents, nativeConsoleErrors: nativeErrors,
    alignment: alignment.map((a) => ({ viewport: a.viewport, floppyState: a.floppyState, floppyObject: a.floppyObject, floppyBox: a.floppyBox, deskPatch: a.deskPatch, keyboardBox: a.keyboardBox, telephoneBox: a.telephoneBox, consoleErrors: a.consoleErrors })),
    decoder: 'Microsoft Edge (Playwright channel msedge) createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData',
  };
  fs.writeFileSync(path.join(OUT, 'floppy-pixel-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  const { alignment: al, ...rest } = audit;
  console.log(JSON.stringify(rest, null, 1));
  for (const a of al) console.log(a.viewport, a.floppyState, JSON.stringify(a.floppyObject), JSON.stringify(a.deskPatch), a.consoleErrors);
} finally {
  server.kill();
}
