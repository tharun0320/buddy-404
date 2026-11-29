// Stage 1K: Buddy evidence — face vs master, 50% overlay, 8 expressions in the CRT, scenes under moods,
// reduced motion, viewports, room preservation outside the live CRT, face alignment and text contrast.
// Run from repo root: node references/analysis/stage1k/stage1k-verify.mjs  (QA only; not part of site/)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1k');
const PORT = 4053, BASE = `http://127.0.0.1:${PORT}`;
const HARNESS = fs.readFileSync(path.join(ROOT, 'tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const EXPRESSIONS = ['asleep', 'waking', 'neutral', 'curious', 'happy', 'worried', 'corrupted', 'relieved'];
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const server = spawn(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3'] : []), 'preview.py', '--port', String(PORT)], { cwd: ROOT, env: { ...process.env, PREVIEW_QUIET: '1' }, stdio: 'ignore' });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(BASE + '/')).ok) break; } catch {} if (i > 50) throw new Error('no server'); await new Promise((r) => setTimeout(r, 200)); }
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const open = async (w, h, { reduced = false, query = '?buddy=1' } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/__dev/room-hotspots-harness.html*', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: HARNESS }));
    await page.goto(`${BASE}/__dev/room-hotspots-harness.html${query}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.STAGE1F_HARNESS?.buddy && document.fonts.status === 'loaded');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.addStyleTag({ content: '#harness-event-log { display: none !important; }' });
    await page.mouse.move(2, 2);
    return { ctx, page, errors };
  };
  const shot = (page) => page.screenshot({ animations: 'disabled' }); // cursor shown in its "on" phase
  const H = (page, fn, a) => page.evaluate(fn, a);
  const S = {};

  const v = await open(1024, 576);
  S.happy = await shot(v.page);
  for (const e of EXPRESSIONS) { await H(v.page, (n) => window.STAGE1F_HARNESS.buddy.setExpression(n), e); S[`e_${e}`] = await shot(v.page); }
  await H(v.page, () => window.STAGE1F_HARNESS.buddy.speak('Looks like you’ve taken a wrong turn. Let me find you a real way home.', { expression: 'happy', typewriter: false }));
  S.dialogue = await shot(v.page);
  for (const m of ['dim', 'sterile']) {
    await H(v.page, (m) => window.STAGE1F_HARNESS.lighting.setMood(m), m); await v.page.waitForTimeout(900);
    S[`mood_${m}`] = await shot(v.page);
  }
  await H(v.page, () => { window.STAGE1F_HARNESS.lighting.reset(); window.STAGE1F_HARNESS.buddy.reset(); });
  await v.page.waitForTimeout(900);
  S.resetWarm = await shot(v.page);
  const errors = v.errors.slice();
  await v.ctx.close();

  const rm = await open(1024, 576, { reduced: true, query: '?buddy=1&wake=1' });
  const rmState = await H(rm.page, () => ({ expr: document.getElementById('buddy-face').dataset.expression, cursorAnim: getComputedStyle(document.querySelector('.buddy-display__cursor')).animationName }));
  S.reduced = await rm.page.screenshot();
  await rm.ctx.close();

  const vp = [];
  for (const [w, h] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    const o = await open(w, h);
    const m = await H(o.page, () => { const st = document.getElementById('crt-stage').getBoundingClientRect(), f = document.getElementById('buddy-face').getBoundingClientRect(), t = document.querySelector('.buddy-display__headline').getBoundingClientRect(); const n = (r) => [(r.left - st.left) / st.width * 1024, (r.top - st.top) / st.height * 576, r.width / st.width * 1024, r.height / st.height * 576].map((x) => +x.toFixed(2)); return { face: n(f), headline: n(t) }; });
    vp.push({ viewport: `${w}x${h}`, ...m, errors: o.errors.length, png: (await shot(o.page)).toString('base64') });
    await o.ctx.close();
  }

  const page = await browser.newPage();
  const res = await page.evaluate(async ({ src, S, EXPRESSIONS, vp }) => {
    const dec = async (d) => { const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob(), { colorSpaceConversion: 'none' }); const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0); return { bmp, w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data }; };
    const I = { master: await dec(src.master), clean: await dec(src.clean) };
    for (const [k, s] of Object.entries(S)) I[k] = await dec(s);
    const VIEW = { x: 378, y: 137, w: 292, h: 217 }, STICKY = { x: 651, y: 116, w: 71, h: 68 }, FACE = { x: 440, y: 168, w: 148, h: 100 };
    const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    const PAPER = [[653, 115], [712, 120], [721, 181], [660, 172], [655, 146]]; // Stage 1C sticky-note polygon
    const onPaper = (x, y) => { let c = false; for (let i = 0, j = PAPER.length - 1; i < PAPER.length; j = i++) { const [xi, yi] = PAPER[i], [xj, yj] = PAPER[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const cmpOut = (a, b) => { let out = 0, outMax = 0, sticky = 0, inView = 0; for (let y = 0; y < 576; y++) for (let x = 0; x < 1024; x++) { const i = (y * 1024 + x) * 4, m = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (!m) continue; if (onPaper(x + 0.5, y + 0.5)) sticky++; if (inside(x, y, VIEW)) inView++; else { out++; outMax = Math.max(outMax, m); } } return { changedOutsideLiveCrtViewport: out, maxRgbDiffOutside: outMax, changedInsideLiveCrtViewport: inView, changedOnStickyNotePaper: sticky }; };
    const full = (a, b) => { let c = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) c++; return c; };
    // luminous-phosphor mask (green-dominant bright pixels) in the face box: master vs render
    const lit = (d, x, y) => { const i = (y * 1024 + x) * 4; return d[i + 1] > 150 && d[i + 1] > d[i] + 30 && d[i + 1] > d[i + 2] + 40; };
    let inter = 0, uni = 0, mN = 0, rN = 0; const bb = (o) => ({ x0: 1e9, y0: 1e9, x1: -1, y1: -1, ...o });
    const mB = bb(), rB = bb();
    for (let y = FACE.y; y < FACE.y + FACE.h; y++) for (let x = FACE.x; x < FACE.x + FACE.w; x++) {
      const a = lit(I.master.d, x, y), b = lit(I.happy.d, x, y);
      if (a) { mN++; mB.x0 = Math.min(mB.x0, x); mB.y0 = Math.min(mB.y0, y); mB.x1 = Math.max(mB.x1, x); mB.y1 = Math.max(mB.y1, y); }
      if (b) { rN++; rB.x0 = Math.min(rB.x0, x); rB.y0 = Math.min(rB.y0, y); rB.x1 = Math.max(rB.x1, x); rB.y1 = Math.max(rB.y1, y); }
      if (a && b) inter++; if (a || b) uni++;
    }
    let near = 0; // master lit pixels within 1 px of a render lit pixel
    for (let y = FACE.y + 1; y < FACE.y + FACE.h - 1; y++) for (let x = FACE.x + 1; x < FACE.x + FACE.w - 1; x++) {
      if (!lit(I.master.d, x, y)) continue;
      let ok = false; for (let dy = -1; dy <= 1 && !ok; dy++) for (let dx = -1; dx <= 1 && !ok; dx++) ok = lit(I.happy.d, x + dx, y + dy);
      if (ok) near++;
    }
    const meanRGB = (d, r) => { const s = [0, 0, 0]; let n = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const i = (y * 1024 + x) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return s.map((v) => v / n); };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
    const contrast = {};
    for (const k of ['happy', 'mood_dim', 'mood_sterile']) {
      const glass = meanRGB(I[k].d, { x: 400, y: 340, w: 230, h: 8 });
      contrast[k] = { headline: ratio([0x96, 0xe2, 0x7e], glass), prompt: ratio([0x89, 0xc9, 0x75], glass), glass: glass.map(Math.round) };
    }
    const out = {
      roomPreservation: { opening: cmpOut(I.clean.d, I.happy.d), dialogue: cmpOut(I.clean.d, I.dialogue.d), corrupted: cmpOut(I.clean.d, I.e_corrupted.d) },
      resetVsOpeningFullFrameChanged: full(I.happy.d, I.resetWarm.d),
      faceAlignment: { masterLitPx: mN, renderLitPx: rN, iou: +(inter / uni).toFixed(3), masterLitWithin1pxOfRender: +(near / mN).toFixed(3), masterLitBounds: mB, renderLitBounds: rB },
      contrast,
    };
    const png = async (c) => { const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    const sheet = (cells, cols, cw, ch, title, crop, scale) => {
      const pad = 10, lab = 20, c = new OffscreenCanvas(cols * (cw + pad) + pad, 30 + Math.ceil(cells.length / cols) * (ch + lab + pad)), g = c.getContext('2d');
      g.imageSmoothingEnabled = false; g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height); g.font = '12px monospace'; g.fillStyle = '#e8dcc0'; g.fillText(title, pad, 18);
      cells.forEach(([t, img, alphaOver], n) => {
        const x = pad + (n % cols) * (cw + pad), y = 30 + Math.floor(n / cols) * (ch + lab + pad);
        g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 13);
        const r = crop; g.drawImage(img.bmp, r.x, r.y, r.w, r.h, x, y + lab - 2, r.w * scale, r.h * scale);
        if (alphaOver) { g.globalAlpha = 0.5; g.drawImage(alphaOver.bmp, r.x, r.y, r.w, r.h, x, y + lab - 2, r.w * scale, r.h * scale); g.globalAlpha = 1; }
      });
      return c;
    };
    const CRT = { x: 378, y: 137, w: 292, h: 217 };
    const faceCmp = sheet([['master-reference.png (original Buddy)', I.master], ['recreated: live SVG + VT323 text', I.happy], ['50% overlay (master + live)', I.master, I.happy]], 3, CRT.w * 2, CRT.h * 2, 'STAGE 1K — original vs recreated opening display (CRT crop x2)', CRT, 2);
    const FACEC = { x: 436, y: 160, w: 156, h: 112 };
    const exprSheet = sheet(EXPRESSIONS.map((e) => [e, I[`e_${e}`]]), 4, FACEC.w * 2, FACEC.h * 2, 'STAGE 1K — eight expressions, same head + coordinate system, inside the CRT (x2)', FACEC, 2);
    const scenes = sheet([
      ['dialogue line (happy)', I.dialogue], ['worried', I.e_worried], ['corrupted (static, no flashing)', I.e_corrupted],
      ['happy, warm lighting', I.happy], [`dim (headline ${contrast.mood_dim.headline}:1)`, I.mood_dim], [`sterile (headline ${contrast.mood_sterile.headline}:1)`, I.mood_sterile],
      ['reduced motion (wake=1 -> happy at once)', I.reduced],
    ], 3, CRT.w * 1.5, CRT.h * 1.5, 'STAGE 1K — Buddy in the real CRT: dialogue, expressions, moods, reduced motion (x1.5)', CRT, 1.5);
    const TW = 420, mats = await Promise.all(vp.map(async (p) => ({ label: p.viewport, i: await dec(p.png) })));
    const TH = Math.max(...mats.map((m) => (m.i.h * TW) / m.i.w));
    const mc = new OffscreenCanvas(3 * (TW + 10) + 10, 40 + TH), mg = mc.getContext('2d'); mg.fillStyle = '#14100c'; mg.fillRect(0, 0, mc.width, mc.height); mg.font = '12px monospace'; mg.fillStyle = '#e8dcc0';
    mg.fillText('STAGE 1K — opening display at 1280x720, 1440x900, 1920x1080', 10, 18);
    mats.forEach((m, n) => { const x = 10 + n * (TW + 10); mg.fillText(m.label, x, 34); mg.drawImage(m.i.bmp, x, 40, TW, (m.i.h * TW) / m.i.w); });
    return { out, faceCmp: await png(faceCmp), exprSheet: await png(exprSheet), scenes: await png(scenes), matrix: await png(mc) };
  }, { src: { master: b64('references/master-reference.png'), clean: b64('references/analysis/room-base-clean.png') }, S: Object.fromEntries(Object.entries(S).map(([k, b]) => [k, b.toString('base64')])), EXPRESSIONS, vp });
  await browser.close();

  const w = (n, d) => fs.writeFileSync(path.join(OUT, n), typeof d === 'string' ? Buffer.from(d, 'base64') : d);
  w('buddy-face-comparison.png', res.faceCmp);
  w('buddy-expressions-sheet.png', res.exprSheet);
  w('buddy-scenes-plate.png', res.scenes);
  w('buddy-viewports.png', res.matrix);
  w('buddy-opening-1024.png', S.happy);
  w('buddy-dialogue-1024.png', S.dialogue);
  const audit = { ...res.out, reducedMotion: rmState, viewports: vp.map(({ png, ...r }) => r), consoleErrors: errors, note: 'Live SVG/typography is an intentional approximation of the luminous artwork; no pixel-equality claim inside the CRT.' };
  fs.writeFileSync(path.join(OUT, 'buddy-audit.json'), JSON.stringify(audit, null, 2) + '\n');
  console.log(JSON.stringify(audit, null, 1));
} finally { server.kill(); }
