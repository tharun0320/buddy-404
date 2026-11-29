import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:4040';
const evidence = 'references/analysis/stage1o';
const views = [[1024,576],[1280,720],[1366,768],[1366,650],[1440,900],[1536,864],[1917,918],[1920,1080],[2560,1080],
  [320,568],[360,740],[375,667],[390,844],[430,932],[768,1024],[844,390]];
const retain = new Set(['1366x768','1920x1080','320x568','360x740','390x844']);
const sha = (data) => createHash('sha256').update(data).digest('hex').toUpperCase();
await mkdir(evidence, { recursive:true });
const manifest = JSON.parse(await readFile('references/asset-manifest.json', 'utf8'));
const { masterReference:m, stage1bRoomBasePlate:p } = manifest;
const expected = [
  [m.lockedPngPath,m.lockedPngSha256], [m.originalSourcePath,m.originalSourceSha256],
  [p.losslessCleanPngPath,p.losslessCleanPngSha256], [p.productionAssetPath,p.productionAssetSha256],
  ...['site/assets/objects/floppy-disk.webp','site/assets/artwork/desk-patch-floppy.webp']
    .map((name) => [name,manifest.stage1hFloppy.assets[name].sha256]),
];
const artwork = [];
for (const [path,hash] of expected) {
  const actual = sha(await readFile(path));
  assert.equal(actual, hash, path);
  artwork.push({path, sha256:actual});
}
const http = [];
const missing = ['/pricng','/abut','/contat','/nope','/a/b/c','/some/unknown/deep/path','/%ZZ','/%E0%A4%A','/'+'x'.repeat(8192),
  '/%3Cspan%20data-audit%3D%221%22%3E'];
