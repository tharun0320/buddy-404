import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:4040';
const out = process.argv[2] ?? 'references/analysis/stage1n';
const allViewports = process.argv.includes('--all-viewports');
const paths = ['/pricng', '/abut', '/contat', '/nope', '/a/b/c', '/some/unknown/deep/path'];
const atypical = {
  malformedUtf8: '/%E0%A4%A',
  malformedHex: '/%ZZ',
  long: '/' + 'x'.repeat(8192),
  literalMarkup: '/%3Cspan%20data-audit%3D%221%22%3E',
};
const routes = ['/','/about/','/pricing/','/contact/'];
const mimeTypes = {
  css: 'text/css', js: 'application/javascript', ico: 'image/x-icon',
  svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2',
};
const desktop = [[1024,576],[1280,720],[1366,768],[1366,650],[1440,900],[1536,864],[1917,918],[1920,1080],[2560,1080],[2560,1440]];
const mobile = [[320,568],[360,740],[375,667],[390,844],[430,932],[768,1024],[844,390]];
const saved = new Set(['1366x768', '1920x1080', '360x740', '390x844']);

await mkdir(out, { recursive: true });
const save = (name, value) => writeFile(out + '/' + name, JSON.stringify(value, null, 2) + '\n');
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png' });
const sha = (data) => createHash('sha256').update(data).digest('hex').toUpperCase();
const manifest = JSON.parse(await readFile('references/asset-manifest.json', 'utf8'));
const master = manifest.masterReference;
const base = manifest.stage1bRoomBasePlate;
const physical = ['site/assets/objects/floppy-disk.webp', 'site/assets/artwork/desk-patch-floppy.webp'];
const checksums = [];
for (const [path, expected] of [
  [master.lockedPngPath, master.lockedPngSha256], [master.originalSourcePath, master.originalSourceSha256],
  [base.losslessCleanPngPath, base.losslessCleanPngSha256], [base.productionAssetPath, base.productionAssetSha256],
  ...physical.map((path) => [path, manifest.stage1hFloppy.assets[path].sha256]),
]) {
  const file = await readFile(path);
  const actual = sha(file);
  checksums.push({ path, bytes: file.length, actual, expected, match: actual === expected });
  assert.equal(actual, expected, path);
}
await save('artwork-checksums.json', checksums);

const http = [];
const documentHash = sha(await readFile('site/404.html'));
async function checkHttp(path, status, mime, label = path) {
  for (const method of ['GET', 'HEAD']) {
    const response = await fetch(origin + path, { method, redirect: 'manual' });
    const body = Buffer.from(await response.arrayBuffer());
    const entry = { route: label, method, status: response.status, redirect: response.headers.get('location'),
      mime: response.headers.get('content-type'), bytes: body.length, contentLength: Number(response.headers.get('content-length')),
      bodyMatches404: status === 404 && method === 'GET' ? sha(body) === documentHash : undefined };
    http.push(entry);
    assert.equal(entry.status, status, label);
    assert.equal(entry.redirect, null, label);
    assert.ok(entry.mime.startsWith(mime), entry.mime);
    assert.equal(body.length, method === 'GET' ? entry.contentLength : 0, label);
    if (entry.bodyMatches404 !== undefined) assert.ok(entry.bodyMatches404, label);
  }
}
for (const route of routes) await checkHttp(route, 200, 'text/html');
for (const path of paths) await checkHttp(path, 404, 'text/html');
for (const [label, path] of Object.entries(atypical)) await checkHttp(path, 404, 'text/html', label === 'long' ? '8,192-character segment' : path);
await checkHttp('/tests/fixtures/stage1c-crt-harness.html', 404, 'text/html');
await checkHttp('/__dev/room-hotspots-harness.html', 404, 'text/html');

const browser = await chromium.launch({ channel: 'msedge' });
const browserVersion = browser.version();
const pc = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const page = await pc.newPage();
const errors = [];
const failedRequests = [];
const assetResponses = new Map();
const external = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('404 (Not Found)')) errors.push(message.text());
});
page.on('requestfailed', (req) => failedRequests.push([req.url(), req.failure()]));
page.on('request', (req) => { if (!req.url().startsWith(origin + '/')) external.push(req.url()); });
page.on('response', (response) => {
  if (response.request().resourceType() !== 'document') assetResponses.set(new URL(response.url()).pathname, response.status());
});

