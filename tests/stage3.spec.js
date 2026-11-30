import { expect, test } from '@playwright/test';

// Stage 3 rescue, REASON.TXT, endings, persistence. Fake clock; reduced motion unless stated.
const KEY = 'buddy404.outcome';
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const scene = async (page) => (await state(page)).scene;
const talk = (page) => page.locator('[data-talk-trigger]');
const card = (page) => page.locator('[data-story-card]');
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
const fmt = (page, ms) => page.evaluate((t) => new Date(t).toTimeString().slice(0, 8), ms);

async function open(page, path = '/pricng', { motion = 'reduce', size = [1366, 768] } = {}) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const response = await page.goto(path);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  return response;
}

/** Talk through the story until `target` (the floppy beat is passed by its CRT action). */
async function toScene(page, target, beat = 0) {
  for (let i = 0; i < 50; i++) {
    const s = await state(page);
    if (s.scene === target && s.beat === beat) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else if (['rescue-ready', 'connection', 'memory'].includes(s.scene)) await page.locator('[data-story-skip]').click();
    else { await page.clock.runFor(700); await talk(page).click(); }
  }
  throw new Error(`did not reach ${target}`);
}

async function choose(page, ids) {
  for (const box of await page.locator('.bk-row input').all()) {
    const want = ids.includes(await box.getAttribute('value'));
    if ((await box.isChecked()) !== want) await box.click();
  }
}

async function backupAndReveal(page, ids) {
  await toScene(page, 'backup');
  await choose(page, ids);
  await page.getByRole('button', { name: 'Write backup' }).click();
  await page.clock.runFor(5000);
  await page.clock.runFor(700);
  await talk(page).click(); // Open REASON.TXT
  expect(await scene(page)).toBe('revelation');
}

test('rescue preparation: the physical floppy is offered only when the story asks for it', async ({ page }) => {
  await open(page);
  const hotspot = page.getByRole('button', { name: 'Select Buddy\'s backup disk' });
  await expect(hotspot).toHaveCount(0);
  await toScene(page, 'rescue-ready');
  await expect(talk(page)).toHaveText('Inspect connection');
  await expect(hotspot).toHaveCount(0);
  await toScene(page, 'rescue');
  await expect(page.locator('[data-buddy-dialogue]')).toContainText('See that floppy disk?');
  await expect(talk(page)).toHaveText('Select backup disk');
  await expect(hotspot).toBeVisible();
  await page.evaluate(() => { window.__floppy = []; document.addEventListener('buddy:floppy-requested', (e) => window.__floppy.push(e.detail)); });
  await hotspot.click();
  expect(await scene(page)).toBe('backup');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-floppy-state', 'selected');
  expect(await page.evaluate(() => window.__floppy)).toEqual([{ hotspot: 'floppy', input: 'pointer' }]);
  await expect(hotspot).toHaveCount(0); // a second click cannot return the disk mid-backup
  await expect(page.locator('.bk-row input').first()).toBeFocused();
  await expect(page.locator('[data-crt-interface] .bk-title').first()).toContainText('BUDDY BACKUP UTILITY');
});

test('the CRT action uses the same floppy event from the keyboard', async ({ page }) => {
  await open(page);
  await toScene(page, 'rescue');
  await page.evaluate(() => { window.__floppy = []; document.addEventListener('buddy:floppy-requested', (e) => window.__floppy.push(e.detail)); });
  await talk(page).focus();
  await page.keyboard.press('Enter');
  expect(await scene(page)).toBe('backup');
  expect(await page.evaluate(() => window.__floppy)).toEqual([{ hotspot: 'floppy', input: 'keyboard' }]);
});

test('capacity: exact 1,440 KB boundary, 1,520 KB overflow, empty selection and the personality warning', async ({ page }) => {
  await open(page);
  await toScene(page, 'backup');
  const status = page.locator('.bk-status');
  const write = page.locator('.bk-write');
  await expect(status).toHaveText('NOTHING SELECTED · CHOOSE AT LEAST ONE FILE');
  await expect(write).toBeDisabled();
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await expect(status).toHaveText('USED 1,040 KB OF 1,440 KB · FREE 400 KB');
  await expect(write).toBeEnabled();
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP']);
  await expect(status).toHaveText('OVER CAPACITY BY 80 KB · REMOVE A FILE TO WRITE THE DISK');
  await expect(write).toBeDisabled();
  expect((await state(page)).selection).toEqual(['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'VISITOR_0404.DAT']); // nothing removed silently
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'DIALUP.WAV', 'JOKES.TXT']);
  await expect(status).toHaveText('USED 1,440 KB OF 1,440 KB · FREE 0 KB');
  await expect(write).toHaveText('Write backup');
  await expect(page.locator('.bk-warn')).toBeHidden();
  await choose(page, ['FIRST_OWNER.BMP']);
  await expect(page.locator('.bk-warn')).toContainText('Without PERSONALITY.SYS, Buddy stays offline.');
  await expect(write).toBeEnabled(); // PERSONALITY.SYS is never mandatory
  await choose(page, []);
  await expect(write).toBeDisabled();
  expect(await scene(page)).toBe('backup');
});

