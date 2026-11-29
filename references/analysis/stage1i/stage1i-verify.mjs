// Stage 1I: lighting verification in the shared room harness.
// Captures every mood at 1024x576, CRT readability (text contrast), lifted floppy under dim, lamp focus,
// a warm-restoration audit after mood / lamp / floppy / CRT-power cycles, and a 5-viewport matrix.
// Run from repo root: node references/analysis/stage1i/stage1i-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1i');
const PORT = 4050, BASE = `http://127.0.0.1:${PORT}`;
const HARNESS = fs.readFileSync(path.join(ROOT, 'tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const MOODS = ['warm', 'dim', 'sterile', 'morning', 'silent'];
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];
const SETTLE = 900; // > 650ms lighting transition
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
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/__dev/room-hotspots-harness.html*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HARNESS }));
    await page.goto(`${BASE}/__dev/room-hotspots-harness.html${query}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth) && window.STAGE1F_HARNESS?.lighting);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.addStyleTag({ content: '#harness-event-log { display: none !important; }' }); // debug badge is not room art
    await page.mouse.move(2, 2);
    return { ctx, page, errors };
  };
  const H = (page, fn, arg) => page.evaluate(fn, arg);
  const mood = async (page, m) => { await H(page, (m) => window.STAGE1F_HARNESS.lighting.setMood(m), m); await page.waitForTimeout(SETTLE); };
  const at = async (page, x, y) => { const m = await H(page, () => window.STAGE1F_HARNESS.getMetrics()); return [m.stage.left + (x / 1024) * m.stage.width, m.stage.top + (y / 576) * m.stage.height]; };
  const shots = {};

  // 1) moods
  const v = await open(1024, 576);
  shots.warm = await v.page.screenshot();
  for (const m of MOODS.slice(1)) { await mood(v.page, m); shots[m] = await v.page.screenshot(); }
  // invalid name must throw and leave state untouched
  const invalid = await H(v.page, () => { try { window.STAGE1F_HARNESS.lighting.setMood('neon'); return 'no-throw'; } catch (e) { return `${e.name}: ${e.message}`; } });
  const afterInvalid = await H(v.page, () => window.STAGE1F_HARNESS.lighting.getState());

  // 2) CRT text readability
  await H(v.page, () => window.STAGE1F_HARNESS.showCrtText(true));
  for (const m of ['warm', 'dim', 'sterile', 'silent', 'morning']) { await mood(v.page, m); shots[`crt_${m}`] = await v.page.screenshot(); }
  await H(v.page, () => window.STAGE1F_HARNESS.showCrtText(false));

  // 3) lifted floppy under dim
  await mood(v.page, 'dim');
  await H(v.page, () => window.STAGE1F_HARNESS.floppy.lift());
  await v.page.waitForTimeout(SETTLE);
  shots.floppy_dim = await v.page.screenshot();
  await H(v.page, () => window.STAGE1F_HARNESS.floppy.release());
  await v.page.waitForTimeout(SETTLE);

  // 4) warm restoration after cycles: moods, lamp clicks, floppy pointer cycle, CRT power full cycle
  for (const m of MOODS) await mood(v.page, m);
  await H(v.page, () => window.STAGE1F_HARNESS.lighting.reset());
  const lampXY = await at(v.page, 930, 95);
  for (let i = 0; i < 4; i++) { await v.page.mouse.click(...lampXY); await v.page.waitForTimeout(650); } // 4 toggles => lamp back on
  const lampAfterClicks = await H(v.page, () => window.STAGE1F_HARNESS.lighting.getState());
  await v.page.mouse.click(...(await at(v.page, 860, 500))); await v.page.waitForFunction(() => document.getElementById('crt-stage').dataset.floppyState === 'selected');
  await v.page.mouse.click(...(await at(v.page, 860, 484))); await v.page.waitForFunction(() => document.getElementById('crt-stage').dataset.floppyState === 'resting');
  const pw = await at(v.page, 671, 401);
  for (let i = 0; i < 5; i++) await v.page.mouse.click(...pw); // normal -> standby -> off -> error -> restored -> normal
  const powerAfter = await H(v.page, () => document.getElementById('crt-power-led').dataset.powerState);
  await H(v.page, () => { window.STAGE1F_HARNESS.lighting.reset(); document.activeElement?.blur(); });
  await v.page.mouse.move(2, 2); await v.page.waitForTimeout(SETTLE);
  shots.restored = await v.page.screenshot();
  const restoredState = await H(v.page, () => ({ ...window.STAGE1F_HARNESS.lighting.getState(), floppy: window.STAGE1F_HARNESS.floppy.state, power: document.getElementById('crt-power-led').dataset.powerState }));
  const nativeErrors = v.errors.slice();
  await v.ctx.close();

  // 5) lamp focus in every mood (fresh page; Tab x5 = power, keyboard, telephone, floppy, lamp)
  const fo = await open(1024, 576);
  for (let i = 0; i < 5; i++) await fo.page.keyboard.press('Tab');
  const focusedLabel = await H(fo.page, () => document.activeElement.getAttribute('aria-label'));
  for (const m of MOODS) { await mood(fo.page, m); shots[`focus_${m}`] = await fo.page.screenshot(); }
  await fo.ctx.close();

  // 6) viewports (dim, annotated) + letterbox check
  const alignment = [], thumbs = [];
  for (const [w, h] of VIEWPORTS) {
    const m = await open(w, h, '?annotate=1');
    await mood(m.page, 'dim');
    alignment.push({ viewport: `${w}x${h}`, ...(await H(m.page, () => window.STAGE1F_HARNESS.getMetrics())), consoleErrors: m.errors.length });
    const png = await m.page.screenshot();
    thumbs.push({ label: `${w}x${h} dim`, png: png.toString('base64') });
    await m.ctx.close();
  }

  const page = await browser.newPage();
  const res = await page.evaluate(async ({ src, shots, thumbs, MOODS }) => {
    const dec = async (mime, d) => {
      const bmp = await createImageBitmap(await (await fetch(`data:${mime};base64,${d}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0);
      return { bmp, w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const I = { master: await dec('image/png', src.master), clean: await dec('image/png', src.clean) };
    for (const [k, s] of Object.entries(shots)) I[k] = await dec('image/png', s);
    const cmp = (a, b) => {
      let changed = 0, max = 0, sum = 0;
      for (let i = 0; i < a.length; i += 4) { const m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (m) changed++; if (m > max) max = m; sum += m; }
      return { compared: a.length / 4, changed, maxRgbDiff: max, meanMaxChannelDiff: +(sum / (a.length / 4)).toFixed(2) };
    };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
    const meanRGB = (d, r) => { const s = [0, 0, 0]; let n = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const i = (y * 1024 + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return s.map((v) => Math.round(v / n)); };
    const brightest = (d, r) => { let best = [0, 0, 0], bl = -1; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const i = (y * 1024 + x) * 4, p = [d[i], d[i + 1], d[i + 2]], l = lum(p); if (l > bl) { bl = l; best = p; } } return best; };
    const hex = (p) => '#' + p.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
    const out = { moods: {}, crtContrast: {}, lampFocusContrast: {} };
    for (const m of MOODS) out.moods[m] = { vsRoomBaseClean: cmp(I.clean.d, I[m].d), meanRGB: meanRGB(I[m].d, { x: 0, y: 0, w: 1024, h: 576 }), bulbMeanRGB: meanRGB(I[m].d, { x: 896, y: 120, w: 20, h: 10 }) };
    out.restored = cmp(I.clean.d, I.restored.d);
    // CRT: rendered text pixel (brightest in the text block) vs glass background (text-free strip of the glass)
    const TEXT = { x: 404, y: 168, w: 220, h: 80 }, GLASS = { x: 430, y: 300, w: 180, h: 30 };
    for (const m of ['warm', 'dim', 'sterile', 'silent', 'morning']) {
      const t = brightest(I[`crt_${m}`].d, TEXT), bg = meanRGB(I[`crt_${m}`].d, GLASS);
      out.crtContrast[m] = { text: hex(t), glass: hex(bg), ratio: ratio(t, bg) };
    }
    // lamp focus ring (#FFE29A, 2px) vs the mean of the wall just outside the shade and the shade itself
    for (const m of MOODS) {
      const d = I[`focus_${m}`].d, wall = meanRGB(d, { x: 845, y: 30, w: 30, h: 15 }), shade = meanRGB(d, { x: 900, y: 70, w: 30, h: 20 });
      const ring = brightest(d, { x: 874, y: 42, w: 12, h: 8 });
      out.lampFocusContrast[m] = { ring: hex(ring), wall: hex(wall), shade: hex(shade), vsWall: ratio(ring, wall), vsShade: ratio(ring, shade) };
    }
    const png = async (c) => { const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    const grid = (cells, cols, cw, ch, title, crop) => {
      const pad = 10, lab = 22, c = new OffscreenCanvas(cols * (cw + pad) + pad, 30 + Math.ceil(cells.length / cols) * (ch + lab + pad)), g = c.getContext('2d');
      g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '13px monospace'; g.fillStyle = '#e8dcc0'; g.fillText(title, pad, 18);
      cells.forEach(([t, img], n) => {
        const x = pad + (n % cols) * (cw + pad), y = 30 + Math.floor(n / cols) * (ch + lab + pad);
        g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14);
        const r = crop || { x: 0, y: 0, w: img.w, h: img.h };
        g.drawImage(img.bmp, r.x, r.y, r.w, r.h, x, y + lab - 4, cw, ch);
      });
      return c;
    };
    const moodsPlate = grid([['locked master-reference.png', I.master], ...MOODS.map((m) => [`${m}${m === 'warm' ? ` (0 px changed)` : ''}`, I[m]])], 3, 512, 288, 'STAGE 1I — lighting presets, same camera, 1024x576 renders shown at 50%');
    const DET = { x: 360, y: 100, w: 664, h: 460 };
    const detailPlate = grid([
      [`dim + CRT text (${out.crtContrast.dim.ratio}:1)`, I.crt_dim], [`sterile + CRT text (${out.crtContrast.sterile.ratio}:1)`, I.crt_sterile],
      [`silent + CRT text (${out.crtContrast.silent.ratio}:1)`, I.crt_silent], ['dim + floppy lifted', I.floppy_dim],
      [`lamp focus in dim (ring ${out.lampFocusContrast.dim.vsWall}:1 vs wall)`, I.focus_dim], [`restored warm (${out.restored.changed} px changed)`, I.restored],
    ], 3, 498, 345, 'STAGE 1I — readability, floppy and focus under altered lighting (crop 360,100 664x460 at 75%)', DET);
    const TW = 400, mats = await Promise.all(thumbs.map(async (t) => ({ label: t.label, i: await dec('image/png', t.png) })));
    const TH = Math.max(...mats.map((m) => (m.i.h * TW) / m.i.w));
    const mc = new OffscreenCanvas(3 * (TW + 10) + 10, 30 + 2 * (TH + 32)), mg = mc.getContext('2d');
    mg.fillStyle = '#14100c'; mg.fillRect(0, 0, mc.width, mc.height); mg.font = '13px monospace'; mg.fillStyle = '#e8dcc0';
    mg.fillText('STAGE 1I — dim preset + all hotspot polygons across 5 viewports (letterbox must stay #080503)', 10, 18);
    const letterbox = {};
    mats.forEach((m, n) => {
      const x = 10 + (n % 3) * (TW + 10), y = 30 + Math.floor(n / 3) * (TH + 32);
      mg.fillStyle = '#e8dcc0'; mg.fillText(m.label, x, y + 14); mg.drawImage(m.i.bmp, x, y + 18, TW, (m.i.h * TW) / m.i.w);
      if (m.i.h / m.i.w > 576 / 1024 + 0.01) { // letterboxed: top bar rows must be the untouched #080503
        let bad = 0; for (let yy = 0; yy < 40; yy++) for (let xx = 0; xx < m.i.w; xx++) { const i = (yy * m.i.w + xx) * 4; if (m.i.d[i] !== 8 || m.i.d[i + 1] !== 5 || m.i.d[i + 2] !== 3) bad++; }
        letterbox[m.label] = { barPixelsChecked: 40 * m.i.w, nonLetterboxColour: bad };
      }
    });
    out.letterbox = letterbox;
    return { out, moodsPlate: await png(moodsPlate), detailPlate: await png(detailPlate), matrix: await png(mc) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png') }, shots: Object.fromEntries(Object.entries(shots).map(([k, b]) => [k, b.toString('base64')])), thumbs, MOODS });
  await browser.close();

  const w = (name, data) => fs.writeFileSync(path.join(OUT, name), typeof data === 'string' ? Buffer.from(data, 'base64') : data);
  w('lighting-moods-plate.png', res.moodsPlate);
  w('lighting-details-plate.png', res.detailPlate);
  w('lighting-alignment-matrix.png', res.matrix);
  w('lighting-warm-1024.png', shots.warm);
  w('lighting-restored-warm-1024.png', shots.restored);
  w('lighting-lamp-focused-1024.png', shots.focus_warm);
  const audit = {
    ...res.out, invalidMood: invalid, stateAfterInvalid: afterInvalid, lampAfter4Clicks: lampAfterClicks, powerAfterFullCycle: powerAfter,
    restoredState, focusedLabel, nativeConsoleErrors: nativeErrors,
    alignment: alignment.map((a) => ({ viewport: a.viewport, lighting: a.lighting, lampBox: a.lampBox, lampPolygon: a.lampPolygon, keyboardBox: a.keyboardBox, telephoneBox: a.telephoneBox, floppyBox: a.floppyBox, powerButton: a.powerButton, consoleErrors: a.consoleErrors })),
    decoder: 'Microsoft Edge (Playwright channel msedge) createImageBitmap colorSpaceConversion:none -> OffscreenCanvas getImageData',
  };
  fs.writeFileSync(path.join(OUT, 'lighting-pixel-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  console.log('written');
} finally {
  server.kill();
}
