// Stage 1M: evidence from the real production 404 page — mobile camera at phone/tablet/landscape sizes,
// the 390px state sequence, before/after vs Stage 1L, desktop regression, HTTP status checks.
// Run from repo root: node references/analysis/stage1m/stage1m-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1m');
const PORT = 4057, BASE = `http://127.0.0.1:${PORT}`;
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(BASE + '/')).ok) break; } catch {} if (i > 50) throw new Error('no server'); await new Promise((r) => setTimeout(r, 200)); }
  const http = [];
  for (const p of ['/', '/about/', '/pricing/', '/contact/', '/pricng', '/abut', '/contat', '/nope', '/a/b/c']) {
    for (const method of ['GET', 'HEAD']) { const r = await fetch(BASE + p, { method, redirect: 'manual' }); http.push(`${method} ${p} ${r.status} location=${r.headers.get('location')}`); }
  }

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const open = async (w, h, url = '/pricng', opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
    await page.goto(BASE + url, { waitUntil: 'networkidle' });
    if (opts.javaScriptEnabled !== false) await page.waitForFunction(() => window.BUDDY_STAGE1 && document.fonts.status === 'loaded');
    await page.waitForTimeout(1100);
    return { ctx, page, errors };
  };
  const shot = (page, fullPage = false) => page.screenshot({ fullPage, animations: 'disabled' });
  const S = {}, errorsBySize = {};

  for (const [w, h] of [[320, 568], [360, 740], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
    const o = await open(w, h);
    S[`open_${w}x${h}`] = await shot(o.page);
    errorsBySize[`${w}x${h}`] = o.errors.length;
    if (w === 360) S.after360 = await shot(o.page, true);
    await o.ctx.close();
  }

  let o = await open(390, 844, '/pricng');
  S.pricng = await shot(o.page, true);
  await o.page.locator('[data-talk-trigger]').click(); await o.page.waitForTimeout(300); S.talk1 = await shot(o.page, true);
  await o.page.locator('[data-talk-trigger]').click(); await o.page.waitForTimeout(300); S.talk2 = await shot(o.page, true);
  await o.page.locator('[data-room-control="lamp"]').click(); await o.page.waitForTimeout(900); S.lamp = await shot(o.page, true);
  await o.page.locator('[data-room-control="monitor"]').click(); await o.page.waitForTimeout(600); S.standby = await shot(o.page, true);
  await o.page.locator('[data-room-control="monitor"]').click(); await o.page.waitForTimeout(1200); S.restored = await shot(o.page, true);
  await o.ctx.close();
  o = await open(390, 844, '/a/b/c'); S.unknown = await shot(o.page, true); await o.ctx.close();
  o = await open(390, 844, '/pricng');
  for (let i = 0; i < 14; i++) { await o.page.keyboard.press('Tab'); if (await o.page.evaluate(() => document.activeElement?.dataset.roomControl === 'lamp')) break; }
  S.focus = await shot(o.page, true); await o.ctx.close();
  o = await open(390, 844, '/pricng', { reducedMotion: 'reduce' }); await o.page.locator('[data-talk-trigger]').click(); S.reduced = await shot(o.page, true); await o.ctx.close();
  o = await open(390, 844, '/nope', { javaScriptEnabled: false }); S.nojs = await shot(o.page, true); await o.ctx.close();
  o = await open(1024, 576, '/pricng'); S.desk1024 = await shot(o.page); await o.ctx.close();
  o = await open(1280, 720, '/pricng'); S.desk1280 = await shot(o.page); fs.writeFileSync(path.join(OUT, 'desktop-1280x720.png'), S.desk1280); await o.ctx.close();
  fs.writeFileSync(path.join(OUT, 'mobile-390x844-full.png'), S.pricng);
  await browser.close();

  const b2 = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await b2.newPage();
  const plates = await page.evaluate(async ({ S, before360, before1024 }) => {
    const dec = async (d) => createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob());
    const I = {}; for (const [k, v] of Object.entries(S)) I[k] = await dec(v);
    const B360 = await dec(before360), B1024 = await dec(before1024);
    const png = async (c) => { const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    const sheet = (title, cells, colW, scale = 1) => {
      const pad = 12, lab = 20, cols = cells.length, H = Math.max(...cells.map(([, b]) => b.height * scale));
      const c = new OffscreenCanvas(cols * (colW + pad) + pad, 30 + lab + H + pad), g = c.getContext('2d');
      g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '12px monospace'; g.fillStyle = '#e8dcc0'; g.fillText(title, pad, 18);
      cells.forEach(([t, b], n) => { const x = pad + n * (colW + pad); g.fillStyle = '#e8dcc0'; g.fillText(t, x, 30 + 13); g.drawImage(b, x, 30 + lab, b.width * scale, b.height * scale); });
      return c;
    };
    const beforeAfter = sheet('STAGE 1M — 360x740 mobile: Stage 1L (before) vs Stage 1M camera (after), full page', [['before (Stage 1L)', B360], ['after (Stage 1M)', I.after360]], 360);
    const sizes = Object.keys(I).filter((k) => k.startsWith('open_'));
    const vp = sheet('STAGE 1M — first screen at 320x568, 360x740, 390x844, 430x932, 768x1024 (x0.5), 844x390 (x0.5)', sizes.map((k) => [k.slice(5), I[k]]).map(([t, b]) => [t, b]), 430, 1);
    // scale the big ones down inside their columns
    const vp2 = (() => {
      const pad = 12, lab = 20, cols = sizes.length, colW = 430;
      const sc = sizes.map((k) => Math.min(1, colW / I[k].width, 932 / I[k].height));
      const H = Math.max(...sizes.map((k, i) => I[k].height * sc[i]));
      const c = new OffscreenCanvas(cols * (colW + pad) + pad, 30 + lab + H + pad), g = c.getContext('2d');
      g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '12px monospace'; g.fillStyle = '#e8dcc0';
      g.fillText('STAGE 1M — production /pricng first screen per device (tablet and landscape scaled to fit)', pad, 18);
      sizes.forEach((k, i) => { const x = pad + i * (colW + pad); g.fillStyle = '#e8dcc0'; g.fillText(k.slice(5), x, 43); g.drawImage(I[k], x, 30 + lab, I[k].width * sc[i], I[k].height * sc[i]); });
      return c;
    })();
    const states = sheet('STAGE 1M — 390x844 production states (full page): /pricng, /a/b/c, talk 1, talk 2, lamp off, monitor standby, restored, focus on lamp control, reduced motion, JS off',
      [['/pricng', I.pricng], ['/a/b/c', I.unknown], ['talk 1', I.talk1], ['talk 2', I.talk2], ['lamp OFF (dim)', I.lamp], ['monitor STANDBY', I.standby], ['restored', I.restored], ['focus: Desk lamp', I.focus], ['reduced motion', I.reduced], ['JavaScript off', I.nojs]], 390);
    const desk = sheet('STAGE 1M — desktop regression 1024x576: Stage 1L (before) vs Stage 1M (after: readout 12px -> 13px)', [['before', B1024], ['after', I.desk1024]], 1024);
    return { beforeAfter: await png(beforeAfter), viewports: await png(vp2), states: await png(states), desk: await png(desk), _unused: vp ? 1 : 0 };
  }, { S: Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v.toString('base64')])), before360: b64('references/analysis/stage1l/production-mobile-360.png'), before1024: b64('references/analysis/stage1l/production-1024x576.png') });
  await b2.close();
  const w = (n, d) => fs.writeFileSync(path.join(OUT, n), Buffer.from(d, 'base64'));
  w('mobile-before-after-360.png', plates.beforeAfter);
  w('mobile-viewports.png', plates.viewports);
  w('mobile-states-390.png', plates.states);
  w('desktop-regression-1024.png', plates.desk);
  const audit = { camera: { x: 316, y: 84, w: 416, h: 416, note: 'master px crop shown in the mobile scene window' }, http, consoleErrorsBySize: errorsBySize };
  fs.writeFileSync(path.join(OUT, 'mobile-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  console.log(JSON.stringify(audit, null, 1));
} finally { server.kill(); }