test('previews: one meaningful memory per file, Buddy reacts only on opening it, focus returns', async ({ page }) => {
  await open(page);
  await toScene(page, 'backup');
  const live = page.locator('[data-buddy-live]');
  const before = await live.textContent();
  await choose(page, ['JOKES.TXT']);
  await expect(live).toHaveText(before); // no Buddy line per checkbox
  const { timeline } = await state(page);
  await page.getByRole('button', { name: 'View VISITOR_0404.DAT' }).click();
  await expect(card(page)).toContainText(`ARRIVED ....... ${await fmt(page, timeline.arrival)}`);
  await expect(card(page)).toContainText('Oh. You want to keep this visit?');
  await expect(card(page)).not.toContainText('/pricng'); // no pathname in the memory file
  await expect(live).toContainText('VISITOR_0404.DAT');
  await page.getByRole('button', { name: 'BACK TO FILES' }).click();
  await expect(page.getByRole('button', { name: 'View VISITOR_0404.DAT' })).toBeFocused();
  for (const id of ['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'FIRST_BOOT.LOG', 'DIALUP.WAV', 'JOKES.TXT']) {
    await page.getByRole('button', { name: `View ${id}` }).click();
    await expect(card(page).locator('.bk-reaction')).toContainText('BUDDY:');
    await page.getByRole('button', { name: 'BACK TO FILES' }).click();
  }
  expect((await state(page)).selection).toEqual(['JOKES.TXT']);
});

test('confirmation freezes the selection once, copies (fictionally) and offers REASON.TXT without a timer', async ({ page }) => {
  const downloads = [];
  page.on('download', (d) => downloads.push(d));
  await open(page, '/pricng', { motion: 'no-preference' });
  await toScene(page, 'backup');
  await choose(page, ['PERSONALITY.SYS', 'JOKES.TXT']);
  await page.evaluate(() => { window.__steps = 0; window.addEventListener('buddy:stay-requested', () => window.__steps++); });
  await page.locator('.bk-write').evaluate((b) => { b.click(); b.click(); b.click(); }); // triple activation
  expect(await page.evaluate(() => window.__steps)).toBe(1);
  expect(await scene(page)).toBe('copying');
  expect(await stored(page)).toMatchObject({ schemaVersion: 1, completedEnding: 'C', selectedMemoryIds: ['PERSONALITY.SYS', 'JOKES.TXT'], hasCompletedRescue: true, revealed: false });
  await expect(talk(page)).toBeHidden();
  await expect(card(page)).toContainText('COPYING 1 OF 2 · PERSONALITY.SYS');
  await page.clock.runFor(450);
  await expect(card(page)).toContainText('COPYING 2 OF 2 · JOKES.TXT');
  await page.clock.runFor(450);
  await expect(card(page)).toContainText('BACKUP COMPLETE');
  await expect(card(page)).toContainText('RECOVERED SYSTEM LOG: REASON.TXT');
  await expect(talk(page)).toHaveText('Open REASON.TXT');
  await page.clock.runFor(10 * 60_000);
  expect(await scene(page)).toBe('copying');
  expect(downloads).toEqual([]);
});

test('REASON.TXT: Buddy answered Y one second before arrival; the trace time is the real one', async ({ page }) => {
  await open(page);
  await toScene(page, 'conversation', 2);
  await talk(page).click();
  const power = page.getByRole('button', { name: 'Monitor power' });
  await power.click(); // standby pauses the trace: it completes later than arrival + 20 s
  await page.clock.runFor(40_000);
  await power.click();
  await page.clock.runFor((await state(page)).traceRemaining);
  expect(await scene(page)).toBe('disturbance');
  await backupAndReveal(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  const s = await state(page);
  expect(s.timeline.intervention).toBe(s.timeline.arrival - 1000);
  expect(s.traceCompletedAt).toBeGreaterThan(s.timeline.traceComplete);
  const text = await card(page).innerText();
  expect(text).toContain('WARNING:\nPROTECTING THIS CONNECTION\nRISKS PERMANENT DECOMMISSION.\n\nCONTINUE? [Y/N]\n> Y');
  expect(text).toContain(`Y PRESSED BY BUDDY: ${await fmt(page, s.timeline.intervention)}`);
  expect(text).toContain(`VISITOR ARRIVED: ${await fmt(page, s.timeline.arrival)}`);
  expect(text).toContain(`TRACE COMPLETE: ${await fmt(page, s.traceCompletedAt)}`);
  await expect(card(page).locator('input, button')).toHaveCount(0); // the visitor never answers Y
  await page.clock.runFor(30 * 60_000);
  expect(await scene(page)).toBe('revelation'); // unlimited reading time
  await expect(talk(page)).toHaveText('Close REASON.TXT');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-floppy-state', 'resting');
});

for (const [ids, letter, mood, led, title] of [
  [['PERSONALITY.SYS', 'VISITOR_0404.DAT'], 'b', 'morning', 'restored', '404 · Page not found'],
  [['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'FIRST_BOOT.LOG', 'DIALUP.WAV'], 'c', 'morning', 'restored', '404 · Page not found'],
  [['FIRST_OWNER.BMP', 'JOKES.TXT'], 'd', 'silent', 'normal', '404 · Page not found'],
]) {
  test(`ending ${letter.toUpperCase()} from ${ids.join(' + ')}`, async ({ page }) => {
    await open(page);
    await backupAndReveal(page, ids);
    await talk(page).click();
    expect(await scene(page)).toBe(`ending-${letter}`);
    const stage = page.locator('#room-stage');
    await expect(stage).toHaveAttribute('data-lighting', mood);
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', led);
    await expect(card(page)).toContainText(title);
    await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
    await expect(page.getByRole('link', { name: 'Did you mean /pricing/?' })).toBeVisible(); // the genuine route survives every ending
    await expect(page).toHaveTitle('404 – Not Found');
    await expect(page.getByRole('heading', { name: '404: NOT FOUND' })).toHaveCount(1);
    expect((await stored(page)).completedEnding).toBe(letter.toUpperCase());
    const dialogue = page.locator('[data-buddy-dialogue]');
    if (letter === 'd') {
      await expect(stage).toHaveAttribute('data-ghost', 'true');
      await expect(page.locator('[data-dialogue-line]')).toBeHidden(); // silence: no speaking Buddy
      await expect(page.locator('.buddy-display__face')).toHaveCSS('visibility', 'hidden');
      await expect(card(page)).toContainText('FIRST_OWNER.BMP');
      await expect(card(page).locator('.bk-saved li')).toHaveText(ids);
      await expect(card(page)).toContainText('PERSONALITY.SYS — NOT RECOVERED');
      await page.reload();
      await expect(card(page).locator('.bk-saved li')).toHaveText(ids);
    } else {
      await page.clock.runFor(1000); // wakes from the disk
      await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'happy');
      await expect(dialogue).toHaveText(letter === 'b' ? "...Hello? Oh. It's you. You stayed." : "Hello, stranger! I'm Buddy. Can I help you find your way home?");
    }
  });
}

test('Ending A only for an explicit departure during the attack; early leavers and reloads record nothing', async ({ page }) => {
  await open(page);
  for (const target of ['opening', 'conversation', 'disturbance', 'evergreen', 'warning']) {
    await page.goto('/pricng?fresh');
    await page.waitForFunction(() => window.BUDDY_STORY);
    if (target !== 'opening') await toScene(page, target);
    await page.getByRole('link', { name: 'Return home' }).click();
    await expect(page).toHaveURL('http://127.0.0.1:4040/');
    expect(await stored(page)).toBeNull();
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_STORY);
    expect(await scene(page)).toBe('opening');
  }
  await toScene(page, 'decision');
  await page.reload(); // refreshing is not leaving Buddy
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await stored(page)).toBeNull();
  await toScene(page, 'decision');
  await page.getByRole('link', { name: 'Return home', exact: true }).click({ modifiers: ['Control'] }); // new tab: not a departure
  expect(await stored(page)).toBeNull();
  const [response] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: 'Return home' }).click()]);
  expect(response.status()).toBe(200);
  expect(await stored(page)).toEqual({ schemaVersion: 1, completedEnding: 'A', selectedMemoryIds: [], hasCompletedRescue: false });
  expect((await page.goto('/a/b/c')).status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await state(page)).toMatchObject({ scene: 'returning', ending: 'A' });
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'dim');
  await expect(card(page)).toContainText(['LAST OPERATION: SUCCESSFUL', 'VISITOR ROUTED HOME SAFELY.', 'BUDDY: OFFLINE.'].join(String.fromCharCode(10)));
  await expect(card(page)).toContainText('404 · Page not found');
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
});