async function load(target, path = '/pricng') {
  const response = await target.goto(origin + path);
  assert.equal(response.status(), 404);
  assert.equal(response.request().redirectedFrom(), null);
  await target.evaluate(() => document.fonts.ready);
  await target.locator('.crt-room-base').evaluate((img) => img.decode());
}

const recovery = [];
for (const [index, path] of [...paths, ...Object.values(atypical)].entries()) {
  await load(page, path + '?audit=ignored#ignored');
  const item = await page.evaluate(() => ({
    rendered: document.querySelector('[data-requested-path]').textContent,
    links: [...document.querySelectorAll('[data-suggestions] a')].map((link) => link.getAttribute('href')),
    placeholders: document.querySelectorAll('span[data-audit]').length,
    pathChildren: document.querySelector('[data-requested-path]').childElementCount,
    home: document.querySelector('[data-home-link]').getAttribute('href'),
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
  assert.equal(item.home, '/');
  assert.equal(item.placeholders + item.pathChildren, 0);
  assert.ok(item.rendered.length <= 120 && !item.rendered.includes('ignored'));
  assert.equal(item.overflow, false);
  assert.deepEqual(item.links, index < 3 ? [['/pricing/', '/about/', '/contact/'][index]] : []);
  recovery.push({ path: index === 8 ? '8,192-character segment' : path, ...item });
}

const viewports = [];
for (const [width, height] of [...desktop, ...mobile]) {
  const touch = mobile.some(([w,h]) => w === width && h === height);
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  const view = await context.newPage();
  await load(view);
  const item = await view.evaluate(() => {
    const bounds = (selector) => document.querySelector(selector).getBoundingClientRect();
    const stage = bounds('#room-stage');
    const controls = bounds('[data-room-controls]');
    const scene = bounds('.scene');
    const glass = bounds('.crt-screen-viewport');
    const body = document.documentElement;
    const active = [...document.querySelectorAll('.recovery :is(button,a)')].filter((el) => el.getClientRects().length);
    const hit = (x, y, selector) => Boolean(document.elementFromPoint(stage.x + x * stage.width / 1024, stage.y + y * stage.height / 576)?.closest(selector));
    return {
      width: innerWidth, height: innerHeight, scrollWidth: body.scrollWidth, scrollHeight: body.scrollHeight,
      aspect: stage.width / stage.height, maxLayerDelta: Math.max(...['x','y','width','height'].map((k) => Math.abs(stage[k] - controls[k]))),
      glassMaster: [Math.round((glass.x-stage.x)*1024/stage.width),Math.round((glass.y-stage.y)*576/stage.height),Math.round(glass.width*1024/stage.width),Math.round(glass.height*576/stage.height)],
      glassInView: glass.left >= scene.left && glass.right <= scene.right && glass.top >= scene.top && glass.bottom <= scene.bottom,
      extensionEachSide: Math.max(0, Math.round(stage.left - scene.left)), recoveryBottom: Math.round(bounds('.recovery').bottom),
      suggestionTop: Math.round(bounds('.suggestion-link').top), suggestionBottom: Math.round(bounds('.suggestion-link').bottom),
      homeTop: Math.round(bounds('[data-home-link]').top), heading: getComputedStyle(document.querySelector('h1')).fontSize,
      minimumRecoveryTarget: Math.min(...active.map((el) => Math.min(el.offsetWidth, el.offsetHeight))),
      powerHit: hit(671,401,'.crt-hw-btn--power'), lampHit: hit(910,121,'[data-lamp-toggle]'),
    };
  });
  item.mode = touch ? 'mobile-emulated' : 'desktop-viewport';
  assert.equal(item.width, width);
  assert.ok(Math.abs(item.aspect - 16/9) < 0.001 && item.maxLayerDelta === 0);
  assert.deepEqual(item.glassMaster, [378,137,292,217]);
  assert.ok(item.glassInView);
  assert.equal(item.scrollWidth, width);
  if (!touch) {
    assert.equal(item.scrollHeight, height);
    assert.ok(item.powerHit && item.lampHit);
  }
  if (touch) assert.ok(item.minimumRecoveryTarget >= 44);
  if (width === 320 || width === 360) assert.ok(item.suggestionBottom <= height && item.homeTop < height);
  viewports.push(item);
  const key = width + 'x' + height;
  if (saved.has(key) || allViewports) await shot(view, key);
  await context.close();
}
await save('viewports.json', viewports);

await load(page);
const performance = await page.evaluate(async () => {
  const entries = window.performance.getEntriesByType('resource').filter((entry) => entry.name.startsWith(location.origin));
  const nav = window.performance.getEntriesByType('navigation')[0];
  const lcp = await new Promise((resolve) => {
    const obs = new PerformanceObserver((list) => {
      const entry = list.getEntries().at(-1);
      obs.disconnect();
      resolve({ ms: entry.startTime, element: entry.element?.className, url: entry.url });
    });
    obs.observe({ type: 'largest-contentful-paint', buffered: true });
    setTimeout(() => { obs.disconnect(); resolve(null); }, 1500);
  });
  return {
    navigation: { responseStartMs: nav.responseStart, domContentLoadedMs: nav.domContentLoadedEventEnd, loadMs: nav.loadEventEnd },
    lcp,
    resources: entries.map((entry) => ({ path: new URL(entry.name).pathname, initiator: entry.initiatorType,
      transferBytes: entry.transferSize, decodedBodyBytes: entry.decodedBodySize })),
  };
});
for (const [path, status] of [...assetResponses].sort()) {
  assert.equal(status, 200, path);
  await checkHttp(path, 200, mimeTypes[path.split('.').at(-1)]);
}
assert.deepEqual(errors, []);
assert.deepEqual(failedRequests, []);
assert.deepEqual(external, []);
await save('http.json', { origin, http, browserRecovery: recovery, errors, failedRequests, external });
await save('performance.json', { browserVersion, run: 'One unthrottled local page load in headless Edge', ...performance });

const nojsContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const nojs = await nojsContext.newPage();
assert.equal((await nojs.goto(origin + '/some/unknown/deep/path')).status(), 404);
assert.equal(await nojs.locator('[data-buddy-face-slot] img').isVisible(), true);
assert.equal(await nojs.locator('h1').isVisible(), true);
assert.equal(await nojs.getByRole('button').count(), 0);
await shot(nojs, 'javascript-disabled');
for (const route of routes) {
  const link = nojs.locator('.recovery__directory a[href="' + route + '"]');
  const [result] = await Promise.all([nojs.waitForNavigation(), link.click()]);
  assert.equal(result.status(), 200);
  assert.equal(nojs.url(), origin + route);
  await nojs.goto(origin + '/nope');
}
const [nojsHome] = await Promise.all([nojs.waitForNavigation(), nojs.locator('[data-home-link]').click()]);
assert.equal(nojsHome.status(), 200);
await nojsContext.close();

const failureChecks = [];
for (const module of ['main.js','routes.js','buddy-face.js','room-lighting.js']) {
  const failureContext = await browser.newContext({ reducedMotion: 'reduce' });
  const failure = await failureContext.newPage();
  await failure.route('**/assets/js/' + module, (route) => route.abort());
  await load(failure, '/a/b/c');
  assert.ok(await failure.locator('[data-buddy-face-slot] img').isVisible());
  assert.equal(await failure.getByRole('button').count(), 0);
  await failure.locator('.recovery__directory a[href="/contact/"]').click();
  assert.equal(failure.url(), origin + '/contact/');
  failureChecks.push(module);
  await failureContext.close();
}

const focus = {};
for (const [width, height] of [[1366,768], [320,568], [360,740], [390,844], [844,390]]) {
  await page.setViewportSize({width, height});
  await load(page);
  const order = [];
  for (let n = 0; n < 16; n++) {
    await page.keyboard.press('Tab');
    const item = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el.getBoundingClientRect();
      return [el.getAttribute('aria-label') || el.className || el.tagName, el.textContent.trim().slice(0,60),
        Math.round(r.top), Math.round(r.bottom), r.bottom > 0 && r.top < innerHeight];
    });
    if (item[0] === 'BODY' || (n > 0 && item[0] === 'skip-link')) break;
    order.push(item);
  }
  assert.equal(order[0][0], 'skip-link');
  assert.equal(order[1][1], 'Return home');
  assert.ok(order.every((item) => item[4]));
  assert.equal(order.filter(([name]) => name === 'Monitor power').length, 1);
  assert.equal(order.filter(([name]) => name.toLowerCase().includes('desk lamp')).length, 1);
  focus[width + 'x' + height] = order;
}
await page.setViewportSize({ width: 1366, height: 768 });
await load(page);
await page.keyboard.press('Tab');
await page.keyboard.press('Enter');
const afterSkip = await page.evaluate(() => [location.hash, document.activeElement.id, document.activeElement.className]);
await page.keyboard.press('Tab');
assert.equal(await page.locator('[data-home-link]').evaluate((e) => e === document.activeElement), true);
await shot(page, 'keyboard-focus');
const events = await page.evaluate(() => {
  const seen = [];
  for (const name of ['stay','lamp','terminal','connection','floppy']) {
    window.addEventListener('buddy:' + name + '-requested', (e) => seen.push([e.type, e.bubbles, e.detail]));
  }
  for (const el of document.querySelectorAll('button[hidden]')) el.click();
  window.auditEvents = seen;
  return seen;
});
assert.deepEqual(events, []);
const monitor = page.getByRole('button', { name: 'Monitor power' });
await monitor.click();
assert.equal(await monitor.getAttribute('aria-pressed'), 'false');
assert.equal(await page.locator('[data-power-led]').getAttribute('data-power-state'), 'standby');
assert.equal(await page.locator('.buddy-display').evaluate((el) => getComputedStyle(el).opacity), '0');
assert.ok(await page.locator('[data-recovery-status]').isVisible());
await shot(page, 'standby');
await monitor.click();
assert.equal(await page.locator('[data-power-led]').getAttribute('data-power-state'), 'normal');
const lamp = page.locator('[data-lamp-toggle]');
const dims = await page.locator('#room-stage').boundingBox();
await page.mouse.click(dims.x + dims.width * 910/1024, dims.y + dims.height * 121/576);
assert.equal(await lamp.getAttribute('aria-pressed'), 'false');
assert.equal(await page.locator('#room-stage').getAttribute('data-lighting'), 'dim');
await shot(page, 'lamp-dim');
await page.locator('[data-talk-trigger]').click();
assert.equal(await page.locator('[data-buddy-face]').getAttribute('data-expression'), 'happy');
await page.setViewportSize({width: 320, height: 568});
assert.equal(await page.getByRole('button', {name:'Desk lamp'}).getAttribute('aria-pressed'), 'false');
assert.equal(await page.getByRole('button', {name:'Monitor power'}).getAttribute('aria-pressed'), 'true');
assert.match(await page.locator('[data-buddy-live]').textContent(), /You stayed/);
await page.locator('[data-talk-trigger]').click();
assert.equal(await page.locator('[data-buddy-face]').getAttribute('data-expression'), 'curious');
assert.match(await page.locator('[data-buddy-live]').textContent(), /telephone line/);
await page.locator('[data-talk-trigger]').click();
assert.equal(await page.locator('[data-buddy-face]').getAttribute('data-expression'), 'relieved');
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
const interactionEvents = await page.evaluate(() => window.auditEvents);
assert.deepEqual(interactionEvents.map(([type]) => type), ['buddy:lamp-requested', ...Array(3).fill('buddy:stay-requested')]);
const ax = await (await pc.newCDPSession(page)).send('Accessibility.getFullAXTree');
const accessibilityRoles = ax.nodes.filter((node) => !node.ignored && ['main','navigation','heading','image','button','link'].includes(node.role?.value))
  .map((node) => [node.role.value, node.name?.value]);
const behavior = await browser.newPage({ reducedMotion:'no-preference' });
await behavior.clock.install();
await load(behavior);
await behavior.clock.runFor(1000);
const visibility = await behavior.evaluate(() => {
  const buddy = window.BUDDY_STAGE1;
  const counts = [buddy.pendingTimers];
  for (const value of [true,false]) {
    Object.defineProperty(document, 'hidden', { value, configurable:true });
    document.dispatchEvent(new Event('visibilitychange'));
    counts.push(buddy.pendingTimers);
  }
  delete document.hidden;
  return counts;
});
assert.deepEqual(visibility, [1,0,1]);
await behavior.evaluate(() => {
  const caption = document.querySelector('[data-buddy-live]');
  window.captionChanges = [];
  new MutationObserver(() => window.captionChanges.push(caption.textContent)).observe(caption, { childList:true });
  document.querySelector('[data-talk-trigger]').click();
});
await behavior.clock.runFor(500);
assert.deepEqual(await behavior.evaluate(() => window.captionChanges), []);
await behavior.clock.runFor(4000);
const captionChanges = await behavior.evaluate(() => window.captionChanges);
assert.deepEqual(captionChanges, ['You stayed? Nobody ever stays on a 404 anymore. The pages people wrote on Evergreen are still real—stick to those.']);
await save('interaction.json', {
  focus, afterSkip, failureChecks, interactionEvents, accessibilityRoles, captionChanges,
  syntheticVisibilityBlinkTimers:visibility,
  noJS:'404, static face and heading, Home and all directory destinations work, zero JS controls',
});

const one = await browser.newPage({ viewport: { width: 1024, height: 700 }, reducedMotion: 'reduce' });
await load(one);
// Pin the scene to the master size and remove only the readout fade for exact pixel sampling.
await one.addStyleTag({ content: '.page { grid-template-rows: 576px auto; } .scene::after { display:none; }' });
const frame = await one.locator('#room-stage').boundingBox();
assert.deepEqual(frame, { x:0, y:0, width:1024, height:576 });
const room = await one.locator('#room-stage').screenshot();
const masterImage = await readFile(master.lockedPngPath);
const readImage = (buf) => 'data:image/png;base64,' + buf.toString('base64');
const comparison = await one.evaluate(async ({ reference, production }) => {
  const img = (src) => Object.assign(new Image(), { src });
  const frames = [img(reference), img(production)];
  await Promise.all(frames.map((frame) => frame.decode()));
  const canvasPixels = Object.assign(document.createElement('canvas'), { width:1024, height:576 });
  const pixels = canvasPixels.getContext('2d', { willReadFrequently:true });
  const [ref, live] = frames.map((frame) => {
    pixels.drawImage(frame,0,0);
    return pixels.getImageData(0,0,1024,576).data;
  });
  let outsideGlass = 0;
  let stickyNote = 0;
  let stickyNoteBounds = 0;
  let total = 0;
  const paper = [[653,115], [712,120], [721,181], [660,172], [655,146]];
  const onPaper = (x, y) => {
    let inside = false;
    for (let i = 0, j = paper.length - 1; i < paper.length; j = i++) {
      const [ax, ay] = paper[i];
      const [bx, by] = paper[j];
      if ((ay > y) !== (by > y) && x < ax + (bx-ax) * (y-ay)/(by-ay)) inside = !inside;
    }
    return inside;
  };
  for (let y = 0; y < 576; y++) {
    for (let x = 0; x < 1024; x++) {
      const p = (y * 1024 + x) * 4;
      if (ref[p] === live[p] && ref[p+1] === live[p+1] && ref[p+2] === live[p+2]) continue;
      total++;
      if (x < 378 || x >= 670 || y < 137 || y >= 354) outsideGlass++;
      if (x >= 651 && x < 722 && y >= 116 && y < 184) stickyNoteBounds++;
      if (onPaper(x + 0.5, y + 0.5)) stickyNote++;
    }
  }
  const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 576 * 2 + 48 + 241 });
  const c = canvas.getContext('2d');
  c.fillStyle = '#140d08'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#ffe29a'; c.font = '16px monospace';
  c.fillText('Locked master reference · 1024 × 576', 12, 18);
  c.drawImage(frames[0], 0, 24);
  c.fillText('Production /pricng · room at master scale', 12, 618);
  c.drawImage(frames[1], 0, 624);
  c.fillText('CRT / paper edge · 50% overlay', 12, 1218);
  c.drawImage(frames[0], 378, 107, 355, 217, 0, 1224, 355, 217);
  c.globalAlpha = 0.5;
  c.drawImage(frames[1], 378, 107, 355, 217, 0, 1224, 355, 217);
  return { png:canvas.toDataURL('image/png').split(',')[1], total, outsideGlass, stickyNote, stickyNoteBounds };
}, { reference: readImage(masterImage), production: readImage(room) });
const { png, ...pixelDiff } = comparison;
assert.equal(pixelDiff.outsideGlass, 0);
assert.equal(pixelDiff.stickyNote, 0);
await writeFile(out + '/master-vs-production.png', Buffer.from(png, 'base64'));
await save('pixel-comparison.json', pixelDiff);
await browser.close();

