// Stage 1L: evidence from the real production 404 page (site/404.html via preview.py) — not a harness.
// Screens at 5 desktop viewports + key states, JS-off and 360px pages, master-vs-production at a native
// 1024x576 stage, static-region/geometry audit, and raw HTTP GET/HEAD evidence.
// Run from repo root: node references/analysis/stage1l/stage1l-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1l');
const PORT = 4055, BASE = `http://127.0.0.1:${PORT}`;
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(BASE + '/')).ok) break; } catch {} if (i > 50) throw new Error('no server'); await new Promise((r) => setTimeout(r, 200)); }

  // ---- HTTP evidence (raw fetch, no redirects followed) ----
  const http = [];
  for (const p of ['/', '/about/', '/pricing/', '/contact/', '/pricng', '/nope', '/a/b/c', '/some/unknown/deep/path', '/%E0%A4%A', '/%3Cimg%20src=x%20onerror=alert(1)%3E', '/' + 'longsegment-'.repeat(40)]) {
    for (const method of ['GET', 'HEAD']) {
      const r = await fetch(BASE + p, { method, redirect: 'manual' });
      const body = method === 'GET' ? await r.text() : '';
      http.push({ method, path: p.length > 60 ? p.slice(0, 57) + '…' : p, status: r.status, location: r.headers.get('location'), type: r.headers.get('content-type'), has404Heading: method === 'GET' ? body.includes("404: DON'T SAVE ME") : undefined });
    }
  }
  const assets = [];
  for (const a of ['/assets/css/crt.css', '/assets/css/hotspots.css', '/assets/css/lighting.css', '/assets/css/buddy-display.css', '/assets/css/buddy.css', '/assets/js/main.js', '/assets/js/buddy.js', '/assets/js/buddy-face.js', '/assets/js/buddy-dialogue.js', '/assets/js/room-hotspots.js', '/assets/js/room-lighting.js', '/assets/js/floppy.js', '/assets/js/routes.js', '/assets/js/i18n.js', '/assets/artwork/room-base.webp', '/assets/artwork/desk-patch-floppy.webp', '/assets/objects/floppy-disk.webp', '/assets/character/buddy-face.svg', '/assets/fonts/vt323-latin-400.woff2', '/assets/fonts/ibm-plex-mono-latin-400.woff2']) {
    const r = await fetch(BASE + a, { method: 'HEAD' });
    assets.push({ path: a, status: r.status, type: r.headers.get('content-type') });
  }

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const open = async (w, h, url = '/pricng', opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
    const res = await page.goto(BASE + url, { waitUntil: 'networkidle' });
    if (opts.javaScriptEnabled !== false) await page.waitForFunction(() => window.BUDDY_STAGE1 && document.fonts.status === 'loaded');
    await page.waitForTimeout(1100); // let the opening wake finish
    await page.mouse.move(1, 1);
    return { ctx, page, errors, status: res.status() };
  };
  const shot = (page, full = false) => page.screenshot({ fullPage: full, animations: 'disabled' });
  const at = async (page, x, y) => { const r = await page.locator('[data-room-controls]').boundingBox(); return [r.x + (x / 1024) * r.width, r.y + (y / 576) * r.height]; };
  const S = {}, meta = {};

  // 5 desktop viewports
  const vp = [];
  for (const [w, h] of [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]]) {
    const o = await open(w, h);
    const m = await o.page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const st = r('[data-room-stage]'), rc = r('.recovery'); return { stage: [st.x, st.y, st.width, st.height].map((v) => +v.toFixed(1)), recovery: [rc.y, rc.height].map((v) => +v.toFixed(1)) }; });
    const png = await shot(o.page);
    vp.push({ viewport: `${w}x${h}`, ...m, status: o.status, errors: o.errors.length, png: png.toString('base64') });
    if (w === 1024 || w === 1920) fs.writeFileSync(path.join(OUT, `production-${w}x${h}.png`), png);
    await o.ctx.close();
  }

  // key states at 1280x720
  let o = await open(1280, 720, '/pricng'); S.welcome = await shot(o.page); meta.welcome = o.errors.length;
  await o.page.locator('[data-talk-trigger]').click(); await o.page.waitForTimeout(150); await o.page.locator('[data-talk-trigger]').click();
  S.dialogue = await shot(o.page);
  await o.page.mouse.click(...(await at(o.page, 905, 90))); await o.page.waitForTimeout(900); S.dim = await shot(o.page);
  await o.page.getByRole('button', { name: 'Monitor power' }).click(); await o.page.waitForTimeout(600); S.standby = await shot(o.page);
  await o.page.getByRole('button', { name: 'Monitor power' }).click(); await o.page.waitForTimeout(1200); S.restored = await shot(o.page);
  meta.states = o.errors.length; await o.ctx.close();
  o = await open(1280, 720, '/a/b/c'); S.unknown = await shot(o.page); await o.ctx.close();
  o = await open(1280, 720, '/pricng');
  for (let i = 0; i < 12; i++) { await o.page.keyboard.press('Tab'); if (await o.page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Toggle desk lamp')) break; }
  S.focus = await shot(o.page); await o.ctx.close();
  o = await open(1280, 720, '/nope', { javaScriptEnabled: false }); S.nojs = await shot(o.page); meta.nojsStatus = o.status; await o.ctx.close();
  o = await open(360, 740, '/pricng'); const mobile = await shot(o.page, true); fs.writeFileSync(path.join(OUT, 'production-mobile-360.png'), mobile);
  meta.mobile = await o.page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, height: document.documentElement.scrollHeight })); await o.ctx.close();

  // native 1024x576 stage: viewport height = 576 + readout height at width 1024
  o = await open(1024, 576, '/pricng');
  const rh = await o.page.evaluate(() => document.querySelector('.recovery').getBoundingClientRect().height);
  await o.ctx.close();
  o = await open(1024, Math.round(576 + rh), '/pricng');
  const stageBox = await o.page.locator('[data-room-stage]').boundingBox();
  const nativeShot = await shot(o.page);
  const hotspots = await o.page.evaluate(() => { const st = document.querySelector('[data-room-controls]').getBoundingClientRect(); const n = (e) => { const r = e.getBoundingClientRect(); return [(r.left - st.left) / st.width * 1024, (r.top - st.top) / st.height * 576, r.width / st.width * 1024, r.height / st.height * 576].map((v) => +v.toFixed(2)); }; return { lampPolygon: n(document.querySelector('.room-hotspot--lamp .room-hotspot__shape')), powerButton: n(document.querySelector('[data-monitor-power]')), floppyObject: n(document.querySelector('.room-object--floppy')), floppyState: document.getElementById('room-stage').dataset.floppyState }; });
  await o.ctx.close();
  await browser.close();

  const b2 = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await b2.newPage();
  const res = await page.evaluate(async ({ src, S, native, box, vp }) => {
    const dec = async (d) => { const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob(), { colorSpaceConversion: 'none' }); const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0); return { bmp, w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data }; };
    const I = { master: await dec(src.master), clean: await dec(src.clean), native: await dec(native) };
    for (const [k, s] of Object.entries(S)) I[k] = await dec(s);
    // crop the native stage (exactly 1024x576 at box.x, box.y) and compare with room-base-clean
    const sx = Math.round(box.x), sy = Math.round(box.y);
    const VIEW = { x: 378, y: 137, w: 292, h: 217 };
    const PAPER = [[653, 115], [712, 120], [721, 181], [660, 172], [655, 146]];
    const onPaper = (x, y) => { let c = false; for (let i = 0, j = PAPER.length - 1; i < PAPER.length; j = i++) { const [xi, yi] = PAPER[i], [xj, yj] = PAPER[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    let out = 0, outMax = 0, inView = 0, paper = 0, floppy = 0;
    for (let y = 0; y < 576; y++) for (let x = 0; x < 1024; x++) {
      const i = (y * 1024 + x) * 4, j = ((sy + y) * I.native.w + sx + x) * 4;
      const m = Math.max(Math.abs(I.clean.d[i] - I.native.d[j]), Math.abs(I.clean.d[i + 1] - I.native.d[j + 1]), Math.abs(I.clean.d[i + 2] - I.native.d[j + 2]));
      if (!m) continue;
      if (onPaper(x + 0.5, y + 0.5)) paper++;
      if (inside(x, y, { x: 797, y: 447, w: 147, h: 81 })) floppy++;
      if (inside(x, y, VIEW)) inView++; else { out++; outMax = Math.max(outMax, m); }
    }
    const audit = { nativeStageBox: box, changedOutsideLiveCrtViewport: out, maxRgbDiffOutside: outMax, changedInsideLiveCrtViewport: inView, changedOnStickyNotePaper: paper, changedInRestingFloppyRegion: floppy };
    const png = async (c) => { const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    const pad = 10, lab = 20;
    // master | production stage | 50% overlay (scene at native scale)
    const cmp = new OffscreenCanvas(3 * (512 + pad) + pad, 30 + 288 + lab), cg = cmp.getContext('2d');
    cg.fillStyle = '#14100c'; cg.fillRect(0, 0, cmp.width, cmp.height); cg.font = '12px monospace'; cg.fillStyle = '#e8dcc0';
    cg.fillText('STAGE 1L — master-reference.png vs production /pricng scene (native 1024x576 stage, shown at 50%)', pad, 18);
    [['master-reference.png', I.master.bmp, 0, 0], ['production 404 (live)', I.native.bmp, sx, sy], ['50% overlay', null, sx, sy]].forEach(([t, bmp, ox, oy], n) => {
      const x = pad + n * (512 + pad); cg.fillStyle = '#e8dcc0'; cg.fillText(t, x, 44);
      if (bmp) cg.drawImage(bmp, ox, oy, 1024, 576, x, 30 + lab - 2, 512, 288);
      else { cg.drawImage(I.master.bmp, 0, 0, 1024, 576, x, 30 + lab - 2, 512, 288); cg.globalAlpha = 0.5; cg.drawImage(I.native.bmp, sx, sy, 1024, 576, x, 30 + lab - 2, 512, 288); cg.globalAlpha = 1; }
    });
    // states sheet at 50% (1280x720 -> 640x360)
    const cells = [['/pricng welcome (pricing suggestion)', I.welcome], ['/a/b/c honest fallback, curious', I.unknown], ['Stay and talk: first line', I.dialogue], ['lamp clicked: dim', I.dim], ['monitor standby (LED amber)', I.standby], ['monitor restored', I.restored], ['keyboard focus on the lamp', I.focus], ['JavaScript disabled (/nope)', I.nojs]];
    const st = new OffscreenCanvas(2 * (640 + pad) + pad, 30 + 4 * (360 + lab + pad)), sg = st.getContext('2d');
    sg.fillStyle = '#14100c'; sg.fillRect(0, 0, st.width, st.height); sg.font = '12px monospace'; sg.fillStyle = '#e8dcc0';
    sg.fillText('STAGE 1L — production 404 page states at 1280x720 (shown at 50%)', pad, 18);
    cells.forEach(([t, img], n) => { const x = pad + (n % 2) * (640 + pad), y = 30 + Math.floor(n / 2) * (360 + lab + pad); sg.fillStyle = '#e8dcc0'; sg.fillText(t, x, y + 13); sg.drawImage(img.bmp, x, y + lab - 2, 640, 360); });
    // viewport matrix
    const mats = await Promise.all(vp.map(async (v) => ({ label: v.viewport, i: await dec(v.png) })));
    const TW = 480, TH = Math.max(...mats.map((m) => (m.i.h * TW) / m.i.w));
    const mc = new OffscreenCanvas(3 * (TW + pad) + pad, 30 + 2 * (TH + lab + pad)), mg = mc.getContext('2d');
    mg.fillStyle = '#14100c'; mg.fillRect(0, 0, mc.width, mc.height); mg.font = '12px monospace'; mg.fillStyle = '#e8dcc0';
    mg.fillText('STAGE 1L — production /pricng at the five desktop viewports', pad, 18);
    mats.forEach((m, n) => { const x = pad + (n % 3) * (TW + pad), y = 30 + Math.floor(n / 3) * (TH + lab + pad); mg.fillStyle = '#e8dcc0'; mg.fillText(m.label, x, y + 13); mg.drawImage(m.i.bmp, x, y + lab - 2, TW, (m.i.h * TW) / m.i.w); });
    return { audit, cmp: await png(cmp), states: await png(st), matrix: await png(mc) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png') }, S: Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v.toString('base64')])), native: nativeShot.toString('base64'), box: stageBox, vp });
  await b2.close();

  const w = (n, d) => fs.writeFileSync(path.join(OUT, n), Buffer.from(d, 'base64'));
  w('master-vs-production.png', res.cmp);
  w('production-states.png', res.states);
  w('production-viewports.png', res.matrix);
  const evidence = { http, assets, viewports: vp.map(({ png, ...v }) => v), staticAudit: res.audit, hotspotsAtNativeStage: hotspots, meta };
  fs.writeFileSync(path.join(OUT, 'production-audit.json'), JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify({ ...evidence, http: evidence.http.map((h) => `${h.method} ${h.path} ${h.status} loc=${h.location} ${h.type}${h.has404Heading === undefined ? '' : ' h1=' + h.has404Heading}`), assets: evidence.assets.map((a) => `${a.status} ${a.type} ${a.path}`) }, null, 1));
} finally { server.kill(); }
