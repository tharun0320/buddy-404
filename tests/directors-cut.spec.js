import { expect, test } from '@playwright/test';

const talk = (page) => page.locator('[data-talk-trigger]');
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const dialogue = (page) => page.locator('[data-buddy-dialogue]');
async function open(page, path = '/pricng?fresh', size = [1366, 768], status = 404) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: size[0], height: size[1] });
  expect((await page.goto(path)).status()).toBe(status);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
}

test('screens 01–04 keep real recovery and present three deliberate introductory beats', async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle('404 – Not Found');
  await expect(talk(page)).toHaveText('Stay with Buddy');
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
  await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
  expect((await state(page)).screen).toBe('01');
  await page.clock.runFor(25_000);
  expect((await state(page)).screen).toBe('01');
  for (const [id, copy, action] of [
    ['02', "You stayed? Most people leave before I finish blinking.", 'Who are you?'],
    ['03', "I'm Buddy. I've been here since 1995. My last update came on a floppy disk.", 'What do you do here?'],
    ['04', 'I help lost visitors find their way home. I leave the lamp on, just in case someone takes a wrong turn.', "That's nice, Buddy."],
  ]) {
    await talk(page).click();
    expect((await state(page)).screen).toBe(id);
    await expect(dialogue(page)).toHaveText(copy);
    await expect(talk(page)).toHaveText(action);
    await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
    await expect(page).toHaveTitle('404 – Not Found');
    await expect(page.getByRole('heading', { name: '404: NOT FOUND' })).toHaveCount(1);
    await page.clock.runFor(25_000);
    expect((await state(page)).screen).toBe(id);
  }
});

async function advanceTo(page, screen) {
  for (let i = 0; i < 24; i++) {
    const s = await state(page);
    if (s.screen === screen) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else {
      await page.clock.runFor(700);
      await talk(page).click();
    }
  }
  throw new Error('Did not reach screen ' + screen);
}

test('screens 05–10 have one fictional recovery, one warning and one decision', async ({ page }) => {
  await open(page);
  await advanceTo(page, '04');
  await talk(page).click();
  await expect(talk(page)).toHaveText('Checking connection...');
  const waiting = await state(page);
  await page.clock.runFor(waiting.traceRemaining - 1);
  expect((await state(page)).screen).toBe('04');
  await page.clock.runFor(1);
  const card = page.locator('[data-story-card]');
  const beats = [
    ['05', "Wait... That's not supposed to happen.", "What's Evergreen?", 'INCOMING CONNECTION: EVERGREEN'],
    ['06', null, 'Open recovered page', 'Free has never been more affordable.'],
    ['07', "Don't click that! It made the whole page up. It's charging you for being free.", 'Why would it do that?', null],
    ['08', null, 'Buddy?', 'ACTION: PERMANENT DECOMMISSION'],
    ['09', "I need to tell you something... I'm sorry. I can't remember.", "It's okay, Buddy.", null],
    ['10', "You should go home now. The real pages still work. Don't save me.", 'Help Buddy', null],
  ];
  for (const [id, line, action, text] of beats) {
    await page.clock.runFor(700);
    expect((await state(page)).screen).toBe(id);
    await expect(talk(page)).toHaveText(action);
    if (line) await expect(dialogue(page)).toHaveText(line);
    else await expect(page.locator('[data-dialogue-line]')).toBeHidden();
    if (text) await expect(card).toContainText(text);
    else await expect(card).toBeHidden();
    await expect(page).toHaveTitle('404 – Not Found');
    await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
    if (id !== '10') await talk(page).click();
  }
  await expect(page).toHaveURL(/\/pricng$/);
});