test('a committed backup is not overwritten by leaving afterwards', async ({ page }) => {
  await open(page);
  await toScene(page, 'backup');
  await page.getByRole('link', { name: 'Return home' }).click(); // leaving during selection = Ending A
  expect((await stored(page)).completedEnding).toBe('A');
  await page.goto('/pricng?fresh');
  await page.waitForFunction(() => window.BUDDY_STORY);
  await toScene(page, 'backup');
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await page.locator('.bk-write').click();
  expect((await state(page)).attackActive).toBe(false);
  await page.getByRole('link', { name: 'Return home' }).click();
  expect((await stored(page)).completedEnding).toBe('B');
});

test('returning visitors B and C get their opening; replay clears only Buddy\'s record', async ({ page }) => {
  await open(page);
  for (const [record, line, expression] of [
    [{ schemaVersion: 1, completedEnding: 'B', selectedMemoryIds: ['PERSONALITY.SYS', 'VISITOR_0404.DAT'], hasCompletedRescue: true }, 'You came back. I remember you.', 'happy'],
    [{ schemaVersion: 1, completedEnding: 'C', selectedMemoryIds: ['PERSONALITY.SYS'], hasCompletedRescue: true }, "Hello, stranger! I'm Buddy. Can I help you find your way home?", 'happy'],
  ]) {
    await page.evaluate(([k, v]) => { localStorage.setItem(k, v); localStorage.setItem('unrelated', 'keep'); }, [KEY, JSON.stringify(record)]);
    expect((await page.goto('/pricng')).status()).toBe(404);
    await page.waitForFunction(() => window.BUDDY_STORY);
    await page.clock.runFor(1000);
    expect(await scene(page)).toBe('returning');
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText(line);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', expression);
    await expect(card(page)).toContainText('404 · Page not found');
    for (const link of [page.getByRole('link', { name: 'Return home' }), page.getByRole('link', { name: 'Did you mean /pricing/?' })]) await expect(link).toBeInViewport();
    await expect(talk(page)).toHaveText('Replay story');
    await expect(talk(page)).toBeInViewport();
  }
  await talk(page).click();
  expect(await state(page)).toMatchObject({ scene: 'opening', ending: null });
  expect(await page.evaluate((k) => [localStorage.getItem(k), localStorage.getItem('unrelated')], KEY)).toEqual([null, 'keep']);
  await expect(talk(page)).toHaveText('Stay with Buddy');
});

