// Stage 1M.1: before/after plate from capture.mjs output (run capture.mjs before + after first).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const SIZES = ['1917x918', '1366x768', '1440x900', '1920x1080', '2560x1080', '390x844'];
const b64 = (f) => fs.readFileSync(path.join(DIR, f)).toString('base64');
const before = JSON.parse(fs.readFileSync(path.join(DIR, 'before-metrics.json'), 'utf8'));
const after = JSON.parse(fs.readFileSync(path.join(DIR, 'after-metrics.json'), 'utf8'));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage();
const out = await page.evaluate(async ({ imgs, SIZES, labels }) => {
  const dec = async (d) => createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob());
  const COLW = 620, pad = 14, lab = 22;
  const rows = [];
  for (const s of SIZES) { const b = await dec(imgs[s].before), a = await dec(imgs[s].after); const sc = Math.min(COLW / b.width, COLW / a.width, s === '390x844' ? 0.5 : 1); rows.push({ s, b, a, sc, h: Math.max(b.height, a.height) * sc }); }
  const H = 34 + rows.reduce((t, r) => t + r.h + lab + pad, 0);
  const c = new OffscreenCanvas(2 * (COLW + pad) + pad, H), g = c.getContext('2d');
  g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '13px monospace'; g.fillStyle = '#e8dcc0';
  g.fillText('STAGE 1M.1 — production /pricng, full page: before (Stage 1M contain framing) vs after (desktop cover camera)', pad, 20);
  let y = 34;
  for (const r of rows) {
    g.fillStyle = '#e8dcc0';
    g.fillText(`${r.s} before — ${labels[r.s].before}`, pad, y + 14);
    g.fillText(`${r.s} after — ${labels[r.s].after}`, pad + COLW + pad, y + 14);
    g.drawImage(r.b, pad, y + lab, r.b.width * r.sc, r.b.height * r.sc);
    g.drawImage(r.a, pad * 2 + COLW, y + lab, r.a.width * r.sc, r.a.height * r.sc);
    y += r.h + lab + pad;
  }
  const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s);
}, {
  SIZES,
  imgs: Object.fromEntries(SIZES.map((s) => [s, { before: b64(`before-${s}.png`), after: b64(`after-${s}.png`) }])),
  labels: Object.fromEntries(SIZES.map((s) => [s, { before: `side bars ${before[s].leftMargin}/${before[s].rightMargin}px`, after: `side bars ${after[s].leftMargin}/${after[s].rightMargin}px` }])),
});
fs.writeFileSync(path.join(DIR, 'before-after-plate.png'), Buffer.from(out, 'base64'));
await browser.close();
console.log('plate written');
