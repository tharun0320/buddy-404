// Stage 1M.1: capture the production page at the owner's and reference viewports.
// Usage (repo root): node references/analysis/stage1m1/capture.mjs <prefix>   -> <prefix>-<w>x<h>.png + metrics JSON
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1m1');
const prefix = process.argv[2] || 'after';
const SIZES = (process.argv[3] || '1917x918,1366x768,1440x900,1920x1080,2560x1080,390x844').split(',').map((s) => s.split('x').map(Number));
const PORT = 4058, BASE = `http://127.0.0.1:${PORT}`;
const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(BASE + '/')).ok) break; } catch {} if (i > 50) throw new Error('no server'); await new Promise((r) => setTimeout(r, 200)); }
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const metrics = {};
  for (const [w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
    await page.goto(`${BASE}/pricng`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.BUDDY_STAGE1 && document.fonts.status === 'loaded');
    await page.waitForTimeout(1100);
    metrics[`${w}x${h}`] = await page.evaluate(() => {
      const r = (s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: +e.x.toFixed(1), y: +e.y.toFixed(1), w: +e.width.toFixed(1), h: +e.height.toFixed(1) }; };
      const st = r('[data-room-stage]'), sc = r('.scene');
      const visL = Math.max(st.x, 0), visR = Math.min(st.x + st.w, innerWidth);
      return { scene: sc, stage: st, recovery: r('.recovery'), leftMargin: +visL.toFixed(1), rightMargin: +(innerWidth - visR).toFixed(1), pageScroll: document.documentElement.scrollHeight > innerHeight, overflowX: document.documentElement.scrollWidth > innerWidth };
    });
    metrics[`${w}x${h}`].errors = errors.length;
    await page.screenshot({ path: path.join(OUT, `${prefix}-${w}x${h}.png`), fullPage: true, animations: 'disabled' });
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, `${prefix}-metrics.json`), JSON.stringify(metrics, null, 2) + '\n');
  for (const [k, m] of Object.entries(metrics)) console.log(k, 'scene', m.scene.w + 'x' + m.scene.h, 'stage', JSON.stringify(m.stage), 'margins L/R', m.leftMargin, m.rightMargin, 'readout h', m.recovery.h, 'scroll', m.pageScroll, 'errors', m.errors);
} finally { server.kill(); }