test('?fresh clears only Buddy\'s record, once, and never reaches route matching', async ({ page }) => {
  await open(page);
  await page.evaluate((k) => { localStorage.setItem(k, JSON.stringify({ schemaVersion: 1, completedEnding: 'A', selectedMemoryIds: [], hasCompletedRescue: false })); localStorage.setItem('unrelated', 'keep'); }, KEY);
  expect((await page.goto('/pricng?fresh&secret=1#x')).status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await scene(page)).toBe('opening');
  await expect(page).toHaveURL(/\/pricng\?secret=1#x$/);
  expect(await page.evaluate((k) => [localStorage.getItem(k), localStorage.getItem('unrelated')], KEY)).toEqual([null, 'keep']);
  await expect(page.getByRole('link', { name: 'Did you mean /pricing/?' })).toHaveAttribute('href', '/pricing/');
  expect(await page.locator('[data-requested-path]').textContent()).toBe('/pricng');
});

test('invalid saved data falls back to the normal opening and removes only the bad record', async ({ page }) => {
  await open(page);
  for (const bad of ['{nope', JSON.stringify({ schemaVersion: 9, completedEnding: 'B' }), JSON.stringify({ schemaVersion: 1, completedEnding: 'B', selectedMemoryIds: ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP'], hasCompletedRescue: true })]) {
    await page.evaluate(([k, v]) => { localStorage.setItem(k, v); localStorage.setItem('unrelated', 'keep'); }, [KEY, bad]);
    await page.goto('/nope');
    await page.waitForFunction(() => window.BUDDY_STORY);
    expect(await scene(page)).toBe('opening');
    expect(await page.evaluate((k) => [localStorage.getItem(k), localStorage.getItem('unrelated')], KEY)).toEqual([null, 'keep']);
  }
});

test('blocked storage: the whole rescue still plays and navigation still works', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  await open(page, '/pricng?fresh');
  await backupAndReveal(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await talk(page).click();
  expect(await scene(page)).toBe('ending-b');
  const [response] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: 'Return home' }).click()]);
  expect(response.status()).toBe(200);
});