const doc = sha(await readFile('site/404.html'));
async function direct(path, status, mime = 'text/html') {
  for (const method of ['GET','HEAD']) {
    const response = await fetch(origin + path, { method, redirect:'manual' });
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get('location'), null, path);
    assert.ok(response.headers.get('content-type').startsWith(mime), path);
    assert.equal(data.length, method === 'HEAD' ? 0 : +response.headers.get('content-length'), path);
    if (status === 404 && method === 'GET') assert.equal(sha(data), doc, path);
    http.push({path:path.length < 100 ? path : '8,192-character missing segment', method, status, mime:response.headers.get('content-type'), bytes:data.length, location:null});
  }
}
for (const path of ['/','/about/','/pricing/','/contact/']) await direct(path, 200);
for (const path of missing) await direct(path, 404);
const metrics = [];
const screenshots = (page,name,directory=evidence) => page.screenshot({path:join(directory,name+'.png')});
const assetTypes = {css:'text/css',js:'application/javascript',woff2:'font/woff2',svg:'image/svg+xml',ico:'image/x-icon',webp:'image/webp'};
const assets = new Set();
const issues = [];
async function open(page, path='/pricng') {
  const response = await page.goto(origin + path);
  assert.equal(response.status(), 404);
  assert.equal(response.request().redirectedFrom(), null);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.crt-room-base').evaluate((image) => image.decode());
}
function watch(page) {
  page.on('pageerror', (error) => issues.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404 (Not Found)')) issues.push(message.text());
  });
  page.on('response', (response) => {
    if (response.request().resourceType() === 'document') return;
    const url = new URL(response.url());
    if (url.origin !== origin || response.status() !== 200) issues.push(response.status() + ' ' + url.href);
    else assets.add(url.pathname);
  });
  page.on('requestfailed', (request) => { if (request.failure()?.errorText !== 'net::ERR_ABORTED') issues.push(request.url()); });
}
const viewData = (page) => page.evaluate(() => {
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  const stage = box('#room-stage');
  const controls = box('[data-room-controls]');
  const glass = box('.crt-screen-viewport');
  const scale = stage.width/1024;
  const panel = document.querySelector('#recovery');
  const dialogue = document.querySelector('[data-dialogue-line]');
  const targets = [...panel.querySelectorAll('a, button')].filter((element) => element.getClientRects().length);
  const targetHits = targets.map((element) => {
    const r = element.getBoundingClientRect();
    const x = r.left + r.width/2;
    const y = r.top + r.height/2;
    return element.contains(document.elementFromPoint(x,y));
  });
  return {
    width:innerWidth, height:innerHeight, horizontalOverflow:document.documentElement.scrollWidth > document.documentElement.clientWidth,
    aspect:stage.width/stage.height, sharedCamera:['x','y','width','height'].every((key) => stage[key] === controls[key]),
    aperture:[(glass.left-stage.left)/scale,(glass.top-stage.top)/scale,glass.width/scale,glass.height/scale].map(Math.round),
    terminalInGlass:!!panel.closest('.crt-screen-viewport'), dialogueInGlass:!!dialogue.closest('.crt-screen-viewport'),
    panelFonts:getComputedStyle(panel).fontSize, dialogueFont:getComputedStyle(dialogue).fontSize,
    dialogueFits:dialogue.scrollHeight <= dialogue.clientHeight,
    minimumTarget:Math.min(...targets.map((element) => Math.min(element.offsetHeight,element.offsetWidth))),
    pointerHits:targetHits.filter(Boolean).length, targets:targetHits.length,
    homeBottom:Math.round(box('[data-home-link]').bottom), suggestionBottom:Math.round(box('.suggestion-link').bottom),
    visibleRoom:Math.round(box('.scene').height),
  };
});
const browser = await chromium.launch({channel:'msedge'});
try {
  for (const [index,[width,height]] of views.entries()) {
    const touch = index >= 9;
    const context = await browser.newContext({ viewport:{width,height}, isMobile:touch, hasTouch:touch, reducedMotion:'reduce' });
    const page = await context.newPage();
    watch(page);
    await open(page);
    const values = await viewData(page);
    metrics.push(values);
    assert.equal(values.terminalInGlass,!touch, width+'x'+height);
    assert.equal(values.sharedCamera,true);
    assert.ok(Math.abs(values.aspect-16/9) < 0.001);
    assert.deepEqual(values.aperture,[378,137,292,217]);
    assert.equal(values.horizontalOverflow,false);
    if (touch) assert.ok(values.minimumTarget >= 44);
    else assert.equal(values.targets, values.pointerHits, JSON.stringify(values));
    if (width === 320 || width === 360) assert.ok(values.homeBottom <= height && values.suggestionBottom <= height, JSON.stringify(values));
    const label = width+'x'+height;
    if (retain.has(label)) await screenshots(page,label);
    else await screenshots(page,'buddy-stage1o-'+label,tmpdir());
    await context.close();
  }
  const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  watch(page);
  await open(page,'/nope');
  assert.equal(await page.locator('[data-fallback-note]').textContent(),'Could not match. See directory.');
  assert.equal(await page.locator('[data-suggestions] a').count(),0);
  await screenshots(page,'unknown-route');
  await open(page);
  await page.locator('.crt-screen-viewport').screenshot({path:join(evidence,'pricing-in-glass.png')});
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('[data-home-link]').evaluate((el) => document.activeElement === el),true);
  await screenshots(page,'keyboard-focus');
  const lineStats = [];
  for (let i=1; i<=3; i++) {
    await page.locator('[data-talk-trigger]').click();
    const v = await viewData(page);
    assert.ok(v.dialogueFits, JSON.stringify(v));
    assert.equal(v.targets,v.pointerHits, JSON.stringify(v));
    assert.equal(await page.locator('.scene, #room-stage, .crt-screen-viewport').evaluateAll(
      (layers) => layers.every((el) => el.scrollTop === 0 && el.scrollLeft === 0),
    ),true);
    lineStats.push({beat:i,...v});
    await screenshots(page,'conversation-'+i);
  }
  await page.getByRole('button',{name:'Monitor power'}).click();
  assert.equal(await page.locator('.crt-interface a').count(),0);
  assert.equal(await page.locator('[data-recovery-status]').isVisible(),true);
  await screenshots(page,'standby');
  await page.getByRole('button',{name:'Monitor power'}).click();
  assert.match(await page.locator('[data-buddy-dialogue]').textContent(),/^Thanks for stopping by/);
  await screenshots(page,'restored');
  for (const [width,height] of [[1024,576],[1280,720],[1366,650],[1440,900],[1536,864],[1917,918],[1920,1080],[2560,1080],[320,568],[390,844],[430,932],[768,1024],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(({width:w,height:h}) => {
      const panelInGlass = w >= 960 && h >= 560 && w > h;
      const lineInGlass = panelInGlass || (w >= 390 && h >= 600 && h > w);
      return Boolean(document.querySelector('#recovery').closest('.crt-screen-viewport')) === panelInGlass &&
        Boolean(document.querySelector('[data-dialogue-line]').closest('.crt-screen-viewport')) === lineInGlass;
    }, {width,height});
    const v = await viewData(page);
    assert.equal(v.horizontalOverflow,false);
    if (v.dialogueInGlass) assert.ok(v.dialogueFits, JSON.stringify(v));
    if (width === 390) await screenshots(page,'conversation-mobile-390');
  }
  const focusedHome = page.locator('[data-home-link]');
  await focusedHome.focus();
  const widths = Array.from({length:20}, (_,i) => 1366 - 52*i);
  const resizeSteps = [...widths, ...widths.toReversed()];
  for (const width of resizeSteps) {
    await page.setViewportSize({width,height:768});
    await page.waitForFunction((w) => {
      const panel = document.querySelector('#recovery');
      const fits = w >= 960;
      return Boolean(panel.closest('.crt-screen-viewport')) === fits &&
        panel.contains(document.activeElement) &&
        document.documentElement.scrollWidth === document.documentElement.clientWidth;
    },width);
    assert.match(await page.locator('[data-buddy-dialogue]').textContent(),/^Thanks for stopping by/);
  }
  await page.setViewportSize({width:1366,height:768});
  const cdp = await page.context().newCDPSession(page);
  const ax = (await cdp.send('Accessibility.getFullAXTree')).nodes
    .filter((node) => !node.ignored && ['heading','link','button','navigation','main'].includes(node.role?.value))
    .map((node) => [node.role.value,node.name?.value]);

  const nojs = await browser.newPage({javaScriptEnabled:false,viewport:{width:1366,height:768},reducedMotion:'reduce'});
  watch(nojs);
  await open(nojs,'/a/b/c');
  assert.equal(await nojs.locator('[data-buddy-face-slot] img').isVisible(),true);
  assert.equal(await nojs.locator('[data-talk-trigger]').isVisible(),false);
  await screenshots(nojs,'javascript-disabled');
  for (const path of ['/about/','/pricing/','/contact/','/']) {
    await open(nojs,'/a/b/c');
    await nojs.locator('.recovery a[href="'+path+'"]').click();
    assert.equal(nojs.url(),origin+path);
  }

  for (const path of [...assets].sort()) await direct(path,200,assetTypes[path.split('.').at(-1)]);
  assert.deepEqual(issues,[]);
  await writeFile(join(evidence,'browser-and-http.json'),JSON.stringify({edge:browser.version(),artwork,http,metrics,lineStats,resizeSteps:resizeSteps.length,ax,issues},null,2)+'\n');
} finally {
  await browser.close();
}

