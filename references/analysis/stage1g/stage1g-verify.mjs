// Stage 1G: fresh browser capture of the room hotspot harness (keyboard + telephone, unfocused) + decoded RGB audit,
// focused-state capture, annotation, and 5-viewport alignment evidence. Same decoder as Stage 1D/1E.
// Run from repo root: node references/analysis/stage1g/stage1g-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1g');
const PORT = 4048;
const BASE = `http://127.0.0.1:${PORT}`;
const HARNESS = fs.readFileSync(path.join(ROOT, 'tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const KB = { x: 846, y: 302, w: 178, h: 135 }; // telephone union of obj-20/21/22 (name kept from Stage 1F pipeline)
const REGIONS = { 'obj-20-telephone': { x: 846, y: 302, w: 178, h: 120 }, 'obj-21-handset': { x: 848, y: 302, w: 176, h: 66 }, 'obj-22-phone-cord': { x: 859, y: 348, w: 100, h: 89 }, 'telephone-union-hotspot-box': KB, 'obj-17-keyboard': { x: 258, y: 433, w: 540, h: 100 } };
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

  async function harness(w, h, query = '') {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.route('**/__dev/stage1f-keyboard-harness.html*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HARNESS }));
    await page.goto(`${BASE}/__dev/stage1f-keyboard-harness.html${query}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.getElementById('room-base').complete && window.STAGE1F_HARNESS?.getMetrics);
    await page.mouse.move(2, 2); // keep the pointer off both hotspots
    return { ctx, page, errors };
  }

  // 1) resting + focused captures at native 1024x576
  const rest = await harness(1024, 576);
  const restPng = await rest.page.screenshot();
  for (let i = 0; i < 3; i++) await rest.page.keyboard.press('Tab'); // power -> keyboard -> telephone
  const focusedName = await rest.page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  const focusedPng = await rest.page.screenshot();
  const restErrors = rest.errors;
  await rest.ctx.close();

  const ann = await harness(1024, 576, '?annotate=1');
  const annotatedPng = await ann.page.screenshot();
  await ann.ctx.close();

  // 2) 5-viewport alignment
  const alignment = [], thumbs = [];
  for (const [w, h] of VIEWPORTS) {
    const v = await harness(w, h, '?annotate=1');
    alignment.push({ viewport: `${w}x${h}`, ...(await v.page.evaluate(() => window.STAGE1F_HARNESS.getMetrics())), consoleErrors: v.errors.length });
    thumbs.push({ label: `${w}x${h}`, png: (await v.page.screenshot()).toString('base64') });
    await v.ctx.close();
  }

  // 3) decode + compare + compose plates
  const page = await browser.newPage();
  const res = await page.evaluate(async ({ src, KB, REGIONS, thumbs }) => {
    const dec = async (mime, data) => {
      const bmp = await createImageBitmap(await (await fetch(`data:${mime};base64,${data}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d');
      g.drawImage(bmp, 0, 0);
      return { bmp, w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const img = {
      master: await dec('image/png', src.master), clean: await dec('image/png', src.clean),
      webp: await dec('image/webp', src.webp), render: await dec('image/png', src.rest), focused: await dec('image/png', src.focused),
    };
    const cmp = (a, b, r) => {
      let changed = 0, max = 0;
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const i = (y * 1024 + x) * 4, m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
        if (m) changed++; if (m > max) max = m;
      }
      return { compared: r.w * r.h, changed, maxRgbDiff: max };
    };
    const FULL = { x: 0, y: 0, w: 1024, h: 576 };
    const out = {
      renderDims: `${img.render.w}x${img.render.h}`,
      regions: Object.fromEntries(Object.entries(REGIONS).map(([id, r]) => [id, {
        bounds: r,
        masterVsClean: cmp(img.master.d, img.clean.d, r),
        masterVsWebp: cmp(img.master.d, img.webp.d, r),
        masterVsFreshRender: cmp(img.master.d, img.render.d, r),
      }])),
      fullFrame: {
        freshRenderVsRoomBaseClean: cmp(img.clean.d, img.render.d, FULL),
        freshRenderVsRoomBaseWebp: cmp(img.webp.d, img.render.d, FULL),
      },
      focusedVsRest: cmp(img.render.d, img.focused.d, FULL),
    };
    const png = async (c) => {
      const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
      let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
      return btoa(s);
    };
    // keyboard comparison plate: master | room-base.webp | fresh render | diff x20 | focused
    const S = 2, pad = 10, lab = 22, W = 3 * (KB.w * S + pad) + pad, H = 30 + 2 * (KB.h * S + lab + pad);
    const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.fillStyle = '#14100c'; g.fillRect(0, 0, W, H); g.font = '13px monospace';
    const label = (t, x, y) => { g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14); };
    label('STAGE 1G — obj-20/21/22 telephone, handset, cord (846,302 178x135), x2 nearest-neighbour', pad, 4);
    const dc = new OffscreenCanvas(KB.w, KB.h), dg = dc.getContext('2d'), di = dg.createImageData(KB.w, KB.h);
    for (let y = 0; y < KB.h; y++) for (let x = 0; x < KB.w; x++) {
      const i = ((KB.y + y) * 1024 + KB.x + x) * 4, j = (y * KB.w + x) * 4;
      for (let k = 0; k < 3; k++) di.data[j + k] = Math.min(255, Math.abs(img.master.d[i + k] - img.render.d[i + k]) * 20);
      di.data[j + 3] = 255;
    }
    dg.putImageData(di, 0, 0);
    const cells = [
      ['master-reference.png', img.master.bmp, KB], ['room-base.webp', img.webp.bmp, KB],
      ['fresh render (both hotspots, unfocused)', img.render.bmp, KB], [`diff x20 master vs render (${out.regions['telephone-union-hotspot-box'].masterVsFreshRender.changed} px)`, dc, { x: 0, y: 0, w: KB.w, h: KB.h }],
      ['focused (Tab) — focus ring only', img.focused.bmp, KB],
    ];
    cells.forEach(([t, src, r], n) => {
      const x = pad + (n % 3) * (KB.w * S + pad), y = 30 + Math.floor(n / 3) * (KB.h * S + lab + pad);
      label(t, x, y); g.drawImage(src, r.x, r.y, r.w, r.h, x, y + lab - 4, r.w * S, r.h * S);
    });
    const plate = await png(c);
    // alignment matrix: 5 annotated viewports scaled to 400px wide
    const TW = 400, mats = await Promise.all(thumbs.map(async (t) => ({ label: t.label, i: await dec('image/png', t.png) })));
    const rows = Math.ceil(mats.length / 3), TH = Math.max(...mats.map((m) => (m.i.h * TW) / m.i.w));
    const mc = new OffscreenCanvas(3 * (TW + pad) + pad, 30 + rows * (TH + lab + pad)), mg = mc.getContext('2d');
    mg.fillStyle = '#14100c'; mg.fillRect(0, 0, mc.width, mc.height); mg.font = '13px monospace';
    mg.fillStyle = '#e8dcc0'; mg.fillText('STAGE 1G — keyboard + telephone polygons (yellow) across 5 viewports, ?annotate=1', pad, 18);
    mats.forEach((m, n) => {
      const x = pad + (n % 3) * (TW + pad), y = 30 + Math.floor(n / 3) * (TH + lab + pad);
      mg.fillStyle = '#e8dcc0'; mg.fillText(m.label, x, y + 14);
      mg.drawImage(m.i.bmp, x, y + lab - 4, TW, (m.i.h * TW) / m.i.w);
    });
    return { out, plate, matrix: await png(mc) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png'), webp: b64('site/assets/artwork/room-base.webp'), rest: restPng.toString('base64'), focused: focusedPng.toString('base64') }, KB, REGIONS, thumbs });
  await browser.close();

  fs.writeFileSync(path.join(OUT, 'telephone-comparison.png'), Buffer.from(res.plate, 'base64'));
  fs.writeFileSync(path.join(OUT, 'telephone-alignment-matrix.png'), Buffer.from(res.matrix, 'base64'));
  fs.writeFileSync(path.join(OUT, 'telephone-interaction-annotated.png'), annotatedPng);
  fs.writeFileSync(path.join(OUT, 'telephone-focused-state.png'), focusedPng);
  const audit = {
    ...res.out,
    focusedElementLabel: focusedName,
    restingConsoleErrors: restErrors.length,
    alignment,
    hitPolygonMasterPx: { telephone: '851,328 868,312 900,304 950,302 990,307 1023,318 1023,398 962,398 962,416 951,421 946,434 905,434 884,420 872,398 869,360 862,348 851,346', keyboard: '292,434 746,433 795,503 795,527 263,530 262,505' },
    decoder: 'Microsoft Edge (Playwright channel msedge) createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData',
    freshRender: 'tests/fixtures/stage1f-keyboard-harness.html (shared room hotspot harness, keyboard + telephone) at 1024x576, deviceScaleFactor 1, pointer off both hotspots, nothing focused',
  };
  fs.writeFileSync(path.join(OUT, 'telephone-pixel-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  console.log(JSON.stringify({ ...audit, alignment: audit.alignment.map((a) => ({ v: a.viewport, tel: a.telephoneBox, telPoly: a.telephonePolygon, kb: a.keyboardBox, err: a.consoleErrors })) }, null, 1));
} finally {
  server.kill();
}