const desktopBrowser = await chromium.launch({
  channel: 'msedge', headless: false,
  args: ['--window-position=0,0','--window-size=1933,1059','--force-device-scale-factor=1'],
});
let native;
try {
  const context = await desktopBrowser.newContext({ viewport:null, reducedMotion:'reduce' });
  const laptop = await context.newPage();
  await load(laptop);
  const devtools = await context.newCDPSession(laptop);
  const { windowId, bounds } = await devtools.send('Browser.getWindowForTarget');
  const initial = await laptop.evaluate(() => ({ width:innerWidth, height:innerHeight }));
  await devtools.send('Browser.setWindowBounds', { windowId, bounds: {
    left:-8, top:0, width:bounds.width + 1917 - initial.width, height:bounds.height + 918 - initial.height,
  } });
  await laptop.waitForFunction(() => innerWidth === 1917 && innerHeight === 918, null, { timeout:5000 });
  native = await laptop.evaluate(() => ({
    width:innerWidth, height:innerHeight, screen:[screen.width, screen.height], dpr:devicePixelRatio,
  }));
  await shot(laptop, 'laptop-1917x918');

} finally {
  await desktopBrowser.close();
}

const profile = await mkdtemp(join(tmpdir(), 'buddy-stage1n-zoom-'));
let zoomMeasurements;
try {
  const defaults = join(profile, 'Default');
  await mkdir(defaults);
  const zoom = Math.log(2) / Math.log(1.2);
  await writeFile(join(defaults, 'Preferences'), JSON.stringify({ partition:{ default_zoom_level:{ x:zoom } } }));
  const context = await chromium.launchPersistentContext(profile, {
    channel:'msedge', headless:false, viewport:null, reducedMotion:'reduce',
    args:['--window-size=1366,900','--force-device-scale-factor=1'],
  });
  try {
    const zoomed = context.pages()[0];
    await load(zoomed);
    const devtools = await context.newCDPSession(zoomed);
    const dimensions = () => zoomed.evaluate(() => ({
      width:innerWidth, clientWidth:document.documentElement.clientWidth, height:innerHeight,
      scrollWidth:document.documentElement.scrollWidth, dpr:devicePixelRatio, pinchScale:visualViewport.scale,
    }));
    const normalWindow = await dimensions();
    assert.equal(normalWindow.dpr, 2);
    assert.equal(normalWindow.pinchScale, 1);
    assert.equal(normalWindow.clientWidth, normalWindow.scrollWidth);
    const { windowId, bounds } = await devtools.send('Browser.getWindowForTarget');
    await devtools.send('Browser.setWindowBounds', { windowId, bounds: { width:bounds.width + (320 - normalWindow.clientWidth) * 2 } });
    await zoomed.waitForFunction(() => document.documentElement.clientWidth === 320, null, {timeout:5000});
    const narrow = await dimensions();
    assert.equal(narrow.clientWidth, narrow.scrollWidth);
    await zoomed.locator('[data-talk-trigger]').click();
    assert.match(await zoomed.locator('[data-buddy-live]').textContent(), /You stayed/);
    await zoomed.locator('.suggestion-link').click();
    assert.equal(zoomed.url(), origin + '/pricing/');
    zoomMeasurements = { actualBrowserZoom: '200%', normalWindow, narrow };
  } finally {
    await context.close();
  }
} finally {
  assert.equal(dirname(await realpath(profile)), await realpath(tmpdir()));
  await rm(profile, {recursive:true, force:true, maxRetries:4});
}
await save('headed-browser.json', { native, zoomMeasurements });
console.log('HTTP, browser recovery, screenshots, focus, interactions and runtime measurements recorded.');