test('standby keeps the selection and settles a copy in progress', async ({ page }) => {
  await open(page, '/pricng', { motion: 'no-preference' });
  await toScene(page, 'backup');
  await choose(page, ['PERSONALITY.SYS', 'FIRST_BOOT.LOG', 'JOKES.TXT']);
  const power = page.getByRole('button', { name: 'Monitor power' });
  await power.click();
  await expect(card(page)).toBeHidden();
  await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible();
  await power.click();
  expect((await state(page)).selection).toEqual(['PERSONALITY.SYS', 'FIRST_BOOT.LOG', 'JOKES.TXT']);
  await expect(page.locator('.bk-status')).toHaveText('USED 640 KB OF 1,440 KB · FREE 800 KB');
  await page.locator('.bk-write').click();
  await power.click(); // mid-copy
  await page.clock.runFor(10_000);
  await power.click();
  expect(await state(page)).toMatchObject({ scene: 'copying', copyDone: true });
  await expect(card(page)).toContainText('BACKUP COMPLETE');
  await expect(talk(page)).toHaveText('Open REASON.TXT');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
});

test('mobile rescue: single shared action, readable utility, 44 px targets, selection survives resizing', async ({ page }) => {
  await open(page, '/pricng', { size: [360, 740] });
  await toScene(page, 'rescue');
  const control = page.getByRole('button', { name: 'Select backup disk', exact: true });
  await expect(control).toBeVisible();
  await control.click();
  expect(await scene(page)).toBe('backup');
  await expect(control).toBeHidden();
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP']);
  const utility = page.locator('[data-safety-mount] .bk');
  await expect(utility).toBeVisible();
  for (const target of await page.locator('[data-safety-mount] .bk-row, [data-safety-mount] .bk-view').all()) {
    expect((await target.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  expect(await utility.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(20);
  for (const [w, h] of [[320, 568], [390, 844], [1917, 918], [360, 740]]) {
    await page.setViewportSize({ width: w, height: h });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await state(page)).selection).toEqual(['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'VISITOR_0404.DAT']);
    await expect(page.locator('.bk-status')).toHaveText('OVER CAPACITY BY 80 KB · REMOVE A FILE TO WRITE THE DISK');
    await expect(page.locator('[data-story-card]')).toHaveCount(1);
  }
});

test('keyboard only: opening to Ending B without a pointer', async ({ page }) => {
  await open(page);
  await talk(page).focus();
  for (let i = 0; i < 50 && (await scene(page)) !== 'backup'; i++) {
    const current = await state(page);
    if (current.interruptReady) await page.clock.runFor(current.traceRemaining);
    else if (current.screen === '11') { await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); }
    else if (current.screen === '13') { await expect(page.locator('[data-story-skip]')).toBeFocused(); await page.keyboard.press('Enter'); }
    else { await page.clock.runFor(700); await page.keyboard.press('Enter'); }
  }
  await expect(page.locator('.bk-row input').first()).toBeFocused(); // PERSONALITY.SYS
  await page.keyboard.press('Space');
  for (let i = 0; i < 15; i++) { // Tab through rows to VISITOR_0404.DAT
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement.value === 'VISITOR_0404.DAT')) break;
  }
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab'); // its VIEW
  await page.keyboard.press('Tab'); // WRITE BACKUP
  await expect(page.locator('.bk-write')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(talk(page)).toBeFocused();
  await page.clock.runFor(700);
  await page.keyboard.press('Enter'); // Open REASON.TXT
  await page.clock.runFor(700);
  await page.keyboard.press('Enter'); // Close REASON.TXT
  expect(await scene(page)).toBe('ending-b');
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Return home' })).toBeFocused();
});

for (const module of ['backup.js', 'rescue-cards.js']) {
  test(`static recovery survives an unavailable ${module}`, async ({ page }) => {
    await page.route(`**/assets/js/${module}`, (route) => route.abort());
    expect((await page.goto('/a/b/c')).status()).toBe(404);
    await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible({ timeout: 2000 });
    await expect(talk(page)).toBeHidden();
  });
}