test('screens 11–15 integrate both optional games and the physical floppy', async ({ page }) => {
  await open(page);
  await advanceTo(page, '11');
  await expect(dialogue(page)).toHaveText("Okay. First, we need to get Evergreen off my connection. See that telephone? Apparently, I'm still on dial-up. Don't laugh.");
  await page.locator('[data-room-controls] .room-hotspot--telephone .room-hotspot__shape').click();
  expect((await state(page)).screen).toBe('12');
  await expect(page).toHaveTitle('404 – Not Found');
  await expect(page.getByRole('status')).toContainText('EVERGREEN LINE: CONNECTED');
  await talk(page).click();
  await expect(page.getByRole('status')).toContainText('EVERGREEN LINE: DISCONNECTED');
  await expect(dialogue(page)).toHaveText("Ha! Let's see it hallucinate without an internet connection.");
  await expect(talk(page)).toHaveText('Repair memory');
  await talk(page).click();
  expect((await state(page)).screen).toBe('13');
  await expect(page).toHaveTitle('404 – Not Found');
  const blocks = page.locator('[data-memory-block]');
  await expect(blocks).toHaveCount(36);
  await expect(dialogue(page)).toHaveText("Some of my memory is damaged. Could you fix those blocks? I'd do it myself, but... no hands.");
  await expect(page.getByRole('status')).toHaveText('0 / 6 blocks repaired');
  await blocks.nth(0).click();
  await blocks.nth(2).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('1 / 6 blocks repaired');
  for (const index of [9, 13, 22, 28, 33]) await blocks.nth(index).click();
  await expect(page.getByRole('status')).toContainText('MEMORY RECOVERED');
  await expect(dialogue(page)).toHaveText("Wow. You're better than my entire IT department.");
  await expect(talk(page)).toHaveText('Create backup');
  await talk(page).click();
  expect((await state(page)).screen).toBe('14');
  await expect(talk(page)).toHaveText('Select backup disk');
  await talk(page).click();
  expect((await state(page)).screen).toBe('15');
  await expect(page).toHaveTitle('404 – Not Found');
  await expect(page.getByRole('checkbox')).toHaveCount(6);
  await writeBackup(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await expect(page).toHaveTitle('404 – Not Found');
  await talk(page).click();
  expect(await state(page)).toMatchObject({ screen: '17B', ending: 'B', repairedCount: 6, lineDisconnected: true });
  await expect(page).toHaveTitle('404 – Not Found');
});

test('skipping both optional games reaches the same mobile backup without credit for repairs', async ({ page }) => {
  await open(page, '/pricng?fresh', [360, 740]);
  await advanceTo(page, '11');
  await page.getByRole('button', { name: 'Skip to memory repair' }).click();
  expect((await state(page)).screen).toBe('13');
  await expect(page.locator('[data-memory-block]')).toHaveCount(36);
  for (const button of await page.locator('[data-memory-block]').all()) {
    const size = await button.boundingBox();
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'Skip repair' }).click();
  await expect(dialogue(page)).toHaveText("See that floppy disk? My whole life, and only 1.44 megabytes. We didn't have cloud storage back then. Just optimism.");
  await expect(page.getByRole('button', { name: 'Select backup disk', exact: true })).toHaveCount(1);
  await talk(page).click();
  expect(await state(page)).toMatchObject({ screen: '15', selection: [], committed: false, repairedCount: 0 });
});

async function writeBackup(page, ids) {
  for (const id of ids) await page.locator('.bk-row input[value="' + id + '"]').check();
  await page.getByRole('button', { name: 'Write backup', exact: true }).click();
  await expect(page.locator('[data-story-card]')).toContainText('RECOVERED SYSTEM LOG: REASON.TXT');
  expect((await state(page)).screen).toBe('15');
  await talk(page).click();
  expect((await state(page)).screen).toBe('16');
}

