// Stage 1H: human-inspection plates for the extracted floppy and the reconstructed desk patch.
// Run after stage1h-extract.mjs:  node references/analysis/stage1h/stage1h-plates.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(ROOT, 'references/analysis/stage1h');
const rep = JSON.parse(fs.readFileSync(path.join(OUT, 'extraction-report.json'), 'utf8'));
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage();
const plates = await page.evaluate(async ({ src, FB, PB, FLOPPY }) => {
  const dec = async (mime, d) => createImageBitmap(await (await fetch(`data:${mime};base64,${d}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const [master, floppy, patch, mask, hole] = await Promise.all([dec('image/png', src.master), dec('image/webp', src.floppy), dec('image/webp', src.patch), dec('image/png', src.mask), dec('image/png', src.hole)]);
  const png = async (c) => {
    const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const pad = 12, lab = 22;
  const sheet = (cols, rows, cw, ch, title) => {
    const c = new OffscreenCanvas(cols * (cw + pad) + pad, 32 + rows * (ch + lab + pad)), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.fillStyle = '#14100c'; g.fillRect(0, 0, c.width, c.height);
    g.font = '13px monospace'; g.fillStyle = '#e8dcc0'; g.fillText(title, pad, 20);
    const cell = (n, t, draw) => {
      const x = pad + (n % cols) * (cw + pad), y = 32 + Math.floor(n / cols) * (ch + lab + pad);
      g.fillStyle = '#e8dcc0'; g.fillText(t, x, y + 14); g.save(); g.translate(x, y + lab - 4); draw(g); g.restore();
    };
    return { c, cell };
  };

  // Plate A: extraction (S = 4)
  const S = 4, cw = FB.w * S, ch = FB.h * S;
  const A = sheet(3, 2, cw, ch, 'STAGE 1H — obj-26/27 floppy extraction (x4 nearest-neighbour). Edge AA from polygon coverage.');
  const over = (bg) => (g) => {
    if (typeof bg === 'string') { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); }
    else g.drawImage(bg.img, bg.x, bg.y, FB.w, FB.h, 0, 0, cw, ch);
    g.drawImage(floppy, 0, 0, cw, ch);
  };
  A.cell(0, 'original crop (master-reference.png)', (g) => g.drawImage(master, FB.x, FB.y, FB.w, FB.h, 0, 0, cw, ch));
  A.cell(1, 'alpha mask (white = opaque)', (g) => g.drawImage(mask, 0, 0, cw, ch));
  A.cell(2, 'floppy-disk.webp over dark #101010', over('#101010'));
  A.cell(3, 'floppy-disk.webp over light #f2efe8', over('#f2efe8'));
  A.cell(4, 'floppy over original desk (master)', over({ img: master, x: FB.x, y: FB.y }));
  A.cell(5, 'floppy over reconstructed desk patch', (g) => { g.drawImage(patch, FB.x - PB.x, FB.y - PB.y, FB.w, FB.h, 0, 0, cw, ch); g.drawImage(floppy, 0, 0, cw, ch); });

  // Plate B: desk patch before/after (S = 3) + hole mask + lifted preview
  const T = 3, pw = PB.w * T, ph = PB.h * T;
  const B = sheet(2, 2, pw, ph, 'STAGE 1H — desk-patch-floppy.webp: hidden-surface reconstruction (approximation, x3)');
  B.cell(0, 'before: master (floppy baked in)', (g) => g.drawImage(master, PB.x, PB.y, PB.w, PB.h, 0, 0, pw, ph));
  B.cell(1, 'after: reconstructed desk (floppy removed)', (g) => g.drawImage(patch, 0, 0, pw, ph));
  B.cell(2, 'reconstruction mask (white = synthesized)', (g) => g.drawImage(hole, 0, 0, pw, ph));
  B.cell(3, 'preview: floppy lifted 16 px over patch', (g) => {
    g.drawImage(patch, 0, 0, pw, ph);
    g.drawImage(floppy, (FB.x - PB.x) * T, (FB.y - PB.y - 16) * T, FB.w * T, FB.h * T);
  });
  return { a: await png(A.c), b: await png(B.c) };
}, { src: { master: b64('references/master-reference.png'), floppy: b64('site/assets/objects/floppy-disk.webp'), patch: b64('site/assets/artwork/desk-patch-floppy.webp'), mask: b64('references/analysis/stage1h/floppy-alpha-mask.png'), hole: b64('references/analysis/stage1h/desk-patch-hole-mask.png') }, FB: rep.FLOPPY_BOX, PB: rep.PATCH_BOX, FLOPPY: rep.FLOPPY });
await browser.close();
fs.writeFileSync(path.join(OUT, 'floppy-extraction-plate.png'), Buffer.from(plates.a, 'base64'));
fs.writeFileSync(path.join(OUT, 'desk-patch-before-after.png'), Buffer.from(plates.b, 'base64'));
console.log('plates written');