const headed = await chromium.launch({
  channel:'msedge',headless:false,args:['--window-position=0,0','--window-size=1933,1059','--force-device-scale-factor=1'],
});
let native;
try {
  const ctx = await headed.newContext({viewport:null,reducedMotion:'reduce'});
  const page = await ctx.newPage();
  await open(page);
  const cdp = await ctx.newCDPSession(page);
  const {windowId,bounds} = await cdp.send('Browser.getWindowForTarget');
  const initial = await page.evaluate(() => ({w:innerWidth,h:innerHeight}));
  await cdp.send('Browser.setWindowBounds',{windowId,bounds:{
    left:-8,top:0,width:bounds.width+1917-initial.w,height:bounds.height+918-initial.h,
  }});
  await page.waitForFunction(() => innerWidth===1917 && innerHeight===918,null,{timeout:5000});
  native = await page.evaluate(() => ({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,screen:[screen.width,screen.height]}));
  await screenshots(page,'laptop-1917x918');
} finally { await headed.close(); }

const profile = await mkdtemp(join(tmpdir(),'buddy-stage1o-zoom-'));
let zoom;
try {
  await mkdir(join(profile,'Default'));
  await writeFile(join(profile,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:{x:Math.log(2)/Math.log(1.2)}}}));
  const ctx = await chromium.launchPersistentContext(profile,{
    channel:'msedge',headless:false,viewport:null,reducedMotion:'reduce',
    args:['--window-size=1366,1040','--force-device-scale-factor=1'],
  });
  try {
    const page = ctx.pages()[0];
    await open(page);
    zoom = await page.evaluate(() => ({
      width:innerWidth,height:innerHeight,client:document.documentElement.clientWidth,
      scroll:document.documentElement.scrollWidth,dpr:devicePixelRatio,pinch:visualViewport.scale,
    }));
    assert.equal(zoom.dpr,2);
    assert.equal(zoom.pinch,1);
    assert.equal(zoom.client,zoom.scroll);
    await page.locator('.suggestion-link').evaluate((link) => {
      window.scrollBy(0, Math.max(0,link.getBoundingClientRect().bottom-innerHeight+16));
    });
    const cdp = await ctx.newCDPSession(page);
    const capture = await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
    await writeFile(join(evidence,'zoom-200.png'),Buffer.from(capture.data,'base64'));
    await page.locator('.suggestion-link').click();
    assert.equal(page.url(),origin+'/pricing/');
  } finally { await ctx.close(); }
} finally {
  assert.equal(dirname(await realpath(profile)),await realpath(tmpdir()));
  await rm(profile,{recursive:true,force:true,maxRetries:4});
}
await writeFile(join(evidence,'headed.json'),JSON.stringify({native,zoom},null,2)+'\n');
console.log('Verified '+views.length+' viewports, '+http.length+' direct HTTP responses, six artwork hashes, CRT interactions, native capture and browser zoom.');