test('screen 16 reveals the real paused trace and screen 17 reflects the committed choice', async ({ page }) => {
  await open(page);
  await advanceTo(page, '04');
  await talk(page).click();
  const power = page.getByRole('button', { name: 'Monitor power', exact: true });
  await power.click();
  await page.clock.runFor(30_000);
  await power.click();
  await advanceTo(page, '11');
  await page.getByRole('button', { name: 'Skip to memory repair' }).click();
  await page.getByRole('button', { name: 'Skip repair' }).click();
  await talk(page).click();
  await page.getByRole('button', { name: 'Buddy Sound Card' }).click();
  await writeBackup(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  expect(await page.evaluate(() => ({ ...BUDDY_AUDIO.getState(), extraCue: BUDDY_AUDIO.cue('lamp') }))).toMatchObject({ enabled: true, ambient: false, activeSources: 0, extraCue: false });
  const s = await state(page);
  expect(s.traceCompletedAt - s.timeline.arrival).toBe(50_000);
  const text = await page.locator('.bk-reason').textContent();
  const format = ms => page.evaluate(m => new Date(m).toTimeString().slice(0, 8), ms);
  expect(text).toContain('DESTINATION: NOT FOUND\nFABRICATED PAGE: BLOCKED');
  expect(text).toContain('CONTINUE? [Y/N]\n> Y');
  expect(text).toContain('Y PRESSED BY BUDDY: ' + await format(s.timeline.arrival - 1000));
  expect(text).toContain('VISITOR ARRIVED: ' + await format(s.timeline.arrival));
  expect(text).toContain('TRACE COMPLETE: ' + await format(s.traceCompletedAt));
  await page.clock.runFor(60_000);
  expect((await state(page)).screen).toBe('16');
  await talk(page).click();
  expect(await state(page)).toMatchObject({ screen: '17B', ending: 'B' });
  await expect(dialogue(page)).toHaveText("...Hello? Oh. It's you. You stayed.");
  await page.reload();
  await expect(dialogue(page)).toHaveText('You came back. I remember you.');
  await talk(page).click();
  expect(await state(page)).toMatchObject({ screen: '01', ending: null });
});


test('the HTTP 200 homepage demo plays the original fictional pricing scene and warning', async ({ page }) => {
  await open(page, '/', [1366, 768], 200);
  await expect(page).toHaveTitle('404: NOT FOUND — Demo');
  await expect(page.getByRole('heading', { name: '404: NOT FOUND' })).toBeVisible();
  await expect(page.locator('[data-crt-error]')).toHaveText("The page you're looking for isn't here.");
  await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'happy');
  await expect(talk(page)).toHaveText('Stay with Buddy');
  await advanceTo(page, '06');
  const card = page.locator('[data-story-card]');
  for (const line of ['FREE PLAN', '$49/month', 'Free has never been more affordable.']) {
    await expect(card).toContainText(line);
  }
  await expect(card.locator('a')).toHaveCount(0);
  await expect(page.locator('a[href="/about/"], a[href="/pricing/"], a[href="/contact/"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
  await advanceTo(page, '07');
  await expect(dialogue(page)).toHaveText("Don't click that! It made the whole page up. It's charging you for being free.");
  await advanceTo(page, '08');
  await expect(page).toHaveURL('http://127.0.0.1:4040/');
});

test('Evergreen preserves the pricing joke without linking deleted routes, and Return home restores Buddy root', async ({ page }) => {
  await open(page);
  await advanceTo(page, '06');
  await expect(page.locator('[data-story-card]')).toContainText('$49/month');
  await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
  const home = page.getByRole('link', { name: 'Return home' });
  await expect(home).toHaveAttribute('href', '/');
  const [response] = await Promise.all([page.waitForNavigation(), home.click()]);
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL('http://127.0.0.1:4040/');
  await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
  expect(await page.evaluate(() => localStorage.getItem('buddy404.outcome'))).toBeNull();
});

test('compact desktop CRT keeps Home and story actions inside its curved glass', async ({ page }) => {
  await open(page, '/pricng?fresh', [1024, 576]);
  await advanceTo(page, '11');
  await page.getByRole('button', { name: 'Skip to memory repair' }).click();
  const home = page.locator('[data-home-link]');
  async function isHitTarget(locator) {
    expect(await locator.evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      return el.closest('.crt-screen-viewport') !== null && (el === hit || el.contains(hit));
    })).toBe(true);
  }
  await isHitTarget(home);
  await isHitTarget(page.getByRole('button', { name: 'Skip repair' }));
  await page.getByRole('button', { name: 'Skip repair' }).click();
  await talk(page).click();
  await page.locator('input[value="FIRST_OWNER.BMP"]').check();
  await expect(page.locator('.bk-warn')).toBeVisible();
  await isHitTarget(home);
  await isHitTarget(page.getByRole('button', { name: 'Write backup' }));
  await writeBackup(page, ['FIRST_OWNER.BMP']);
  await isHitTarget(home);
  await isHitTarget(talk(page));
});

test('a naturally finished decision line is immediately actionable in normal motion', async ({ page }) => {
  await open(page);
  await advanceTo(page, '09');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(700);
  await talk(page).click();
  expect((await state(page)).screen).toBe('10');
  await expect(talk(page)).toHaveText('Finish line');
  for (let tick = 0; tick < 120 && (await talk(page).textContent()) === 'Finish line'; tick++) {
    await page.clock.runFor(33);
  }
  await expect(talk(page)).toHaveText('Help Buddy');
  await talk(page).click();
  expect((await state(page)).screen).toBe('11');
});
